import { ConflictError } from '../game/conflict';
import type { Store } from '../store/types';

/** Estados do plano 65: um JSON por assunto, com "rev" para duas mensagens no mesmo segundo não se apagarem. */
export type WithRev<T> = T & { rev: number };

export async function readState<T extends object>(store: Store, key: string): Promise<WithRev<T> | null> {
  const raw = (await store.getImportState(key)) as WithRev<T> | null;
  return raw && typeof raw === 'object' ? raw : null;
}

/**
 * Lê, muda e grava. `change` devolve o que o chamador quer; se devolver
 * `false`, nada é gravado. Se outra mensagem gravou no meio, relê e refaz.
 */
export async function updateState<T extends object, R>(
  store: Store,
  key: string,
  initial: () => T,
  change: (state: WithRev<T>) => R | Promise<R>,
): Promise<R> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await readState<T>(store, key);
    const state: WithRev<T> = current ? structuredClone(current) : { ...initial(), rev: 0 };
    const result = await change(state);
    if (result === false) return result;
    const next = { ...state, rev: (current?.rev ?? 0) + 1 };
    if (await store.saveImportStateIfRev(key, next, current ? (current.rev ?? 0) : null)) return result;
  }
  throw new ConflictError();
}
