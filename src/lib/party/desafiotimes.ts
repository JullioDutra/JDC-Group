import { G12, getTeam, isFromNation, playedForClub, NATIONS } from '../game/teams';
import { firstName, looksLikePlayerName, normalize } from '../game/text';
import type { DesafioTimesParty, IncomingMessage, Outgoing, PartyPlayer, Position, TimeChallenge, TimeTie } from '../game/types';
import { statOf } from '../players/lookup';
import type { PlayerRecord } from '../players/types';
import { findForRule } from './basegames';
import { PARTY_CONFIG, PartyDeps, Save, award, finishByScore, pauseBeforeNext, react, schedule, shuffle, text } from './common';

/**
 * Desafio dos Times (planos 44.6 e 65): cada pessoa recebe um clube brasileiro
 * sorteado e disputa um mata-mata. Todos os confrontos da fase acontecem ao
 * mesmo tempo, com o mesmo desafio, cada um com o seu clube. A base confere.
 */
const ids = (s: string) => s.split(' ');
/** Potes por tamanho: gigantes, médios e menores (36 clubes que a base conhece bem). */
export const TIME_POTS: [string[], string[], string[]] = [
  G12,
  ids('athletico-pr bahia vitoria sport ceara fortaleza goias coritiba bragantino america-mg'),
  ids('atletico-go juventude chapecoense ponte-preta guarani portuguesa nautico santa-cruz criciuma avai figueirense cuiaba parana paysandu'),
];
export const potOf = (clubId: string) => Math.max(0, TIME_POTS.findIndex((p) => p.includes(clubId))) + 1;

export const DT_SECONDS: Record<TimeChallenge, number> = { elenco: 60, ponte: 60, gringo: 45, craque: 45, artilheiro: 45, escalacao: 90 };
export const DT_GOLDEN_SECONDS = 30;
export const DT_POINTS = { champion: 5, vice: 3, semi: 1 };
const LINES: Position[] = ['GOL', 'DEF', 'MEI', 'ATA'];
const LINE_NAME: Record<string, string> = { GOL: 'goleiro', DEF: 'defensor', MEI: 'meia', ATA: 'atacante' };
const BRAZIL = NATIONS.find((n) => n.id === 'brasil')!;

export const DESAFIO_TIMES_RULES = [
  'O bot sorteia um clube brasileiro para cada pessoa e monta o mata-mata.',
  'A cada fase sai um desafio, o mesmo para todos: elenco relâmpago, ponte, gringo, craque maior, artilheiro ou escalação. Mande aqui no grupo jogadores que passaram pelo *seu* clube.',
  'Desafio de meta: quem completa primeiro passa. Desafio de tamanho (craque e artilheiro): vale o melhor nome até o fim do tempo, e dá para trocar.',
  'Clube menor tem meta menor. Jogador que você já usou não vale de novo.',
  `Empatou? Morte súbita: o primeiro jogador do seu clube em ${DT_GOLDEN_SECONDS}s passa.`,
  `Pontos: campeão +${DT_POINTS.champion}, vice +${DT_POINTS.vice}, semifinalistas +${DT_POINTS.semi}.`,
];

export function newDesafioTimes(onlyBig: boolean): Pick<DesafioTimesParty, 'game' | 'onlyBig' | 'clubs' | 'round' | 'totalRounds' | 'ties' | 'history' | 'challenge' | 'deck' | 'golden' | 'openedAt' | 'entries' | 'used'> {
  return { game: 'desafiotimes', onlyBig, clubs: {}, round: -1, totalRounds: 0, ties: [], history: [], challenge: null, deck: [], golden: false, openedAt: 0, entries: {}, used: {} };
}

const nameOf = (s: DesafioTimesParty, jid: string) => firstName(s.players.find((p) => p.jid === jid)?.name ?? '?');
const clubOf = (s: DesafioTimesParty, jid: string) => getTeam(s.clubs[jid])!;
const label = (s: DesafioTimesParty, jid: string) => `*${nameOf(s, jid)}* (${clubOf(s, jid).name})`;
const tieOf = (s: DesafioTimesParty, jid: string) => s.ties.find((t) => t.a === jid || t.b === jid);
const rivalOf = (t: TimeTie, jid: string) => (t.a === jid ? t.b : t.a);

/** Meta do desafio para o clube da pessoa (clube menor, meta menor). */
export function goalOf(challenge: TimeChallenge, clubId: string): number {
  const small = potOf(clubId) === 3;
  if (challenge === 'elenco') return small ? 2 : 3;
  if (challenge === 'escalacao') return small ? 3 : 4;
  return 1;
}
const byValue = (c: TimeChallenge) => c === 'craque' || c === 'artilheiro';

export function challengeText(c: TimeChallenge): string {
  const small = (big: number, few: number) => `*${big} jogadores* (clube menor: ${few})`;
  switch (c) {
    case 'elenco':
      return `⚡ *ELENCO RELÂMPAGO*: cite ${small(3, 2)} que passaram pelo seu clube. Quem completar primeiro passa.`;
    case 'ponte':
      return '🔗 *PONTE*: cite 1 jogador que passou pelo seu clube *e* pelo clube do seu adversário. O primeiro passa.';
    case 'gringo':
      return '🌎 *GRINGO*: cite 1 estrangeiro que jogou no seu clube. O primeiro passa.';
    case 'craque':
      return '⭐ *CRAQUE MAIOR*: cite o jogador *mais famoso* que passou pelo seu clube. Vale o melhor nome até o fim, e dá para trocar.';
    case 'artilheiro':
      return '⚽ *ARTILHEIRO*: cite quem passou pelo seu clube e tem *mais gols na carreira*. Vale o melhor nome até o fim, e dá para trocar.';
    case 'escalacao':
      return '📋 *ESCALAÇÃO*: um goleiro, um defensor, um meia e um atacante do seu clube (clube menor: 3 das 4 posições). Quem completar primeiro passa.';
  }
}

const PHASE = (left: number) => (left <= 2 ? 'FINAL' : left <= 4 ? 'SEMIFINAL' : left <= 8 ? 'QUARTAS DE FINAL' : 'OITAVAS DE FINAL');

export function startDesafioTimes(state: DesafioTimesParty, deps: PartyDeps): Outgoing[] {
  const people = shuffle(state.players.map((p) => p.jid), deps.rng);
  // Um clube de cada pote por vez, para misturar grandes e pequenos.
  const pots = (state.onlyBig ? TIME_POTS.slice(0, 2) : TIME_POTS).map((p) => shuffle([...p], deps.rng));
  people.forEach((jid, i) => (state.clubs[jid] = pots[i % pots.length].pop()!));
  state.status = 'PLAYING';
  state.totalRounds = Math.ceil(Math.log2(people.length));
  const deck = shuffle<TimeChallenge>(['elenco', 'gringo', 'craque', 'artilheiro', 'escalacao'], deps.rng);
  // A ponte fica para a final: com dois clubes grandes sempre há resposta, e o duelo é direto.
  state.deck = deck;
  state.round = -1;
  const draw = shuffle(people, deps.rng);
  return [
    text(`🏆 *Desafio dos Times!* ${people.length} pessoas, mata-mata.\n\n*O sorteio:*\n${draw.map((j) => `• ${label(state, j)}`).join('\n')}\n\nVocê joga sempre com o *seu* clube.`),
    ...openPhase(state, deps),
  ];
}

const aliveOf = (s: DesafioTimesParty) => (s.history.length ? s.history[s.history.length - 1].ties.map((t) => t.winner!) : s.players.map((p) => p.jid));

/** Confrontos da fase: sobras passam direto até fechar 8, 4 ou 2 (o sorteio decide quem). */
function drawTies(s: DesafioTimesParty, alive: string[], rng: () => number): TimeTie[] {
  const order = shuffle(alive, rng);
  const size = 2 ** Math.ceil(Math.log2(order.length));
  const byes = size - order.length;
  const ties: TimeTie[] = order.slice(0, byes).map((a) => ({ a, b: null, winner: a, how: 'passou direto no sorteio' }));
  const rest = order.slice(byes);
  for (let i = 0; i < rest.length; i += 2) ties.push({ a: rest[i], b: rest[i + 1], winner: null, how: '' });
  return ties;
}

export function openPhase(state: DesafioTimesParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.golden = false;
  state.entries = {};
  state.warned = [];
  const alive = aliveOf(state);
  state.ties = drawTies(state, alive, deps.rng);
  const final = alive.length === 2;
  // Ponte só na final, e só se nenhum dos dois for de pote pequeno (aí pode não existir resposta conhecida).
  const bridge = final && alive.every((j) => potOf(state.clubs[j]) === 1);
  state.challenge = bridge ? 'ponte' : state.deck[state.round % state.deck.length];
  state.openedAt = deps.now.getTime();
  const seconds = DT_SECONDS[state.challenge];
  const ties = state.ties.map((t) => (t.b ? `⚔️ ${label(state, t.a)} x ${label(state, t.b)}` : `🎟️ ${label(state, t.a)} passa direto`));
  return [text(`*${PHASE(alive.length)}*\n${ties.join('\n')}\n\n${challengeText(state.challenge)}\nMande os nomes aqui, um por mensagem. ${seconds}s.`), schedule(state, seconds, state.openedAt, 'dt')];
}

/** O jogador serve para esta pessoa neste desafio? > 0 = sim (o valor desempata craque e artilheiro). */
export function timeScore(state: DesafioTimesParty, jid: string, r: PlayerRecord): number {
  const mine = clubOf(state, jid);
  if (!playedForClub(mine, r.clubs)) return 0;
  if (state.golden) return 1;
  const have = state.entries[jid]?.names ?? [];
  switch (state.challenge) {
    case 'ponte': {
      const rival = rivalOf(tieOf(state, jid)!, jid);
      return rival && playedForClub(clubOf(state, rival), r.clubs) ? 1 : 0;
    }
    case 'gringo':
      return r.nationality && !isFromNation(BRAZIL, r.nationality) ? 1 : 0;
    case 'craque':
      return Math.max(1, r.sitelinks);
    case 'artilheiro':
      return Math.max(1, statOf(r, 'careerGoals') ?? 0);
    case 'escalacao':
      return LINES.some((l) => r.positions.includes(l) && !have.some((h) => h.slot === l)) ? 1 : 0;
    default:
      return 1;
  }
}

export async function desafioAnswer(state: DesafioTimesParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> {
  const raw = msg.text.trim();
  const tie = tieOf(state, player.jid);
  if (state.intermission || !tie || !tie.b || tie.winner || !looksLikePlayerName(raw)) return [];
  const who = firstName(player.name);
  const club = clubOf(state, player.jid);
  let found;
  try {
    found = await findForRule(deps, raw, (r) => timeScore(state, player.jid, r), { kind: 'club', teamId: club.id });
  } catch (error) {
    console.error('desafio dos times: consulta falhou', error);
    return [text(`*${who}*, a consulta falhou. Manda de novo.`)];
  }
  if (!found) return [react(msg, '❓')];
  const { record } = found;
  if (!found.score) return [react(msg, '❌')];
  const key = normalize(record.name);
  const used = (state.used[player.jid] ??= []);
  if (used.includes(key)) return [text(`*${who}*, ${record.name} você já usou. Manda outro.`)];
  used.push(key);
  player.missed = 0;
  const entry = (state.entries[player.jid] ??= { names: [] });
  const challenge = state.challenge!;
  const slot = challenge === 'escalacao' && !state.golden ? LINES.find((l) => record.positions.includes(l) && !entry.names.some((h) => h.slot === l)) : undefined;
  const value = challenge === 'artilheiro' && !state.golden ? (statOf(record, 'careerGoals') ?? 0) : found.score;
  const before = Math.max(-1, ...entry.names.map((n) => n.value));
  entry.names.push({ key, name: record.name, value, slot });

  const seconds = Math.max(1, Math.round((deps.now.getTime() - state.openedAt) / 1000));
  if (state.golden) {
    win(tie, player.jid, `${record.name} na morte súbita`);
    return advance(state, deps, save, [react(msg, '⚡')]);
  }
  if (byValue(challenge)) {
    const note = challenge === 'artilheiro' && !value ? `Não tenho os gols de *${record.name}* na base: por enquanto conta zero.` : null;
    return save([react(msg, value > before ? '✅' : '➖'), ...(note ? [text(note)] : [])]);
  }
  if (entry.names.length >= goalOf(challenge, club.id)) {
    win(tie, player.jid, `${entry.names.map((n) => n.name).join(', ')} em ${seconds}s`);
    return advance(state, deps, save, [react(msg, '🏁')]);
  }
  const missing = challenge === 'escalacao' ? LINES.filter((l) => !entry.names.some((n) => n.slot === l)).map((l) => LINE_NAME[l]) : [];
  return save([react(msg, '✅'), ...(missing.length ? [text(`*${who}*: ${record.name} (${LINE_NAME[slot!]}). Falta: ${missing.join(', ')}.`)] : [])]);
}

function win(tie: TimeTie, jid: string, how: string): void {
  tie.winner = jid;
  tie.how = how;
}

function advance(state: DesafioTimesParty, deps: PartyDeps, save: Save, out: Outgoing[]): Promise<Outgoing[]> {
  return save(state.ties.every((t) => t.winner) ? [...out, ...closePhase(state, deps)] : out);
}

/** Tempo da fase: decide pelo que cada um fez; quem ficou igual vai para a morte súbita. */
export function desafioTimeout(state: DesafioTimesParty, deps: PartyDeps): Outgoing[] {
  const open = state.ties.filter((t) => !t.winner);
  if (state.golden) {
    for (const t of open) win(t, deps.rng() < 0.5 ? t.a : t.b!, 'na moedinha: ninguém respondeu na morte súbita');
    return closePhase(state, deps);
  }
  const challenge = state.challenge!;
  for (const t of open) {
    const done = (jid: string) => {
      const names = state.entries[jid]?.names ?? [];
      return byValue(challenge) ? Math.max(0, ...names.map((n) => n.value)) : names.length / goalOf(challenge, state.clubs[jid]);
    };
    const [a, b] = [done(t.a), done(t.b!)];
    if (a === b) continue;
    const jid = a > b ? t.a : t.b!;
    const best = [...state.entries[jid].names].sort((x, y) => y.value - x.value)[0];
    win(t, jid, challenge === 'artilheiro' ? `${best.name}, ${best.value} gols` : challenge === 'craque' ? `${best.name}, o mais famoso` : `chegou mais perto da meta (${state.entries[jid].names.map((n) => n.name).join(', ')})`);
  }
  const left = state.ties.filter((t) => !t.winner);
  if (!left.length) return closePhase(state, deps);
  state.golden = true;
  state.entries = {};
  state.warned = [];
  return [
    text(`⚡ *MORTE SÚBITA*: ${left.map((t) => `${label(state, t.a)} x ${label(state, t.b!)}`).join(' · ')}\nO primeiro de cada confronto a citar *qualquer jogador do seu clube* (que ainda não usou) passa. ${DT_GOLDEN_SECONDS}s.`),
    schedule(state, DT_GOLDEN_SECONDS, deps.now.getTime(), 'dt'),
  ];
}

function closePhase(state: DesafioTimesParty, deps: PartyDeps): Outgoing[] {
  state.deadline = null;
  state.timerToken = null;
  state.history.push({ challenge: state.challenge!, ties: structuredClone(state.ties) });
  if (state.ties.length === 1) return champion(state, deps);
  return [desafioBoard(state), ...pauseBeforeNext(state, deps)];
}

/** O clube menor que foi mais longe. */
export function zebraOf(state: DesafioTimesParty): string | null {
  const depth = (jid: string) => state.history.filter((h) => h.ties.some((t) => t.winner === jid && t.b)).length;
  const small = state.players.map((p) => p.jid).filter((j) => potOf(state.clubs[j]) === 3 && depth(j) > 0);
  return small.sort((a, b) => depth(b) - depth(a))[0] ?? null;
}

function champion(state: DesafioTimesParty, deps: PartyDeps): Outgoing[] {
  const nowMs = deps.now.getTime();
  const give = (jid: string | null, n: number) => {
    const p = state.players.find((x) => x.jid === jid);
    if (p) award(p, n, nowMs);
  };
  const final = state.ties[0];
  const first = final.winner!;
  const second = rivalOf(final, first);
  const semi = state.history[state.history.length - 2]?.ties ?? [];
  for (const t of semi) if (t.b) give(rivalOf(t, t.winner!), DT_POINTS.semi);
  give(second, DT_POINTS.vice);
  give(first, DT_POINTS.champion);
  const zebra = zebraOf(state);
  return [
    desafioBoard(state),
    ...finishByScore(
      state,
      `🏆 *${nameOf(state, first)}* é campeão com o *${clubOf(state, first).name}*! (${final.how})${zebra ? `\n🦓 A zebra: ${label(state, zebra)}, o menor clube que foi mais longe.` : ''}`,
      'abrir desafio dos times',
    ),
  ];
}

export function finishDesafioTimes(state: DesafioTimesParty, reason: string): Outgoing[] {
  return finishByScore(state, reason, 'abrir desafio dos times');
}

/** A chave: a última fase fechada (ou a atual). */
export function desafioBoard(state: DesafioTimesParty): Outgoing {
  const last = state.history[state.history.length - 1];
  const ties = last?.ties ?? state.ties;
  const alive = ties.reduce((n, t) => n + (t.b ? 2 : 1), 0);
  const over = Boolean(last) && ties.length === 1;
  return {
    type: 'image',
    image: {
      kind: 'cartaz',
      tag: 'Desafio dos Times',
      title: over ? 'O campeão' : last ? 'Quem passou' : 'O chaveamento',
      subtitle: `${PHASE(alive).toLowerCase()} · ${state.players.length} clubes no sorteio`,
      accent: over ? 'gold' : 'lime',
      rows: ties.map((t) =>
        t.winner
          ? { mark: over ? '1' : '✓', head: `${nameOf(state, t.winner)} · ${clubOf(state, t.winner).name}`, note: t.b ? `tirou ${nameOf(state, rivalOf(t, t.winner)!)} (${clubOf(state, rivalOf(t, t.winner)!).name}): ${t.how}` : t.how, highlight: over }
          : { mark: 'x', head: `${nameOf(state, t.a)} x ${nameOf(state, t.b!)}`, note: `${clubOf(state, t.a).name} x ${clubOf(state, t.b!).name}` },
      ),
      footer: over ? 'Revanche: abrir desafio dos times' : 'A próxima fase já vem',
    },
  };
}
