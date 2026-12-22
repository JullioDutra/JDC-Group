/**
 * Plano 65, pacotes 1 e 2: a escolha por grupo, a Retrospectiva, o Cinturão,
 * o Treino do Dia, os 5 em cartaz, o ranking da semana e a Noite do Jogo.
 * Os testes passam pelo motor de verdade, com o relógio andando.
 */
import './helpers';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSwitch } from '../src/lib/extras/recursos';
import { DAILY_LIMIT, dueSlots, nextSlotAt } from '../src/lib/extras/relogio';
import { slotsOf } from '../src/lib/extras';
import { readNight } from '../src/lib/extras/noite';
import { readState } from '../src/lib/extras/estado';
import { challengeOf, answerOf } from '../src/lib/extras/treino';
import type { Belt } from '../src/lib/extras/cinturao';
import { Mundo } from './mundo';

const TER = '2026-12-22T15:00:00Z'; // terça, meio-dia em Brasília

test('Extras: os comandos de ligar e desligar, com e sem número do grupo', () => {
  assert.deepEqual(parseSwitch('ligar treino'), { on: true, all: false, ids: ['treino'] });
  assert.deepEqual(parseSwitch('Ligar o cinturão 2'), { on: true, all: false, ids: ['cinturao'], group: 2 });
  assert.deepEqual(parseSwitch('desligar treino e semana'), { on: false, all: false, ids: ['treino', 'semana'] });
  assert.deepEqual(parseSwitch('ligar 5 em cartaz'), { on: true, all: false, ids: ['cartaz'] });
  assert.deepEqual(parseSwitch('extras 3'), { panel: true, group: 3 });
  assert.equal(parseSwitch('ligar para o João'), null);
  assert.equal(parseSwitch('liga o treino amanhã'), null);
  const all = parseSwitch('ligar tudo');
  assert.ok(all && 'ids' in all && all.ids.length === 10);
});

test('Extras: grupo sem nada ligado não muda; só o admin liga', async () => {
  const m = await new Mundo(TER).active();
  for (const t of ['treino', 'cinturão', 'em cartaz', 'semana', 'minha retrospectiva', 'oi sexta', 'abrir pacote', 'fecho']) assert.equal(await m.say('ana', t), '', t);
  assert.equal(m.jobs.length, 0, 'nada agendado');
  assert.equal(await m.say('ana', 'ligar treino'), '', 'quem não é admin não liga');
  assert.match(await m.say('chefe', 'ligar treino'), /Ligado em \*Resenha FC\*: Treino do Dia/);
  assert.match(await m.say('chefe', 'extras'), /🟢 \*Treino do Dia\*[\s\S]*⚪ \*Cinturão\*/);
  // No privado, pelo número do grupo.
  assert.match(await m.dm('chefe', 'extras'), /🟢 \*Treino do Dia\*/);
  assert.match(await m.dm('chefe', 'ligar cinturão e semana 1'), /Cinturão, Ranking da Semana/);
  assert.match(await m.dm('chefe', 'desligar tudo 1'), /Desligado/);
  assert.equal(await m.say('ana', 'treino'), '');
  // O número errado mostra a lista de grupos.
  assert.match(await m.dm('chefe', 'ligar treino 9'), /1\. Resenha FC: nada ligado/);
});

test('Extras: em grupo só de Impostor, só liga o que não é de futebol', async () => {
  const m = new Mundo(TER);
  await m.say('chefe', 'ativar impostor');
  assert.match(await m.say('chefe', 'ligar treino'), /só do \*Impostor\*/);
  assert.match(await m.say('chefe', 'ligar conversa'), /Conversa da Sexta/);
});

test('Relógio: horários vencidos, próximo horário e o limite de uma onda por vez', () => {
  const slots = slotsOf(['semana', 'cartaz', 'treino', 'noite', 'sexta']);
  const dom = Date.parse('2026-12-27T23:00:00Z'); // domingo, 20h
  assert.deepEqual(dueSlots(slots, {}, dom).map((d) => d.slot.key).sort(), ['cartaz', 'semana']);
  assert.deepEqual(dueSlots(slots, { semana: '2026-12-27', cartaz: '2026-12-27' }, dom), []);
  assert.equal(new Date(nextSlotAt(slots, dom)!).toISOString(), '2026-12-28T00:30:00.000Z');
  assert.equal(nextSlotAt([], dom), null);
  assert.equal(DAILY_LIMIT, 2);
});

test('Cinturão: o líder é o primeiro dono, o desafio pede o aceite dos dois e a partida troca o dono', async () => {
  const m = await new Mundo(TER).active();
  await m.win('ana', 'beto', 3);
  await m.win('beto', 'caio', 1);
  await m.say('chefe', 'ligar cinturão');
  const first = await m.raw('caio', 'cinturão');
  assert.ok(first[0].type === 'image' && first[0].image.kind === 'cinturao' && first[0].image.holder === 'Ana');
  assert.match(await m.say('ana', 'desafiar cinturão'), /já é seu/);
  assert.match(await m.say('beto', 'desafiar cinturão'), /escolha o jogo pelo número/);
  assert.equal(await m.say('ana', '1'), '', 'só quem desafia escolhe');
  assert.match(await m.say('beto', '1'), /mande \*aceitar cinturão\* até/);
  assert.match(await m.say('ana', 'aceitar cinturão'), /bora cinturão/);
  const go = await m.say('beto', 'bora cinturão');
  assert.match(go, /VALE O CINTURÃO/);
  const open = await m.store.getActiveMatch(m.group);
  assert.ok(open, 'a partida abriu sozinha');
  // O dono desiste: o desafiante vence e leva.
  const end = await m.raw('ana', 'desistir');
  const st = (await readState<Belt>(m.store, `extras-cinturao:${m.group}`))!;
  assert.equal(await m.store.getActiveMatch(m.group), null);
  assert.equal(st.holder?.name, 'Beto');
  assert.ok(end.some((o) => o.type === 'image' && o.image.kind === 'cinturao'));
  assert.match(await m.say('ana', 'desafiar cinturão'), /fila do cinturão/, 'uma defesa por dia');
});

test('Cinturão: quem não aceita em 24 h perde por W.O., e quem perde espera 2 dias', async () => {
  const m = await new Mundo(TER).active();
  await m.win('ana', 'beto', 3);
  await m.say('chefe', 'ligar cinturão');
  await m.say('beto', 'desafiar cinturão');
  await m.say('beto', '2');
  await m.until('2026-12-23T16:00:00Z');
  const st = (await readState<Belt>(m.store, `extras-cinturao:${m.group}`))!;
  assert.equal(st.holder?.name, 'Beto');
  assert.equal(st.record?.name, 'Ana');
});

test('Treino do Dia: vai no privado, corrige o palpite, e o placar sai às 21h30 sem a resposta', async () => {
  const m = await new Mundo(TER).active();
  await m.say('chefe', 'ligar treino');
  const out = await m.raw('ana', 'treino');
  assert.ok(out.some((o) => o.type === 'dm' && /Treino/i.test(o.text)));
  const ch = await challengeOf(m.store, '2026-12-22', Math.random);
  assert.equal(ch.kind, 'quemeh', 'terça é Quem é?');
  assert.match(await m.dm('ana', 'xaropinho da silva'), /🟥|🟨/);
  assert.match(await m.dm('ana', answerOf(ch)), /Acertou[\s\S]*1º de 1/);
  assert.match(await m.dm('ana', 'treino'), /Você já treinou hoje/);
  await m.dm('beto', 'treino');
  const night = await m.until('2026-12-23T00:31:00Z');
  assert.match(night, /Ana/);
  assert.ok(!night.includes(answerOf(ch)), 'a resposta não aparece no grupo');
  // No dia seguinte sem ninguém treinar, nada sai.
  assert.equal(await m.until('2026-12-24T02:00:00Z'), '');
});

test('5 em cartaz: mostra os 5, abre um na surpresa, vota no domingo e fecha na segunda', async () => {
  const m = await new Mundo(TER).active();
  await m.say('chefe', 'ligar cartaz e semana');
  const bill = await m.raw('ana', 'em cartaz');
  assert.ok(bill[0].type === 'image' && bill[0].image.kind === 'cartaz' && bill[0].image.rows.length === 5);
  assert.match(await m.say('ana', 'ajuda'), /Em cartaz nesta semana/);
  assert.match(await m.say('ana', 'surpresa'), /🎲 Deu \*/);
  assert.ok(await m.store.getActiveMatch(m.group), 'a surpresa abriu a sala');
  await m.say('ana', 'encerrar');
  const said = await m.until('2026-12-27T23:01:00Z');
  assert.match(said, /5 em Cartaz/);
  assert.equal(await m.say('ana', 'cartaz 2 4'), '[react:🎟️]');
  assert.equal(await m.say('beto', 'cartaz 2 5 6'), '[react:🎟️]');
  const ballot = (await readState<{ ballot: { options: string[] } }>(m.store, `cartaz:${m.group}`))!.ballot.options;
  await m.until('2026-12-28T15:30:00Z');
  const now = await m.raw('ana', 'em cartaz');
  const names = (await readState<{ now: string[] }>(m.store, `cartaz:${m.group}`))!.now;
  assert.equal(names[0], ballot[1], 'o mais votado vem primeiro');
  assert.ok(names.includes(ballot[3]) && names.includes(ballot[4]) && names.includes(ballot[5]));
  assert.ok(now[0].type === 'image');
});

test('Noite do Jogo: chama na segunda às 21h, emenda 3 jogos e fecha com um campeão', async () => {
  const m = await new Mundo('2026-12-28T15:00:00Z').active();
  await m.say('chefe', 'ligar noite e semana');
  const call = await m.until('2026-12-29T00:00:30Z');
  assert.match(call, /Noite do Jogo[\s\S]*tô dentro/);
  for (const p of ['ana', 'beto', 'caio']) assert.equal(await m.say(p, 'tô dentro'), '[react:✅]');
  assert.match(await m.until('2026-12-29T00:04:30Z'), /Jogo 1 de 3/);
  const n1 = (await readNight(m.store, m.group))!;
  assert.equal(n1.status, 'jogando');
  // Ninguém responde: os três jogos andam pelo relógio até o fim (com a sala
  // se encerrando sozinha ou com o placar zerado).
  const rest = await m.until('2026-12-29T02:59:00Z');
  const n3 = (await readNight(m.store, m.group))!;
  assert.equal(n3.status, 'fim', rest.slice(-400));
  assert.equal(n3.n, 3);
});

test('Noite do Jogo: sem 3 pessoas ela não começa, e a terça segue em paz', async () => {
  const m = await new Mundo('2026-12-28T15:00:00Z').active();
  await m.say('chefe', 'ligar noite');
  await m.until('2026-12-29T00:00:30Z');
  await m.say('ana', 'tô dentro');
  assert.match(await m.until('2026-12-29T00:06:00Z'), /Fica para a próxima/);
  assert.equal(await m.until('2026-12-30T20:00:00Z'), '');
});

test('Ranking da semana: soma partida, mostra a tabela e zera no domingo às 20h', async () => {
  const m = await new Mundo(TER).active();
  await m.say('chefe', 'ligar semana');
  assert.match(await m.say('ana', 'semana'), /zerada/);
  await m.say('ana', 'iniciar jogo');
  await m.say('beto', 'aceitar');
  await m.say('ana', '1');
  await m.say('ana', 'desistir'); // sem escolha nenhuma: não conta
  const { weekAfterMatch, weekOf } = await import('../src/lib/extras/semana');
  const p = (n: string) => ({ jid: `${n}@s.whatsapp.net`, name: n });
  await weekAfterMatch(m.store, m.group, m.now, [{ player: p('ana'), result: 'win' }, { player: p('beto'), result: 'loss' }], true);
  await weekAfterMatch(m.store, m.group, m.now, [{ player: p('ana'), result: 'draw' }, { player: p('beto'), result: 'draw' }], false);
  const t = await m.raw('ana', 'semana');
  assert.ok(t[0].type === 'image' && t[0].image.kind === 'cartaz');
  assert.deepEqual(t[0].type === 'image' && t[0].image.kind === 'cartaz' ? t[0].image.rows.map((r) => r.value) : [], ['10', '4']);
  assert.match(await m.until('2026-12-27T23:01:00Z'), /campeão da semana/);
  assert.notEqual(weekOf(Date.parse('2026-12-27T22:59:00Z')), weekOf(Date.parse('2026-12-27T23:00:00Z')));
  assert.match(await m.say('beto', 'semana'), /zerada[\s\S]*Último campeão: \*ana\*/);
});

test('Raio-x: só o admin, no privado', async () => {
  const m = await new Mundo(TER).active();
  assert.equal(await m.dm('ana', 'raio-x'), '');
  assert.match(await m.dm('chefe', 'raio-x'), /Raio-x/);
});
