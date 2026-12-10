import { containsPhrase, firstName, normalize } from '../game/text';
import type { IncomingMessage, Outgoing, PartyPlayer, ProibidaParty } from '../game/types';
import { PARTY_CONFIG, PartyDeps, Save, answerMatches, award, finishByScore, freshFirst, normalizeAnswer, pauseBeforeNext, react, schedule, shuffle, text } from './common';
import { PROIBIDA_CARDS, getProibidaCard, type ProibidaCard } from './content/proibida';

/**
 * Palavra Proibida (rodada 26): em cada rodada, um explicador (gira entre
 * todos) recebe no privado uma palavra e 4 proibidas. Ele explica no grupo e
 * os outros chutam no grupo, contra o relógio: acertou, +1 para quem acertou
 * e +1 para o explicador, e a próxima palavra chega no privado dele.
 * Escreveu uma proibida (ou a própria palavra): 🚨 a palavra é perdida e o
 * explicador perde 1 ponto. *passa* pula a palavra (até 3 por rodada).
 */

export const PROIBIDA_SECONDS = PARTY_CONFIG.proibida.seconds;
export const PROIBIDA_MAX_PASSES = 3;
export const PROIBIDA_MAX_ROUNDS = 10;

export const PROIBIDA_RULES = [
  'Em cada rodada, uma pessoa explica (todos explicam uma vez). Ela recebe no *privado do bot* uma palavra e 4 palavras proibidas.',
  `Ela explica aqui no grupo; os outros chutam aqui também. ${PROIBIDA_SECONDS}s por rodada, quantas palavras der.`,
  'Acertou: +1 para quem acertou e +1 para quem explicou, e a próxima palavra chega no privado.',
  `Escreveu uma proibida (ou a própria palavra)? 🚨 Palavra perdida e -1 para quem explicou. *passa* pula a palavra (até ${PROIBIDA_MAX_PASSES} por rodada).`,
];

export function newProibida(): Pick<ProibidaParty, 'game' | 'round' | 'totalRounds' | 'turns' | 'deck' | 'used' | 'card' | 'log' | 'passes' | 'closed'> {
  return { game: 'proibida', round: -1, totalRounds: 0, turns: [], deck: [], used: 0, card: null, log: [], passes: 0, closed: false };
}

const nameOf = (state: ProibidaParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
export const describerOf = (state: ProibidaParty) => state.turns[state.round];
export const currentCard = (state: ProibidaParty): ProibidaCard | undefined => (state.card ? getProibidaCard(state.card) : undefined);

export function startProibida(state: ProibidaParty, deps: PartyDeps): Outgoing[] {
  state.turns = shuffle(state.players.map((p) => p.jid), deps.rng).slice(0, PROIBIDA_MAX_ROUNDS);
  state.totalRounds = state.turns.length;
  state.deck = freshFirst(PROIBIDA_CARDS.map((c) => c.id), deps.rng, deps.seen);
  state.used = 0;
  state.status = 'PLAYING';
  state.round = -1;
  return [
    text(
      `🤐 *Palavra Proibida* valendo! ${state.players.length} jogadores, ${state.totalRounds} rodadas: cada um explica uma vez.\n` +
        `Quem explica recebe as palavras no *privado do bot*. Os outros chutam aqui. Falou uma proibida? 🚨`,
    ),
    ...openProibidaRound(state, deps),
  ];
}

/** A carta no privado do explicador. */
export function proibidaCardText(state: ProibidaParty): string {
  const card = currentCard(state);
  if (!card) return 'Sem palavra agora.';
  const hits = state.log.filter((l) => l.result === 'hit').length;
  return (
    `🤐 *Palavra Proibida*${hits ? ` · ${hits} acerto${hits === 1 ? '' : 's'} até agora` : ''}\n\n` +
    `Sua palavra: *${card.word.toLocaleUpperCase('pt-BR')}*\n` +
    `🚫 Proibidas: ${card.banned.join(', ')}\n\n` +
    `Explique no *grupo* sem escrever nenhuma delas (nem a própria palavra). Mande *passa* no grupo para pular.`
  );
}

function drawCard(state: ProibidaParty): ProibidaCard | undefined {
  // Baralho acabou (partida enorme): embaralha de novo.
  if (state.used >= state.deck.length) state.used = 0;
  state.card = state.deck[state.used] ?? null;
  state.used += 1;
  return currentCard(state);
}

const dmCard = (state: ProibidaParty): Outgoing => {
  const jid = describerOf(state);
  return { type: 'dm', to: jid, name: nameOf(state, jid), text: proibidaCardText(state), failNote: `❌ Não consegui mandar a palavra no privado de ${nameOf(state, jid)}. Mande uma mensagem no privado do bot e peça *carta* no grupo.` };
};

export function openProibidaRound(state: ProibidaParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.closed = false;
  state.warned = [];
  state.log = [];
  state.passes = 0;
  drawCard(state);
  const who = nameOf(state, describerOf(state));
  return [
    text(
      `🤐 *Rodada ${state.round + 1}/${state.totalRounds}*: quem explica é *${who}*!\n` +
        `${who}, a palavra chegou no seu privado. Os outros: chutem aqui no grupo. ${PROIBIDA_SECONDS}s, valendo!`,
    ),
    dmCard(state),
    schedule(state, PROIBIDA_SECONDS, deps.now.getTime(), 'pp'),
  ];
}

/** Raiz de uma palavra proibida, para pegar plural e feminino ("mancha" pega "manchas"). */
function rootOf(word: string): string {
  if (word.length >= 7) return word.slice(0, -2);
  if (word.length >= 5) return word.slice(0, -1);
  return word;
}

/** A proibida (ou a própria palavra) que o explicador escreveu, se houver. */
export function bannedHit(card: ProibidaCard, raw: string): string | null {
  const norm = normalize(raw);
  if (!norm) return null;
  const tokens = norm.split(' ');
  const forms = [card.word, ...(card.aliases ?? [])];
  for (const f of forms) {
    const n = normalize(f);
    if (n && containsPhrase(norm, n)) return card.word;
    // Pedaço da palavra composta ("noel" de "Papai Noel"), com 4+ letras.
    for (const part of n.split(' ')) if (part.length >= 4 && tokens.some((t) => t === part || (part.length >= 5 && t.startsWith(rootOf(part))))) return card.word;
  }
  for (const b of card.banned) {
    const n = normalize(b);
    if (!n) continue;
    if (n.includes(' ')) {
      if (containsPhrase(norm, n)) return b;
      continue;
    }
    const root = rootOf(n);
    if (tokens.some((t) => t === n || (root.length >= 4 && t.startsWith(root) && t.length <= n.length + 3))) return b;
  }
  return null;
}

/** O chute acerta a palavra (inteiro ou dentro da frase: "é girafa?"). */
export function guessHits(card: ProibidaCard, raw: string): boolean {
  const guess = normalizeAnswer(raw);
  if (!guess) return false;
  const forms = [card.word, ...(card.aliases ?? [])];
  if (answerMatches(forms, guess)) return true;
  const norm = normalize(raw);
  return forms.some((f) => {
    const n = normalizeAnswer(f);
    return n.length >= 3 && containsPhrase(norm, n);
  });
}

const PASS_WORDS = ['passa', 'passo', 'pula', 'pular', 'passar', 'proxima palavra', 'outra'];
const CARD_WORDS = ['carta', 'palavra', 'minha palavra', 'manda de novo'];

export function proibidaAnswer(state: ProibidaParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  if (state.closed || state.round < 0 || state.intermission) return [];
  const card = currentCard(state);
  if (!card) return [];
  const describer = describerOf(state);
  const norm = normalize(msg.text);
  const nowMs = deps.now.getTime();

  if (player.jid === describer) {
    player.missed = 0;
    if (CARD_WORDS.includes(norm)) return save([react(msg, '📩'), dmCard(state)]);
    if (PASS_WORDS.includes(norm)) {
      if (state.passes >= PROIBIDA_MAX_PASSES) return save([text(`*${firstName(player.name)}*, acabaram os pulos desta rodada (${PROIBIDA_MAX_PASSES}). Explica essa!`)]);
      state.passes += 1;
      state.log.push({ card: card.id, result: 'pass' });
      drawCard(state);
      return save([react(msg, '⏭️'), text(`⏭️ Pulou *${card.word}*. Próxima palavra no privado.`), dmCard(state)]);
    }
    const hit = bannedHit(card, msg.text);
    if (!hit) return [];
    state.log.push({ card: card.id, result: 'banned', word: hit });
    if (player.score > 0) player.score -= 1;
    drawCard(state);
    const what = normalize(hit) === normalize(card.word) ? 'a própria palavra' : `*${hit}*`;
    return save([react(msg, '🚨'), text(`🚨 *${firstName(player.name)}* escreveu ${what}! A palavra era *${card.word}*: perdida (-1). Próxima no privado.`), dmCard(state)]);
  }

  // Chute de quem não explica.
  if (!guessHits(card, msg.text)) return [];
  player.missed = 0;
  award(player, 1, nowMs);
  const desc = state.players.find((p) => p.jid === describer);
  if (desc) award(desc, 1, nowMs);
  state.log.push({ card: card.id, result: 'hit', by: player.jid });
  drawCard(state);
  return save([
    react(msg, '✅'),
    text(`✅ *${firstName(player.name)}* acertou: *${card.word}*! (+1 ${firstName(player.name)}, +1 ${nameOf(state, describer)})`),
    dmCard(state),
  ]);
}

export function closeProibidaRound(state: ProibidaParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  const card = currentCard(state);
  if (card) state.log.push({ card: card.id, result: 'time' });
  state.card = null;
  const describer = describerOf(state);
  const desc = state.players.find((p) => p.jid === describer);
  const hits = state.log.filter((l) => l.result === 'hit');
  if (desc && !state.log.length) desc.missed += 1;
  const label: Record<string, string> = { hit: 'ACERTOU', pass: 'PULOU', banned: 'PROIBIDA', time: 'TEMPO' };
  const rows = state.log.map((l) => {
    const c = getProibidaCard(l.card)!;
    const line =
      l.result === 'hit' ? `${label.hit}: ${nameOf(state, l.by!)}` : l.result === 'banned' ? `${label.banned}: escreveu "${l.word}"` : l.result === 'pass' ? label.pass : 'Acabou o tempo';
    return { head: c.word, lines: [line, `Proibidas: ${c.banned.join(', ')}`], highlight: l.result === 'hit' };
  });
  const who = nameOf(state, describer);
  const reveal: Outgoing = {
    type: 'image',
    image: {
      kind: 'textBoard',
      game: 'proibida',
      title: `${who}: ${hits.length} acerto${hits.length === 1 ? '' : 's'}`,
      subtitle: `Rodada ${state.round + 1} de ${state.totalRounds} · quem explicou: ${who}`,
      rows: rows.slice(-8),
      pill: 'PALAVRA PROIBIDA',
    },
    caption:
      `${reason}${card ? ` A última palavra era *${card.word}*.` : ''}\n` +
      `*${who}* fez o grupo acertar ${hits.length} palavra${hits.length === 1 ? '' : 's'}` +
      (hits.length ? `: ${hits.map((h) => `${getProibidaCard(h.card)!.word} (${nameOf(state, h.by!)})`).join(', ')}.` : '.'),
  };
  if (state.round >= state.totalRounds - 1) return [reveal, ...finishProibida(state, '')];
  return [reveal, ...pauseBeforeNext(state, deps)];
}

export function proibidaTimeout(state: ProibidaParty, deps: PartyDeps): Outgoing[] {
  return closeProibidaRound(state, deps, '⏱️ Tempo!');
}

export function skipProibida(state: ProibidaParty, deps: PartyDeps): Outgoing[] {
  return closeProibidaRound(state, deps, 'Rodada encerrada pelo anfitrião.');
}

export function finishProibida(state: ProibidaParty, reason: string): Outgoing[] {
  return finishByScore(state, reason, 'abrir palavra proibida');
}
