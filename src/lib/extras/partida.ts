import type { SessionState } from '../game/types';

const LOBBY_MS = 15 * 60_000;
const IDLE_MS = 20 * 60_000;

/** A partida guardada já acabou ou foi abandonada? (os mesmos prazos das salas) */
export function isPartyOver(state: SessionState, nowMs: number): boolean {
  if (state.status === 'FINISHED' || state.status === 'CANCELLED') return true;
  return nowMs - state.updatedAt > (state.status === 'LOBBY' ? LOBBY_MS : IDLE_MS);
}
