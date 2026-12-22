import { firstName } from '../game/text';
import type { MatchPlayer, Outgoing, PartyState } from '../game/types';
import { shuffle } from '../party/common';
import type { Store } from '../store/types';
import { react, text, type ExtrasCtx, type GroupMsg } from './contexto';
import { readState, updateState } from './estado';
import { GAMES, autoStart, gameEntry, nameOf, type SendAs } from './jogos';
import { HOUR, MINUTE, dayKey, hhmm } from './tempo';

/**
 * Noite do Jogo (plano 64.5): segunda e quinta, às 21h, o bot chama, junta
 * quem mandou *tô dentro* e emenda 3 jogos rápidos. Os pontos de colocação
 * somam e a noite tem um campeão. Resolve o "abri a sala e não encheu".
 */
export const NIGHT_GAMES = 3;
export const NIGHT_MIN = 3;
/** Da chamada até a primeira partida. */
export const CALL_MS = 4 * MINUTE;
const BREAK_MS = 45_000;
/** 1º, 2º, 3º; daí para baixo, 1 ponto por ter jogado. */
export const PLACE_POINTS = [5, 3, 2];

export interface Night {
  day: string;
  status: 'chamada' | 'jogando' | 'pausa' | 'fim';
  people: MatchPlayer[];
  games: string[];
  /** Quantas partidas já acabaram. */
  n: number;
  points: Record<string, { name: string; points: number }>;
  matchId?: string;
  nextAt: number;
  startedAt: number;
  /** Mínimo para começar (a final da Concentração já vem com os finalistas). */
  min: number;
  champions: Array<{ day: string; jid: string; name: string }>;
}

const keyOf = (groupJid: string) => `noite:${groupJid}`;
const empty = (): Night => ({ day: '', status: 'fim', people: [], games: [], n: 0, points: {}, nextAt: 0, startedAt: 0, min: NIGHT_MIN, champions: [] });
export const readNight = (store: Store, groupJid: string) => readState<Night>(store, keyOf(groupJid));

const tick = (groupJid: string, at: number, nowMs: number): Outgoing => ({ type: 'schedule', groupJid, token: `extras:noite:${at}`, delaySeconds: Math.max(1, Math.round((at - nowMs) / 1000)) });
const JOIN = /^(to dentro|eu to dentro|tou dentro|estou dentro|entrar|eu|eu jogo|quero jogar)$/;

/** Abre a chamada. `why` = manchete diferente (treino da Concentração). */
export async function openNight(ctx: ExtrasCtx, opts: { title?: string; note?: string; prefer?: string[]; games?: number; people?: MatchPlayer[] } = {}): Promise<Outgoing[]> {
  const quick = GAMES.filter((g) => g.quick).map((g) => g.id as string);
  const first = shuffle((opts.prefer ?? []).filter((id) => quick.includes(id)), ctx.rng);
  const startAt = ctx.nowMs + CALL_MS;
  const n = await updateState<Night, Night | false>(ctx.store, keyOf(ctx.groupJid), empty, (s) => {
    if (s.status !== 'fim' && ctx.nowMs - s.startedAt < 3 * HOUR) return false;
    const lastGames = s.games;
    const rest = shuffle(quick.filter((id) => !first.includes(id)), ctx.rng);
    const games = [...first, ...rest.filter((id) => !lastGames.includes(id)), ...rest].filter((id, i, all) => all.indexOf(id) === i).slice(0, opts.games ?? NIGHT_GAMES);
    Object.assign(s, { day: dayKey(ctx.nowMs), status: 'chamada', people: [...(opts.people ?? [])], games, n: 0, points: {}, nextAt: startAt, startedAt: ctx.nowMs, min: opts.people ? 2 : NIGHT_MIN });
    delete s.matchId;
    return s;
  });
  if (!n) return [];
  return [
    {
      type: 'image',
      image: {
        kind: 'cartaz', tag: opts.title ? 'Concentração' : 'Hoje', title: opts.title ?? 'Noite do Jogo', subtitle: `${n.games.length} jogos seguidos · começa às ${hhmm(startAt)}`, accent: 'orange',
        rows: n.games.map((id, i) => ({ mark: String(i + 1), head: nameOf(id), note: gameEntry(id)?.pitch ?? '' })),
        footer: opts.people ? opts.people.map((p) => firstName(p.name)).join(' x ') : 'Para jogar, mande: tô dentro',
      },
      caption: `🏟️ *${opts.title ?? 'Noite do Jogo'}*! ${opts.people ? `Começa às *${hhmm(startAt)}*.` : `Mande *tô dentro* até *${hhmm(startAt)}*.`}\nSão ${n.games.length} jogos seguidos: 1º lugar vale 5, 2º vale 3, 3º vale 2 e quem joga leva 1.${opts.note ? `\n${opts.note}` : ''}`,
    },
    tick(ctx.groupJid, startAt, ctx.nowMs),
  ];
}

/** A noite está rolando agora? Só lê o banco perto do horário (chamada feita nas últimas 3 h). */
export async function liveNight(store: Store, groupJid: string, nowMs: number): Promise<Night | null> {
  const s = await readNight(store, groupJid);
  return s && s.status !== 'fim' && nowMs - s.startedAt < 3 * HOUR ? s : null;
}

export async function handleNight(ctx: GroupMsg, send: SendAs): Promise<Outgoing[] | null> {
  const { norm, msg, admin } = ctx;
  if (admin && /^(abrir )?noite do jogo( agora)?$/.test(norm)) {
    if (await ctx.store.getActiveMatch(ctx.groupJid)) return [text('Tem partida aberta. Quando acabar, mande *noite do jogo* de novo.')];
    const out = await openNight(ctx);
    return out.length ? out : [text('A Noite do Jogo já está rolando.')];
  }
  if (admin && /^(encerrar|cancelar) (a )?noite( do jogo)?$/.test(norm)) {
    await updateState<Night, void>(ctx.store, keyOf(ctx.groupJid), empty, (s) => void (s.status = 'fim'));
    return [text('Noite do Jogo encerrada. A partida aberta (se tiver) segue até o fim.')];
  }
  if (!JOIN.test(norm)) return null;
  const live = await liveNight(ctx.store, ctx.groupJid, ctx.nowMs);
  if (!live || live.status === 'jogando') return null;
  // O agendador não chegou: a mensagem de alguém faz a partida começar.
  await updateState<Night, void>(ctx.store, keyOf(ctx.groupJid), empty, (s) => {
    if (!s.people.some((p) => p.jid === msg.senderJid)) s.people.push({ jid: msg.senderJid, name: msg.senderName });
  });
  const late = ctx.nowMs > live.nextAt + MINUTE ? await nightTick(ctx, live.nextAt, send) : [];
  return [react(msg, '✅'), ...late];
}

/** Horário marcado: começa a primeira ou a próxima partida. */
export async function nightTick(ctx: ExtrasCtx, at: number, send: SendAs): Promise<Outgoing[]> {
  if (await ctx.store.getActiveMatch(ctx.groupJid)) {
    // Alguém abriu outra coisa no meio: tenta de novo em 3 minutos (até 3 h depois da chamada).
    const live = await liveNight(ctx.store, ctx.groupJid, ctx.nowMs);
    if (!live || live.status === 'jogando' || live.nextAt !== at) return [];
    const next = ctx.nowMs + 3 * MINUTE;
    await updateState<Night, void>(ctx.store, keyOf(ctx.groupJid), empty, (s) => void (s.nextAt = next));
    return [tick(ctx.groupJid, next, ctx.nowMs)];
  }
  type Go = { go: true; night: Night } | { go: false; out: Outgoing[] };
  const step = await updateState<Night, Go | false>(ctx.store, keyOf(ctx.groupJid), empty, (s) => {
    if (s.nextAt !== at || (s.status !== 'chamada' && s.status !== 'pausa')) return false;
    if (s.people.length < (s.status === 'chamada' ? (s.min ?? NIGHT_MIN) : 2)) {
      s.status = 'fim';
      return { go: false, out: s.n ? finalOut(s) : [text(s.people.length ? `Só ${s.people.length === 1 ? 'uma pessoa' : `${s.people.length} pessoas`} hoje, e precisa de ${NIGHT_MIN}. Fica para a próxima.` : 'Hoje não juntou gente. Fica para a próxima.')] };
    }
    s.status = 'jogando';
    return { go: true, night: structuredClone(s) };
  });
  if (!step) return [];
  if (!step.go) return step.out;
  const { night } = step;
  // Jogo que não abre (ex.: base de jogadores vazia) é trocado por outro rápido, em vez de acabar a noite.
  const spare = shuffle(GAMES.filter((g) => g.quick && !night.games.includes(g.id)).map((g) => g.id as string), ctx.rng);
  let id = night.games[night.n];
  let out: Outgoing[] = [];
  let match = null as Awaited<ReturnType<Store['getActiveMatch']>>;
  for (const option of [id, ...spare.slice(0, 3)]) {
    id = option;
    out = await autoStart(send, { jid: ctx.groupJid, name: ctx.groupName }, night.people.slice(0, 10), gameEntry(id)!.command, false);
    match = await ctx.store.getActiveMatch(ctx.groupJid);
    if (match) break;
  }
  await updateState<Night, void>(ctx.store, keyOf(ctx.groupJid), empty, (s) => {
    s.games[night.n] = id;
    if (match) s.matchId = match.id;
    else s.status = 'fim';
  });
  if (!match) return [text('Não consegui abrir o jogo agora. A Noite do Jogo fica para a próxima.')];
  return [text(`🏟️ *Jogo ${night.n + 1} de ${night.games.length}*: ${nameOf(id)}\n${night.people.map((p) => firstName(p.name)).join(', ')}`), ...out];
}

/** Pontos de colocação de uma partida: empate divide a melhor posição. */
export function placePoints(players: Array<{ jid: string; name: string; score: number }>): Array<{ jid: string; name: string; points: number }> {
  return players.map((p) => {
    const place = players.filter((x) => x.score > p.score).length;
    return { jid: p.jid, name: p.name, points: p.score > 0 ? (PLACE_POINTS[place] ?? 1) : 1 };
  });
}

const standings = (s: Night) => Object.entries(s.points).map(([jid, p]) => ({ jid, ...p })).sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));

function finalOut(s: Night): Outgoing[] {
  const rows = standings(s);
  if (!rows.length) return [];
  const top = rows.filter((r) => r.points === rows[0].points);
  return [
    {
      type: 'image',
      image: {
        kind: 'cartaz', tag: 'Fim da noite', title: top.length > 1 ? 'Empate no topo' : `${firstName(rows[0].name)} venceu a noite`, subtitle: `${s.n} jogos · ${rows.length} pessoas`, accent: 'orange',
        rows: rows.slice(0, 10).map((r) => ({ mark: String(1 + rows.filter((x) => x.points > r.points).length), head: r.name, value: String(r.points), highlight: r.points === rows[0].points })),
        footer: 'A próxima é na segunda ou na quinta, às 21h',
      },
      caption: `🏆 *${top.map((t) => t.name).join('* e *')}* ${top.length > 1 ? 'dividem' : 'leva'} a Noite do Jogo, com ${rows[0].points} pontos.`,
    },
  ];
}

/** Fim de uma partida da noite: soma e chama a próxima, ou fecha com o campeão. */
export async function nightAfterMatch(ctx: ExtrasCtx, matchId: string, state: PartyState): Promise<{ out: Outgoing[]; finished: Night | null }> {
  const live = await liveNight(ctx.store, ctx.groupJid, ctx.nowMs);
  if (!live || live.status !== 'jogando' || live.matchId !== matchId) return { out: [], finished: null };
  return updateState<Night, { out: Outgoing[]; finished: Night | null }>(ctx.store, keyOf(ctx.groupJid), empty, (s) => {
    for (const p of placePoints(state.players)) {
      const row = (s.points[p.jid] ??= { name: p.name, points: 0 });
      row.points += p.points;
      if (!s.people.some((x) => x.jid === p.jid)) s.people.push({ jid: p.jid, name: p.name });
    }
    s.n += 1;
    delete s.matchId;
    if (s.n >= s.games.length) {
      s.status = 'fim';
      const rows = standings(s);
      s.champions = [...s.champions, ...rows.filter((r) => r.points === rows[0].points).map((r) => ({ day: s.day, jid: r.jid, name: r.name }))].slice(-60);
      return { out: finalOut(s), finished: structuredClone(s) };
    }
    s.status = 'pausa';
    s.nextAt = ctx.nowMs + BREAK_MS;
    const rows = standings(s).slice(0, 5);
    return {
      out: [
        text(`📊 *Noite do Jogo, depois de ${s.n}*: ${rows.map((r) => `${firstName(r.name)} ${r.points}`).join(' · ')}\nO próximo começa em 45 s: *${nameOf(s.games[s.n])}*. Quem quiser entrar, *tô dentro*.`),
        tick(ctx.groupJid, s.nextAt, ctx.nowMs),
      ],
      finished: null,
    };
  });
}

/** Partida da noite cancelada no meio: segue para a próxima em vez de travar. */
export async function nightWatch(ctx: ExtrasCtx): Promise<Outgoing[]> {
  const live = await liveNight(ctx.store, ctx.groupJid, ctx.nowMs);
  if (!live || live.status !== 'jogando' || !live.matchId) return [];
  const open = await ctx.store.getActiveMatch(ctx.groupJid);
  if (open?.id === live.matchId) return [];
  return updateState<Night, Outgoing[]>(ctx.store, keyOf(ctx.groupJid), empty, (s) => {
    if (s.status !== 'jogando' || s.matchId !== live.matchId) return [];
    delete s.matchId;
    s.n += 1;
    if (s.n >= s.games.length) {
      s.status = 'fim';
      return finalOut(s);
    }
    s.status = 'pausa';
    s.nextAt = ctx.nowMs + BREAK_MS;
    return [text(`Partida cancelada. O próximo da noite começa em 45 s: *${nameOf(s.games[s.n])}*.`), tick(ctx.groupJid, s.nextAt, ctx.nowMs)];
  });
}
