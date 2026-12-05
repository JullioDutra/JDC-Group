import { MemoryStore } from './memory';
import { NeonStore } from './neon';
import type { Store } from './types';

// No globalThis: no modo de desenvolvimento cada rota tem sua cópia do módulo,
// e o banco em memória precisa ser um só (em produção é sempre o Postgres).
const shared = globalThis as typeof globalThis & { __dueloStore?: Store };

/**
 * Garante as tabelas antes do primeiro uso (CREATE TABLE IF NOT EXISTS),
 * uma vez por instância da função. Assim o banco recém-criado funciona sem
 * rodar /api/admin/migrate à mão.
 */
function withSchema(neon: NeonStore): Store {
  let ready: Promise<void> | null = null;
  return new Proxy(neon, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof value !== 'function' || prop === 'migrate') return value;
      return async (...args: unknown[]) => {
        ready ??= target.migrate().catch((error) => {
          ready = null; // tenta de novo na próxima chamada
          throw error;
        });
        await ready;
        return (value as (...a: unknown[]) => unknown).apply(target, args);
      };
    },
  }) as Store;
}

/** Neon quando DATABASE_URL existe; memória (volátil) caso contrário. */
export function getStore(): Store {
  if (!shared.__dueloStore) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    shared.__dueloStore = url ? withSchema(new NeonStore(url)) : new MemoryStore();
  }
  return shared.__dueloStore;
}

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);
}
