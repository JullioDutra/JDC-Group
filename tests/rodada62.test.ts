/**
 * Plano 62: Pior Time do Século só com posição autêntica. Nada de
 * improvisado: goleiro só na votação do gol, lateral só na da lateral. Lista
 * curta da posição dá votação com menos nomes, nunca nome de outra posição.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PiorTimeParty } from '../src/lib/game/types';
import { PIOR_CLUBS, PIOR_SOURCES, getPiorClub } from '../src/lib/party/content/piortime';
import { PIOR_RULES, PIOR_SLOTS, buildPool, closePiorRound, newPiorTime, openPiorRound, startPiorTime } from '../src/lib/party/piortime';

function setup(clubId: string, seed0: number) {
  let seed = seed0;
  const rng = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const c = getPiorClub(clubId)!;
  const st = { kind: 'party', status: 'LOBBY', host: { jid: 'a', name: 'A' }, players: [], createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [], ...newPiorTime(c, '2026-12-11', buildPool(c), [], []) } as unknown as PiorTimeParty;
  const deps = { now: new Date(0), rng } as never;
  return { st, deps, rng };
}

function play(clubId: string, seed0: number, onRound: (st: PiorTimeParty, texts: string) => void): PiorTimeParty {
  const { st, deps, rng } = setup(clubId, seed0);
  let out = startPiorTime(st, deps);
  for (let i = 0; i < 20 && st.status === 'PLAYING'; i++) {
    onRound(st, JSON.stringify(out));
    st.votes = { x: Math.floor(rng() * st.offer.length) };
    out = closePiorRound(st, deps, '');
    if (st.status === 'PLAYING') {
      st.intermission = false;
      out = [...out, ...openPiorRound(st, deps)];
    }
  }
  return st;
}

test('Pior Time: toda votação só tem nome da posição, em todo clube', () => {
  for (const c of PIOR_CLUBS) {
    for (let run = 0; run < 40; run++) {
      const st = play(c.id, run * 13 + 5, (s, texts) => {
        const pos = PIOR_SLOTS[s.round].pos;
        for (const i of s.offer) assert.equal(s.pool[i].pos, pos, `${c.id}: ${s.pool[i].name} (${s.pool[i].pos}) na votação de ${pos}`);
        assert.deepEqual(s.improvised, []);
        assert.doesNotMatch(texts, /improvisad/i);
      });
      assert.equal(st.status, 'FINISHED');
      assert.equal(st.picks.length, 11);
      assert.ok(st.picks.every((p) => !p.improvised), `${c.id}: escolhido improvisado`);
      for (const p of st.picks) {
        if (p.cand < 0) continue;
        assert.equal(st.pool[p.cand].pos, PIOR_SLOTS.find((x) => x.id === p.slot)!.pos, `${c.id}: ${st.pool[p.cand].name} em ${p.slot}`);
      }
    }
  }
});

test('Pior Time: a votação leva todos os nomes da posição que ainda dá, até 5', () => {
  for (const c of PIOR_CLUBS) {
    for (let run = 0; run < 20; run++) {
      play(c.id, run * 3 + 1, (s) => {
        if (s.offer.length >= 5) return;
        // Votação com menos de 5: não sobrou ninguém da posição fora dela.
        const pos = PIOR_SLOTS[s.round].pos;
        const picked = new Set(s.picks.map((p) => p.cand));
        const left = s.pool.map((x, i) => ({ x, i })).filter(({ x, i }) => x.pos === pos && !picked.has(i) && !s.offer.includes(i));
        assert.deepEqual(left.map(({ x }) => x.name), [], `${c.id}: ${pos} com ${s.offer.length} nomes e sobrou gente`);
      });
    }
  }
});

test('Pior Time: Fluminense e Grêmio seguem com 5 nomes em toda votação', () => {
  for (const id of ['fluminense', 'gremio']) {
    for (let run = 0; run < 30; run++) play(id, run + 7, (s) => assert.equal(s.offer.length, 5, id));
  }
});

test('Pior Time: posição com um nome só entra direto, sem votação', () => {
  // O Inter tem um lateral-direito só na lista.
  const lds = getPiorClub('inter')!.candidates.filter((c) => c.pos === 'LD');
  assert.equal(lds.length, 1);
  const st = play('inter', 3, () => {});
  const ld = st.picks.find((p) => p.slot === 'LD')!;
  assert.equal(ld.direct, true);
  assert.equal(st.pool[ld.cand].name, lds[0].name);
});

test('Pior Time: partida aberta antes da atualização para de improvisar na votação seguinte', () => {
  const { st, deps } = setup('botafogo', 11);
  startPiorTime(st, deps);
  // Estado antigo: a votação do gol tinha um zagueiro improvisado.
  const zag = st.pool.findIndex((c) => c.pos === 'ZAG');
  st.improvised = [zag];
  st.votes = { x: 0 };
  closePiorRound(st, deps, '');
  st.intermission = false;
  openPiorRound(st, deps);
  assert.deepEqual(st.improvised, []);
  assert.ok(st.offer.every((i) => st.pool[i].pos === PIOR_SLOTS[st.round].pos));
});

test('Pior Time: as regras avisam que ninguém joga improvisado', () => {
  const rules = PIOR_RULES.join(' ');
  assert.match(rules, /até 5 nomes cada, todos da posição/);
  assert.match(rules, /Ninguém joga improvisado/);
  assert.doesNotMatch(rules, /até no gol/);
});

test('Pior Time: nomes novos do plano 62, todos da posição certa e com fonte', () => {
  const novos: Array<[string, string, string, string]> = [
    ['flamengo', 'Pará', 'LD', 'fla-para'],
    ['sao-paulo', 'Felipe Alves', 'GOL', 'sp-felipe-alves'],
    ['sao-paulo', 'Jandrei', 'GOL', 'sp-jandrei'],
    ['santos', 'Dodô', 'LE', 'santos-defesa-2023'],
    ['santos', 'Maicon', 'ZAG', 'santos-zaga-2023'],
    ['cruzeiro', 'Luciano Castán', 'ZAG', 'cru-defesa-2023'],
  ];
  for (const [id, name, pos, source] of novos) {
    const c = getPiorClub(id)!.candidates.find((x) => x.name === name);
    assert.ok(c, `${id}: sem ${name}`);
    assert.equal(c.pos, pos, name);
    assert.equal(c.source, source, name);
    assert.match(PIOR_SOURCES[source].url, /^https:\/\//, source);
    assert.ok(!c.years?.includes('2026'), `${name}: 2026 fica de fora`);
  }
  assert.equal(PIOR_CLUBS.reduce((a, c) => a + c.candidates.length, 0), 440);
});
