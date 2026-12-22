import { isPartyOver } from './partida';
import type { Outgoing } from '../game/types';
import type { Store } from '../store/types';
import type { ExtrasCtx } from './contexto';
import { readState, updateState } from './estado';
import type { FeatureId } from './recursos';
import { DAY, HOUR, MINUTE, addDays, brMs, dayKey, weekday } from './tempo';

/**
 * O relógio de cada grupo: um só agendamento (QStash) por vez, sempre para o
 * próximo horário das novidades ligadas. Se o agendador falhar, a primeira
 * mensagem do grupo depois do horário faz o que ficou para trás.
 *
 * Regras de convivência (plano 64.5): nada sai no meio de uma partida, e no
 * máximo 2 mensagens espontâneas por dia; o que é opcional cede a vez.
 */
export interface Slot {
  key: string;
  feature: FeatureId;
  /** 0 = domingo ... 6 = sábado. */
  days: number[];
  hour: number;
  minute: number;
  /** Cede a vez quando o dia já teve 2 mensagens. */
  optional?: boolean;
  run(ctx: ExtrasCtx, day: string): Promise<Outgoing[]>;
}

export const DAILY_LIMIT = 2;
/** Passou disso, o horário perdido não é mais cumprido. */
const LATE_MS = 3 * HOUR;
const BUSY_RETRY_MS = 10 * MINUTE;

interface Clock {
  nextAt: number | null;
  /** Último dia em que cada horário rodou. */
  done: Record<string, string>;
  spent: { day: string; n: number };
}

const keyOf = (groupJid: string) => `extras-relogio:${groupJid}`;
const empty = (): Clock => ({ nextAt: null, done: {}, spent: { day: '', n: 0 } });
/** Próximo horário de cada grupo, na memória do processo (evita ler o banco a cada mensagem). */
const memory = new WeakMap<Store, Map<string, number>>();

const remember = (store: Store, groupJid: string, at: number) => {
  const map = memory.get(store) ?? new Map<string, number>();
  map.set(groupJid, at);
  memory.set(store, map);
};

/** Horários vencidos hoje (ou ontem, perto da meia-noite) que ainda não rodaram. */
export function dueSlots(slots: Slot[], done: Record<string, string>, nowMs: number): Array<{ slot: Slot; day: string; at: number }> {
  const today = dayKey(nowMs);
  return [addDays(today, -1), today]
    .flatMap((day) => slots.filter((s) => s.days.includes(weekday(day))).map((slot) => ({ slot, day, at: brMs(day, slot.hour, slot.minute) })))
    .filter(({ slot, day, at }) => at <= nowMs + MINUTE && at > nowMs - LATE_MS && (done[slot.key] ?? '') < day)
    .sort((a, b) => a.at - b.at);
}

/** O próximo horário depois de agora; no máximo 24 h (o QStash aceita até 7 dias, e um toque por dia mantém a corrente viva). */
export function nextSlotAt(slots: Slot[], nowMs: number): number | null {
  if (!slots.length) return null;
  const today = dayKey(nowMs);
  const times: number[] = [];
  for (let i = 0; i < 8; i++) {
    const day = addDays(today, i);
    for (const s of slots) if (s.days.includes(weekday(day))) times.push(brMs(day, s.hour, s.minute));
  }
  const next = Math.min(...times.filter((t) => t > nowMs + MINUTE));
  return Math.min(next, nowMs + DAY);
}

const isSpoken = (out: Outgoing[]) => out.some((o) => o.type === 'text' || o.type === 'image');

/**
 * Cumpre o que venceu e agenda o próximo horário. `token` = o agendamento que
 * chegou; se outro já tomou o lugar dele, não agenda de novo.
 */
export async function runClock(ctx: ExtrasCtx, slots: Slot[], opts: { from: 'tick' | 'message' | 'switch'; at?: number; busy?: () => Promise<boolean> }): Promise<Outgoing[]> {
  if (!slots.length) return [];
  const { store, groupJid, nowMs } = ctx;
  const saved = (await readState<Clock>(store, keyOf(groupJid))) ?? empty();
  const stale = saved.nextAt === null || saved.nextAt < nowMs - 2 * MINUTE;
  if (opts.from === 'message' && !stale) {
    remember(store, groupJid, saved.nextAt!);
    return [];
  }
  // Tick atrasado de uma corrente antiga: outro agendamento já está valendo.
  if (opts.from === 'tick' && opts.at !== undefined && saved.nextAt !== null && opts.at !== saved.nextAt && !stale) return [];

  const due = dueSlots(slots, saved.done, nowMs);
  const open = due.length ? await store.getActiveMatch(groupJid) : null;
  const playing = Boolean(open && !isPartyOver(open.state, nowMs)) || Boolean(due.length && (await opts.busy?.()));
  const today = dayKey(nowMs);
  const spent = saved.spent.day === today ? saved.spent.n : 0;
  const out: Outgoing[] = [];
  let retryAt: number | null = null;
  for (const { slot, day } of due) {
    if (playing) {
      retryAt = nowMs + BUSY_RETRY_MS;
      break;
    }
    const go = await updateState<Clock, boolean>(store, keyOf(groupJid), empty, (c) => {
      if ((c.done[slot.key] ?? '') >= day) return false;
      c.done[slot.key] = day;
      return true;
    });
    if (!go) continue;
    if (slot.optional && spent >= DAILY_LIMIT) continue;
    try {
      out.push(...(await slot.run(ctx, day)));
    } catch (error) {
      console.error(`horário ${slot.key} falhou`, error);
    }
  }
  const nextAt = Math.min(retryAt ?? Infinity, nextSlotAt(slots, nowMs) ?? nowMs + DAY);
  await updateState<Clock, void>(store, keyOf(groupJid), empty, (c) => {
    c.nextAt = nextAt;
    // Uma onda (domingo, 20h: campeão da semana e votação) conta como uma vez.
    if (isSpoken(out)) c.spent = { day: today, n: (c.spent.day === today ? c.spent.n : 0) + 1 };
  });
  remember(store, groupJid, nextAt);
  return [...out, { type: 'schedule', groupJid, delaySeconds: Math.max(1, Math.round((nextAt - nowMs) / 1000)), token: `extras:hora:${nextAt}` }];
}

/** Rápido: o relógio deste grupo está em dia? (só lê o banco se não souber) */
export const clockIsFine = (store: Store, groupJid: string, nowMs: number): boolean => (memory.get(store)?.get(groupJid) ?? 0) > nowMs - 2 * MINUTE;
export const forgetClock = (store: Store, groupJid: string): void => void memory.get(store)?.delete(groupJid);
