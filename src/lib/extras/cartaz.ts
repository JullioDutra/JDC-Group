import type { Outgoing } from '../game/types';
import { shuffle } from '../party/common';
import type { Store } from '../store/types';
import { react, text, type ExtrasCtx, type GroupMsg } from './contexto';
import { readState, updateState } from './estado';
import { GAMES, gameEntry, nameOf, type SendAs } from './jogos';
import { addDays, brMs, weekStart } from './tempo';

/**
 * 5 em Cartaz (plano 64.5): são mais de 40 jogos e ninguém sabe qual abrir.
 * O grupo escolhe 5 por semana entre 8; *surpresa* abre um deles, e partida
 * de jogo em cartaz vale o dobro no ranking da semana.
 */
interface Bill {
  /** Os 5 que estão valendo. */
  now: string[];
  /** Votação aberta: 8 opções, votos por pessoa e quando fecha. */
  ballot: { options: string[]; votes: Record<string, number[]>; closesAt: number } | null;
  /** O último que saiu na *surpresa*. */
  last: string;
}

const keyOf = (groupJid: string) => `cartaz:${groupJid}`;
const SHOWN = 5;
const OPTIONS = 8;
const draw = (n: number, avoid: string[], rng: () => number) => {
  const ids = shuffle(GAMES.map((g) => g.id as string), rng);
  return [...ids.filter((id) => !avoid.includes(id)), ...ids.filter((id) => avoid.includes(id))].slice(0, n);
};

/** Fecha a votação vencida: os 5 mais votados (empate: a ordem da cédula). */
function settle(b: Bill, nowMs: number): void {
  if (!b.ballot || nowMs < b.ballot.closesAt) return;
  const count = b.ballot.options.map((id, i) => ({ id, n: Object.values(b.ballot!.votes).filter((v) => v.includes(i + 1)).length, i }));
  b.now = count.sort((a, c) => c.n - a.n || a.i - c.i).slice(0, SHOWN).map((x) => x.id);
  b.ballot = null;
}

async function current(ctx: Pick<ExtrasCtx, 'store' | 'groupJid' | 'nowMs' | 'rng'>): Promise<Bill> {
  const peek = await readState<Bill>(ctx.store, keyOf(ctx.groupJid));
  if (peek && peek.now.length && !(peek.ballot && ctx.nowMs >= peek.ballot.closesAt)) return peek;
  return updateState<Bill, Bill>(ctx.store, keyOf(ctx.groupJid), () => ({ now: draw(SHOWN, [], ctx.rng), ballot: null, last: '' }), (b) => {
    settle(b, ctx.nowMs);
    return b;
  });
}

/** Os 5 da semana (para a ajuda, a Noite do Jogo e o dobro da semana). */
export async function onBill(ctx: Pick<ExtrasCtx, 'store' | 'groupJid' | 'nowMs' | 'rng'>): Promise<string[]> {
  return (await current(ctx)).now;
}

export async function billLine(store: Store, groupJid: string, nowMs: number, rng: () => number): Promise<string> {
  const ids = await onBill({ store, groupJid, nowMs, rng });
  return `🎟️ *Em cartaz nesta semana* (valem o dobro no ranking da semana):\n${ids.map((id) => `• *${gameEntry(id)?.command ?? nameOf(id)}*`).join('\n')}\nNa dúvida, mande *surpresa*.`;
}

const ballotRows = (b: Bill) =>
  b.ballot!.options.map((id, i) => ({ mark: String(i + 1), head: nameOf(id), note: gameEntry(id)?.pitch ?? '', value: String(Object.values(b.ballot!.votes).filter((v) => v.includes(i + 1)).length) }));

/** Domingo, 20h: abre a votação dos 5 da semana que vem. */
export async function openBallot(ctx: ExtrasCtx, day: string): Promise<Outgoing[]> {
  const monday = addDays(weekStart(day), 7);
  const b = await updateState<Bill, Bill>(ctx.store, keyOf(ctx.groupJid), () => ({ now: draw(SHOWN, [], ctx.rng), ballot: null, last: '' }), (s) => {
    settle(s, ctx.nowMs);
    s.ballot = { options: draw(OPTIONS, s.now, ctx.rng), votes: {}, closesAt: brMs(monday, 12) };
    return s;
  });
  return [
    {
      type: 'image',
      image: { kind: 'cartaz', tag: '5 em Cartaz', title: 'O que joga na semana?', subtitle: 'os 5 mais votados ficam em cartaz', accent: 'lime', rows: ballotRows(b).map(({ value: _value, ...r }) => r), footer: 'Vote até segunda, 12h: cartaz 1 3 5' },
      caption: '🎟️ *5 em Cartaz*: escolha até 5 pelo número. Exemplo: *cartaz 1 3 5*. Fecha segunda, ao meio-dia.\nJogo em cartaz vale o *dobro* no ranking da semana.',
    },
  ];
}

const BILL = /^(em cartaz|cartaz|5 em cartaz|o que esta em cartaz)$/;
const VOTE = /^cartaz ((?:[1-8][ ,]*)+)$/;
const SURPRISE = /^(surpresa|jogo surpresa|abrir surpresa|me surpreenda)$/;

export async function handleBill(ctx: GroupMsg, send: SendAs): Promise<Outgoing[] | null> {
  const { norm, msg } = ctx;
  const vote = norm.match(VOTE);
  if (vote) {
    await current(ctx);
    const picks = [...new Set([...vote[1]].filter((c) => /\d/.test(c)).map(Number))].slice(0, SHOWN);
    return updateState<Bill, Outgoing[]>(ctx.store, keyOf(ctx.groupJid), () => ({ now: [], ballot: null, last: '' }), (b) => {
      if (!b.ballot) return [text('A votação já fechou. Mande *em cartaz* para ver os 5 da semana.')];
      b.ballot.votes[msg.senderJid] = picks;
      return [react(msg, '🎟️')];
    });
  }
  if (BILL.test(norm)) {
    const b = await current(ctx);
    return [
      {
        type: 'image',
        image: { kind: 'cartaz', tag: '5 em Cartaz', title: 'Em cartaz', subtitle: 'valem o dobro no ranking da semana', accent: 'lime', rows: b.now.map((id, i) => ({ mark: String(i + 1), head: nameOf(id), note: gameEntry(id)?.command ?? '' })), footer: 'Na dúvida: surpresa' },
        ...(b.ballot ? { caption: `Votação da próxima semana aberta: ${b.ballot.options.map((id, i) => `${i + 1}. ${nameOf(id)}`).join(' · ')}\nVote com *cartaz 1 3 5*.` } : {}),
      },
    ];
  }
  if (!SURPRISE.test(norm) || (await ctx.store.getActiveMatch(ctx.groupJid))) return null;
  const b = await current(ctx);
  const pool = b.now.filter((id) => id !== b.last && gameEntry(id));
  const id = pool[Math.floor(ctx.rng() * pool.length) % pool.length] ?? b.now[0];
  await updateState<Bill, void>(ctx.store, keyOf(ctx.groupJid), () => b, (s) => void (s.last = id));
  const out = await send({ ...msg, text: gameEntry(id)!.command });
  return [text(`🎲 Deu *${nameOf(id)}*: ${gameEntry(id)!.pitch}.`), ...out];
}

