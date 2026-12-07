import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage } from '../src/lib/game/engine';
import { G12, getTeam } from '../src/lib/game/teams';
import type { CampeonatoParty, GuerraParty, Outgoing } from '../src/lib/game/types';
import { guerraClassicoPool, guerraClubPool } from '../src/lib/party/guerra';
import { MemoryStore } from '../src/lib/store/memory';
import { asText } from './helpers';

/** Pedido do grupo (07/12/2026): Guerra de Clubes brasileirão e Brasileirão do Grupo só com o G12. */
const G12_NAMES = ['Flamengo', 'Corinthians', 'Palmeiras', 'São Paulo', 'Santos', 'Vasco', 'Fluminense', 'Botafogo', 'Grêmio', 'Internacional', 'Atlético-MG', 'Cruzeiro'];

/** Sorteio com semente: cada semente dá uma ordem diferente, sempre a mesma. */
const seeded = (seed: number) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

test('G12: os 12 grandes, e só eles no sorteio do Brasileirão', () => {
  assert.equal(G12.length, 12);
  assert.equal(new Set(G12).size, 12);
  assert.deepEqual(G12.map((id) => getTeam(id)!.name).sort(), [...G12_NAMES].sort());
  for (let n = 2; n <= 8; n++) assert.deepEqual(guerraClubPool('br', n).map((t) => t.id).sort(), [...G12].sort(), `${n} jogadores`);
  // As outras ligas seguem com grandes e médios.
  assert.ok(guerraClubPool('eng', 8).some((t) => t.id === 'newcastle'));
  assert.ok(guerraClubPool('esp', 8).some((t) => t.id === 'sevilla'));

  const pool = guerraClassicoPool('br');
  assert.ok(pool.every((c) => c.clubs.every((id) => G12.includes(id))), 'só clássicos entre clubes do G12');
  for (const name of ['Fla-Flu', 'Gre-Nal', 'Clássico Mineiro', 'Majestoso', 'Dérbi Paulista', 'Clássico dos Milhões']) assert.ok(pool.some((c) => c.name === name), name);
  for (const name of ['Ba-Vi', 'Re-Pa', 'Atletiba', 'Clássico-Rei']) assert.ok(!pool.some((c) => c.name === name), `${name} fica de fora`);
});

async function startWith(cmd: string, n: number, seed: number) {
  const G = `g12-${seed}@g.us`;
  const store = new MemoryStore();
  let id = 0;
  const deps = { store, lookup: async () => null, rng: seeded(seed), now: () => new Date('2026-12-07T12:00:00Z') };
  const say = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `P${who}@s`, senderName: `P${who}`, text }, deps);
  await say('0', 'ativar jogos');
  const lobby = asText(await say('0', cmd));
  for (let k = 1; k < n; k++) await say(String(k), 'entrar');
  const start = asText(await say('0', 'começar'));
  return { lobby, start, state: (await store.getActiveMatch(G))!.state as GuerraParty | CampeonatoParty };
}

test('Guerra de Clubes brasileirão, Clássicos brasileirão e Brasileirão do Grupo: só clubes do G12', async () => {
  for (let seed = 1; seed <= 6; seed++) {
    const guerra = await startWith('abrir guerra de clubes brasileirão', 8, seed);
    assert.match(guerra.lobby, /só o \*G12\* do Brasileirão/);
    assert.equal(Object.keys(guerra.state.clubs).length, 8, 'todos recebem clube');
    assert.ok(Object.values(guerra.state.clubs).every((c) => G12.includes(c)), `guerra, semente ${seed}`);

    const classicos = await startWith('abrir guerra de clubes clássicos brasileirão', 8, seed);
    assert.match(classicos.lobby, /só clássicos do G12/);
    assert.equal(new Set(Object.values(classicos.state.clubs)).size, 8, 'ninguém fica de fora');
    assert.ok(Object.values(classicos.state.clubs).every((c) => G12.includes(c)), `clássicos, semente ${seed}`);

    const camp = await startWith('abrir brasileirão', 8, seed);
    assert.match(camp.lobby, /clube do \*G12\*/);
    assert.equal(Object.keys(camp.state.clubs).length, 8);
    assert.ok(Object.values(camp.state.clubs).every((c) => G12.includes(c)), `campeonato, semente ${seed}`);
  }
});
