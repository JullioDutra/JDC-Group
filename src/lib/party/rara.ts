import { firstName, normalize } from '../game/text';
import type { IncomingMessage, Outgoing, PartyPlayer, RaraAnswer, RaraParty } from '../game/types';
import type { PlayerRecord } from '../players/types';
import { BASE_LOADING, findForRule } from './basegames';
import { PARTY_CONFIG, PartyDeps, Save, activePlayers, award, finishByScore, pauseBeforeNext, schedule, shuffle, text } from './common';
import type { TitleId } from './content/titles';
import { TITLE_KEYS, buildGrid, lookupContext, titleByAi } from './grade';
import { criterionLabel, criterionMiss, featuresOf, parseCriterion, satisfies } from './gridCriteria';

/**
 * Grade Rara (plano 56): o grupo todo joga a mesma grade 3x3, uma casa por
 * rodada, e responde no privado (ninguém copia). Acertar vale 1; acertar com
 * um jogador que ninguém mais deu vale muito mais (+3). Lado B (pouco famoso
 * na base): +1. A revelação mostra quem foi na "manada" e quem achou a joia.
 */

export const RARA_SECONDS = PARTY_CONFIG.rara.seconds;
export const RARA_TRIES = 3;
/** Fama (quantas Wikipédias têm artigo) abaixo disso = lado B. */
export const RARA_LADO_B = 30;
export const RARA_POINTS = { ok: 1, unique: 3, pair: 1, ladoB: 1 };
const ROWS = ['A', 'B', 'C'];

export const RARA_RULES = [
  'O grupo todo joga a mesma grade 3x3, *uma casa por rodada*: linha (clube ou liga) × coluna (seleção, título ou liga).',
  `Mande no *privado do bot* o nome de um jogador que cumpra as duas (${RARA_SECONDS}s, até ${RARA_TRIES} tentativas; vale a última certa).`,
  `Certo: +${RARA_POINTS.ok}. Ninguém mais deu a mesma resposta: +${RARA_POINTS.unique} 💎. Só 2 deram: +${RARA_POINTS.pair}. 3 ou mais: nada a mais 🐑.`,
  `Lado B (jogador pouco famoso na base): +${RARA_POINTS.ladoB} ⛏️. A última rodada vale o dobro.`,
  'Ninguém repete o próprio jogador na partida. No fim sai a Grade do Grupo, com o dono de cada casa (a resposta mais rara).',
];

export function newRara(full: boolean): Pick<RaraParty, 'game' | 'rows' | 'cols' | 'order' | 'round' | 'totalRounds' | 'answers' | 'used' | 'owners' | 'examples' | 'gains' | 'closed'> {
  return {
    game: 'rara', rows: [], cols: [], order: [], round: -1, totalRounds: full ? 9 : (PARTY_CONFIG.rara.rounds ?? 5),
    answers: {}, used: {}, owners: Array(9).fill(null), examples: {}, gains: [], closed: false,
  };
}

const rowOf = (state: RaraParty, cell: number) => parseCriterion(state.rows[Math.floor(cell / 3)], 'club');
const colOf = (state: RaraParty, cell: number) => parseCriterion(state.cols[cell % 3], 'nation');
export const raraCell = (state: RaraParty) => state.order[state.round];
export const raraCellName = (cell: number) => `${ROWS[Math.floor(cell / 3)]}${(cell % 3) + 1}`;
export function raraCellLabel(state: RaraParty, cell: number): string {
  return `${raraCellName(cell)}: ${criterionLabel(rowOf(state, cell)).name} × ${criterionLabel(colOf(state, cell)).name}`;
}
const nameOf = (state: RaraParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
const isLast = (state: RaraParty) => state.round >= state.totalRounds - 1;

export async function startRara(state: RaraParty, deps: PartyDeps): Promise<Outgoing[]> {
  const [sample, champions] = await Promise.all([
    deps.store.samplePlayers({ minSitelinks: 15, minClubs: 1, limit: 2000 }),
    deps.store.findPlayers(TITLE_KEYS, 3000),
  ]);
  const players = [...champions, ...sample];
  const grid = buildGrid(players, deps.rng, 4);
  if (!grid) {
    state.status = 'CANCELLED';
    return [text(BASE_LOADING)];
  }
  state.rows = grid.rows;
  state.cols = grid.cols;
  // Exemplos de cada casa (o "ninguém lembrou de" da revelação).
  const seen = new Set<string>();
  const feats: Array<{ r: PlayerRecord; f: ReturnType<typeof featuresOf> }> = [];
  for (const r of players) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    feats.push({ r, f: featuresOf(r) });
  }
  const counts: number[] = [];
  for (let cell = 0; cell < 9; cell++) {
    const row = rowOf(state, cell);
    const col = colOf(state, cell);
    const hits = feats.filter(({ f }) => satisfies(f, row) && satisfies(f, col));
    counts[cell] = hits.length;
    state.examples[String(cell)] = hits
      .sort((a, b) => b.r.sitelinks - a.r.sitelinks)
      .slice(0, 40)
      .map(({ r }) => ({ key: r.id, name: r.name, fame: r.sitelinks }));
  }
  // As casas com mais respostas primeiro (mais espaço para a raridade), em ordem sorteada.
  const cells = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8], deps.rng).sort((a, b) => Number(counts[b] >= 4) - Number(counts[a] >= 4));
  state.totalRounds = Math.min(state.totalRounds, 9);
  state.order = cells.slice(0, state.totalRounds);
  state.used = Object.fromEntries(state.players.map((p) => [p.jid, []]));
  state.status = 'PLAYING';
  state.round = -1;
  return [
    text(
      `💎 *Grade Rara* valendo! ${state.players.length} pessoas, ${state.totalRounds} casas.\n` +
        `A cada rodada acende uma casa da grade. Mande no *privado do bot* um jogador que cumpra a linha e a coluna.\n` +
        `Certo: +${RARA_POINTS.ok}. Ninguém mais lembrou dele: +${RARA_POINTS.unique} 💎. Lado B: +${RARA_POINTS.ladoB} ⛏️. A última rodada vale o dobro.`,
    ),
    ...openRaraRound(state, deps),
  ];
}

export function raraCard(state: RaraParty, jid: string): string {
  if (state.status !== 'PLAYING' || state.round < 0) return '💎 *Grade Rara*: espere a próxima casa no grupo.';
  const cell = raraCell(state);
  const mine = state.answers[jid];
  const head = `💎 *Grade Rara* · rodada ${state.round + 1}/${state.totalRounds}${isLast(state) ? ' (vale o dobro)' : ''}\n\n*${raraCellLabel(state, cell)}*`;
  if (state.closed || state.intermission) return `${head}\n\nEsta casa já fechou. Espere a próxima no grupo.`;
  if (mine?.ok) return `${head}\n\nSua resposta: *${mine.name}* ✅. Quer trocar? Mande outro nome (${RARA_TRIES - mine.tries} ${RARA_TRIES - mine.tries === 1 ? 'tentativa' : 'tentativas'}).`;
  return `${head}\n\nMande aqui o *nome* de um jogador que cumpra as duas (${RARA_SECONDS}s, ${RARA_TRIES - (mine?.tries ?? 0)} tentativas). Quanto mais raro, mais pontos.`;
}

export function openRaraRound(state: RaraParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.answers = {};
  state.closed = false;
  state.intermission = false;
  state.warned = [];
  const cell = raraCell(state);
  return [
    {
      type: 'image',
      image: { kind: 'raraBoard', state: structuredClone(state), final: false },
      caption:
        `💎 *Rodada ${state.round + 1}/${state.totalRounds}*${isLast(state) ? ' (vale o dobro!)' : ''}\n*${raraCellLabel(state, cell)}*\n\n` +
        `Mande o nome no *privado do bot* (${RARA_SECONDS}s, ${RARA_TRIES} tentativas). Quanto mais raro, mais pontos.`,
    },
    ...state.players
      .filter((p) => p.missed < 99)
      .map((p): Outgoing => ({ type: 'dm', to: p.jid, name: p.name, text: raraCard(state, p.jid), failNote: '' })),
    schedule(state, RARA_SECONDS, deps.now.getTime(), 'rr'),
  ];
}

/** Confere um nome na casa atual (consulta a base e, nos títulos fora da lista, a IA). */
export async function raraCheck(state: RaraParty, raw: string, deps: PartyDeps): Promise<Omit<RaraAnswer, 'tries'> | null> {
  const cell = raraCell(state);
  const row = rowOf(state, cell);
  const col = colOf(state, cell);
  const score = (r: PlayerRecord) => {
    const f = featuresOf(r);
    return (satisfies(f, row) ? 1 : 0) + (satisfies(f, col) ? 1 : 0);
  };
  const typed = raw.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
  if (typed.length < 2 || typed.length > 60) return null;
  const found = await findForRule(deps, typed, score, lookupContext(row, col));
  if (!found) return { name: typed, key: `?:${normalize(typed)}`, ok: false, why: 'não achei esse jogador', fame: 0 };
  const f = featuresOf(found.record);
  let rowOk = satisfies(f, row);
  let colOk = satisfies(f, col);
  if (!rowOk && colOk && row.kind === 'title') rowOk = await titleByAi(deps, row.id as TitleId, found.record);
  if (!colOk && rowOk && col.kind === 'title') colOk = await titleByAi(deps, col.id as TitleId, found.record);
  const ok = rowOk && colOk;
  return { name: found.record.name, key: found.record.id, ok, why: ok ? undefined : !rowOk ? criterionMiss(row) : criterionMiss(col), fame: found.record.sitelinks ?? 0 };
}

/**
 * Anota a resposta conferida (no privado). changed: salvar; all: todos os
 * ativos já têm resposta certa ou gastaram as tentativas (a casa fecha já).
 */
export function raraApply(state: RaraParty, jid: string, round: number, res: Omit<RaraAnswer, 'tries'>): { reply: string; changed: boolean; all: boolean } {
  const same = (reply: string) => ({ reply, changed: false, all: false });
  if (state.status !== 'PLAYING' || state.round !== round || state.closed || state.intermission) return same('Esta casa já fechou. Espere a próxima no grupo.');
  const player = state.players.find((p) => p.jid === jid);
  if (!player) return same('Você não está nesta partida.');
  const prev = state.answers[jid];
  const tries = (prev?.tries ?? 0) + 1;
  if (prev && prev.tries >= RARA_TRIES) return same(`Acabaram as tentativas desta casa. ${prev.ok ? `Vale *${prev.name}*.` : ''}`.trim());
  if (res.ok && (state.used[jid] ?? []).includes(res.key)) return same(`Você já usou *${res.name}* nesta partida. Mande outro.`);
  player.missed = 0;
  const left = RARA_TRIES - tries;
  if (res.ok) {
    state.answers[jid] = { ...res, tries };
  } else if (prev?.ok) {
    state.answers[jid] = { ...prev, tries };
  } else {
    state.answers[jid] = { ...res, tries };
  }
  const done = (a?: RaraAnswer) => Boolean(a && (a.ok || a.tries >= RARA_TRIES));
  const all = activePlayers(state).every((p) => done(state.answers[p.jid]));
  if (res.ok) {
    const b = res.fame < RARA_LADO_B ? ' Lado B ⛏️!' : '';
    return { reply: `✅ *${res.name}* vale!${b}${left > 0 ? ` Quer arriscar um mais raro? Mande outro (${left} ${left === 1 ? 'tentativa' : 'tentativas'}).` : ''}`, changed: true, all };
  }
  const keep = prev?.ok ? ` Continua valendo *${prev.name}*.` : '';
  return { reply: `❌ ${res.name} ${res.why}.${keep}${left > 0 ? ` ${left} ${left === 1 ? 'tentativa' : 'tentativas'}.` : ' Acabaram as tentativas.'}`, changed: true, all };
}

/** No grupo não vale resposta (é no privado). */
export function raraAnswer(_state: RaraParty, _player: PartyPlayer, _msg: IncomingMessage, _deps: PartyDeps, _save: Save): Outgoing[] {
  return [];
}

export function closeRaraRound(state: RaraParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  const nowMs = deps.now.getTime();
  const cell = raraCell(state);
  const mult = isLast(state) ? 2 : 1;
  for (const p of state.players) if (!state.answers[p.jid]) p.missed += 1;
  const groups = new Map<string, { name: string; ok: boolean; why?: string; fame: number; who: string[] }>();
  for (const [jid, a] of Object.entries(state.answers)) {
    const g = groups.get(a.key) ?? { name: a.name, ok: a.ok, why: a.why, fame: a.fame, who: [] };
    g.who.push(jid);
    groups.set(a.key, g);
  }
  const gains: Record<string, number> = {};
  const rows: Array<{ name: string; count: number; who: string[]; ok: boolean; tag: string; pts: number }> = [];
  for (const [key, g] of groups) {
    let pts = 0;
    let tag = g.ok ? '' : `❌ ${g.why ?? 'não vale'}`;
    if (g.ok) {
      pts = RARA_POINTS.ok;
      if (g.who.length === 1) pts += RARA_POINTS.unique;
      else if (g.who.length === 2) pts += RARA_POINTS.pair;
      const ladoB = g.fame < RARA_LADO_B;
      if (ladoB) pts += RARA_POINTS.ladoB;
      pts *= mult;
      tag = [g.who.length === 1 ? '💎 ÚNICA' : g.who.length >= 3 ? '🐑 MANADA' : '👯 DUPLA', ladoB ? '⛏️ LADO B' : ''].filter(Boolean).join(' · ');
      for (const jid of g.who) {
        gains[jid] = (gains[jid] ?? 0) + pts;
        const p = state.players.find((x) => x.jid === jid);
        if (p) award(p, pts, nowMs);
        (state.used[jid] ??= []).push(key);
      }
    }
    rows.push({ name: g.name, count: g.who.length, who: g.who.map((j) => nameOf(state, j)), ok: g.ok, tag, pts });
  }
  rows.sort((a, b) => Number(b.ok) - Number(a.ok) || a.count - b.count || b.pts - a.pts);
  // Dono da casa: a resposta certa mais rara (menos gente; depois a menos famosa).
  const owner = [...groups.entries()].filter(([, g]) => g.ok).sort((a, b) => a[1].who.length - b[1].who.length || a[1].fame - b[1].fame)[0];
  if (owner) state.owners[cell] = { jid: owner[1].who[0], name: owner[1].name, who: owner[1].who.map((j) => nameOf(state, j)).join(' e ') };
  state.gains[state.round] = gains;
  // "Ninguém lembrou de": um exemplo da base que ninguém mandou (o menos famoso entre os conhecidos).
  const answered = new Set(groups.keys());
  const pool = (state.examples[String(cell)] ?? []).filter((e) => !answered.has(e.key));
  const known = pool.filter((e) => e.fame >= 15);
  const missed = (known.length ? known : pool).sort((a, b) => a.fame - b.fame)[0]?.name ?? null;
  const best = Object.entries(gains).sort((a, b) => b[1] - a[1]);
  const herd = rows.find((r) => r.ok && r.count >= 3);
  const caption = [
    `${reason} *${raraCellLabel(state, cell)}*`,
    rows.length ? '' : 'Ninguém respondeu desta vez.',
    herd ? `🐑 ${herd.count} pessoas foram de *${herd.name}*.` : '',
    owner && owner[1].who.length === 1 ? `💎 *${owner[1].name}*, de ${nameOf(state, owner[1].who[0])}: ninguém mais lembrou!` : '',
    missed ? `🤔 Ninguém lembrou de *${missed}*.` : '',
    best.length ? `Pontos: ${best.map(([jid, n]) => `${nameOf(state, jid)} +${n}`).join(', ')}.` : '',
  ]
    .filter(Boolean)
    .join('\n');
  const reveal: Outgoing = {
    type: 'image',
    image: { kind: 'raraReveal', cell: raraCellLabel(state, cell), title: `Rodada ${state.round + 1}`, groups: rows, missed, round: state.round + 1, total: state.totalRounds },
    caption,
  };
  if (isLast(state)) return [reveal, ...finishRara(state, '')];
  return [reveal, ...pauseBeforeNext(state, deps)];
}

export const raraTimeout = (state: RaraParty, deps: PartyDeps) => closeRaraRound(state, deps, '⏱️');
export const skipRara = (state: RaraParty, deps: PartyDeps) => closeRaraRound(state, deps, 'Casa encerrada pelo anfitrião.');

export function finishRara(state: RaraParty, reason: string): Outgoing[] {
  const owners = state.owners.filter(Boolean).length;
  const board: Outgoing[] = owners ? [{ type: 'image', image: { kind: 'raraBoard', state: structuredClone(state), final: true }, caption: '💎 *A Grade do Grupo*: o dono de cada casa (a resposta mais rara).' }] : [];
  return [...board, ...finishByScore(state, reason, 'abrir grade rara')];
}
