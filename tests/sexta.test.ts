import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage } from '../src/lib/game/engine';
import { NEWS, NEWS_LINE_MAX, newsOutgoing } from '../src/lib/game/novidades';
import { SEXTA_POSES, SEXTA_TEXT_MAX, autoPose, mentionsBot, parseSextaCommand, stripBotMention } from '../src/lib/game/sexta';
import type { ImageSpec, Outgoing } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import { MemoryStore } from '../src/lib/store/memory';
import { botIdsFrom, contextOf, evolution } from '../src/lib/whatsapp/evolution';
import { imageMime } from '../src/lib/whatsapp';

// Plano 49: a Sexta-Feira, mascote do bot. Aparece só nas novidades, quando marcam o bot e no comando do admin.

const ADMIN = '5511900000000@s.whatsapp.net';
const BOT = '5511988887777@s.whatsapp.net';
const BOT_LID = '123456789012345@lid';

function setup(G = 'sexta@g.us', active = true) {
  const store = new MemoryStore();
  let id = 0;
  let clock = new Date('2026-12-09T23:00:00Z');
  const deps = { store, lookup: async () => null, canManageGroup: (j: string) => j === ADMIN, now: () => clock, rng: () => 0, botIds: async () => [BOT, BOT_LID] };
  const say = (who: string, text: string, mentions?: string[]) =>
    handleMessage({ id: `s${++id}`, groupJid: G, groupName: 'Resenha FC', senderJid: who === 'admin' ? ADMIN : `55119${who}@s.whatsapp.net`, senderName: who, text, mentions }, deps);
  const ready = active ? store.setGroupActive(G, 'Resenha FC', true) : Promise.resolve();
  const wait = (ms: number) => (clock = new Date(clock.getTime() + ms));
  return { store, say, ready, wait };
}

const sexta = (out: Outgoing[]) => out.find((o): o is Extract<Outgoing, { type: 'image' }> => o.type === 'image' && o.image.kind === 'sexta');
const spec = (out: Outgoing[]) => sexta(out)?.image as Extract<ImageSpec, { kind: 'sexta' }> | undefined;

test('Sexta: o comando do admin lê pose e texto, e não pega conversa comum', () => {
  assert.deepEqual(parseSextaCommand('sexta joinha: Mandaram bem!'), { kind: 'say', pose: 'joinha', text: 'Mandaram bem!' });
  assert.deepEqual(parseSextaCommand('Sexta-feira: Boa noite, galera'), { kind: 'say', pose: 'tchau', text: 'Boa noite, galera' });
  assert.deepEqual(parseSextaCommand('sexta braços cruzados: Sem bagunça.'), { kind: 'say', pose: 'bracos', text: 'Sem bagunça.' });
  assert.deepEqual(parseSextaCommand('sexta atenção: Hoje tem jogo'), { kind: 'say', pose: 'atencao', text: 'Hoje tem jogo' });
  assert.deepEqual(parseSextaCommand('sexta fala Parabéns, Carlão, campeão da temporada!'), { kind: 'say', pose: 'comemorando', text: 'Parabéns, Carlão, campeão da temporada!' });
  assert.deepEqual(parseSextaCommand('sexta: Quem vai jogar hoje?'), { kind: 'say', pose: 'pensando', text: 'Quem vai jogar hoje?' });
  assert.deepEqual(parseSextaCommand('sexta: Votação às 21:30.\nNão esquece!'), { kind: 'say', pose: 'microfone', text: 'Votação às 21:30.\nNão esquece!' });
  assert.deepEqual(parseSextaCommand('sexta poses'), { kind: 'poses' });
  assert.deepEqual(parseSextaCommand('sexta dançando: oi'), { kind: 'badPose', word: 'dançando' });
  assert.equal(parseSextaCommand(`sexta: ${'a'.repeat(SEXTA_TEXT_MAX + 1)}`)?.kind, 'tooLong');
  // Conversa comum com a palavra "sexta" não é comando.
  for (const t of ['sexta tem jogo?', 'Sexta-feira eu não posso', 'na sexta: churrasco', 'sexta às 21:30 tem eleição', 'Sexta, 21h, tem jogo', 'sexta 1: oi']) assert.equal(parseSextaCommand(t), null, t);
  assert.deepEqual(parseSextaCommand('sexta'), { kind: 'help' }, 'sexta sozinho mostra como usar');
  assert.deepEqual(parseSextaCommand('sexta: '), { kind: 'help' });
  assert.equal(autoPose('Bem-vindo, Zé!'), 'tchau');
  assert.equal(new Set(SEXTA_POSES.map((p) => p.pose)).size, 9, '9 poses');
});

test('Sexta: só o admin faz ela falar no grupo; "sexta poses" vai no privado do admin', async () => {
  const { say, ready } = setup();
  await ready;
  assert.equal((await say('Ana', 'sexta joinha: Eu mando aqui')).length, 0, 'quem não é admin não comanda a Sexta');
  const out = await say('admin', 'sexta joinha: Mandaram bem, galera!');
  assert.deepEqual(spec(out), { kind: 'sexta', pose: 'joinha', text: 'Mandaram bem, galera!' });
  assert.equal(out.length, 1, 'só a imagem, sem texto junto');
  const bad = await say('admin', 'sexta voando: oi');
  assert.match(bad[0].type === 'text' ? bad[0].text : '', /Não conheço a pose \*voando\*[\s\S]*tchau, joinha/);
  const poses = await say('admin', 'sexta poses');
  const dm = poses.find((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm');
  assert.ok(dm && dm.to === ADMIN && dm.image?.kind === 'sextaPoses');
  assert.match(poses.find((o) => o.type === 'text')?.type === 'text' ? (poses.find((o) => o.type === 'text') as { text: string }).text : '', /privado/);
  // Funciona mesmo com o grupo desativado (é ordem do admin).
  const off = setup('off@g.us', false);
  assert.ok(sexta(await off.say('admin', 'sexta: Voltamos já já.')));
});

test('Sexta: quem marca o bot recebe a resposta dela (uma por minuto; antes disso, só um 👋)', async () => {
  const { say, ready, wait } = setup();
  await ready;
  const first = await say('Juninho', '@123456789012345', [BOT_LID]);
  const s1 = spec(first);
  assert.ok(s1 && !s1.rows, 'imagem da Sexta falando');
  assert.match(s1!.text, /Juninho[\s\S]*AJUDA/);
  const again = await say('Bia', '@5511988887777 oi?', [BOT]);
  assert.deepEqual(again.map((o) => o.type), ['react'], 'dentro de 1 minuto: só reação');
  assert.ok(again[0].type === 'react' && again[0].emoji === '👋');
  wait(61_000);
  const admin = spec(await say('admin', '@123456789012345', [BOT_LID]));
  assert.match(admin?.text ?? '', /chefe/i, 'o admin é o "chefe"');
  // Marcou outra pessoa: nada.
  wait(61_000);
  assert.deepEqual(await say('Ana', '@5511977776666 bora jogar', ['5511977776666@s.whatsapp.net']), []);
  // Marcou o bot com um comando: vale o comando, sem a Sexta.
  const help = await say('Ana', '@5511988887777 ajuda', [BOT]);
  assert.ok(help.some((o) => o.type === 'image' && o.image.kind === 'help'), '"@bot ajuda" mostra a ajuda');
  assert.ok(!sexta(help));
});

test('Sexta: grupo desativado não recebe resposta à marcação', async () => {
  const { say } = setup('desligado@g.us', false);
  assert.deepEqual(await say('Ana', '@123456789012345', [BOT_LID]), []);
});

test('Sexta: reconhece o bot pelo número e pelo @lid', () => {
  const msg = (mentions: string[]) => ({ id: 'm', groupJid: 'g@g.us', senderJid: 'a@s', senderName: 'A', text: '', mentions });
  assert.ok(mentionsBot(msg([BOT_LID]), [BOT, BOT_LID]));
  assert.ok(mentionsBot(msg(['5511988887777:12@s.whatsapp.net']), [BOT]));
  assert.ok(!mentionsBot(msg(['5511977776666@s.whatsapp.net']), [BOT, BOT_LID]));
  assert.ok(!mentionsBot(msg([BOT_LID]), []));
  assert.equal(stripBotMention('@123456789012345 ajuda', [BOT_LID]), 'ajuda');
  assert.equal(stripBotMention('@5511988887777 avisa o @5511977776666', [BOT]), 'avisa o @5511977776666');
  // Lista de membros da Evolution: acha o @lid do bot pelo número.
  const list = [
    { id: '999999999999999@lid', phoneNumber: '5511977776666@s.whatsapp.net' },
    { id: BOT_LID, phoneNumber: BOT, admin: 'admin' },
  ];
  assert.deepEqual(botIdsFrom('5511988887777@s.whatsapp.net', list).sort(), [BOT_LID, BOT].sort());
  assert.deepEqual(botIdsFrom('5511988887777:3@s.whatsapp.net', []), ['5511988887777:3@s.whatsapp.net']);
});

test('Sexta: as novidades saem com ela, e a entrada de 09/12 é a apresentação', () => {
  const top = NEWS.find((n) => n.id === '2026-12-09b')!;
  assert.equal(top.pose, 'tchau');
  assert.match(top.items.map((i) => i.head).join(' '), /Sexta-Feira/);
  for (const i of top.items) for (const l of i.lines) assert.ok(l.length <= NEWS_LINE_MAX, l);
  const out = newsOutgoing(top, false);
  assert.ok(out && out.type === 'image' && out.image.kind === 'sexta' && out.image.rows?.length === top.items.length);
  assert.match(out && out.type === 'image' ? out.caption ?? '' : '', /Novidades de 09\/12/);
  // Grupo só de Impostor também conhece a Sexta.
  const imp = newsOutgoing(top, true);
  assert.ok(imp && imp.type === 'image' && imp.image.kind === 'sexta' && (imp.image.rows?.length ?? 0) >= 3);
  // Texto reserva (se a imagem falhar).
  assert.match(imageAsText({ kind: 'sexta', pose: 'tchau', text: 'Oi!' }) ?? '', /Sexta-Feira:\* Oi!/);
  assert.match(imageAsText({ kind: 'sextaPoses' }) ?? '', /tchau, joinha/);
});

test('Sexta: as 9 poses, a fala, as novidades e a folha de poses viram PNG', async () => {
  for (const p of SEXTA_POSES) {
    const png = await renderImage({ kind: 'sexta', pose: p.pose, text: `Pose ${p.word}: pelos meus cálculos, ficou ótima.` });
    assert.equal(imageMime(png).mimetype, 'image/png', p.pose);
  }
  const news = newsOutgoing(NEWS[0], false)!;
  assert.ok(news.type === 'image');
  assert.equal(imageMime(await renderImage(news.image)).mimetype, 'image/png');
  assert.equal(imageMime(await renderImage({ kind: 'sexta', pose: 'microfone', text: 'a'.repeat(SEXTA_TEXT_MAX) })).mimetype, 'image/png');
  assert.equal(imageMime(await renderImage({ kind: 'sextaPoses' })).mimetype, 'image/png');
});

// Correção de 10/12: os comandos da Sexta não funcionavam em produção.

test('Sexta: aceita a pose sem os dois-pontos, "sexta status", "sexta aprender" e o número do grupo no privado', () => {
  assert.deepEqual(parseSextaCommand('sexta joinha Mandaram bem'), { kind: 'say', pose: 'joinha', text: 'Mandaram bem' });
  assert.deepEqual(parseSextaCommand('Sexta-feira comemorando Que noite!'), { kind: 'say', pose: 'comemorando', text: 'Que noite!' });
  assert.deepEqual(parseSextaCommand('sexta braços cruzados Sem bagunça'), { kind: 'say', pose: 'bracos', text: 'Sem bagunça' });
  assert.deepEqual(parseSextaCommand('sexta tchau'), { kind: 'help' }, 'pose sem texto: mostra como usar');
  assert.deepEqual(parseSextaCommand('sexta status'), { kind: 'status' });
  assert.deepEqual(parseSextaCommand('sexta aprender @123456789012345'), { kind: 'learn' });
  assert.deepEqual(parseSextaCommand('sexta 2 joinha: Boa!', true), { kind: 'say', pose: 'joinha', text: 'Boa!', group: 2 });
  assert.deepEqual(parseSextaCommand('sexta 1: Boa noite', true), { kind: 'say', pose: 'tchau', text: 'Boa noite', group: 1 });
  assert.deepEqual(parseSextaCommand('sexta 3 Hoje tem jogo', true), { kind: 'say', pose: 'microfone', text: 'Hoje tem jogo', group: 3 });
});

test('Sexta: lê a marcação no formato da Evolution v2 (contextInfo fora da mensagem)', () => {
  const G = '1203630000@g.us';
  const payload = (contextInfo: unknown) => ({
    event: 'messages.upsert',
    data: { key: { remoteJid: G, fromMe: false, id: 'ABC', participant: '5511977776666@s.whatsapp.net' }, pushName: 'Zé', message: { conversation: '@123456789012345 ajuda' }, contextInfo, messageType: 'conversation' },
  });
  const msg = evolution.parseWebhook(payload({ mentionedJid: [BOT_LID], participant: ADMIN, stanzaId: 'Q1', quotedMessage: { conversation: 'oi' } }));
  assert.deepEqual(msg?.mentions, [BOT_LID]);
  assert.equal(msg?.quotedParticipant, ADMIN);
  assert.equal(msg?.quotedMessageId, 'Q1');
  assert.equal(msg?.quotedText, 'oi');
  // Formato antigo (dentro de extendedTextMessage) continua valendo.
  const old = contextOf({ message: { extendedTextMessage: { text: 'oi', contextInfo: { mentionedJid: [BOT] } } } });
  assert.deepEqual(old.mentions, [BOT]);
  assert.deepEqual(contextOf({ message: { conversation: 'x' }, contextInfo: { mentionedJid: null } }).mentions, []);
});

test('Sexta: responde à marcação mesmo sem a lista de marcados (pelo @número no texto)', async () => {
  const { say, ready } = setup();
  await ready;
  const out = await say('Zé', '@123456789012345');
  assert.ok(spec(out), 'a Sexta responde');
});

test('Sexta: "sexta aprender @bot" ensina o id, e "sexta status" mostra o que ela sabe', async () => {
  const store = new MemoryStore();
  const G = 'aprende@g.us';
  await store.setGroupActive(G, 'Resenha FC', true);
  const deps = { store, lookup: async () => null, canManageGroup: (j: string) => j === ADMIN, now: () => new Date('2026-12-10T22:00:00Z'), rng: () => 0, botIds: async () => [BOT] };
  let n = 0;
  const say = (who: string, text: string, mentions?: string[]) =>
    handleMessage({ id: `a${++n}`, groupJid: G, groupName: 'Resenha FC', senderJid: who === 'admin' ? ADMIN : `55119${who}@s.whatsapp.net`, senderName: who, text, mentions }, deps);
  const LID = '987654321098765@lid';
  assert.equal(spec(await say('Zé', '@987654321098765', [LID])), undefined, 'antes de aprender, o @lid novo não é o bot');
  const status1 = await say('admin', 'sexta status');
  assert.match(status1[0].type === 'text' ? status1[0].text : '', /Não sei o @lid/);
  const learn = await say('admin', 'sexta aprender @987654321098765', [LID]);
  assert.match(learn[0].type === 'text' ? learn[0].text : '', /Anotei: …8765 \(@lid\)/);
  assert.ok(spec(await say('Zé', '@987654321098765', [LID])), 'depois de aprender, ela responde');
  const status2 = await say('admin', 'sexta status');
  assert.match(status2[0].type === 'text' ? status2[0].text : '', /Sei o @lid do bot/);
});

test('Sexta: no privado, o admin posta no grupo escolhido e recebe as poses', async () => {
  const store = new MemoryStore();
  const groups = [{ jid: 'a@g.us', name: 'Alfa' }, { jid: 'b@g.us', name: 'Beta' }];
  const deps = { store, lookup: async () => null, canManageGroup: (j: string) => j === ADMIN, listGroups: async () => groups };
  const dm = (who: string, text: string) => handleMessage({ id: `p${Math.random()}`, groupJid: who, groupName: '', senderJid: who, senderName: 'Chefe', text, private: true }, deps);
  const out = await dm(ADMIN, 'sexta 2 joinha: Bora, galera!');
  const post = out.find((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm');
  assert.equal(post?.to, 'b@g.us');
  assert.deepEqual(post?.image, { kind: 'sexta', pose: 'joinha', text: 'Bora, galera!' });
  assert.match(out.find((o) => o.type === 'text')?.type === 'text' ? (out.find((o) => o.type === 'text') as { text: string }).text : '', /Beta/);
  const ask = await dm(ADMIN, 'sexta: oi');
  assert.match(ask[0].type === 'text' ? ask[0].text : '', /número do grupo[\s\S]*1\. Alfa/);
  const poses = await dm(ADMIN, 'sexta poses');
  assert.equal(poses[0].type === 'image' ? poses[0].image.kind : '', 'sextaPoses');
  assert.equal((await dm('5511977776666@s.whatsapp.net', 'sexta 1: eu mando')).length, 0, 'quem não é admin não comanda');
});
