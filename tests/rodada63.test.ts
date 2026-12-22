/**
 * Plano 63: Botafogo recheado no Pior Time do Século, a pedido do admin,
 * com o goleiro Neto. Todo nome novo tem fonte e posição autêntica; o Bastos
 * sai porque foi titular do Botafogo campeão de 2024.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PiorTimeParty } from '../src/lib/game/types';
import { NEWS } from '../src/lib/game/novidades';
import { PIOR_CLUBS, PIOR_SOURCES, getPiorClub } from '../src/lib/party/content/piortime';
import { PIOR_SLOTS, buildPool, closePiorRound, newPiorTime, openPiorRound, startPiorTime } from '../src/lib/party/piortime';

function play(clubId: string, seed0: number, onRound: (st: PiorTimeParty) => void): PiorTimeParty {
  let seed = seed0;
  const rng = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const c = getPiorClub(clubId)!;
  const st = { kind: 'party', status: 'LOBBY', host: { jid: 'a', name: 'A' }, players: [], createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [], ...newPiorTime(c, '2026-12-12', buildPool(c), [], []) } as unknown as PiorTimeParty;
  const deps = { now: new Date(0), rng } as never;
  startPiorTime(st, deps);
  for (let i = 0; i < 20 && st.status === 'PLAYING'; i++) {
    onRound(st);
    st.votes = { x: Math.floor(rng() * st.offer.length) };
    closePiorRound(st, deps, '');
    if (st.status === 'PLAYING') {
      st.intermission = false;
      openPiorRound(st, deps);
    }
  }
  return st;
}

const bota = () => getPiorClub('botafogo')!;
const find = (name: string) => bota().candidates.find((c) => c.name === name);

test('Pior Time: o Botafogo tem todas as posições recheadas', () => {
  const by: Record<string, number> = {};
  for (const c of bota().candidates) by[c.pos] = (by[c.pos] ?? 0) + 1;
  assert.ok(by.GOL >= 4, `GOL ${by.GOL}`);
  assert.ok(by.LD >= 7, `LD ${by.LD}`);
  assert.ok(by.LE >= 5, `LE ${by.LE}`);
  assert.ok(by.ZAG >= 7, `ZAG ${by.ZAG}`);
  assert.ok(by.MEI >= 15, `MEI ${by.MEI}`);
  assert.ok(by.ATA >= 10, `ATA ${by.ATA}`);
  assert.ok(bota().candidates.length >= 48);
});

test('Pior Time: no Botafogo, toda votação tem 5 nomes da posição, menos a do gol (4)', () => {
  for (let run = 1; run <= 40; run++) {
    const st = play('botafogo', run, (s) => {
      const slot = PIOR_SLOTS[s.round];
      assert.ok(s.offer.every((i) => s.pool[i].pos === slot.pos), `fora da posição em ${slot.pos}`);
      assert.equal(s.offer.length, slot.pos === 'GOL' ? 4 : 5, `${slot.label}: ${s.offer.length} nomes`);
      assert.equal(new Set(s.offer.map((i) => s.pool[i].name)).size, s.offer.length, 'nome repetido');
    });
    assert.equal(st.status, 'FINISHED');
    assert.equal(st.picks.length, 11);
  }
});

test('Pior Time: nomes novos do Botafogo (plano 63), com fonte', () => {
  const novos: Array<[string, string, string]> = [
    ['Neto', 'GOL', 'bota-neto'],
    ['Diego Loureiro', 'GOL', 'bota-loureiro'],
    ['Barrandeguy', 'LD', 'bota-erros-2020'],
    ['Gustavo Cascardo', 'LD', 'bota-erros-2020'],
    ['Saravia', 'LD', 'bota-laterais-2022'],
    ['Danilo Barcelos', 'LE', 'bota-erros-2020'],
    ['Jonathan Silva', 'LE', 'bota-laterais-2022'],
    ['Gilson', 'LE', 'bota-gilson'],
    ['Benevenuto', 'ZAG', 'bota-benevenuto'],
    ['Ruan Renato', 'ZAG', 'bota-erros-2020'],
    ['Philipe Sampaio', 'ZAG', 'bota-sampaio'],
    ['Dudu Cearense', 'MEI', 'bota-nem'],
    ['Arévalo Ríos', 'MEI', 'bota-nem'],
    ['Carlos Alberto', 'MEI', 'bota-nem'],
    ['Montillo', 'MEI', 'bota-nem'],
    ['Luiz Otávio', 'MEI', 'bota-erros-2020'],
    ['Rentería', 'MEI', 'bota-erros-2020'],
    ['Rodrigo Aguirre', 'ATA', 'bota-aguirre'],
    ['Iván Angulo', 'ATA', 'bota-erros-2020'],
    ['Kieza', 'ATA', 'bota-kieza'],
  ];
  for (const [name, pos, source] of novos) {
    const c = find(name);
    assert.ok(c, `sem ${name}`);
    assert.equal(c.pos, pos, name);
    assert.equal(c.source, source, name);
    assert.match(PIOR_SOURCES[source]?.url ?? '', /^https:\/\//, source);
    assert.ok((c.note ?? '').length <= 60, `${name}: nota longa`);
  }
  // O Neto foi pedido do admin: passagem de 2025 a 2026, já encerrada (rescisão em junho).
  assert.equal(find('Neto')?.years, '2025-2026');
  // O Bastos sai: titular do Botafogo campeão da Libertadores e do Brasileiro de 2024.
  assert.equal(find('Bastos'), undefined);
});

test('Pior Time: o total sobe para 459 e as novidades não mudam', () => {
  assert.equal(PIOR_CLUBS.reduce((a, c) => a + c.candidates.length, 0), 459);
  // Pedido do dono: mudança de nomes do Pior Time não vai para as novidades.
  const newer = NEWS.slice(0, NEWS.findIndex((n) => n.id === '2026-12-11d'));
  assert.ok(!newer.some((n) => n.items.some((i) => /Pior Time/.test([i.head, ...i.lines].join(' ')))));
});
