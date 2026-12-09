import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseAviso } from '../src/lib/avisos';
import { gapMs, runBroadcast, startBroadcast, type Broadcast } from '../src/lib/broadcast';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { NEWS, NEWS_LINE_MAX } from '../src/lib/game/novidades';
import type { Outgoing } from '../src/lib/game/types';
import { MemoryStore } from '../src/lib/store/memory';
import { participantIds } from '../src/lib/whatsapp/evolution';
import type { WhatsAppProvider } from '../src/lib/whatsapp';
import { asText } from './helpers';

/** Avisos no privado (plano 48): agora, 5 minutos antes e na hora. */

const ADMIN = '5511900000000@s.whatsapp.net';
// 20:00 em Brasília (UTC-3).
const AT_20H = new Date('2026-12-09T23:00:00Z');
const br = (hhmm: string, day = '2026-12-09') => new Date(`${day}T${hhmm}:00-03:00`).getTime();
type Bc = Extract<Outgoing, { type: 'broadcast' }>;
type Sch = Extract<Outgoing, { type: 'schedule' }>;
const bc = (out: Outgoing[]) => out.find((o): o is Bc => o.type === 'broadcast');
const sch = (out: Outgoing[]) => out.filter((o): o is Sch => o.type === 'schedule');

test('Avisos: o horário (hoje, amanhã, 21h30, 21h) e o texto', () => {
  const now = AT_20H.getTime();
  assert.deepEqual(parseAviso('avisar todos 21:30 Votação no grupo', now), { at: br('21:30'), text: 'Votação no grupo' });
  assert.deepEqual(parseAviso('Avisar todos às 21h30 - Final do bolão!', now), { at: br('21:30'), text: 'Final do bolão!' });
  assert.deepEqual(parseAviso('avisar a galera no privado 22h Quiz', now), { at: br('22:00'), text: 'Quiz' });
  assert.deepEqual(parseAviso('aviso privado hoje 21:30', now), { at: br('21:30'), text: '' });
  assert.deepEqual(parseAviso('avisar todos amanhã 21:30 Cartola', now), { at: br('21:30', '2026-12-10'), text: 'Cartola' });
  assert.deepEqual(parseAviso('avisar todos 19:00 Já passou', now), { at: br('19:00', '2026-12-10'), text: 'Já passou' }, 'horário que passou vale para amanhã');
  assert.match((parseAviso('avisar todos 25:00 X', now) as { error: string }).error, /Horário inválido/);
  assert.match((parseAviso('avisar todos Votação', now) as { error: string }).error, /Faltou o horário/);
  assert.equal(parseAviso('aviso: hoje tem jogo 21:30', now), null, 'conversa normal não é comando');
  assert.equal(parseAviso('avisa ele 21:30', now), null);
});

function setup(G = 'aviso@g.us') {
  const store = new MemoryStore();
  let id = 0;
  let clock = AT_20H;
  const deps = { store, lookup: async () => null, canManageGroup: (j: string) => j === ADMIN, now: () => clock };
  const say = (who: string, text: string) =>
    handleMessage({ id: `a${++id}`, groupJid: G, groupName: 'Resenha FC', senderJid: who === 'admin' ? ADMIN : `55119${who}@s.whatsapp.net`, senderName: who, text }, deps);
  const pv = (num: string, text: string) => handleMessage({ id: `p${++id}`, groupJid: `${num}@s.whatsapp.net`, senderJid: `${num}@s.whatsapp.net`, senderName: 'X', text, private: true }, deps);
  const tick = (token: string, at: string) => {
    clock = new Date(br(at));
    return handleTick(G, token, deps);
  };
  const setClock = (at: string) => (clock = new Date(br(at)));
  return { store, say, pv, tick, setClock };
}

test('Avisos: agora, 5 minutos antes e na hora, cada um uma vez só', async () => {
  const { say, tick } = setup();
  assert.equal(asText(await say('Ana', 'avisar todos 21:30 Votação no grupo')), '', 'quem não é admin não avisa');

  const out = await say('admin', 'avisar todos 21:30 Votação das Eleições no grupo');
  const confirm = out.find((o) => o.type === 'text') as Extract<Outgoing, { type: 'text' }>;
  assert.match(confirm.text, /Aviso no privado marcado[\s\S]*Hoje, às \*21:30\*[\s\S]*agora, às \*21:25\* \(faltam 5 minutos\) e às \*21:30\*[\s\S]*cancelar aviso/);
  const now = bc(out)!;
  assert.equal(now.label, 'agora');
  assert.equal(now.reportTo, ADMIN);
  assert.match(now.text, /Aviso do grupo Resenha FC\*[\s\S]*Votação das Eleições no grupo[\s\S]*Hoje, às \*21:30\*\. Te lembro 5 minutos antes e na hora[\s\S]*parar avisos/);
  const [pre, start] = sch(out);
  assert.equal(pre.delaySeconds, 85 * 60);
  assert.equal(start.delaySeconds, 90 * 60);
  assert.match(pre.token, /^aviso:\w+:pre$/);

  const five = await tick(pre.token, '21:25');
  assert.equal(bc(five)!.label, '5 minutos antes');
  assert.match(bc(five)!.text, /Faltam 5 minutos![\s\S]*Às \*21:30\*, no grupo \*Resenha FC\*/);
  assert.deepEqual(await tick(pre.token, '21:25'), [], 'o QStash pode repetir: sai uma vez só');
  const go = await tick(start.token, '21:30');
  assert.match(bc(go)!.text, /Começou!\* \(21:30\)[\s\S]*Corre lá no grupo/);
  assert.deepEqual(await tick(start.token, '21:31'), []);
  assert.deepEqual(await tick('aviso:outro:start', '21:31'), []);
});

test('Avisos: cancelar, trocar, atrasado e faltando menos de 5 minutos', async () => {
  const { say, tick, setClock } = setup('troca@g.us');
  const first = await say('admin', 'avisar todos 21:30 Primeiro');
  const second = await say('admin', 'avisar todos 22:00 Segundo');
  assert.match(asText(second), /no lugar do aviso das 21:30/);
  assert.deepEqual(await tick(sch(first)[1].token, '21:30'), [], 'o aviso trocado não sai');

  assert.match(asText(await say('admin', 'cancelar aviso')), /Aviso das \*22:00\* cancelado/);
  assert.deepEqual(await tick(sch(second)[1].token, '22:00'), []);
  assert.match(asText(await say('admin', 'cancelar aviso')), /Não há aviso marcado/);

  // QStash atrasado: o de 5 minutos antes não sai depois da hora.
  setClock('21:00');
  const late = await say('admin', 'avisar todos 21:30 Atrasado');
  assert.deepEqual(await tick(sch(late)[0].token, '21:31'), []);

  // Faltando 3 minutos: só o de agora e o da hora.
  setClock('21:27');
  const soon = await say('admin', 'avisar todos 21:30 Já já');
  assert.deepEqual(sch(soon).map((s) => s.token.split(':')[2]), ['start']);
  assert.match(bc(soon)!.text, /Te lembro na hora/);
  assert.doesNotMatch(asText(soon), /faltam 5 minutos/);
});

test('Avisos: sem texto, com Eleições ADM em andamento, avisa a votação', async () => {
  const { say } = setup('eleicao-aviso@g.us');
  assert.match(asText(await say('admin', 'avisar todos 21:30')), /Faltou o texto do aviso/);
  await say('admin', 'ativar eleições adm');
  assert.match(bc(await say('admin', 'avisar todos 21:30'))!.text, /Votação das \*Eleições ADM\*/);
});

test('Avisos: parar avisos e voltar avisos (no privado)', async () => {
  const { say, pv } = setup('optout@g.us');
  assert.match(asText(await pv('5511988887777', 'parar avisos')), /não recebe mais/);
  assert.deepEqual(bc(await say('admin', 'avisar todos 21:30 X'))!.skip, ['5511988887777']);
  assert.match(asText(await pv('5511988887777', 'voltar avisos')), /volta a receber/);
  assert.deepEqual(bc(await say('admin', 'avisar todos 21:30 X'))!.skip, []);
});

function fakeProvider(members: string[], fail: string[] = []) {
  const sent: Array<[string, string]> = [];
  const provider: WhatsAppProvider = {
    parseWebhook: () => null,
    sendText: async (to, text) => {
      if (fail.includes(to)) throw new Error('falhou');
      sent.push([to, text]);
    },
    sendImage: async () => {},
    sendReaction: async () => {},
    groupParticipants: async () => members,
    selfJid: async () => '5511900000099@s.whatsapp.net',
  };
  return { provider, sent };
}

test('Avisos: o envio pula o bot, quem saiu e repetidos; vai devagar e manda o retorno ao admin', async () => {
  const members = ['5511900000099@s.whatsapp.net', '5511911111111@s.whatsapp.net', '5511922222222@s.whatsapp.net', '5511922222222@s.whatsapp.net', '5511933333333@s.whatsapp.net', '5511944444444@s.whatsapp.net'];
  const { provider, sent } = fakeProvider(members, ['5511944444444@s.whatsapp.net']);
  const gaps: number[] = [];
  const out: Broadcast = { type: 'broadcast', groupJid: 'g@g.us', text: 'Oi', skip: ['5511933333333'], label: 'agora', reportTo: ADMIN };
  const r = await runBroadcast(provider, out, async (ms) => gaps.push(ms), () => 0.5);
  assert.deepEqual(r, { total: 3, sent: 2, failed: 1 });
  assert.deepEqual(sent.slice(0, 2).map(([to]) => to), ['5511911111111@s.whatsapp.net', '5511922222222@s.whatsapp.net']);
  assert.deepEqual(sent[2], [ADMIN, '📣 Aviso no privado (agora): 2 de 3 pessoas receberam; 1 não recebeu.']);
  assert.deepEqual(gaps, [6000, 6000], 'poucas pessoas: 6 s entre mensagens');
  assert.equal(gapMs(100), 2500);
  assert.equal(gapMs(50), 4000);

  // Sem a lista de membros: nada sai e o admin fica sabendo.
  const empty = fakeProvider([]);
  await runBroadcast(empty.provider, out, async () => {});
  assert.match(empty.sent[0][1], /não consegui a lista de membros/);
});

test('Avisos: dois envios do mesmo grupo não se misturam', async () => {
  const { provider, sent } = fakeProvider(['5511911111111@s.whatsapp.net', '5511922222222@s.whatsapp.net']);
  const base = { type: 'broadcast' as const, groupJid: 'fila@g.us', skip: [], label: 'x' };
  await Promise.all([startBroadcast(provider, { ...base, text: 'A' }, async () => {}), startBroadcast(provider, { ...base, text: 'B' }, async () => {})]);
  assert.deepEqual(sent.map(([, t]) => t), ['A', 'A', 'B', 'B']);
});

test('Avisos: membros da Evolution preferem o número ao @lid; novidade cabe na imagem', () => {
  assert.deepEqual(
    participantIds([{ id: '111@lid', jid: '5511911111111@s.whatsapp.net' }, { id: '5511922222222@s.whatsapp.net', admin: 'admin' }, { id: '333@lid' }, { id: '333@lid' }, null, { foo: 1 }]),
    ['5511911111111@s.whatsapp.net', '5511922222222@s.whatsapp.net', '333@lid'],
  );
  const news = NEWS.find((n) => n.id === '2026-12-09')!;
  assert.ok(news, 'entrada dos avisos continua nas novidades');
  assert.ok(news.items.every((i) => i.lines.every((l) => l.length <= NEWS_LINE_MAX)));
  assert.match(news.items.map((i) => i.lines.join(' ')).join(' '), /parar avisos/);
});
