/**
 * Rodada 33 (plano 59): Pior Time do Século com 4 nomes em toda votação,
 * improviso até no gol e nomes que viraram meme.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PiorTimeParty } from '../src/lib/game/types';
import { PIOR_CLUBS, PIOR_SOURCES, getPiorClub } from '../src/lib/party/content/piortime';
import { PIOR_OPTIONS, PIOR_RULES, PIOR_SLOTS, buildPool, closePiorRound, newPiorTime, openPiorRound, piorVote, startPiorTime } from '../src/lib/party/piortime';

const club = (id: string) => PIOR_CLUBS.find((c) => c.id === id)!;
const find = (id: string, name: string) => club(id).candidates.find((c) => c.name === name);

function play(clubId: string, seed0: number, onRound: (st: PiorTimeParty, caption: string) => void): PiorTimeParty {
  let seed = seed0;
  const rng = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const c = getPiorClub(clubId)!;
  const st = { kind: 'party', status: 'LOBBY', host: { jid: 'a', name: 'A' }, players: [], createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [], ...newPiorTime(c, '2026-12-11', buildPool(c), [], []) } as unknown as PiorTimeParty;
  const deps = { now: new Date(0), rng } as never;
  let out = startPiorTime(st, deps);
  for (let i = 0; i < 20 && st.status === 'PLAYING'; i++) {
    const img = out.find((o) => o.type === 'image');
    onRound(st, img && img.type === 'image' ? img.caption ?? '' : '');
    st.votes = { x: Math.floor(rng() * st.offer.length) };
    closePiorRound(st, deps, '');
    if (st.status === 'PLAYING') {
      st.intermission = false;
      out = openPiorRound(st, deps);
    }
  }
  return st;
}

test('Pior Time: toda votação dos 12 clubes tem 4 nomes diferentes, sem quem já está no time', () => {
  assert.equal(PIOR_OPTIONS, 4);
  for (const c of PIOR_CLUBS) {
    for (let run = 0; run < 40; run++) {
      const st = play(c.id, run * 11 + 3, (s) => {
        assert.equal(s.offer.length, 4, `${c.id}: ${s.offer.length} nomes`);
        assert.equal(new Set(s.offer).size, 4, `${c.id}: nome repetido na votação`);
        const inTeam = new Set(s.picks.map((p) => p.cand));
        assert.ok(s.offer.every((i) => !inTeam.has(i)), `${c.id}: já escalado voltou`);
        // Quem é da posição vem antes de quem joga improvisado.
        const firstImp = s.offer.findIndex((i) => s.improvised.includes(i));
        if (firstImp >= 0) assert.ok(s.offer.slice(firstImp).every((i) => s.improvised.includes(i)), `${c.id}: ordem`);
      });
      assert.equal(st.status, 'FINISHED');
      assert.equal(st.picks.length, 11);
      assert.equal(new Set(st.picks.map((p) => p.cand)).size, 11);
    }
  }
});

test('Pior Time: improviso no gol só quando falta goleiro, e goleiro na linha só em último caso', () => {
  // Clubes com 4 goleiros ou mais nunca improvisam no gol.
  for (const c of PIOR_CLUBS.filter((x) => x.candidates.filter((y) => y.pos === 'GOL').length >= 4)) {
    play(c.id, 7, (s) => {
      if (PIOR_SLOTS[s.round].pos === 'GOL') assert.equal(s.improvised.length, 0, c.id);
    });
  }
  // Com listas longas (Fluminense e Grêmio), goleiro nunca vai para a linha.
  for (const id of ['fluminense', 'gremio']) {
    for (let run = 0; run < 20; run++) {
      play(id, run + 1, (s) => {
        if (PIOR_SLOTS[s.round].pos !== 'GOL') assert.ok(s.offer.every((i) => s.pool[i].pos !== 'GOL'), `${id}: goleiro na linha`);
      });
    }
  }
  // O Botafogo tem um goleiro só: a legenda avisa quem foi improvisado no gol.
  let caption = '';
  play('botafogo', 5, (s, cap) => {
    if (s.round === 0) caption = cap;
  });
  assert.match(caption, /Vote \*1\*, \*2\*, \*3\* ou \*4\*/);
  assert.match(caption, /jogam improvisados no gol \(faltou goleiro na lista\)/);
});

test('Pior Time: voto de 1 a 4, e as regras falam em 4 nomes', () => {
  const st = {
    status: 'PLAYING', closed: false, intermission: false, round: 0, offer: [0, 1, 2, 3],
    pool: ['Agenor', 'De Amores', 'Castillo', 'Renan'].map((name) => ({ name, pos: 'GOL', source: 'reel' })),
  } as unknown as PiorTimeParty;
  assert.equal(piorVote(st, '4'), 3);
  assert.equal(piorVote(st, 'voto 4'), 3);
  assert.equal(piorVote(st, '1'), 0);
  assert.equal(piorVote(st, '5'), null);
  assert.equal(piorVote(st, 'renan'), 3);
  assert.match(PIOR_RULES.join(' '), /com 4 nomes cada\. Vote no PIOR com \*1\*, \*2\*, \*3\* ou \*4\*/);
  assert.match(PIOR_RULES.join(' '), /até no gol/);
});

test('Pior Time: nomes que viraram meme, com fonte', () => {
  const memes: Array<[string, string, string, string]> = [
    ['vasco', 'Ribamar', 'ATA', 'vasco-ribamar'],
    ['flamengo', 'Deivid', 'ATA', 'fla-deivid'],
    ['vasco', 'Sidão', 'GOL', 'vasco-sidao'],
  ];
  for (const [id, name, pos, source] of memes) {
    const c = find(id, name);
    assert.ok(c, `${id}: sem ${name}`);
    assert.equal(c.pos, pos, name);
    assert.equal(c.source, source, name);
  }
  // Outros nomes novos desta rodada.
  for (const [id, name, pos] of [['palmeiras', 'Bruno', 'GOL'], ['palmeiras', 'Mouche', 'ATA'], ['santos', 'Bryan Ruiz', 'MEI'], ['cruzeiro', 'Anderson', 'GOL'], ['inter', 'Abel Hernández', 'ATA']] as const) {
    assert.equal(find(id, name)?.pos, pos, `${id}: ${name}`);
  }
  // Campeões ficam de fora (regra do plano 58).
  assert.equal(find('palmeiras', 'Vagner'), undefined);
  assert.equal(find('sao-paulo', 'Denis'), undefined);
  assert.equal(find('botafogo', 'Neto'), undefined);
  for (const key of ['vasco-ribamar', 'vasco-sidao', 'fla-deivid', 'pal-bruno', 'pal-mouche', 'santos-bryan', 'cru-anderson', 'inter-abel']) {
    assert.match(PIOR_SOURCES[key]?.url ?? '', /^https:\/\//, key);
  }
  const total = PIOR_CLUBS.reduce((a, c) => a + c.candidates.length, 0);
  assert.ok(total >= 410, `total ${total}`);
});
