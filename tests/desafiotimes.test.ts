import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTeam } from '../src/lib/game/teams';
import type { DesafioTimesParty, TimeChallenge } from '../src/lib/game/types';
import { DT_POINTS, TIME_POTS, goalOf, openPhase, potOf, startDesafioTimes, newDesafioTimes, desafioTimeout } from '../src/lib/party/desafiotimes';
import { parsePartyStart } from '../src/lib/party/engine';
import { CRAQUES } from './craques-fixture';
import { Mundo } from './mundo';

const jid = (n: string) => `${n}@s.whatsapp.net`;

test('Desafio dos Times: potes, comando e metas', () => {
  const all = TIME_POTS.flat();
  assert.equal(all.length, 36);
  assert.equal(new Set(all).size, 36);
  for (const id of all) assert.ok(getTeam(id), id);
  assert.equal(potOf('flamengo'), 1);
  assert.equal(potOf('avai'), 3);
  assert.deepEqual([goalOf('elenco', 'flamengo'), goalOf('elenco', 'avai'), goalOf('escalacao', 'avai')], [3, 2, 3]);
  assert.deepEqual(parsePartyStart('abrir desafio dos times'), { game: 'desafiotimes', rest: '' });
  assert.deepEqual(parsePartyStart('abrir desafio dos times serie a'), { game: 'desafiotimes', rest: 'serie-a' });
  assert.equal(parsePartyStart('que desafio dos times hein'), null);
});

test('Desafio dos Times: o mata-mata fecha com 1 campeão, de 4 a 16 pessoas', () => {
  for (let n = 4; n <= 16; n++) {
    let seed = n;
    const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const players = Array.from({ length: n }, (_, i) => ({ jid: `p${i}`, name: `P${i}`, score: 0, missed: 0, hits: 0, lastHitAt: 0 }));
    const s = { kind: 'party', status: 'LOBBY', host: players[0], players, createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [], ...newDesafioTimes(false) } as unknown as DesafioTimesParty;
    const deps = { rng, now: new Date(0), seen: [] } as unknown as Parameters<typeof startDesafioTimes>[1];
    startDesafioTimes(s, deps);
    assert.equal(new Set(Object.values(s.clubs)).size, n, 'um clube para cada, sem repetir');
    for (let guard = 0; s.status === 'PLAYING' && guard < 12; guard++) {
      if (s.intermission) {
        s.intermission = false;
        openPhase(s, deps);
      } else desafioTimeout(s, deps);
    }
    assert.equal(s.status, 'FINISHED', `${n} pessoas`);
    assert.equal(s.history.length, s.totalRounds);
    const scores = s.players.map((p) => p.score).sort((a, b) => b - a);
    assert.deepEqual(scores.slice(0, 3), [DT_POINTS.champion, DT_POINTS.vice, DT_POINTS.semi]);
  }
});

test('Desafio dos Times: partida com a base, da semifinal à taça', async () => {
  const m = await new Mundo('2026-12-22T22:00:00Z').active();
  await m.store.upsertPlayers(CRAQUES);
  await m.say('ana', 'abrir desafio dos times');
  for (const p of ['beto', 'caio', 'duda']) await m.say(p, 'entrar');
  assert.match(await m.say('ana', 'começar'), /O sorteio[\s\S]*SEMIFINAL/);
  const get = async () => (await m.store.getActiveMatch(m.group))!;
  /** Anda até o prazo da fase (cada desafio tem o seu tempo). */
  const untilDeadline = async () => m.until(new Date((await get()).state.deadline! + 2000).toISOString());
  const force = async (challenge: TimeChallenge, over: Partial<DesafioTimesParty> = {}) => {
    const match = await get();
    Object.assign(match.state as DesafioTimesParty, { challenge }, over);
    await m.store.saveMatch(match);
  };
  const clubs = { [jid('ana')]: 'flamengo', [jid('beto')]: 'corinthians', [jid('caio')]: 'fluminense', [jid('duda')]: 'gremio' };
  const ties = [
    { a: jid('ana'), b: jid('beto'), winner: null, how: '' },
    { a: jid('caio'), b: jid('duda'), winner: null, how: '' },
  ];
  // Elenco relâmpago: 3 nomes do próprio clube; o de outro clube não vale.
  await force('elenco', { clubs, ties });
  assert.match(await m.say('ana', 'Cafu'), /react:❌/, 'não jogou no Flamengo');
  for (const n of ['Zico', 'Romário']) assert.match(await m.say('ana', n), /react:✅/);
  assert.match(await m.say('ana', 'Zico'), /já usou/);
  assert.match(await m.say('beto', 'Rivaldo'), /react:✅/);
  assert.match(await m.say('ana', 'Adriano'), /react:🏁/);
  assert.equal(await m.say('beto', 'Tevez'), '', 'o confronto dele já acabou');
  // Caio e Duda empatam em 1 x 1 e decidem na morte súbita.
  await m.say('caio', 'Deco');
  await m.say('duda', 'Luis Suárez');
  assert.match(await untilDeadline(), /MORTE SÚBITA\*: .*Fluminense.*Grêmio/);
  const passed = await m.say('duda', 'Ronaldinho');
  assert.match(passed, /react:⚡[\s\S]*\[img:cartaz\]/);
  assert.match(passed, /\*FINAL\*[\s\S]*PONTE/, 'dois grandes na final: ponte');
  // Craque maior: vale o melhor nome, e dá para trocar até o fim.
  await force('craque');
  assert.match(await m.say('ana', 'Bebeto'), /react:✅/);
  assert.match(await m.say('duda', 'Dida'), /react:✅/);
  assert.match(await m.say('ana', 'Vinícius Júnior'), /react:✅/);
  const end = await untilDeadline();
  assert.match(end, /Ana\* é campeão com o \*Flamengo\*! \(Vinícius Júnior, o mais famoso\)/);
  assert.equal((await m.store.getRanking(m.group, 10))[0].name, 'Ana');
});
