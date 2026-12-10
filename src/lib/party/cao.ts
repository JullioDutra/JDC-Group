import { firstName, normalize } from '../game/text';
import type { CaoOption, CaoParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import { safeFirstName } from '../images/glyphs';
import { PARTY_CONFIG, PartyDeps, Save, activePlayers, answerMatches, award, finishByScore, freshFirst, normalizeAnswer, pauseBeforeNext, react, schedule, shuffle, text, warnOnce } from './common';
import { CAO_FACTS, getCaoFact } from './content/cao';

/**
 * Caô (plano 50): o bot mostra um fato (do futebol ou não) com uma lacuna. Cada um
 * inventa, no privado do bot, uma resposta FALSA que pareça verdade. Depois o
 * grupo vê as opções (as mentiras + a verdade, embaralhadas) e cada um vota,
 * também no privado, na que acha que é a verdade.
 * Pontos: +2 por achar a verdade; +1 para o autor por pessoa enganada.
 */

export const CAO_LIE_SECONDS = PARTY_CONFIG.cao.seconds;
export const CAO_VOTE_SECONDS = 45;
export const CAO_TRUTH_POINTS = 2;
export const CAO_FOOL_POINTS = 1;
const LIE_MAX = 40;
/** Mínimo de opções na votação (com menos, entram as mentiras da casa). */
const MIN_OPTIONS = 4;

export const CAO_RULES = [
  'O bot mostra um fato, do futebol ou não, com uma lacuna: "O nome de batismo do Zico é ____".',
  `Mande no *privado do bot* uma resposta FALSA que pareça verdade (${CAO_LIE_SECONDS}s). Mandou a verdade? O bot pede outra.`,
  `Depois saem as opções numeradas no grupo. Vote no *privado do bot*, só o número (${CAO_VOTE_SECONDS}s). Não vale votar na própria mentira.`,
  `Achou a verdade: +${CAO_TRUTH_POINTS}. Cada pessoa que cair no seu caô: +${CAO_FOOL_POINTS} para você.`,
];

export function newCao(): Pick<CaoParty, 'game' | 'round' | 'totalRounds' | 'facts' | 'phase' | 'lies' | 'options' | 'votes' | 'gains' | 'closed'> {
  return { game: 'cao', round: -1, totalRounds: PARTY_CONFIG.cao.rounds ?? 5, facts: [], phase: 'lies', lies: {}, options: [], votes: {}, gains: [], closed: false };
}

const nameOf = (state: CaoParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
export const caoFact = (state: CaoParty, round = state.round) => getCaoFact(state.facts[round])!;
/** A lacuna em destaque, para o WhatsApp. */
const blank = (q: string) => q.replace('____', '_____');

export function startCao(state: CaoParty, deps: PartyDeps): Outgoing[] {
  state.facts = freshFirst(CAO_FACTS.map((f) => f.id), deps.rng, deps.seen).slice(0, state.totalRounds);
  state.totalRounds = state.facts.length;
  state.gains = [];
  state.status = 'PLAYING';
  state.round = -1;
  return [
    text(
      `🤥 *Caô* valendo! ${state.players.length} mentirosos, ${state.totalRounds} rodadas.\n` +
        `A cada rodada: invente no *privado do bot* uma resposta falsa que pareça verdade. Depois todo mundo vota, também no privado, na que acha que é a verdade.\n` +
        `Achou a verdade: +${CAO_TRUTH_POINTS}. Enganou alguém: +${CAO_FOOL_POINTS} por pessoa.`,
    ),
    ...openCaoRound(state, deps),
  ];
}

/** O que a pessoa recebe no privado (a pergunta, ou a cédula). */
export function caoCard(state: CaoParty, jid: string): string | null {
  if (state.status !== 'PLAYING' || state.round < 0 || !state.players.some((p) => p.jid === jid)) return null;
  const fact = caoFact(state);
  const head = `🤥 *Caô* · rodada ${state.round + 1}/${state.totalRounds}`;
  if (state.phase === 'lies') {
    const mine = state.lies[jid];
    return mine
      ? `${head}\n\n${blank(fact.q)}\n\nSeu caô: *${mine}*. Agora é esperar as opções no grupo.`
      : `${head}\n\n${blank(fact.q)}\n\nMande aqui uma resposta *FALSA* que pareça verdade (até ${LIE_MAX} letras). ${CAO_LIE_SECONDS}s.`;
  }
  const voted = state.votes[jid];
  return (
    `${head}\n\n${blank(fact.q)}\n\n${optionList(state)}\n\n` +
    (voted !== undefined ? `Seu voto: *${voted + 1}*.` : `Qual é a verdade? Mande aqui *só o número*. ${CAO_VOTE_SECONDS}s.`)
  );
}

const optionList = (state: CaoParty) => state.options.map((o, i) => `*${i + 1}.* ${o.text}`).join('\n');

export function openCaoRound(state: CaoParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.phase = 'lies';
  state.closed = false;
  state.warned = [];
  state.lies = Object.fromEntries(state.players.filter((p) => p.missed < 99).map((p) => [p.jid, null]));
  state.options = [];
  state.votes = {};
  const fact = caoFact(state);
  return [
    text(
      `🤥 *Rodada ${state.round + 1}/${state.totalRounds}*\n\n*${blank(fact.q)}*\n\n` +
        `Mande no *privado do bot* um caô (resposta falsa) que engane a galera. ${CAO_LIE_SECONDS}s.`,
    ),
    ...Object.keys(state.lies).map((jid): Outgoing => ({ type: 'dm', to: jid, name: nameOf(state, jid), text: caoCard(state, jid)! })),
    schedule(state, CAO_LIE_SECONDS, deps.now.getTime(), 'cao'),
  ];
}

/** A mentira é a própria verdade (ou quase)? */
export function isTruth(state: CaoParty, raw: string): boolean {
  const fact = caoFact(state);
  const guess = normalizeAnswer(raw);
  if (!guess) return false;
  const forms = [fact.a, ...(fact.aliases ?? [])];
  if (answerMatches(forms, guess)) return true;
  // Número: "222 milhões" bate com 222.
  const num = guess.match(/^\d+/)?.[0];
  return Boolean(num && forms.some((f) => normalize(f) === num));
}

const CARD_WORDS = ['oi', 'ola', 'oi bot', 'carta', 'pergunta', 'opcoes', 'cedula', 'minha carta'];

/**
 * Mensagem no privado de quem está numa partida. `changed`: a partida mudou
 * (salvar); `all`: todos já mandaram (o grupo avança já).
 */
export function caoPrivate(state: CaoParty, jid: string, raw: string): { reply: string; changed: boolean; all: boolean } {
  const card = caoCard(state, jid) ?? 'Você não está nesta partida.';
  const same = { reply: card, changed: false, all: false };
  const norm = normalize(raw);
  if (!norm || CARD_WORDS.includes(norm) || state.closed || state.intermission || state.status !== 'PLAYING') return same;
  if (state.phase === 'lies') {
    if (!(jid in state.lies) || state.lies[jid]) return same;
    const lie = raw.trim().replace(/\s+/g, ' ').replace(/[.!]+$/, '');
    if (lie.length > LIE_MAX) return { reply: `Caô comprido demais (${lie.length} letras). Até ${LIE_MAX}: mande de novo.`, changed: false, all: false };
    if (isTruth(state, lie)) return { reply: '😅 Essa é a *verdade*! Não vale. Mande uma mentira.', changed: false, all: false };
    state.lies[jid] = lie;
    const player = state.players.find((p) => p.jid === jid);
    if (player) player.missed = 0;
    const all = Object.values(state.lies).every(Boolean);
    return { reply: `✅ Caô anotado: *${lie}*. Agora é esperar as opções no grupo.`, changed: true, all };
  }
  // Votação: só o número.
  if (!state.players.some((p) => p.jid === jid && p.missed < 99)) return same;
  if (jid in state.votes) return { reply: `Você já votou: *${state.votes[jid] + 1}*.`, changed: false, all: false };
  const n = Number(norm);
  if (!Number.isInteger(n) || n < 1 || n > state.options.length) return { reply: `Mande só o número da opção (1 a ${state.options.length}).`, changed: false, all: false };
  if (state.options[n - 1].authors.includes(jid)) return { reply: 'Essa é a *sua* mentira! Vote em outra.', changed: false, all: false };
  state.votes[jid] = n - 1;
  const player = state.players.find((p) => p.jid === jid);
  if (player) player.missed = 0;
  const all = activePlayers(state).every((p) => p.jid in state.votes);
  return { reply: `🗳️ Voto anotado: *${n}*. O resultado sai no grupo.`, changed: true, all };
}

/** No grupo: nada vale (é tudo no privado). Quem escreve a resposta aqui leva um aviso. */
export function caoAnswer(state: CaoParty, player: PartyPlayer, msg: IncomingMessage, _deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  if (state.closed || state.round < 0) return [];
  const norm = normalize(msg.text);
  if (['carta', 'pergunta', 'opcoes', 'cedula'].includes(norm)) {
    return save([react(msg, '📩'), { type: 'dm', to: player.jid, name: player.name, text: caoCard(state, player.jid)! }]);
  }
  if (state.phase === 'votes' && /^\d{1,2}$/.test(norm) && !(player.jid in state.votes)) {
    return warnOnce(state, player.jid, `*${firstName(player.name)}*, o voto é no *privado do bot* (aqui todo mundo vê!).`, save);
  }
  return [];
}

/** Monta as opções: mentiras (iguais viram uma) + a verdade + as da casa, se faltar. */
export function buildOptions(state: CaoParty, rng: () => number): CaoOption[] {
  const fact = caoFact(state);
  const byKey = new Map<string, CaoOption>();
  for (const [jid, lie] of Object.entries(state.lies)) {
    if (!lie) continue;
    const key = normalizeAnswer(lie);
    const found = byKey.get(key);
    if (found) found.authors.push(jid);
    else byKey.set(key, { text: lie, authors: [jid] });
  }
  const options: CaoOption[] = [...byKey.values(), { text: fact.a, authors: [], truth: true }];
  for (const h of fact.house) {
    if (options.length >= MIN_OPTIONS) break;
    if (!byKey.has(normalizeAnswer(h))) options.push({ text: h, authors: [], house: true });
  }
  return shuffle(options, rng);
}

function openVotes(state: CaoParty, deps: PartyDeps): Outgoing[] {
  state.phase = 'votes';
  state.warned = [];
  state.options = buildOptions(state, deps.rng);
  state.votes = {};
  const missing = Object.entries(state.lies).filter(([, l]) => !l).map(([jid]) => nameOf(state, jid));
  for (const p of state.players) if (p.jid in state.lies && !state.lies[p.jid]) p.missed += 1;
  const fact = caoFact(state);
  return [
    {
      type: 'image',
      image: {
        kind: 'textBoard',
        game: 'cao',
        title: `Rodada ${state.round + 1}: qual é a verdade?`,
        subtitle: fact.q,
        rows: state.options.map((o, i) => ({ head: `${i + 1}. ${o.text}`, lines: [] })),
        pill: 'CAÔ',
      },
      caption:
        `🤥 *Qual é a verdade?*\n${blank(fact.q)}\n\n${optionList(state)}\n\n` +
        `Vote no *privado do bot*: mande só o número. ${CAO_VOTE_SECONDS}s.${missing.length ? `\n(Sem caô desta vez: ${missing.join(', ')}.)` : ''}`,
    },
    schedule(state, CAO_VOTE_SECONDS, deps.now.getTime(), 'cao'),
  ];
}

export function caoTimeout(state: CaoParty, deps: PartyDeps): Outgoing[] {
  if (state.closed) return [];
  if (state.phase === 'lies') {
    const lies = Object.values(state.lies).filter(Boolean).length;
    if (!lies) return closeCaoRound(state, deps, '⏱️ Ninguém mandou caô a tempo.');
    return openVotes(state, deps);
  }
  return closeCaoRound(state, deps, '⏱️ Fim da votação.');
}

export function closeCaoRound(state: CaoParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  const fact = caoFact(state);
  const nowMs = deps.now.getTime();
  const gains: Record<string, number> = {};
  const add = (jid: string, pts: number) => {
    gains[jid] = (gains[jid] ?? 0) + pts;
    const p = state.players.find((x) => x.jid === jid);
    if (p) award(p, pts, nowMs);
  };
  if (state.phase === 'votes') {
    for (const p of activePlayers(state)) if (!(p.jid in state.votes)) p.missed += 1;
    for (const [voter, idx] of Object.entries(state.votes)) {
      const o = state.options[idx];
      if (!o) continue;
      if (o.truth) add(voter, CAO_TRUTH_POINTS);
      else for (const author of o.authors) if (author !== voter) add(author, CAO_FOOL_POINTS);
    }
  }
  state.gains[state.round] = gains;
  const fell = (i: number) => Object.entries(state.votes).filter(([, v]) => v === i).map(([jid]) => nameOf(state, jid));
  const rows = state.options.length
    ? state.options.map((o, i) => {
        const who = fell(i);
        const by = o.truth ? 'A VERDADE' : o.house ? 'Caô da casa' : `Caô de ${o.authors.map((j) => safeFirstName(nameOf(state, j))).join(' e ')}`;
        const votes = who.length ? `${o.truth ? 'Acertaram' : 'Caíram'}: ${who.join(', ')}` : o.truth ? 'Ninguém achou' : 'Ninguém caiu';
        return { head: `${i + 1}. ${o.text}`, lines: [by, votes], highlight: Boolean(o.truth) };
      })
    : [{ head: fact.a, lines: ['A VERDADE'], highlight: true }];
  const best = Object.entries(gains).sort((a, b) => b[1] - a[1]);
  const liar = state.options
    .filter((o) => !o.truth && !o.house && o.authors.length)
    .map((o) => ({ o, n: Object.values(state.votes).filter((v) => state.options[v] === o).length }))
    .sort((a, b) => b.n - a.n)[0];
  const flavor = liar && liar.n > 0 ? `\n🏅 Melhor caô: *${liar.o.text}*, de ${liar.o.authors.map((j) => nameOf(state, j)).join(' e ')} (${liar.n} ${liar.n === 1 ? 'caiu' : 'caíram'}).` : '';
  const pts = best.length ? `\nPontos da rodada: ${best.map(([jid, n]) => `${nameOf(state, jid)} +${n}`).join(', ')}.` : '';
  const reveal: Outgoing = {
    type: 'image',
    image: { kind: 'textBoard', game: 'cao', title: `A verdade: ${fact.a}`, subtitle: fact.q.replace('____', fact.a), rows, pill: `RODADA ${state.round + 1}` },
    caption: `${reason} A verdade: *${fact.a}*.${flavor}${pts}`,
  };
  if (state.round >= state.totalRounds - 1) return [reveal, ...finishCao(state, '')];
  return [reveal, ...pauseBeforeNext(state, deps)];
}

export function skipCao(state: CaoParty, deps: PartyDeps): Outgoing[] {
  if (state.phase === 'lies' && Object.values(state.lies).some(Boolean)) return openVotes(state, deps);
  return closeCaoRound(state, deps, 'Rodada encerrada pelo anfitrião.');
}

export function finishCao(state: CaoParty, reason: string): Outgoing[] {
  return finishByScore(state, reason, 'abrir caô');
}
