/**
 * Plano 61: Pior Time do Século com 5 nomes em todo clube e defensores novos
 * com fonte. O limite de repetição e o piso de 3 nomes saíram no plano 62,
 * junto com o improviso (ver tests/rodada62.test.ts).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PiorTimeParty } from '../src/lib/game/types';
import { PIOR_CLUBS, PIOR_SOURCES, getPiorClub } from '../src/lib/party/content/piortime';
import { PIOR_OPTIONS, PIOR_RULES, buildPool, closePiorRound, newPiorTime, openPiorRound, piorOptions, startPiorTime } from '../src/lib/party/piortime';

function play(clubId: string, seed0: number, onRound?: (st: PiorTimeParty) => void): PiorTimeParty {
  let seed = seed0;
  const rng = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const c = getPiorClub(clubId)!;
  const st = { kind: 'party', status: 'LOBBY', host: { jid: 'a', name: 'A' }, players: [], createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [], ...newPiorTime(c, '2026-12-11', buildPool(c), [], []) } as unknown as PiorTimeParty;
  const deps = { now: new Date(0), rng } as never;
  startPiorTime(st, deps);
  for (let i = 0; i < 20 && st.status === 'PLAYING'; i++) {
    onRound?.(st);
    st.votes = { x: Math.floor(rng() * st.offer.length) };
    closePiorRound(st, deps, '');
    if (st.status === 'PLAYING') {
      st.intermission = false;
      openPiorRound(st, deps);
    }
  }
  return st;
}

test('Pior Time: 5 nomes por votação em todo clube, e as regras dizem isso', () => {
  assert.equal(PIOR_OPTIONS, 5);
  for (const c of PIOR_CLUBS) assert.equal(piorOptions(c), 5, c.id);
  assert.ok(PIOR_CLUBS.every((c) => c.options === undefined), 'nenhum clube com número próprio');
  assert.match(PIOR_RULES.join(' '), /até 5 nomes cada, todos da posição\. Vote no PIOR/);
  assert.doesNotMatch(PIOR_RULES.join(' '), /Fluminense/);
});

test('Pior Time: ninguém aparece em mais de 3 votações (só volta na mesma posição)', () => {
  for (const c of PIOR_CLUBS) {
    for (let run = 0; run < 20; run++) {
      const st = play(c.id, run * 17 + 2, (s) => {
        if (['fluminense', 'gremio'].includes(c.id)) assert.equal(s.offer.length, 5, `${c.id}: ${s.offer.length} nomes`);
      });
      assert.equal(st.status, 'FINISHED');
      assert.equal(st.picks.length, 11);
      const max = Math.max(...Object.values(st.seen ?? {}));
      assert.ok(max <= 3, `${c.id}: um nome apareceu ${max} vezes`);
    }
  }
});

test('Pior Time: estado salvo antes da contagem de aparições segue funcionando', () => {
  // Partida aberta antes da atualização não tem "seen": conta 1 para quem já apareceu.
  const st = play('botafogo', 9, (s) => {
    if (s.round === 4) delete (s as { seen?: unknown }).seen;
  });
  assert.equal(st.status, 'FINISHED');
  assert.equal(st.picks.length, 11);
});

test('Pior Time: defensores novos do plano 61, todos com fonte', () => {
  const novos: Array<[string, string, string, string]> = [
    ['botafogo', 'Diego Cavalieri', 'GOL', 'bola-lata-2020'],
    ['botafogo', 'Kelvin', 'LD', 'bola-lata-2020'],
    ['botafogo', 'Victor Luís', 'LE', 'bota-2020'],
    ['botafogo', 'Gegê', 'MEI', 'bota-vaiados'],
    ['vasco', 'Carlinhos', 'ATA', 'bola-lata-2020'],
    ['vasco', 'Marcos Júnior', 'ATA', 'bola-lata-2020'],
    ['flamengo', 'Thallyson', 'LE', 'fla-esquerda'],
    ['corinthians', 'Wellington Saci', 'LE', 'cor-esquerda'],
    ['palmeiras', 'Fernandinho', 'LE', 'pal-esquerda'],
    ['palmeiras', 'Fabrício', 'LE', 'pal-esquerda'],
    ['santos', 'Vladimir', 'GOL', 'santos-2023l'],
    ['cruzeiro', 'Alan Ruschel', 'LE', 'cru-2021'],
    ['inter', 'Fabrício', 'LE', 'inter-esquerda'],
    ['inter', 'Dalbert', 'LE', 'inter-esquerda'],
  ];
  for (const [id, name, pos, source] of novos) {
    const c = getPiorClub(id)!.candidates.find((x) => x.name === name);
    assert.ok(c, `${id}: sem ${name}`);
    assert.equal(c.pos, pos, name);
    assert.equal(c.source, source, name);
    assert.match(PIOR_SOURCES[source].url, /^https:\/\//, source);
    assert.ok(!c.years || !c.years.includes('2026'), `${name}: 2026 fica de fora`);
  }
  const total = PIOR_CLUBS.reduce((a, c) => a + c.candidates.length, 0);
  assert.ok(total >= 434, `total ${total}`);
});
