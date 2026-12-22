import type { MatchPlayer, Outgoing } from '../game/types';
import type { Store } from '../store/types';
import { text, type ExtrasCtx, type GroupMsg } from './contexto';
import { readState, updateState } from './estado';
import { HOUR, addDays, dayKey, ddmm, weekStart } from './tempo';

/**
 * Ranking da Semana (plano 64.5): zera todo domingo às 20h, então a semana
 * nunca está perdida. Vitória 3, empate 1 e mais 1 só por jogar; partida de
 * jogo em cartaz vale o dobro. O ranking da temporada continua igual.
 */
export interface WeekRow {
  name: string;
  points: number;
  wins: number;
  games: number;
}
interface Weeks {
  weeks: Record<string, { rows: Record<string, WeekRow>; matches: number }>;
  champions: Array<{ week: string; name: string; jid: string; points: number }>;
}

const keyOf = (groupJid: string) => `semana:${groupJid}`;
const empty = (): Weeks => ({ weeks: {}, champions: [] });

/** Domingo, 20h, já é a semana que vem. */
export const weekOf = (ms: number): string => weekStart(dayKey(ms + 4 * HOUR));

export async function weekAfterMatch(store: Store, groupJid: string, nowMs: number, rows: Array<{ player: MatchPlayer; result: 'win' | 'draw' | 'loss' }>, double: boolean): Promise<void> {
  if (!rows.length) return;
  const week = weekOf(nowMs);
  await updateState<Weeks, void>(store, keyOf(groupJid), empty, (s) => {
    const w = (s.weeks[week] ??= { rows: {}, matches: 0 });
    w.matches += 1;
    for (const { player, result } of rows) {
      const r = (w.rows[player.jid] ??= { name: player.name, points: 0, wins: 0, games: 0 });
      r.name = player.name;
      r.games += 1;
      if (result === 'win') r.wins += 1;
      r.points += (1 + (result === 'win' ? 3 : result === 'draw' ? 1 : 0)) * (double ? 2 : 1);
    }
    for (const old of Object.keys(s.weeks).sort().slice(0, -3)) delete s.weeks[old];
  });
}

export const sortWeek = (rows: Record<string, WeekRow>) =>
  Object.entries(rows).map(([jid, r]) => ({ jid, ...r })).sort((a, b) => b.points - a.points || b.wins - a.wins || a.games - b.games || a.name.localeCompare(b.name));

export async function weekTable(store: Store, groupJid: string, week: string) {
  const s = await readState<Weeks>(store, keyOf(groupJid));
  const w = s?.weeks[week];
  return { rows: sortWeek(w?.rows ?? {}), matches: w?.matches ?? 0, champions: s?.champions ?? [] };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function board(rows: ReturnType<typeof sortWeek>, matches: number, week: string, final: boolean): Outgoing {
  return {
    type: 'image',
    image: {
      kind: 'cartaz', tag: 'Semana', title: final ? 'Campeão da semana' : 'Ranking da semana', accent: 'gold',
      subtitle: `${ddmm(week)} a ${ddmm(addDays(week, 6))} · ${plural(matches, 'partida', 'partidas')}`,
      rows: rows.slice(0, 10).map((r, i) => ({ mark: String(i + 1), head: r.name, note: `${plural(r.wins, 'vitória', 'vitórias')} em ${plural(r.games, 'partida', 'partidas')}`, value: String(r.points), highlight: i === 0 })),
      footer: final ? 'Zerou tudo: a semana nova já está valendo' : 'Fecha domingo, às 20h',
    },
    ...(final && rows[0] ? { caption: `🏅 *${rows[0].name}* é o campeão da semana, com *${rows[0].points} pontos*.\nZerou: a semana nova já está valendo.` } : {}),
  };
}

export const WEEK_COMMAND = /^(semana|ranking da semana|ranking semana|ranking semanal)$/;

export async function handleWeek(ctx: GroupMsg): Promise<Outgoing[] | null> {
  if (!WEEK_COMMAND.test(ctx.norm)) return null;
  const week = weekOf(ctx.nowMs);
  const t = await weekTable(ctx.store, ctx.groupJid, week);
  if (!t.rows.length) {
    const last = t.champions.at(-1);
    return [text(`A semana está zerada: a próxima partida já põe alguém na frente.${last ? `\nÚltimo campeão: *${last.name}* (${last.points} pontos).` : ''}`)];
  }
  return [board(t.rows, t.matches, week, false)];
}

/** Domingo, 20h: a imagem do campeão. Semana sem partida não gera mensagem. */
export async function closeWeek(ctx: ExtrasCtx, day: string): Promise<Outgoing[]> {
  const week = weekStart(day);
  const t = await weekTable(ctx.store, ctx.groupJid, week);
  if (!t.rows.length) return [];
  const top = t.rows[0];
  await updateState<Weeks, void>(ctx.store, keyOf(ctx.groupJid), empty, (s) => {
    if (s.champions.some((c) => c.week === week)) return;
    s.champions = [...s.champions, { week, name: top.name, jid: top.jid, points: top.points }].slice(-52);
  });
  return [board(t.rows, t.matches, week, true)];
}
