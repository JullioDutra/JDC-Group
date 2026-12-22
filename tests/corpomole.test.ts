import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mundo } from './mundo';
import type { CorpoMoleParty } from '../src/lib/game/types';
import { corpoMoleCard, goalChance, newCorpoMole, onField, openPlay, parseShirts, pickSize, resolvePlay, runShootout, startCorpoMole } from '../src/lib/party/corpomole';
import { CM_LINES, PLAY_NAMES, RIVALS_CM } from '../src/lib/party/content/corpomole';
import { parsePartyStart } from '../src/lib/party/engine';
import { CLUBS } from '../src/lib/game/teams';
import { normalize } from '../src/lib/game/text';

/** Sorteio de boa qualidade e repetível (mulberry32). */
const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

test('Corpo Mole: conteúdo (30 adversários inventados, 25 frases por lance, tudo com quem participou)', () => {
  assert.equal(RIVALS_CM.length, 30);
  assert.equal(new Set(RIVALS_CM.map((r) => r.id)).size, 30);
  const real = new Set(CLUBS.map((c) => normalize(c.name)));
  for (const r of RIVALS_CM) assert.ok(!real.has(normalize(r.name)), `clube de verdade: ${r.name}`);
  for (const kind of ['golNosso', 'golPerdido', 'defesa', 'golSofrido'] as const) assert.ok(CM_LINES[kind].length >= 25, kind);
  for (const [kind, lines] of Object.entries(CM_LINES)) {
    assert.ok(lines.length >= 10, kind);
    assert.equal(new Set(lines).size, lines.length);
    for (const l of lines) assert.ok(l.includes('{n}'), l);
  }
  for (const n of [...PLAY_NAMES.ataque, ...PLAY_NAMES.defesa]) assert.ok(n.length <= 26, n);
  assert.deepEqual(parsePartyStart('abrir corpo mole'), { game: 'corpomole', rest: '' });
  assert.equal(parsePartyStart('esse time fez corpo mole'), null);
  assert.deepEqual(parseShirts('escalo 2 5 7'), [2, 5, 7]);
  assert.deepEqual(parseShirts('2 5 e 7'), [2, 5, 7]);
  assert.equal(parseShirts('bora 7'), null);
});

function table(n: number, rng: () => number): { s: CorpoMoleParty; deps: Parameters<typeof startCorpoMole>[1] } {
  const players = Array.from({ length: n }, (_, i) => ({ jid: `p${i}`, name: `P${i}`, score: 0, missed: 0, hits: 0, lastHitAt: 0 }));
  const s = { kind: 'party', status: 'LOBBY', host: players[0], players, createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [], ...newCorpoMole() } as unknown as CorpoMoleParty;
  return { s, deps: { rng, now: new Date(0), seen: [] } as unknown as Parameters<typeof startCorpoMole>[1] };
}

/** Partida sem expulsão; `soft`: o sabotador amarela sempre que é escalado. */
function lost(n: number, soft: boolean, rng: () => number): boolean {
  const { s, deps } = table(n, rng);
  startCorpoMole(s, deps);
  for (let i = 0; i < 6; i++) {
    if (i) openPlay(s, deps);
    const p = s.plays[i];
    const field = onField(s);
    while (p.picked.length < pickSize(s)) {
      const j = field[Math.floor(rng() * field.length)];
      if (!p.picked.includes(j)) p.picked.push(j);
    }
    for (const j of p.picked) p.choices[j] = soft && s.moles.includes(j) ? 'amarela' : 'capricha';
    resolvePlay(s, deps);
  }
  if (s.goals[0] !== s.goals[1]) return s.goals[0] < s.goals[1];
  const field = onField(s);
  s.kickers = field.slice(0, 3);
  s.keeper = field[field.length - 1];
  s.corners = Object.fromEntries(field.filter((j) => soft && s.moles.includes(j)).map((j) => [j, j === s.keeper ? 'frango' : 'isolar']));
  const r = runShootout(s, rng);
  assert.notEqual(r.us, r.them);
  return r.us < r.them;
}

test('Corpo Mole: equilíbrio (limpo ganha ~8 em 10; com sabotador, perto do meio a meio)', () => {
  const rng = dice(5);
  const N = 2000;
  const rate = (n: number, soft: boolean) => {
    let x = 0;
    for (let i = 0; i < N; i++) if (lost(n, soft, rng)) x += 1;
    return x / N;
  };
  for (const n of [5, 8]) {
    const clean = rate(n, false);
    assert.ok(clean > 0.08 && clean < 0.22, `limpo, ${n}: ${clean}`);
  }
  for (const n of [4, 5, 6, 7, 8, 10]) {
    const soft = rate(n, true);
    assert.ok(soft > 0.38 && soft < 0.62, `com sabotador, ${n}: ${soft}`);
  }
  assert.ok(goalChance('ataque', 0, 'normal', true) > goalChance('ataque', 0, 'normal', false), 'moral depois da expulsão certa');
});

const stateOf = async (m: Mundo) => (await m.store.getActiveMatch(m.group))?.state as CorpoMoleParty;
const who = (jid: string) => jid.split('@')[0];

test('Corpo Mole: partida inteira, com papel secreto, VAR no intervalo e replay', async () => {
  const m = await new Mundo('2026-12-22T22:00:00Z').active();
  await m.say('ana', 'abrir corpo mole');
  for (const p of ['beto', 'caio']) await m.say(p, 'entrar');
  assert.match(await m.say('ana', 'começar'), /pelo menos 4/);
  await m.say('duda', 'entrar');
  await m.say('edu', 'entrar');
  const start = await m.raw('ana', 'começar');
  const dms = start.filter((o) => o.type === 'dm');
  assert.equal(dms.length, 5, 'um papel para cada um');
  assert.equal(dms.filter((o) => o.type === 'dm' && /pegou a mala/i.test(o.text)).length, 1);
  assert.ok(!start.some((o) => o.type === 'text' && /mala.*(Ana|Beto|Caio|Duda|Edu)/.test(o.text)), 'o grupo não vê quem é');
  let s = await stateOf(m);
  const mole = who(s.moles[0]);
  const honest = s.players.map((p) => who(p.jid)).filter((n) => n !== mole);

  for (let i = 0; i < 3; i++) {
    s = await stateOf(m);
    const captain = who(s.plays[i].captain);
    const other = s.players.map((p) => who(p.jid)).find((n) => n !== captain)!;
    assert.match(await m.say(other, '1 2 3'), /braçadeira|^$/);
    const team = [mole, ...honest].slice(0, 3).map((n) => s.shirts[`${n}@s.whatsapp.net`]);
    assert.match(await m.say(captain, `escalo ${team[0]} ${team[1]}`), /são \*3 camisas\*/);
    assert.match(await m.say(captain, `escalo ${team.join(' ')}`), /escalou[\s\S]*privado do bot/);
    assert.match(await m.say(mole, 'amarela'), /no \*privado do bot\*/, 'no grupo não vale');
    assert.match(await m.dm(honest[0], 'amarela'), /só vale \*capricha\*/);
    assert.match(await m.dm(mole, 'amarela'), /cara de quem tentou/);
    await m.dm(honest[0], 'capricha');
    await m.dm(honest[1], 'capricha');
    const told = await m.until(new Date(m.now + 3000).toISOString());
    assert.match(told, /🎙️/);
    assert.ok(!/amarelou/i.test(told), 'o bot não entrega quem foi');
    if (i < 2) await m.until(new Date(m.now + 13_000).toISOString());
    else assert.match(told, /INTERVALO[\s\S]*corpo mole em \*3 dos 3 lances\*/);
  }
  // Intervalo: o grupo acerta.
  s = await stateOf(m);
  const n = s.shirts[`${mole}@s.whatsapp.net`];
  assert.match(await m.say(mole, `var ${n}`), /votar em si/);
  for (const p of honest) await m.say(p, `var ${n}`);
  const out = await m.say(mole, 'segue o jogo');
  assert.match(out, /ERA CORPO MOLE!/);
  assert.equal((await stateOf(m)).expelled, `${mole}@s.whatsapp.net`);
  // 2º tempo sem ninguém mandar nada: o bot escala e todos caprichamos.
  const rest = await m.until(new Date(m.now + 20 * 60_000).toISOString());
  assert.match(rest, /auxiliar escalou/);
  assert.match(rest, /\[img:corpomole\][\s\S]*A mala estava com/);
  assert.equal(await stateOf(m), undefined, 'a partida acabou');
  const ranking = await m.store.getRanking(m.group, 10);
  assert.equal(ranking.length, 5);
});

test('Corpo Mole: expulsar inocente mantém a mala em campo; encerrar mostra a verdade sem mexer no ranking', async () => {
  const m = await new Mundo('2026-12-22T22:00:00Z', '1@g.us', {}, 21).active();
  await m.say('ana', 'abrir corpo mole');
  for (const p of ['beto', 'caio', 'duda', 'edu', 'fabi', 'gil']) await m.say(p, 'entrar');
  await m.say('ana', 'começar');
  let s = await stateOf(m);
  assert.equal(s.moles.length, 2, 'com 7, são dois');
  assert.match(corpoMoleCard(s, s.moles[0])!, /cúmplice/);
  for (let guard = 0; (await stateOf(m)).phase !== 'var' && guard < 40; guard++) await m.until(new Date(m.now + 15_000).toISOString());
  s = await stateOf(m);
  const innocent = s.players.find((p) => !s.moles.includes(p.jid))!;
  for (const p of s.players.filter((x) => x !== innocent)) await m.say(who(p.jid), `var ${s.shirts[innocent.jid]}`);
  assert.match(await m.say(who(innocent.jid), 'segue o jogo'), /ERA INOCENTE/);
  await m.until(new Date(m.now + 14_000).toISOString());
  s = await stateOf(m);
  assert.equal(s.phase, 'escala');
  assert.match(await m.say(who(s.plays[3].captain), `escalo ${s.shirts[innocent.jid]} 1 2`), /quem está em campo/);
  assert.match(await m.say('ana', 'encerrar'), /\[img:corpomole\][\s\S]*A mala estava com \*.+\* e \*.+\*/);
  assert.equal((await m.store.getRanking(m.group, 10)).length, 0);
});
