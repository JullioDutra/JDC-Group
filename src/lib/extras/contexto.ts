import type { EngineDeps } from '../game/engine';
import type { IncomingMessage, Outgoing } from '../game/types';
import type { Store } from '../store/types';
import type { FeatureId } from './recursos';

/** O que toda novidade do plano 65 recebe. */
export interface ExtrasCtx {
  store: Store;
  deps: EngineDeps;
  now: Date;
  nowMs: number;
  rng: () => number;
  groupJid: string;
  groupName: string;
  /** Novidades ligadas neste grupo. */
  on: FeatureId[];
}

export interface GroupMsg extends ExtrasCtx {
  msg: IncomingMessage;
  norm: string;
  admin: boolean;
}

export const text = (t: string): Outgoing => ({ type: 'text', text: t });
export const react = (msg: IncomingMessage, emoji: string): Outgoing => ({
  type: 'react', messageId: msg.id, senderJid: msg.senderJid, participant: msg.keyParticipant ?? msg.senderJid, emoji,
});
export const pickLine = <T>(list: readonly T[], rng: () => number): T => list[Math.floor(rng() * list.length) % list.length];
