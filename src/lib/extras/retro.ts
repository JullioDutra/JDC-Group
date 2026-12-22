import { sameMember } from '../game/blocks';
import { gameName } from '../game/season';
import { firstName, normalize } from '../game/text';
import type { ImageSpec, Outgoing } from '../game/types';
import type { FinishedMatch } from '../store/types';
import { text, type GroupMsg } from './contexto';
import { idsOf } from './pessoas';
import { WEEKDAYS, brHour, brMs, dayKey, ddmm, daysBetween, weekday } from './tempo';

/**
 * Retrospectiva (plano 64.4.A): o ano da pessoa no jogo. A pessoal só sai para
 * quem pede; a do grupo só tem destaque bom, nunca lista de piores.
 */
export const RETRO_MINE = /^(minha retrospectiva|retrospectiva minha|meu ano|meu wrapped)$/;
export const RETRO_GROUP = /^(retrospectiva|retrospectiva do grupo|retrospectiva 20\d\d)$/;
export const RETRO_MIN = 3;

/** Em janeiro ainda vale o ano que acabou. */
export function retroYear(nowMs: number): number {
  const [y, m] = dayKey(nowMs).split('-').map(Number);
  return m === 1 ? y - 1 : y;
}

/** Jogos em que o placar por pessoa não diz quem ficou na frente. */
const NO_SCORE = new Set(['escalacao', 'melhortime', 'grade', 'penaltis', 'piortime', 'corpomole']);

/** Quem terminou na frente de quem: [melhor, pior]. */
export function beats(m: FinishedMatch): Array<[string, string]> {
  if (m.game === '1x1') {
    if (m.winner !== 0 && m.winner !== 1) return [];
    const win = m.players[m.winner];
    const lose = m.players[1 - m.winner];
    return win && lose ? [[win.jid, lose.jid]] : [];
  }
  if (NO_SCORE.has(m.game)) return [];
  const out: Array<[string, string]> = [];
  for (const a of m.players) for (const b of m.players) if ((a.score ?? 0) > (b.score ?? 0)) out.push([a.jid, b.jid]);
  return out;
}

/** Lugar da pessoa na partida pelo placar (1 = primeiro); null = o jogo não tem placar por pessoa. */
export function placeOf(m: FinishedMatch, jid: string): number | null {
  if (m.game === '1x1') return m.winner === 'draw' || m.winner === null ? null : m.players[m.winner]?.jid === jid ? 1 : 2;
  if (NO_SCORE.has(m.game)) return null;
  const me = m.players.find((p) => p.jid === jid);
  if (!me || m.players.every((p) => (p.score ?? 0) === 0)) return null;
  return 1 + m.players.filter((p) => (p.score ?? 0) > (me.score ?? 0)).length;
}

const countBy = <T, K extends string | number>(list: T[], key: (t: T) => K | null): Map<K, number> => {
  const out = new Map<K, number>();
  for (const t of list) {
    const k = key(t);
    if (k !== null) out.set(k, (out.get(k) ?? 0) + 1);
  }
  return out;
};
const top = <K>(m: Map<K, number>): [K, number] | null => [...m.entries()].sort((a, b) => b[1] - a[1])[0] ?? null;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export interface MyYear {
  matches: number;
  wins: number;
  days: number;
  games: number;
  favorite: { id: string; n: number };
  peakHour: number;
  biggestDay: { day: string; n: number };
  nemesis: { name: string; n: number } | null;
  client: { name: string; n: number } | null;
  title: { name: string; why: string };
  since: string;
}

export function myYear(all: FinishedMatch[], jid: string, wins: number): MyYear | null {
  const mine = all.filter((m) => m.players.some((p) => p.jid === jid));
  if (!mine.length) return null;
  const names = new Map(all.flatMap((m) => m.players.map((p) => [p.jid, p.name] as const)));
  const hours = countBy(mine, (m) => brHour(Date.parse(m.at)));
  const days = countBy(mine, (m) => dayKey(Date.parse(m.at)));
  const games = countBy(mine, (m) => m.game);
  const ahead = new Map<string, number>();
  const behind = new Map<string, number>();
  for (const m of mine) {
    for (const [a, b] of beats(m)) {
      if (b === jid) ahead.set(a, (ahead.get(a) ?? 0) + 1);
      if (a === jid) behind.set(b, (behind.get(b) ?? 0) + 1);
    }
  }
  // Carrasco e freguês pelo saldo: quem joga muito com você não vira os dois ao mesmo tempo.
  const balance = (x: Map<string, number>, y: Map<string, number>) => {
    const best = [...x.entries()].map(([k, n]) => [k, n - (y.get(k) ?? 0), n] as const).filter(([, d]) => d > 0).sort((a, b) => b[1] - a[1] || b[2] - a[2])[0];
    return best ? { name: names.get(best[0]) ?? '?', n: best[2] } : null;
  };
  const places = mine.map((m) => placeOf(m, jid));
  const seconds = places.filter((p) => p === 2).length;
  const fav = top(games)!;
  const big = top(days)!;
  const year: Omit<MyYear, 'title'> = {
    matches: mine.length,
    wins,
    days: days.size,
    games: games.size,
    favorite: { id: fav[0], n: fav[1] },
    peakHour: top(hours)![0],
    biggestDay: { day: big[0], n: big[1] },
    nemesis: balance(ahead, behind),
    client: balance(behind, ahead),
    since: dayKey(Date.parse(mine[0].at)),
  };
  return { ...year, title: titleOf({ all, jid, mine, year, seconds, hours }) };
}

/** Título do ano: sempre um elogio (ou uma zoeira leve com quem quase ganhou). */
function titleOf(x: { all: FinishedMatch[]; jid: string; mine: FinishedMatch[]; year: Omit<MyYear, 'title'>; seconds: number; hours: Map<number, number> }): { name: string; why: string } {
  const { all, jid, mine, year, seconds, hours } = x;
  const n = mine.length;
  const share = (from: number, to: number) => [...hours.entries()].filter(([h]) => (from <= to ? h >= from && h <= to : h >= from || h <= to)).reduce((a, [, c]) => a + c, 0) / n;
  const played = countBy(all.flatMap((m) => m.players), (p) => p.jid);
  const firsts = countBy(all.flatMap((m) => m.players.map((p) => ({ p, place: placeOf(m, p.jid) }))), ({ p, place }) => (place === 1 ? p.jid : null));
  const leader = top(firsts)?.[0];
  const overLeader = leader && leader !== jid ? mine.filter((m) => beats(m).some(([a, b]) => a === jid && b === leader)).length : 0;
  if (n >= 10 && leader === jid) return { name: 'Dono do Pedaço', why: 'ninguém terminou mais vezes na frente' };
  if (n >= 10 && top(played)?.[0] === jid) return { name: 'Motor do Time', why: 'ninguém jogou tanto quanto você' };
  if (seconds >= 5 && seconds > (firsts.get(jid) ?? 0)) return { name: 'Rei do Quase', why: `${seconds} vezes em 2º lugar` };
  if (overLeader >= 3 && (firsts.get(jid) ?? 0) <= n * 0.25) return { name: 'Azarão de Ouro', why: `ficou ${overLeader} vezes na frente de quem mais vence` };
  if (n >= 5 && share(23, 4) >= 0.35) return { name: 'Coruja da Resenha', why: 'joga quando o grupo já dormiu' };
  if (n >= 5 && share(5, 11) >= 0.35) return { name: 'Primeiro da Lista', why: 'joga antes do almoço' };
  if (year.games >= 12) return { name: 'Coringa', why: `jogou ${year.games} jogos diferentes` };
  if (n >= 6 && year.favorite.n / n >= 0.5) return { name: `Especialista em ${gameName(year.favorite.id)}`, why: 'mais da metade do ano num jogo só' };
  if (year.biggestDay.n >= 6) return { name: 'Maratonista', why: `${year.biggestDay.n} partidas num dia só` };
  if (year.days >= 15) return { name: 'Presença Garantida', why: `apareceu em ${year.days} dias diferentes` };
  if (n <= 5) return { name: 'Promessa do Ano', why: 'chegou, jogou e deixou gosto de quero mais' };
  return { name: 'Peça do Elenco', why: 'todo time bom precisa de alguém assim' };
}

export type RetroSpec = Extract<ImageSpec, { kind: 'retro' }>;

const hourLabel = (h: number) => `${h}h`;

export function myRetroSpec(year: number, group: string, name: string, y: MyYear): RetroSpec {
  return {
    kind: 'retro', year, scope: 'pessoa', name, group,
    title: y.title.name, why: y.title.why,
    stats: [
      { label: y.matches === 1 ? 'partida' : 'partidas', value: String(y.matches) },
      { label: y.wins === 1 ? 'vitória' : 'vitórias', value: String(y.wins) },
      { label: y.days === 1 ? 'dia em campo' : 'dias em campo', value: String(y.days) },
    ],
    lines: [
      { label: 'Jogo preferido', value: gameName(y.favorite.id), note: plural(y.favorite.n, 'vez', 'vezes') },
      ...(y.nemesis ? [{ label: 'Carrasco', value: y.nemesis.name, note: `na sua frente ${plural(y.nemesis.n, 'vez', 'vezes')}` }] : []),
      ...(y.client ? [{ label: 'Freguês', value: y.client.name, note: `ficou atrás ${plural(y.client.n, 'vez', 'vezes')}` }] : []),
      { label: 'Sua hora', value: hourLabel(y.peakHour), note: y.peakHour >= 22 || y.peakHour < 5 ? 'ninguém dorme' : 'quando você mais joga' },
      { label: 'Dia mais puxado', value: ddmm(y.biggestDay.day), note: plural(y.biggestDay.n, 'partida', 'partidas') },
    ],
    footer: `Conta desde ${ddmm(y.since)}, a sua primeira partida registrada.`,
  };
}

export function groupRetroSpec(year: number, group: string, all: FinishedMatch[], wins: Array<{ name: string; wins: number }>): RetroSpec {
  const names = new Map(all.flatMap((m) => m.players.map((p) => [p.jid, p.name] as const)));
  const played = top(countBy(all.flatMap((m) => m.players), (p) => p.jid))!;
  const game = top(countBy(all, (m) => m.game))!;
  const hour = top(countBy(all, (m) => brHour(Date.parse(m.at))))!;
  const day = top(countBy(all, (m) => dayKey(Date.parse(m.at))))!;
  const wday = top(countBy(all, (m) => weekday(dayKey(Date.parse(m.at)))))!;
  const pairs = countBy(all.filter((m) => m.game === '1x1' && m.players.length === 2), (m) => m.players.map((p) => p.jid).sort().join('|'));
  const rivalry = top(pairs);
  const winner = [...wins].sort((a, b) => b.wins - a.wins)[0];
  const first = dayKey(Date.parse(all[0].at));
  return {
    kind: 'retro', year, scope: 'grupo', name: group, group,
    title: `${plural(all.length, 'partida', 'partidas')} em ${plural(daysBetween(first, dayKey(Date.parse(all.at(-1)!.at))) + 1, 'dia', 'dias')}`,
    why: `o ano do grupo, desde ${ddmm(first)}`,
    stats: [
      { label: 'jogadores', value: String(names.size) },
      { label: 'jogos diferentes', value: String(new Set(all.map((m) => m.game)).size) },
      { label: 'dias com bola', value: String(new Set(all.map((m) => dayKey(Date.parse(m.at)))).size) },
    ],
    lines: [
      ...(winner?.wins ? [{ label: 'Mais vitórias', value: winner.name, note: plural(winner.wins, 'vitória', 'vitórias') }] : []),
      { label: 'Não perde uma', value: names.get(played[0]) ?? '?', note: plural(played[1], 'partida', 'partidas') },
      { label: 'Jogo do ano', value: gameName(game[0]), note: plural(game[1], 'vez', 'vezes') },
      ...(rivalry && rivalry[1] >= 3
        ? [{ label: 'Clássico do ano', value: rivalry[0].split('|').map((j) => firstName(names.get(j) ?? '?')).join(' x '), note: plural(rivalry[1], 'duelo', 'duelos') }]
        : []),
      { label: 'Dia histórico', value: ddmm(day[0]), note: plural(day[1], 'partida', 'partidas') },
      { label: 'Hora do jogo', value: `${WEEKDAYS[wday[0]]}, ${hourLabel(hour[0])}`, note: 'quando a bola mais rola' },
    ],
    footer: 'Quer a sua? Mande: minha retrospectiva',
  };
}

/** Vitórias no ano: temporada aberta + temporadas encerradas no período. */
async function winsOf(ctx: GroupMsg, fromIso: string): Promise<Map<string, { name: string; wins: number }>> {
  const [now, seasons] = await Promise.all([ctx.store.getRanking(ctx.groupJid, 1000), ctx.store.listSeasons(ctx.groupJid)]);
  const out = new Map<string, { name: string; wins: number }>();
  for (const rows of [now, ...seasons.filter((s) => (s.endedAt ?? '') >= fromIso).map((s) => s.ranking ?? [])]) {
    for (const r of rows) out.set(r.jid, { name: out.get(r.jid)?.name ?? r.name, wins: (out.get(r.jid)?.wins ?? 0) + r.wins });
  }
  return out;
}

export async function handleRetro(ctx: GroupMsg): Promise<Outgoing[] | null> {
  const { norm, msg, store, nowMs } = ctx;
  const mine = RETRO_MINE.test(norm);
  if (!mine && !RETRO_GROUP.test(norm)) return null;
  if (!mine && !ctx.admin) return [text('A do grupo é com o admin. A sua sai na hora: *minha retrospectiva*.')];
  const year = retroYear(nowMs);
  const from = new Date(brMs(`${year}-01-01`)).toISOString();
  const all = await store.listFinished(ctx.groupJid, from, new Date(brMs(`${year + 1}-01-01`)).toISOString());
  const wins = await winsOf(ctx, from);
  if (!mine) {
    if (all.length < 5) return [text(`Ainda tem pouca partida em ${year} para uma retrospectiva do grupo.`)];
    return [{ type: 'image', image: groupRetroSpec(year, ctx.groupName, all, [...wins.values()]), caption: `🎬 *Retrospectiva ${year}* do grupo.\nA sua também está pronta: mande *minha retrospectiva*.` }];
  }
  const ids = idsOf(msg);
  const jid = [...new Set(all.flatMap((m) => m.players.map((p) => p.jid)))].find((j) => sameMember(ids, j));
  const y = jid ? myYear(all, jid, [...wins.entries()].find(([k]) => k === jid)?.[1].wins ?? 0) : null;
  if (!y || y.matches < RETRO_MIN) {
    return [text(`*${firstName(msg.senderName)}*, você tem ${plural(y?.matches ?? 0, 'partida', 'partidas')} em ${year}. A retrospectiva sai com ${RETRO_MIN}. Bora jogar?`)];
  }
  return [{ type: 'image', image: myRetroSpec(year, ctx.groupName, msg.senderName, y), caption: `🎬 *${firstName(msg.senderName)}* em ${year}: *${y.title.name}*, ${y.title.why}.\nQue venha ${year + 1}!` }];
}

export const isRetroCommand = (raw: string) => RETRO_MINE.test(normalize(raw)) || RETRO_GROUP.test(normalize(raw));
