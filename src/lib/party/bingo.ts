import { getTeam } from '../game/teams';
import { firstName, normalize } from '../game/text';
import type { BingoBall, BingoParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import type { PlayerRecord } from '../players/types';
import { BASE_LOADING, pickFresh, playedInBrazil } from './basegames';
import { PARTY_CONFIG, PartyDeps, Save, activePlayers, award, finishByScore, react, schedule, shuffle, text, warnOnce } from './common';
import { TITLE_KEYS } from './grade';
import { criterionLabel, criterionMiss, featuresOf, parseCriterion, satisfies, type Features } from './gridCriteria';

/**
 * Bingo de Craques (plano 56). Cada um recebe no privado uma cartela 4x4 com
 * 16 critérios (clube, seleção, liga, título, posição, década de nascimento).
 * O bot "canta" um craque por vez no grupo; cada um marca, no privado, a casa
 * em que ele cabe (*B3*). Uma pedra, uma casa. Coringa (1 por partida): marca
 * a pedra em todas as casas abertas em que ela cabe. Prêmios por etapa, como
 * no bingo de salão: 1ª linha, 2 linhas e cartela cheia.
 *
 * As cartelas saem do próprio globo (cada casa tem de 2 a 6 craques que
 * cabem nela) e passam por uma simulação: todas têm mais ou menos a mesma
 * chance de fechar a primeira linha.
 */

export const BINGO_ROWS = ['A', 'B', 'C', 'D'];
export const BINGO_CELLS = 16;
export const BINGO_BALLS = PARTY_CONFIG.bingo.rounds ?? 20;
export const BINGO_SECONDS = PARTY_CONFIG.bingo.seconds;
/** Reta final: a partir desta pedra (1-based), o tempo cai. */
export const BINGO_FAST_FROM = 13;
export const BINGO_FAST_SECONDS = 15;
export const BINGO_POINTS = { mark: 1, error: 1, linha: 5, duas: 5, cheia: 10 };

export const BINGO_RULES = [
  'Cada um recebe no *privado do bot* uma cartela 4x4 com 16 casas: clube, seleção, liga, título, posição ou década de nascimento.',
  `O bot canta um craque por vez no grupo. Em ${BINGO_SECONDS}s, mande no *privado* a casa em que ele cabe: *B3*. Uma pedra, uma casa. Nenhuma serve? *passo*.`,
  '*coringa* (1 por partida): marca a pedra em todas as casas abertas em que ela cabe.',
  `Casa certa: +${BINGO_POINTS.mark}. Casa errada: −${BINGO_POINTS.error} (a casa continua aberta).`,
  `Prêmios: 1ª linha (reta ou diagonal) +${BINGO_POINTS.linha} · 2 linhas +${BINGO_POINTS.duas} · cartela cheia +${BINGO_POINTS.cheia}. Quem fechar na mesma pedra também leva o prêmio inteiro.`,
  `O globo tem ${BINGO_BALLS * 2} craques e só ${BINGO_BALLS} saem. Da ${BINGO_FAST_FROM}ª pedra em diante, ${BINGO_FAST_SECONDS}s por pedra. *cartela* mostra a sua de novo.`,
];

export const BINGO_LINES: number[][] = [
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
  [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
  [0, 5, 10, 15], [3, 6, 9, 12],
];

export function newBingo(pack: BingoParty['pack']): Pick<BingoParty, 'game' | 'pack' | 'balls' | 'call' | 'cards' | 'marks' | 'errors' | 'joker' | 'placed' | 'hits' | 'misses' | 'prizes' | 'closed'> {
  return { game: 'bingo', pack, balls: [], call: -1, cards: {}, marks: {}, errors: {}, joker: [], placed: [], hits: 0, misses: 0, prizes: {}, closed: false };
}

export const cellName = (i: number) => `${BINGO_ROWS[Math.floor(i / 4)]}${(i % 4) + 1}`;

/** "B3", "b 3", "3b" → índice da casa (0..15). */
export function parseCell(raw: string): number | null {
  const t = normalize(raw).replace(/\s+/g, '');
  const m = t.match(/^([a-d])([1-4])$/) ?? t.match(/^([1-4])([a-d])$/);
  if (!m) return null;
  const [letter, digit] = /^[a-d]$/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]];
  return BINGO_ROWS.indexOf(letter.toUpperCase()) * 4 + Number(digit) - 1;
}

// ---------- Globo e cartelas ----------

const GROUP_CAP: Record<string, number> = { club: 7, nation: 4, league: 3, title: 3, extra: 1 };
/**
 * O globo tem o dobro de craques das pedras cantadas (como no bingo de
 * verdade, nem todo número sai): assim a 1ª linha não sai cedo demais.
 */
export const BINGO_DECK = BINGO_BALLS * 2;
/**
 * Quantos craques do globo podem caber numa casa: [clube/seleção/liga/título,
 * posição/década]. Tenta o mais difícil primeiro e afrouxa se a base não der.
 */
const COVER_TIERS: Array<[number, number]> = [[4, 5], [5, 6], [6, 8]];
const groupOf = (crit: string) => {
  const kind = crit.slice(0, crit.indexOf(':'));
  return kind === 'position' || kind === 'decade' ? 'extra' : kind;
};

/** Critérios que a ficha cumpre e que servem para o bingo (clubes conhecidos, sem "liga do pacote"). */
export function bingoCriteria(f: Features): string[] {
  const out: string[] = [];
  for (const id of f.clubs) if ((getTeam(id)?.tier ?? 3) <= 2) out.push(`club:${id}`);
  if (f.nation) out.push(`nation:${f.nation}`);
  for (const id of f.leagues) out.push(`league:${id}`);
  for (const id of f.titles) out.push(`title:${id}`);
  for (const p of f.positions ?? []) out.push(`position:${p}`);
  if (f.decade) out.push(`decade:${f.decade}`);
  return out;
}

/** Emparelhamento casa → craque (todas as casas com craques diferentes): a cartela cheia é possível. */
function fullMatching(card: string[], fits: Set<string>[]): boolean {
  const owner = new Array<number>(fits.length).fill(-1);
  const tryCell = (c: number, seen: boolean[]): boolean => {
    for (let b = 0; b < fits.length; b++) {
      if (seen[b] || !fits[b].has(card[c])) continue;
      seen[b] = true;
      if (owner[b] === -1 || tryCell(owner[b], seen)) {
        owner[b] = c;
        return true;
      }
    }
    return false;
  };
  return card.every((_, c) => tryCell(c, new Array<boolean>(fits.length).fill(false)));
}

/**
 * Joga a cartela com uma ordem de pedras, marcando como um jogador atento
 * (a casa que deixa uma linha mais perto; empate: a casa mais rara). Devolve
 * em que pedra (1-based) fecha a primeira linha (ou pedras + 1).
 */
export function simulateLine(card: string[], fits: Set<string>[], order: number[], coverage: Map<string, number>): number {
  const marked = new Array<boolean>(card.length).fill(false);
  for (let k = 0; k < order.length; k++) {
    const ball = fits[order[k]];
    let best = -1;
    let bestScore = -Infinity;
    for (let c = 0; c < card.length; c++) {
      if (marked[c] || !ball.has(card[c])) continue;
      const near = Math.max(...BINGO_LINES.filter((l) => l.includes(c)).map((l) => l.filter((x) => marked[x]).length));
      const score = near * 100 - (coverage.get(card[c]) ?? 0);
      if (score > bestScore) {
        bestScore = score;
        best = c;
      }
    }
    if (best === -1) continue;
    marked[best] = true;
    if (BINGO_LINES.some((l) => l.every((x) => marked[x]))) return k + 1;
  }
  return order.length + 1;
}

export interface BingoSetup {
  balls: BingoBall[];
  cards: string[][];
  /** Pedra média da 1ª linha de cada cartela (simulação). */
  expected: number[];
}

/**
 * Monta o globo (os primeiros craques do pool que tenham ficha rica) e uma
 * cartela por pessoa. Devolve null se o pool não der cartelas boas.
 */
export function buildBingo(pool: PlayerRecord[], people: number, rng: () => number, balls = BINGO_BALLS, deckSize = balls * 2): BingoSetup | null {
  const seen = new Set<string>();
  const rich: Array<{ record: PlayerRecord; crits: string[] }> = [];
  for (const record of pool) {
    if (seen.has(record.id)) continue;
    seen.add(record.id);
    const crits = bingoCriteria(featuresOf(record));
    if (crits.length >= 4) rich.push({ record, crits });
  }
  if (rich.length < deckSize) return null;
  for (let attempt = 0; attempt < 12; attempt++) {
    const [maxCover, maxExtra] = COVER_TIERS[Math.min(COVER_TIERS.length - 1, Math.floor(attempt / 4))];
    const deck = attempt === 0 ? rich.slice(0, deckSize) : shuffle(rich, rng).slice(0, deckSize);
    const fits = deck.map((d) => new Set(d.crits));
    const coverage = new Map<string, number>();
    for (const f of fits) for (const c of f) coverage.set(c, (coverage.get(c) ?? 0) + 1);
    const candidates = [...coverage.entries()]
      .filter(([c, n]) => n >= 2 && n <= (groupOf(c) === 'extra' ? maxExtra : maxCover))
      .map(([c]) => c);
    if (candidates.length < BINGO_CELLS + 4) continue;
    const makeCard = (): string[] | null => {
      for (let t = 0; t < 30; t++) {
        const used: Record<string, number> = {};
        const card: string[] = [];
        for (const c of shuffle(candidates, rng)) {
          const g = groupOf(c);
          if ((used[g] ?? 0) >= GROUP_CAP[g]) continue;
          used[g] = (used[g] ?? 0) + 1;
          card.push(c);
          if (card.length === BINGO_CELLS) break;
        }
        if (card.length === BINGO_CELLS && fullMatching(card, fits)) return card;
      }
      return null;
    };
    const orders = Array.from({ length: 40 }, () => shuffle(deck.map((_, i) => i), rng));
    const pool2: Array<{ card: string[]; mean: number; key: string }> = [];
    const want = Math.max(24, people * 4);
    for (let i = 0; i < want * 2 && pool2.length < want; i++) {
      const card = makeCard();
      if (!card) continue;
      const key = [...card].sort().join('|');
      if (pool2.some((p) => p.key === key)) continue;
      const mean = orders.reduce((acc, o) => acc + simulateLine(card, fits, o.slice(0, balls), coverage), 0) / orders.length;
      pool2.push({ card, mean, key });
    }
    if (pool2.length < people) continue;
    const sorted = [...pool2].sort((a, b) => a.mean - b.mean);
    const median = sorted[Math.floor(sorted.length / 2)].mean;
    const chosen = [...pool2].sort((a, b) => Math.abs(a.mean - median) - Math.abs(b.mean - median)).slice(0, people);
    // A ordem do globo é sorteada à parte (não depende das cartelas).
    return {
      balls: shuffle(deck, rng).slice(0, balls).map((d) => ({ id: d.record.id, name: d.record.name, fits: d.crits })),
      cards: shuffle(chosen, rng).map((c) => c.card),
      expected: chosen.map((c) => c.mean),
    };
  }
  return null;
}

// ---------- Partida ----------

const nameOf = (state: BingoParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
const marksOf = (state: BingoParty, jid: string) => state.marks[jid] ?? [];
const markedCount = (state: BingoParty, jid: string) => marksOf(state, jid).filter((m) => m !== null).length;
export const linesOf = (marks: Array<number | null>) => BINGO_LINES.filter((l) => l.every((c) => marks[c] !== null && marks[c] !== undefined)).length;
const ballFits = (state: BingoParty, ball: number, crit: string) => state.balls[ball]?.fits.includes(crit) ?? false;

/** Falta uma casa para o próximo prêmio? */
function nearPrize(state: BingoParty, jid: string): boolean {
  const marks = marksOf(state, jid);
  const lines = linesOf(marks);
  const almost = BINGO_LINES.some((l) => l.filter((c) => marks[c] !== null).length === 3);
  if (!state.prizes.linha) return lines === 0 && almost;
  if (!state.prizes.duas) return lines === 1 && almost;
  return markedCount(state, jid) === BINGO_CELLS - 1;
}

/** Mini cartela em texto (no privado, depois de cada marcação). */
export function miniCard(state: BingoParty, jid: string): string {
  const marks = marksOf(state, jid);
  return BINGO_ROWS.map((r, i) => `${r} ${[0, 1, 2, 3].map((c) => (marks[i * 4 + c] !== null ? '🟩' : '⬜')).join('')}`).join('\n');
}

export function cardImage(state: BingoParty, jid: string, title: string, win = false): Extract<Outgoing, { type: 'image' }>['image'] {
  const card = state.cards[jid] ?? [];
  const marks = marksOf(state, jid);
  const joker = state.joker.includes(jid) ? 'Coringa: usado' : 'Coringa: disponível';
  const err = state.errors[jid] ?? 0;
  return {
    kind: 'bingoCard',
    title,
    subtitle: `${nameOf(state, jid)} · ${markedCount(state, jid)}/16 · ${linesOf(marks)} ${linesOf(marks) === 1 ? 'linha' : 'linhas'}`,
    cells: card.map((crit, i) => {
      const label = criterionLabel(parseCriterion(crit, 'club'));
      const m = marks[i];
      return { name: label.name, sub: `${cellName(i)} · ${label.sub}`, mark: m !== null && m !== undefined ? state.balls[m]?.name ?? '✓' : null };
    }),
    footer: win ? 'BINGO!' : `${joker} · ${err} ${err === 1 ? 'erro' : 'erros'} · mande no privado: B3`,
    win,
  };
}

const packLabel = (pack: BingoParty['pack']) => (pack === 'brasil' ? ' (pacote Brasil)' : pack === 'gringa' ? ' (pacote gringa)' : '');

function eligible(record: PlayerRecord, pack: BingoParty['pack']): boolean {
  if (pack === 'brasil') return playedInBrazil(record);
  if (pack === 'gringa') {
    const leagues = featuresOf(record).leagues;
    return ['premier', 'laliga', 'seriea', 'bundesliga', 'ligue1'].some((l) => leagues.has(l));
  }
  return true;
}

export async function startBingo(state: BingoParty, deps: PartyDeps): Promise<Outgoing[]> {
  const [sample, champions] = await Promise.all([
    deps.store.samplePlayers({ minSitelinks: 25, minClubs: 2, limit: 3000 }),
    deps.store.findPlayers(TITLE_KEYS, 3000),
  ]);
  const byId = new Map<string, PlayerRecord>();
  for (const r of [...sample, ...champions]) if (r.sitelinks >= 25 && r.clubs.length >= 2 && eligible(r, state.pack)) byId.set(r.id, r);
  // Os mais conhecidos primeiro; o que o grupo ainda não viu tem a vez.
  const famous = [...byId.values()].sort((a, b) => b.sitelinks - a.sitelinks).slice(0, 400);
  let setup: BingoSetup | null = null;
  for (const size of [BINGO_DECK * 2, BINGO_DECK * 4]) {
    const pool = pickFresh(famous.map((record) => ({ record })), size, deps).map((i) => i.record);
    setup = buildBingo(shuffle(pool, deps.rng), state.players.length, deps.rng);
    if (setup) break;
  }
  if (!setup) {
    state.status = 'CANCELLED';
    return [text(BASE_LOADING)];
  }
  state.balls = setup.balls;
  state.cards = Object.fromEntries(state.players.map((p, i) => [p.jid, setup!.cards[i]]));
  state.marks = Object.fromEntries(state.players.map((p) => [p.jid, Array<number | null>(BINGO_CELLS).fill(null)]));
  state.errors = Object.fromEntries(state.players.map((p) => [p.jid, 0]));
  state.status = 'PLAYING';
  state.call = -1;
  const dms = state.players.map(
    (p): Outgoing => ({
      type: 'dm',
      to: p.jid,
      name: p.name,
      text: `🎱 *Bingo de Craques*: a sua cartela.\nA cada pedra cantada no grupo, mande *aqui* a casa em que o craque cabe: *B3*. Nenhuma serve? *passo*. *coringa* marca todas as casas em que ele cabe (1 vez).`,
      image: cardImage(state, p.jid, 'SUA CARTELA'),
      failNote: `${firstName(p.name)}, não consegui te mandar a cartela no privado. Mande *oi* no privado do bot e depois *cartela*.`,
    }),
  );
  return [
    text(
      `🎱 *Bingo de Craques*${packLabel(state.pack)} valendo! ${state.players.length} cartelas, ${BINGO_BALLS} pedras (de ${BINGO_DECK} no globo).\n` +
        `As cartelas foram para o *privado*. A cada pedra, marque lá a casa em que o craque cabe (*B3*).\n` +
        `Prêmios: 1ª linha +${BINGO_POINTS.linha} · 2 linhas +${BINGO_POINTS.duas} · cartela cheia +${BINGO_POINTS.cheia}.`,
    ),
    ...dms,
    ...openBall(state, deps, ''),
  ];
}

function ballSeconds(state: BingoParty): number {
  return state.call + 1 >= BINGO_FAST_FROM ? BINGO_FAST_SECONDS : BINGO_SECONDS;
}

function leaders(state: BingoParty): Array<{ name: string; marks: number; near: boolean }> {
  return [...state.players]
    .sort((a, b) => markedCount(state, b.jid) - markedCount(state, a.jid) || b.score - a.score)
    .slice(0, 6)
    .map((p) => ({ name: firstName(p.name), marks: markedCount(state, p.jid), near: nearPrize(state, p.jid) }));
}

export function openBall(state: BingoParty, deps: PartyDeps, summary: string): Outgoing[] {
  state.call += 1;
  state.placed = [];
  state.hits = 0;
  state.misses = 0;
  state.closed = false;
  state.warned = [];
  const ball = state.balls[state.call];
  const seconds = ballSeconds(state);
  const fast = state.call + 1 === BINGO_FAST_FROM ? `\n⚡ *Reta final*: agora são ${BINGO_FAST_SECONDS}s por pedra.` : '';
  return [
    {
      type: 'image',
      image: {
        kind: 'bingoBall',
        number: state.call + 1,
        total: state.balls.length,
        name: ball.name,
        footer: `Marque no privado: B3 · ${seconds}s`,
        leaders: leaders(state),
        recent: state.balls.slice(Math.max(0, state.call - 8), state.call).map((b) => b.name).reverse(),
      },
      caption: [summary, `🎱 *Pedra ${state.call + 1}/${state.balls.length}: ${ball.name.toUpperCase()}*`, `Marque no *privado do bot* (${seconds}s).${fast}`].filter(Boolean).join('\n\n'),
    },
    schedule(state, seconds, deps.now.getTime(), 'bg'),
  ];
}

const CARD_WORDS = ['oi', 'ola', 'oi bot', 'cartela', 'minha cartela', 'carta', 'minha carta'];
const PASS_WORDS = ['passo', 'passar', 'pulo', 'pular', 'nenhuma', 'nao cabe'];

/**
 * Mensagem no privado de quem está no bingo. out: o que responder no privado;
 * changed: salvar; all: todos os ativos já marcaram (a pedra fecha já).
 */
export function bingoPrivate(state: BingoParty, jid: string, raw: string, nowMs: number): { out: Outgoing[]; changed: boolean; all: boolean } {
  const norm = normalize(raw).trim();
  const reply = (t: string, changed = false, all = false) => ({ out: [text(t)], changed, all });
  if (!state.cards[jid]) return reply('Você não está nesta partida de bingo.');
  if (CARD_WORDS.includes(norm)) {
    return { out: [{ type: 'image', image: cardImage(state, jid, 'SUA CARTELA'), caption: 'Sua cartela. Marque a pedra cantada no grupo: *B3*.' }], changed: false, all: false };
  }
  const cell = parseCell(raw);
  const joker = norm === 'coringa';
  const pass = PASS_WORDS.includes(norm);
  if (cell === null && !joker && !pass) return reply('Mande a casa (*B3*), *passo*, *coringa* ou *cartela*.');
  if (state.status !== 'PLAYING' || state.closed || state.call < 0) return reply('Espere a próxima pedra no grupo.');
  if (state.placed.includes(jid)) return reply('Você já jogou nesta pedra. Espere a próxima.');
  const ball = state.balls[state.call];
  const player = state.players.find((p) => p.jid === jid)!;
  const marks = state.marks[jid];
  const card = state.cards[jid];
  const done = () => {
    player.missed = 0;
    state.placed.push(jid);
    const all = activePlayers(state).every((p) => state.placed.includes(p.jid));
    return all;
  };
  if (pass) {
    const all = done();
    return reply(`👌 Passou a pedra ${state.call + 1} (${ball.name}).`, true, all);
  }
  if (joker) {
    if (state.joker.includes(jid)) return reply('Você já usou o coringa nesta partida.');
    const open = card.map((_, i) => i).filter((i) => marks[i] === null && ballFits(state, state.call, card[i]));
    if (!open.length) return reply(`${ball.name} não cabe em nenhuma casa aberta da sua cartela. O coringa continua com você.`);
    for (const i of open) marks[i] = state.call;
    state.joker.push(jid);
    award(player, open.length * BINGO_POINTS.mark, nowMs);
    state.hits += 1;
    const all = done();
    return reply(`🃏 Coringa! ${ball.name} marcou ${open.map(cellName).join(', ')} (+${open.length}).\n\n${miniCard(state, jid)}`, true, all);
  }
  const i = cell!;
  if (marks[i] !== null) return reply(`A casa ${cellName(i)} já está marcada (${state.balls[marks[i]!]?.name}). Escolha outra.`);
  const crit = card[i];
  if (!ballFits(state, state.call, crit)) {
    state.errors[jid] = (state.errors[jid] ?? 0) + 1;
    player.score -= BINGO_POINTS.error;
    state.misses += 1;
    const all = done();
    return reply(`❌ ${ball.name} ${criterionMiss(parseCriterion(crit, 'club'))}. A casa ${cellName(i)} continua aberta (−${BINGO_POINTS.error}).`, true, all);
  }
  marks[i] = state.call;
  award(player, BINGO_POINTS.mark, nowMs);
  state.hits += 1;
  const all = done();
  const label = criterionLabel(parseCriterion(crit, 'club')).name;
  const near = nearPrize(state, jid) ? '\n👀 Você está *por uma*!' : '';
  return reply(`✅ ${cellName(i)} marcada: ${ball.name} (${label}).${near}\n\n${miniCard(state, jid)}`, true, all);
}

/** No grupo: a marcação é no privado (aqui todo mundo vê). "cartela" manda a cartela no privado. */
export function bingoAnswer(state: BingoParty, player: PartyPlayer, msg: IncomingMessage, _deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  const norm = normalize(msg.text).trim();
  if (CARD_WORDS.slice(3).includes(norm)) {
    return save([react(msg, '📩'), { type: 'dm', to: player.jid, name: player.name, text: 'Sua cartela:', image: cardImage(state, player.jid, 'SUA CARTELA') }]);
  }
  if ((parseCell(msg.text) !== null || norm === 'coringa') && !state.closed) {
    return warnOnce(state, player.jid, `*${firstName(player.name)}*, a marcação é no *privado do bot* (aqui todo mundo vê a sua cartela!).`, save);
  }
  return [];
}

/** Fecha a pedra: confere prêmios; se acabou, fim; senão, a próxima pedra. */
export function closeBall(state: BingoParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed || state.call < 0) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  const nowMs = deps.now.getTime();
  for (const p of state.players) if (!state.placed.includes(p.jid)) p.missed += 1;
  const n = state.call + 1;
  const out: Outgoing[] = [];
  const won: string[] = [];
  const give = (stage: 'linha' | 'duas' | 'cheia', jids: string[], pts: number, label: string) => {
    if (!jids.length || state.prizes[stage]) return;
    state.prizes[stage] = { jids, call: n };
    for (const jid of jids) {
      const p = state.players.find((x) => x.jid === jid);
      if (p) award(p, pts, nowMs);
    }
    won.push(`${label}: ${jids.map((j) => `*${nameOf(state, j)}*`).join(' e ')} (+${pts})`);
    out.push({
      type: 'image',
      image: cardImage(state, jids[0], stage === 'cheia' ? 'CARTELA CHEIA!' : stage === 'duas' ? 'DUAS LINHAS!' : 'BINGO!', true),
      caption: `🎉 *${stage === 'cheia' ? 'CARTELA CHEIA' : stage === 'duas' ? 'DUAS LINHAS' : 'BINGO'}!* ${jids.map((j) => `*${nameOf(state, j)}*`).join(' e ')} na pedra ${n} (+${pts}${jids.length > 1 ? ' cada' : ''}).`,
    });
  };
  const jids = state.players.map((p) => p.jid);
  give('linha', jids.filter((j) => linesOf(marksOf(state, j)) >= 1), BINGO_POINTS.linha, '1ª linha');
  give('duas', jids.filter((j) => linesOf(marksOf(state, j)) >= 2), BINGO_POINTS.duas, '2 linhas');
  give('cheia', jids.filter((j) => markedCount(state, j) === BINGO_CELLS), BINGO_POINTS.cheia, 'Cartela cheia');
  if (state.prizes.cheia || n >= state.balls.length) {
    return [...out, ...finishBingo(state, [reason, state.prizes.cheia ? '' : 'Acabaram as pedras.'].filter(Boolean).join(' '))];
  }
  const near = state.players.filter((p) => nearPrize(state, p.jid)).map((p) => firstName(p.name));
  const stageName = !state.prizes.linha ? 'da linha' : !state.prizes.duas ? 'das 2 linhas' : 'da cartela cheia';
  const summary = [
    `${reason} Pedra ${n} (${state.balls[state.call].name}): ✅ ${state.hits} marcaram${state.misses ? `, ❌ ${state.misses} ${state.misses === 1 ? 'errou' : 'erraram'}` : ''}.`,
    near.length ? `👀 ${near.slice(0, 5).join(', ')} ${near.length === 1 ? 'está' : 'estão'} por uma ${stageName}!` : '',
  ]
    .filter(Boolean)
    .join('\n');
  return [...out, ...openBall(state, deps, summary.trim())];
}

export const bingoTimeout = (state: BingoParty, deps: PartyDeps) => closeBall(state, deps, '⏱️');
export const skipBingo = (state: BingoParty, deps: PartyDeps) => closeBall(state, deps, 'Pedra encerrada pelo anfitrião.');

export function finishBingo(state: BingoParty, reason: string): Outgoing[] {
  const prizeLine = (['linha', 'duas', 'cheia'] as const)
    .filter((s) => state.prizes[s])
    .map((s) => `${s === 'linha' ? '1ª linha' : s === 'duas' ? '2 linhas' : 'Cartela cheia'}: ${state.prizes[s]!.jids.map((j) => nameOf(state, j)).join(' e ')} (pedra ${state.prizes[s]!.call})`)
    .join('\n');
  const done = finishByScore(state, [reason, prizeLine ? `🎱 Prêmios:\n${prizeLine}` : 'Ninguém fechou linha desta vez.'].filter(Boolean).join('\n\n'), 'abrir bingo');
  const top = [...state.players].sort((a, b) => b.score - a.score)[0];
  const best: Outgoing[] = top && state.cards[top.jid] && state.call >= 0 ? [{ type: 'image', image: cardImage(state, top.jid, 'A CARTELA CAMPEÃ', Boolean(state.prizes.linha)), caption: `A cartela de *${top.name}*.` }] : [];
  return [...best, ...done];
}
