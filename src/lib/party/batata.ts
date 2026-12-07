import { firstName, normalize } from '../game/text';
import type { BatataParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import { safeName } from '../images/glyphs';
import { LEADING_ARTICLE, PARTY_CONFIG, PartyDeps, Save, award, finishByScore, freshPick, pauseBeforeNext, react, schedule, text } from './common';
import { STOP_LETTERS, getStopCategory, stopPool, type StopCategory } from './content/stop';
import { stopWordValid } from './stop';

/**
 * Batata Quente (rodada 24, plano 45.3). Cada batata é uma categoria do Stop
 * e uma letra ("Fruta com M"). Quem está com a batata manda uma resposta
 * certa e ela pula para outra pessoa, sorteada (nunca volta direto para quem
 * passou). Errou ou repetiu: continua com ela. O pavio é secreto, de 25 a
 * 70 s: estourou na mão, perde uma vida. Quem não está com a batata é
 * ignorado (pode estar conversando).
 *
 * Fim: sobra 1 pessoa com vida ou acabam as 12 batatas. +1 por resposta que
 * passou a batata; +5 para cada sobrevivente.
 */
export const BATATA_LIVES = 2;
export const BATATA_FUSE_MIN = 25;
export const BATATA_FUSE_MAX = 70;
export const BATATA_SURVIVOR_BONUS = 5;
/** Uma letra só entra se a lista da categoria tiver pelo menos tantas palavras com ela. */
const MIN_WORDS_PER_LETTER = 6;

export const BATATA_RULES = [
  'Cada batata é uma categoria e uma letra (*Fruta com M*). Quem está com ela manda 1 resposta certa e a batata pula para outra pessoa, sorteada.',
  'Errou ou repetiu uma resposta da mesma batata: ela continua com você. Quem não está com a batata é ignorado.',
  `O pavio é secreto (de ${BATATA_FUSE_MIN} a ${BATATA_FUSE_MAX}s). Estourou na sua mão: perde 1 vida. ${BATATA_LIVES} vidas cada.`,
  `Fim: sobra 1 de pé ou acabam as ${PARTY_CONFIG.batata.rounds} batatas. +1 por resposta que passou a batata; +${BATATA_SURVIVOR_BONUS} para cada sobrevivente.`,
  'Variantes: *abrir batata quente futebol* e *abrir batata quente geral*.',
];

export function newBatata(
  category: BatataParty['category'] = null,
): Pick<BatataParty, 'game' | 'category' | 'round' | 'totalRounds' | 'cats' | 'letters' | 'holder' | 'from' | 'lives' | 'chain' | 'used' | 'booms' | 'closed'> {
  return {
    game: 'batata', category, round: -1, totalRounds: PARTY_CONFIG.batata.rounds!, cats: [], letters: [], holder: null, from: null,
    lives: {}, chain: [], used: [], booms: [], closed: false,
  };
}

const nameOf = (state: BatataParty, jid: string | null) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');

/** Quem ainda está no jogo: tem vida e não saiu da sala. */
export const aliveOf = (state: BatataParty) => state.players.filter((p) => (state.lives[p.jid] ?? 0) > 0 && p.missed < 99);

/** Letras boas para a categoria (lista curada com palavras suficientes; nome, time e jogador: todas). */
export function lettersFor(cat: StopCategory): string[] {
  if (cat.kind !== 'list') return STOP_LETTERS;
  const ok = STOP_LETTERS.filter((l) => (cat.words ?? []).filter((w) => normalize(w).startsWith(l.toLowerCase())).length >= MIN_WORDS_PER_LETTER);
  return ok.length ? ok : STOP_LETTERS;
}

export const batataTopic = (state: BatataParty, round = state.round) => `${getStopCategory(state.cats[round])!.label} com ${state.letters[round]}`;

export function startBatata(state: BatataParty, deps: PartyDeps): Outgoing[] {
  const pool = stopPool(state.category);
  const picked = freshPick(pool, (c) => `cat:${c.id}`, state.totalRounds, deps.rng, deps.seen);
  // Categoria pobre não se repete; se faltar, a lista dá a volta.
  state.cats = Array.from({ length: state.totalRounds }, (_, i) => picked[i % picked.length].id);
  state.letters = state.cats.map((id) => {
    const options = lettersFor(getStopCategory(id)!);
    return options[Math.floor(deps.rng() * options.length)];
  });
  state.lives = Object.fromEntries(state.players.map((p) => [p.jid, BATATA_LIVES]));
  state.booms = [];
  state.round = -1;
  state.holder = state.players[Math.floor(deps.rng() * state.players.length)].jid;
  state.status = 'PLAYING';
  const tema = state.category === 'futebol' ? ' Só futebol.' : state.category === 'geral' ? ' Sem futebol.' : '';
  return [
    text(
      `🥔🔥 *Batata Quente* valendo! ${state.players.length} jogadores, ${BATATA_LIVES} vidas cada.${tema}\n` +
        'Quem estiver com a batata manda 1 resposta certa e ela pula para outra pessoa. O pavio é secreto: não segure!',
    ),
    ...openBatataRound(state, deps),
  ];
}

export function openBatataRound(state: BatataParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.chain = [];
  state.used = [];
  state.closed = false;
  state.warned = [];
  state.from = null;
  // A próxima batata começa com quem estourou (se ainda tiver vida).
  const alive = aliveOf(state);
  if (!alive.some((p) => p.jid === state.holder)) state.holder = alive[Math.floor(deps.rng() * alive.length)].jid;
  const fuse = BATATA_FUSE_MIN + Math.floor(deps.rng() * (BATATA_FUSE_MAX - BATATA_FUSE_MIN + 1));
  return [
    text(
      `🥔 *Batata ${state.round + 1}/${state.totalRounds}*: *${batataTopic(state)}*\n` +
        `Está com *${nameOf(state, state.holder)}*! Mande uma resposta certa para passar.`,
    ),
    schedule(state, fuse, deps.now.getTime(), 'bq'),
  ];
}

/** Para quem a batata pula: sorteio entre quem tem vida, sem voltar direto para quem passou. */
function nextHolder(state: BatataParty, from: string, rng: () => number): string {
  const others = aliveOf(state).filter((p) => p.jid !== from);
  const fresh = others.length > 1 ? others.filter((p) => p.jid !== state.from) : others;
  return fresh[Math.floor(rng() * fresh.length)].jid;
}

const answerKey = (raw: string) => normalize(raw).replace(LEADING_ARTICLE, '');

export async function batataAnswer(state: BatataParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> {
  if (state.closed || state.round < 0 || player.jid !== state.holder) return [];
  const raw = msg.text.trim();
  const words = normalize(raw).split(' ').filter(Boolean);
  // Pergunta, várias linhas ou frase comprida: conversa, não resposta.
  if (!words.length || words.length > 4 || raw.length > 40 || /[?\n]/.test(raw)) return [];
  const round = state.round;
  const cat = getStopCategory(state.cats[round])!;
  const letter = state.letters[round];
  if (state.used.includes(answerKey(raw))) return [react(msg, '🔁')];
  const ok = await stopWordValid(cat, letter, raw, deps);
  // A IA pode demorar: se a batata estourou ou já passou nesse meio-tempo, a resposta não vale mais.
  if (state.closed || state.round !== round || state.holder !== player.jid) return [];
  if (!ok) return [react(msg, '❌')];
  state.used.push(answerKey(raw));
  state.chain.push({ jid: player.jid, word: raw.slice(0, 30) });
  award(player, 1, deps.now.getTime());
  player.missed = 0;
  const next = nextHolder(state, player.jid, deps.rng);
  state.from = player.jid;
  state.holder = next;
  return save([react(msg, '✅'), text(`🥔 *${nameOf(state, player.jid)}* passou para *${nameOf(state, next)}*! (${batataTopic(state)})`)]);
}

/** Quadro: a corrente da batata e as vidas de cada um. */
export function batataBoard(state: BatataParty, title: string, boom: string | null, caption?: string): Outgoing {
  const shown = state.chain.slice(-10);
  const chainLines = state.chain.length
    ? [...(state.chain.length > shown.length ? [`... e mais ${state.chain.length - shown.length} antes`] : []), ...shown.map((c) => `${safeName(nameOf(state, c.jid))}: ${c.word}`)]
    : ['Ninguém conseguiu passar.'];
  const rows = [
    { head: `Corrente · ${state.chain.length} passe${state.chain.length === 1 ? '' : 's'}`, lines: chainLines },
    ...[...state.players]
      .sort((a, b) => (state.lives[b.jid] ?? 0) - (state.lives[a.jid] ?? 0) || b.score - a.score)
      .map((p) => {
        const lives = state.lives[p.jid] ?? 0;
        return {
          head: `${safeName(firstName(p.name))} · ${p.score} pt${p.score === 1 ? '' : 's'}`,
          lines: [lives > 0 ? `${lives} vida${lives === 1 ? '' : 's'}${p.jid === state.holder && !state.closed ? ' · com a batata' : ''}` : 'Eliminado'],
          highlight: p.jid === boom,
        };
      }),
  ];
  return {
    type: 'image',
    image: { kind: 'textBoard', game: 'batata', title, subtitle: `Batata ${state.round + 1} de ${state.totalRounds} · ${batataTopic(state)}`, rows },
    ...(caption ? { caption } : {}),
  };
}

/** Fecha a batata: estourou na mão de alguém (boom) ou foi jogada fora (null). */
export function closeBatataRound(state: BatataParty, deps: PartyDeps, boom: string | null): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  state.booms[state.round] = boom;
  let lead = 'A batata foi jogada fora pelo anfitrião.';
  if (boom) {
    state.lives[boom] = Math.max(0, (state.lives[boom] ?? 0) - 1);
    const left = state.lives[boom];
    lead = left > 0 ? `💥 *BUM!* Estourou na mão de *${nameOf(state, boom)}*: perdeu 1 vida (resta ${left}).` : `💥 *BUM!* Estourou na mão de *${nameOf(state, boom)}*: eliminado!`;
  }
  const out = [batataBoard(state, boom ? 'Estourou!' : 'Batata fora', boom, `${lead}\nA corrente teve ${state.chain.length} passe${state.chain.length === 1 ? '' : 's'}.`)];
  const alive = aliveOf(state);
  if (alive.length <= 1) return [...out, ...finishBatata(state, alive.length ? `Só sobrou *${alive[0].name}* de pé!` : 'Ninguém sobrou de pé.')];
  if (state.round >= state.totalRounds - 1) return [...out, ...finishBatata(state, 'Acabaram as batatas.')];
  return [...out, ...pauseBeforeNext(state, deps)];
}

export function batataTimeout(state: BatataParty, deps: PartyDeps): Outgoing[] {
  if (state.closed) return [];
  return closeBatataRound(state, deps, state.holder);
}

export function skipBatata(state: BatataParty, deps: PartyDeps): Outgoing[] {
  return closeBatataRound(state, deps, null);
}

/** Fim: bônus para quem sobreviveu e placar final. */
export function finishBatata(state: BatataParty, reason: string): Outgoing[] {
  if (state.status === 'FINISHED') return [];
  const alive = aliveOf(state);
  for (const p of alive) p.score += BATATA_SURVIVOR_BONUS;
  const bonus = alive.length && alive.length < state.players.length
    ? `🥔 Sobreviveu${alive.length > 1 ? 'ram' : ''}: ${alive.map((p) => `*${firstName(p.name)}*`).join(', ')} (+${BATATA_SURVIVOR_BONUS}).`
    : alive.length
      ? `🥔 Todo mundo sobreviveu (+${BATATA_SURVIVOR_BONUS} cada).`
      : '';
  return finishByScore(state, [reason, bonus].filter(Boolean).join('\n'), 'abrir batata quente');
}
