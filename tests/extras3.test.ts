/**
 * Plano 65: o Álbum do Grupo, a Retrospectiva pelo comando e a Concentração
 * quando não há mais quem cortar.
 */
import './helpers';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PACK_SIZE, albumOf } from '../src/lib/extras/album';
import { newReality, readReality, reality21, realitySunday, type Reality } from '../src/lib/extras/concentracao';
import type { ExtrasCtx } from '../src/lib/extras/contexto';
import { updateState } from '../src/lib/extras/estado';
import { groupRetroSpec, myYear, retroYear } from '../src/lib/extras/retro';
import type { FinishedMatch } from '../src/lib/store/types';
import { Mundo } from './mundo';

const NUMBER = '5511999990001';
const PEOPLE = ['ana', 'beto', 'caio', 'duda', 'edu', 'fabi'];

test('Álbum: abre com 5 pessoas, dá um pacote por dia, e troca só repetida', async () => {
  const m = await new Mundo('2026-12-22T15:00:00Z').active();
  assert.equal(await m.say('ana', 'abrir pacote'), '', 'desligado, o bot não responde');
  await m.say('chefe', 'ligar álbum');
  assert.match(await m.say('ana', 'abrir pacote'), /O álbum abre quando 5 pessoas/);
  for (let i = 0; i < 3; i++) for (let p = 0; p < PEOPLE.length; p += 2) await m.win(PEOPLE[p], PEOPLE[p + 1]);
  const pack = (await m.raw('ana', 'abrir pacote')).find((o) => o.type === 'image');
  assert.ok(pack?.type === 'image' && pack.image.kind === 'cartaz' && pack.image.rows.length === PACK_SIZE);
  assert.match(await m.say('ana', 'abrir pacote'), /já abriu/);
  await m.until('2026-12-23T15:00:00Z');
  await m.say('ana', 'abrir pacote');
  let a = (await albumOf({ store: m.store, groupJid: m.group }))!;
  assert.equal(a.cards.length, 6);
  assert.equal(Object.values(a.people['ana@s.whatsapp.net'].cards).reduce((x, y) => x + y, 0), 2 * PACK_SIZE);

  // Troca: uma mão conhecida para cada um.
  await updateState(m.store, `album:${m.group}`, () => a, (s) => {
    s.people['ana@s.whatsapp.net'].cards = { 1: 2, 2: 1 };
    s.people[`${NUMBER}@s.whatsapp.net`] = { name: 'Beto', cards: { 3: 2, 1: 0 }, packs: 0, daily: '' };
  });
  const to = { mentions: [`${NUMBER}@s.whatsapp.net`] };
  assert.match(await m.say('ana', 'trocar 2 por 3 @beto', to), /Só repetida/);
  assert.match(await m.say('ana', 'trocar 1 por 3'), /Marque a pessoa/);
  assert.match(await m.say('ana', 'trocar 1 por 3 @beto', to), /oferece a \*1\./);
  assert.match(await m.say('caio', 'aceitar troca'), /Não há troca/);
  assert.match(await m.say(NUMBER, 'aceitar troca'), /Troca feita/);
  a = (await albumOf({ store: m.store, groupJid: m.group }))!;
  assert.deepEqual([a.people['ana@s.whatsapp.net'].cards[1], a.people['ana@s.whatsapp.net'].cards[3]], [1, 1]);
  assert.deepEqual([a.people[`${NUMBER}@s.whatsapp.net`].cards[3], a.people[`${NUMBER}@s.whatsapp.net`].cards[1]], [1, 1]);
  assert.match(await m.say('ana', 'meu álbum'), /Álbum de Ana\*: 3 de 6[\s\S]*Faltam/);
});

const fin = (day: string, hour: number, game: string, scores: Record<string, number>): FinishedMatch =>
  ({ game, winner: null, at: `${day}T${String(hour + 3).padStart(2, '0')}:00:00Z`, players: Object.entries(scores).map(([n, score]) => ({ jid: n, name: n, score })) }) as unknown as FinishedMatch;

test('Retrospectiva: carrasco, freguês, título e o ano certo em janeiro', () => {
  assert.equal(retroYear(Date.parse('2026-12-30T12:00:00Z')), 2026);
  assert.equal(retroYear(Date.parse('2027-01-05T12:00:00Z')), 2026, 'em janeiro ainda é a do ano que passou');
  const all = [
    ...Array.from({ length: 6 }, (_, i) => fin(`2026-11-1${i}`, 20, 'quemeh', { bia: 5, leo: 9, dudu: 1 })),
    fin('2026-11-20', 20, 'emoji', { bia: 7, dudu: 2 }),
  ];
  const y = myYear(all, 'bia', 1)!;
  assert.equal(y.matches, 7);
  assert.equal(y.nemesis?.name, 'leo');
  assert.equal(y.client?.name, 'dudu');
  assert.equal(y.title.name, 'Rei do Quase');
  assert.equal(y.peakHour, 20);
  assert.equal(myYear(all, 'ninguem', 0), null);
  const g = groupRetroSpec(2026, 'Resenha FC', all, [{ name: 'leo', wins: 6 }]);
  assert.match(g.title, /7 partidas/);
});

test('Retrospectiva: no grupo, a pessoa pede a dela e só o admin pede a do grupo', async () => {
  const m = await new Mundo('2026-12-30T20:00:00Z').active();
  await m.say('chefe', 'ligar retrospectiva');
  assert.match(await m.say('ana', 'minha retrospectiva'), /tem 0 partidas em 2026/);
  for (let i = 0; i < 5; i++) {
    await m.say('ana', 'abrir quem é');
    await m.say('beto', 'entrar');
    await m.say('ana', 'começar');
    const open = (await m.store.getActiveMatch(m.group))!;
    open.state.status = 'FINISHED';
    (open.state.players as Array<{ score: number }>)[0].score = 3;
    await m.store.saveMatch(open);
  }
  const mine = (await m.raw('ana', 'minha retrospectiva')).find((o) => o.type === 'image');
  assert.ok(mine?.type === 'image' && mine.image.kind === 'retro' && mine.image.scope === 'pessoa');
  assert.match(await m.say('beto', 'retrospectiva'), /com o admin/);
  const group = (await m.raw('chefe', 'retrospectiva')).find((o) => o.type === 'image');
  assert.ok(group?.type === 'image' && group.image.kind === 'retro' && group.image.scope === 'grupo');
});

test('Concentração: ciclo sem corte também anda, e a final sai mesmo assim', async () => {
  const m = await new Mundo('2027-01-29T23:59:00Z').active();
  const ctx: ExtrasCtx = { store: m.store, deps: m.deps, now: new Date(m.now), nowMs: m.now, rng: m.deps.rng!, groupJid: m.group, groupName: 'Resenha FC', on: ['concentracao'] };
  const base = (over: (r: Reality) => void) =>
    updateState<Reality, void>(m.store, `concentracao:${m.group}`, () => newReality('2027-01-11'), (r) => {
      r.start = '2027-01-11';
      r.people = ['ana', 'beto', 'caio'].map((n) => ({ jid: n, name: n, in: true, missed: 0 })) as unknown as Reality['people'];
      r.status = 'rolando';
      r.phase = 'voto';
      over(r);
    });
  await base((r) => {
    r.cycle.n = 6;
    r.comeback = { open: false, votes: {}, done: true };
  });
  const out = await reality21(ctx, '2027-01-29');
  assert.match(out.map((o) => (o.type === 'text' ? o.text : '')).join(), /sem corte[\s\S]*Final definida/);
  assert.equal((await readReality(m.store, m.group))!.status, 'final');
  // Repescagem aberta sem ninguém para voltar: fecha e não trava.
  await base((r) => (r.comeback = { open: true, votes: {}, done: false }));
  assert.deepEqual(await realitySunday(ctx, '2027-01-24'), []);
  assert.equal((await readReality(m.store, m.group))!.comeback.done, true);
});
