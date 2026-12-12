/**
 * Rodada 33 (plano 59): Pior Time do Século com 4 nomes em toda votação (até 5 da posição desde o plano 62),
 * nomes que viraram meme (o improviso no gol saiu no plano 62).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PiorTimeParty } from '../src/lib/game/types';
import { PIOR_CLUBS, PIOR_SOURCES, getPiorClub } from '../src/lib/party/content/piortime';
import { PIOR_OPTIONS, PIOR_RULES, PIOR_SLOTS, type PiorAdjust, buildPool, piorOptions, voteNumbers, closePiorRound, newPiorTime, openPiorRound, piorVote, startPiorTime } from '../src/lib/party/piortime';

const club = (id: string) => PIOR_CLUBS.find((c) => c.id === id)!;
const find = (id: string, name: string) => club(id).candidates.find((c) => c.name === name);

function play(clubId: string, seed0: number, onRound: (st: PiorTimeParty, caption: string) => void, adjust?: PiorAdjust): PiorTimeParty {
  let seed = seed0;
  const rng = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const c = getPiorClub(clubId)!;
  const st = { kind: 'party', status: 'LOBBY', host: { jid: 'a', name: 'A' }, players: [], createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [], ...newPiorTime(c, '2026-12-11', buildPool(c, adjust), [], []) } as unknown as PiorTimeParty;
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

test('Pior Time: votações com até 5 nomes diferentes (5 nas listas completas), sem quem já está no time', () => {
  assert.equal(PIOR_OPTIONS, 5);
  for (const c of PIOR_CLUBS) {
    const n = piorOptions(c);
    assert.equal(n, 5, c.id);
    for (let run = 0; run < 40; run++) {
      const st = play(c.id, run * 11 + 3, (s) => {
        // Desde o plano 62 só entra nome da posição: lista curta dá votação menor.
        const full = ['fluminense', 'gremio'].includes(c.id);
        if (full) assert.equal(s.offer.length, n, `${c.id}: ${s.offer.length} nomes`);
        else assert.ok(s.offer.length >= 2 && s.offer.length <= n, `${c.id}: ${s.offer.length} nomes`);
        assert.equal(new Set(s.offer).size, s.offer.length, `${c.id}: nome repetido na votação`);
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

test('Pior Time: ninguém improvisado (plano 62): goleiro só no gol e votação menor quando falta nome', () => {
  for (const c of PIOR_CLUBS) {
    for (let run = 0; run < 10; run++) {
      play(c.id, run + 1, (s, cap) => {
        const pos = PIOR_SLOTS[s.round].pos;
        assert.ok(s.offer.every((i) => s.pool[i].pos === pos), `${c.id}: fora da posição em ${pos}`);
        assert.equal(s.improvised.length, 0);
        assert.doesNotMatch(cap, /improvisad/);
      });
    }
  }
  // O Botafogo tem 4 goleiros (plano 63): a votação do gol sai com os 4.
  let caption = '';
  let gol: string[] = [];
  play('botafogo', 5, (s, cap) => {
    if (s.round === 0) {
      caption = cap;
      gol = s.offer.map((i) => s.pool[i].name);
    }
  });
  assert.deepEqual(gol.sort(), ['Castillo', 'Diego Cavalieri', 'Diego Loureiro', 'Neto']);
  assert.match(caption, /Vote \*1\*, \*2\*, \*3\* ou \*4\*/);
});

test('Pior Time: o voto vai até o número de nomes da votação, e as regras falam em até 5 da posição', () => {
  const st = {
    status: 'PLAYING', closed: false, intermission: false, round: 0, offer: [0, 1, 2, 3],
    pool: ['Agenor', 'De Amores', 'Castillo', 'Renan'].map((name) => ({ name, pos: 'GOL', source: 'reel' })),
  } as unknown as PiorTimeParty;
  assert.equal(piorVote(st, '4'), 3);
  assert.equal(piorVote(st, 'voto 4'), 3);
  assert.equal(piorVote(st, '1'), 0);
  assert.equal(piorVote(st, '5'), null, 'só tem 4 nomes');
  assert.equal(piorVote(st, 'renan'), 3);
  const st5 = { ...st, offer: [0, 1, 2, 3, 4], pool: [...st.pool, { name: 'Felipe Garcia', pos: 'GOL', source: 'flu-gol' }] } as unknown as PiorTimeParty;
  assert.equal(piorVote(st5, '5'), 4);
  assert.equal(piorVote(st5, '6'), null);
  assert.equal(voteNumbers(4), '*1*, *2*, *3* ou *4*');
  assert.equal(voteNumbers(5), '*1*, *2*, *3*, *4* ou *5*');
  assert.match(PIOR_RULES.join(' '), /até 5 nomes cada, todos da posição\. Vote no PIOR pelo número/);
  assert.match(PIOR_RULES.join(' '), /Ninguém joga improvisado/);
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
  // Neto (Botafogo) entrou no plano 63: chegou em 2025, não era do elenco campeão de 2024.
  for (const key of ['vasco-ribamar', 'vasco-sidao', 'fla-deivid', 'pal-bruno', 'pal-mouche', 'santos-bryan', 'cru-anderson', 'inter-abel']) {
    assert.match(PIOR_SOURCES[key]?.url ?? '', /^https:\/\//, key);
  }
  const total = PIOR_CLUBS.reduce((a, c) => a + c.candidates.length, 0);
  assert.ok(total >= 410, `total ${total}`);
});

test('Pior Time: o Fluminense segue as votações do vídeo, com mais 2 nomes da lista', () => {
  const flu = club('fluminense');
  const script = flu.script!;
  assert.deepEqual(Object.keys(script), PIOR_SLOTS.map((s) => s.id), 'uma votação do vídeo por vaga');
  const all = Object.values(script).flat();
  assert.equal(all.length, 33);
  assert.equal(new Set(all).size, 33, 'nome repetido no roteiro');
  for (const n of all) assert.ok(find('fluminense', n), `roteiro: ${n} não está na lista`);
  for (const [slot, names] of Object.entries(script)) {
    const pos = PIOR_SLOTS.find((s) => s.id === slot)!.pos;
    for (const n of names) assert.equal(find('fluminense', n)!.pos, pos, `${n} em ${slot}`);
  }
  assert.deepEqual(script.GOL, ['Rodolfo', 'Agenor', 'De Amores']);
  assert.deepEqual(script.ATA3, ['Ciel', 'Bryan Cabezas', 'Lucão do Break']);
  for (let run = 0; run < 30; run++) {
    play('fluminense', run * 5 + 2, (s) => {
      const slot = PIOR_SLOTS[s.round];
      const names = s.offer.map((i) => s.pool[i].name);
      assert.equal(names.length, 5);
      assert.deepEqual(names.slice(0, 3), script[slot.id], `${slot.id}: os 3 do vídeo, na ordem`);
      for (const i of s.offer.slice(3)) {
        const extra = s.pool[i];
        assert.equal(extra.pos, slot.pos, `${slot.id}: ${extra.name} é da mesma posição`);
        assert.ok(!all.includes(extra.name), `${slot.id}: ${extra.name} não é de outra votação do vídeo`);
      }
      assert.equal(s.improvised.length, 0);
      assert.equal(s.back.length, 0);
    });
  }
  // Nome que o admin tirou da lista sai da votação, e o bot completa com outro.
  play('fluminense', 9, (s) => {
    if (s.round !== 0) return;
    const names = s.offer.map((i) => s.pool[i].name);
    assert.equal(names.length, 5);
    assert.ok(!names.includes('Agenor'));
    assert.deepEqual(names.slice(0, 2), ['Rodolfo', 'De Amores']);
  }, { extras: [], removed: [{ club: 'fluminense', name: 'Agenor' }] });
  // Outros clubes não têm roteiro.
  assert.ok(PIOR_CLUBS.filter((c) => c.script).every((c) => c.id === 'fluminense'));
});

test('Pior Time: Fluminense com nomes de 2010 a 2020 (plano 60)', () => {
  const novos: Array<[string, string, string]> = [
    ['Henrique', 'ZAG', 'flu-henrique'], ['Rogério', 'LD', 'xi-fluminense'], ['Egídio', 'LE', 'flu-esquerda'],
    ['Wellington Monteiro', 'MEI', 'xi-fluminense'], ['Romarinho', 'ATA', 'flu-decada'], ['Guilherme', 'ATA', 'flu-decada'],
    ['Ciro', 'ATA', 'xi-fluminense'], ['Rhayner', 'ATA', 'xi-fluminense'], ['Ewandro', 'ATA', 'flu-2019'], ['Brenner', 'ATA', 'flu-2019'],
  ];
  for (const [name, pos, source] of novos) {
    const c = find('fluminense', name);
    assert.ok(c, name);
    assert.equal(c.pos, pos, name);
    assert.equal(c.source, source, name);
  }
  for (const key of ['flu-henrique', 'flu-esquerda', 'flu-2019']) assert.match(PIOR_SOURCES[key]?.url ?? '', /^https:\/\//, key);
  assert.equal(club('fluminense').candidates.length, 66);
  // Com 5 nomes, o Flu fecha todas as votações sem improviso e sem "de volta".
  for (let run = 0; run < 20; run++) {
    play('fluminense', run * 3 + 1, (s) => {
      assert.equal(s.improvised.length, 0);
      assert.equal(s.back.length, 0);
    });
  }
});
