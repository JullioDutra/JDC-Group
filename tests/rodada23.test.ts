import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { normalize } from '../src/lib/game/text';
import type { CarreiraParty, ImpostorParty, Outgoing } from '../src/lib/game/types';
import type { PlayerRecord } from '../src/lib/players/types';
import { TRAIL_CLUE_POINTS, TRAIL_POINTS } from '../src/lib/party/carreira';
import { renderImage } from '../src/lib/images/render';
import { imageMime } from '../src/lib/whatsapp';
import { imageAsText } from '../src/lib/images/fallback';
import { IMPOSTOR_SECRETS, IMPOSTOR_THEMES, getImpostorSecret } from '../src/lib/party/content/impostor';
import { INTERROGATION_QUESTIONS, THEME_KIND, kindOf } from '../src/lib/party/content/interrogatorio';
import { parsePartyStart } from '../src/lib/party/engine';
import { INTERROGATION_ROUNDS, cleanQuestion, pickQuestions } from '../src/lib/party/impostor';
import type { QuestionMaker } from '../src/lib/party/common';
import { MemoryStore } from '../src/lib/store/memory';
import { asText } from './helpers';

const full = (out: Outgoing[]) =>
  out.map((o) => (o.type === 'image' ? `[img:${o.image.kind}] ${o.caption ?? ''}\n${imageAsText(o.image) ?? ''}` : o.type === 'dm' ? `[pv:${o.name}] ${o.text}` : asText([o]))).join('\n');

// ---------------------------------------------------------------- Impostor Interrogatório: banco de perguntas

test('Interrogatório: todo tema do Impostor tem tipo de pergunta, e o banco é limpo', () => {
  const themes = [...new Set(IMPOSTOR_THEMES.map((t) => t.theme))];
  for (const t of themes) assert.ok(THEME_KIND[t], `tema sem tipo: ${t}`);
  for (const [kind, list] of Object.entries(INTERROGATION_QUESTIONS)) {
    assert.ok(list.length >= 6, `${kind}: poucas perguntas (${list.length})`);
    assert.equal(new Set(list.map(normalize)).size, list.length, `${kind}: pergunta repetida`);
    for (const q of list) {
      assert.ok(q.endsWith('?') && q.length >= 10 && q.length <= 120, `${kind}: pergunta fora do formato: ${q}`);
    }
  }
  // Cada segredo acha pelo menos 3 perguntas de reserva que não o citam.
  for (const secret of IMPOSTOR_SECRETS) {
    const ok = [...INTERROGATION_QUESTIONS[kindOf(secret.theme)], ...INTERROGATION_QUESTIONS.generico].filter((q) => cleanQuestion(q, secret));
    assert.ok(ok.length >= INTERROGATION_ROUNDS, `${secret.name}: só ${ok.length} perguntas de reserva`);
  }
});

test('Interrogatório: pergunta que cita o segredo, sem "?" ou longa demais é descartada', () => {
  const neymar = IMPOSTOR_SECRETS.find((s) => s.name === 'Neymar') ?? IMPOSTOR_SECRETS[0];
  const name = neymar.name;
  assert.equal(cleanQuestion(`Quantos títulos o ${name} ganha até 2030?`, neymar), null, 'cita o nome');
  assert.equal(cleanQuestion('Esse jogador ganha a Copa', neymar), null, 'sem "?"');
  assert.equal(cleanQuestion('Curta?', neymar), null, 'curta demais');
  assert.equal(cleanQuestion(`${'Muito '.repeat(25)}longa?`, neymar), null, 'longa demais');
  assert.equal(cleanQuestion('1. "Em que clube esse jogador vai estar em 2030?"', neymar), 'Em que clube esse jogador vai estar em 2030?', 'tira número e aspas');
});

test('Interrogatório: perguntas da IA primeiro; as que vazam o segredo saem e o banco completa', async () => {
  const secret = IMPOSTOR_SECRETS.find((s) => kindOf(s.theme) === 'jogador')!;
  // Sem IA: 3 perguntas prontas do tipo do segredo.
  const plain = await pickQuestions(secret, { rng: () => 0.4 });
  assert.equal(plain.length, INTERROGATION_ROUNDS);
  for (const q of plain) assert.ok(INTERROGATION_QUESTIONS.jogador.includes(q), q);

  // IA: 1 boa, 1 que cita o nome, 1 repetida, 1 sem "?". Fica a boa + 2 do banco.
  const asked: Array<{ name: string; label: string }> = [];
  const ai: QuestionMaker = async (s) => {
    asked.push(s);
    return ['Quantas Copas esse jogador ainda joga até se aposentar?', `O ${secret.name} é craque?`, 'Quantas Copas esse jogador ainda joga até se aposentar?', 'Esse jogador é canhoto'];
  };
  const mixed = await pickQuestions(secret, { rng: () => 0.4, askQuestions: ai });
  assert.equal(asked[0].name, secret.name);
  assert.equal(asked[0].label, 'esse jogador');
  assert.equal(mixed.length, INTERROGATION_ROUNDS);
  assert.equal(mixed[0], 'Quantas Copas esse jogador ainda joga até se aposentar?');
  assert.ok(!mixed.some((q) => q.includes(secret.name)));

  // IA com erro: o jogo segue com o banco.
  const broken = await pickQuestions(secret, { rng: () => 0.4, askQuestions: async () => Promise.reject(new Error('fora do ar')) });
  assert.deepEqual(broken, plain);
});

// ---------------------------------------------------------------- Impostor Interrogatório: partida

test('Interrogatório: carta no privado, 3 perguntas com respostas no privado, debate, votação e chute', async () => {
  const G = 'interrogatorio@g.us';
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-12-06T12:00:00Z');
  const ai: QuestionMaker = async () => ['De 0 a 10, quanto esse filme te fez chorar?', 'Quantas vezes você já viu esse filme?', 'Esse filme merecia mais um Oscar?'];
  const deps = { store, lookup: async () => null, rng: () => 0.3, now: () => new Date(clock), askQuestions: ai };
  const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const pv = (who: string, text: string) => handleMessage({ id: `p${++id}`, groupJid: `${who}@s`, senderJid: `${who}@s`, senderName: who, text, private: true }, deps);
  const state = async () => (await store.getActiveMatch(G))!.state as ImpostorParty;
  const timerOf = (out: Outgoing[]) => out.find((o): o is Extract<Outgoing, { type: 'schedule' }> => o.type === 'schedule');

  for (const cmd of ['abrir impostor interrogatório', 'abrir impostor ia', 'abrir impostor entrevista filmes']) assert.equal(parsePartyStart(normalize(cmd))?.game, 'impostor', cmd);
  await say('Ana', 'ativar jogos');
  assert.match(asText(await say('Ana', 'abrir impostor interrogatório xyzw')), /Não achei o tema "xyzw"/);
  assert.match(full(await say('Ana', 'abrir impostor interrogatório filmes')), /Sala aberta: Impostor Interrogatório[\s\S]*Tema: \*filme[\s\S]*3 perguntas/i);
  assert.match(full(await say('Ana', 'regras')), /Impostor Interrogatório: todos recebem o segredo/);
  for (const p of ['Bia', 'Caio', 'Duda']) await say(p, 'entrar');
  const start = await say('Ana', 'começar');
  const s = await state();
  assert.equal(s.variant, 'interrogatorio');
  assert.equal(s.phase, 'answers');
  assert.equal(s.lap, 0);
  assert.deepEqual(s.questions, ['De 0 a 10, quanto esse filme te fez chorar?', 'Quantas vezes você já viu esse filme?', 'Esse filme merecia mais um Oscar?']);
  const secret = getImpostorSecret(s.secretId)!;
  assert.equal(secret.theme, 'filme');
  const text = full(start);
  assert.match(text, /Impostor Interrogatório\* valendo! 4 jogadores, 1 impostor\. Tema: \*filme\*/);
  assert.match(text, /Pergunta 1 de 3\*\n\*De 0 a 10, quanto esse filme te fez chorar\?\*/);
  const dms = start.filter((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm');
  assert.equal(dms.length, 4, 'só a carta (com a 1ª pergunta) no privado');
  for (const d of dms) {
    assert.match(d.text, /Pergunta 1 de 3\*: De 0 a 10/);
    if (d.to === s.impostor) {
      assert.match(d.text, /você é o \*IMPOSTOR\*/);
      assert.ok(!d.text.includes(secret.name), 'o impostor não vê o segredo');
    } else assert.ok(d.text.includes(`o segredo é *${secret.name}*`));
  }

  // Conversa no grupo: avisa 1 vez que a resposta vai no privado.
  assert.match(asText(await say('Bia', '8')), /privado do bot/);
  assert.deepEqual(await say('Bia', 'kkkk'), []);
  assert.match(asText(await pv('Ana', '9')), /Pergunta 1 de 3: resposta anotada, \*9\*/);
  assert.match(asText(await pv('Ana', '10')), /resposta trocada, \*10\*/);
  assert.match(asText(await pv('Ana', 'carta')), /Sua resposta: \*10\*/);
  const answers = [
    ['10', '3 vezes', 'Merecia'],
    ['7', 'Umas 5', 'Sim'],
    ['2', 'Nunca vi', 'Não sei'],
    ['9', '2', 'Com certeza'],
  ];
  const people = ['Ana', 'Bia', 'Caio', 'Duda'];
  for (let round = 0; round < 3; round++) {
    let last: Outgoing[] = [];
    for (let i = round === 0 ? 1 : 0; i < people.length; i++) last = await pv(people[i], answers[i][round]);
    const timer = timerOf(last);
    assert.ok(timer && timer.groupJid === G, `pergunta ${round + 1}: todos responderam, a revelação é agendada`);
    assert.match(asText(last), /Todos responderam/);
    clock += 1000;
    const reveal = full(await handleTick(G, timer!.token, deps));
    assert.match(reveal, new RegExp(`Pergunta ${round + 1} de 3\\*: `));
    people.forEach((p, i) => assert.ok(reveal.includes(`${p} — ${answers[i][round]}`), `${p} na pergunta ${round + 1}`));
    if (round < 2) {
      assert.match(reveal, new RegExp(`Pergunta ${round + 2} de 3\\*\\n\\*`), 'próxima pergunta no grupo');
      assert.equal((reveal.match(/\[pv:/g) ?? []).length, 4, 'e no privado de cada um');
      assert.equal((await state()).lap, round + 1);
    } else {
      assert.match(reveal, /\[img:textBoard\][\s\S]*Fim do interrogatório[\s\S]*O INTERROGAT|O interrogatório/);
      assert.match(reveal, /P1: 10[\s\S]*P3: Merecia/);
      assert.match(reveal, /Debate!/);
      assert.equal((await state()).phase, 'debate');
    }
  }

  // Votação: todos no impostor; pego, ele chuta errado e o grupo vence.
  await say('Ana', 'votar');
  const st = await state();
  assert.match(asText(await say('Ana', 'placar')), /./);
  const target = st.ballot.indexOf(st.impostor) + 1;
  let end: Outgoing[] = [];
  for (const p of people) end = await say(p, String(`${p}@s` === st.impostor ? (target === 1 ? 2 : 1) : target));
  assert.match(full(end), /Pegaram o impostor[\s\S]*mande o segredo/);
  const impostorName = st.impostor.replace('@s', '');
  const fin = full(await say(impostorName, 'Titanic Errado Total'));
  assert.match(fin, /não é o segredo[\s\S]*Vitória do grupo[\s\S]*abrir impostor interrogatório/);
  assert.equal(await store.getActiveMatch(G), null);
});

test('Interrogatório: sem IA e com quem não responde, o prazo revela com "—" e o jogo segue', async () => {
  const G = 'interrogatorio2@g.us';
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-12-06T12:00:00Z');
  const deps = { store, lookup: async () => null, rng: () => 0.6, now: () => new Date(clock) };
  const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const pv = (who: string, text: string) => handleMessage({ id: `p${++id}`, groupJid: `${who}@s`, senderJid: `${who}@s`, senderName: who, text, private: true }, deps);
  await say('Ana', 'ativar jogos');
  await say('Ana', 'abrir impostor ia');
  for (const p of ['Bia', 'Caio', 'Duda']) await say(p, 'entrar');
  const start = await say('Ana', 'começar');
  const s = (await store.getActiveMatch(G))!.state as ImpostorParty;
  const kind = kindOf(getImpostorSecret(s.secretId)!.theme);
  assert.equal(s.questions!.length, 3);
  for (const q of s.questions!) assert.ok([...INTERROGATION_QUESTIONS[kind], ...INTERROGATION_QUESTIONS.generico].includes(q), q);
  await pv('Ana', 'Resposta da Ana');
  const timer = start.find((o): o is Extract<Outgoing, { type: 'schedule' }> => o.type === 'schedule')!;
  clock += 61_000;
  const reveal = full(await handleTick(G, timer.token, deps));
  assert.match(reveal, /Ana — Resposta da Ana[\s\S]*Bia — —[\s\S]*Pergunta 2 de 3/);
});

// ---------------------------------------------------------------- Trajetória

const rec = (over: Partial<PlayerRecord> & Pick<PlayerRecord, 'id' | 'name'>): PlayerRecord => ({
  aliases: [], positions: [], nationality: null, birthDate: null, heightCm: null, clubs: [], debutYear: null,
  sitelinks: 50, stats: {}, source: 'wikidata', ...over,
});

const TRAIL_PLAYERS: PlayerRecord[] = [
  rec({ id: 'T1', name: 'Neymar', positions: ['ATA'], nationality: 'Brasil', birthDate: '1992-02-05', clubs: ['Santos', 'Barcelona', 'Paris Saint-Germain', 'Al-Hilal'] }),
  rec({ id: 'T2', name: 'Ronaldinho', positions: ['MEI'], nationality: 'Brasil', birthDate: '1980-03-21', clubs: ['Grêmio', 'Paris Saint-Germain', 'Barcelona', 'Milan', 'Flamengo', 'Atlético Mineiro'] }),
  rec({ id: 'T3', name: 'Zlatan Ibrahimović', positions: ['ATA'], nationality: 'Suécia', birthDate: '1981-10-03', clubs: ['Malmö', 'Ajax', 'Juventus', 'Inter de Milão', 'Barcelona', 'Milan', 'Paris Saint-Germain', 'Manchester United'] }),
  rec({ id: 'T4', name: 'Kaká', positions: ['MEI'], nationality: 'Brasil', birthDate: '1982-04-22', clubs: ['São Paulo', 'Milan', 'Real Madrid', 'Orlando City'] }),
  rec({ id: 'T5', name: 'Cafu', positions: ['DEF'], nationality: 'Brasil', birthDate: '1970-06-07', clubs: ['São Paulo', 'Zaragoza', 'Juventude', 'Palmeiras', 'Roma', 'Milan'] }),
  rec({ id: 'T6', name: 'Thierry Henry', positions: ['ATA'], nationality: 'França', birthDate: '1977-08-17', clubs: ['Monaco', 'Juventus', 'Arsenal', 'Barcelona', 'New York Red Bulls'] }),
  rec({ id: 'T7', name: 'Curto Demais', positions: ['ATA'], nationality: 'Brasil', clubs: ['Santos', 'Barcelona'] }),
];

function trailSetup() {
  const store = new MemoryStore();
  let id = 0;
  const deps = { store, lookup: async () => null, rng: () => 0, now: () => new Date('2026-12-06T12:00:00Z') };
  const G = 'traj@g.us';
  const say = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const tick = () => handleTick(G, null, deps, true);
  const state = async () => (await store.getActiveMatch(G))!.state as CarreiraParty;
  return { store, say, tick, state, ready: store.upsertPlayers(TRAIL_PLAYERS) };
}

test('Trajetória: comandos e variações', () => {
  for (const [cmd, rest] of [
    ['abrir trajetória', 'trajetoria'],
    ['jogar trajetoria', 'trajetoria'],
    ['abrir trajetória brasileirão', 'trajetoria brasileirao'],
    ['abrir trajetoria do brasileirao', 'trajetoria brasileirao'],
    ['abrir trajetória difícil', 'trajetoria dificil'],
  ]) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'carreira', rest }, cmd);
  assert.deepEqual(parsePartyStart(normalize('abrir carreira')), { game: 'carreira', rest: '' }, 'a Carreira continua igual');
});

test('Trajetória: um clube por vez, todos palpitam e sai o próximo; quanto antes, mais vale', async () => {
  const t = trailSetup();
  await t.ready;
  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir trajetória')), /Sala aberta: Trajetória/);
  assert.match(asText(await t.say('Ana', 'regras')), /um clube por vez/);
  await t.say('Bia', 'entrar');
  const start = asText(await t.say('Ana', 'começar'));
  const s = await t.state();
  assert.equal(s.trail?.kind, 'normal');
  assert.equal(s.trail?.step, 1);
  for (const c of s.cards) assert.ok(c.path.length >= 4, `${c.name}: trajetória curta`);
  assert.ok(!s.cards.some((c) => c.name === 'Curto Demais'), 'jogador com menos de 4 clubes fica de fora');
  const card = s.cards[0];
  assert.match(start, new RegExp(`De quem é esta trajetória\\?\\n\\n${card.path[0]} → \\?\\n`));
  assert.ok(!start.includes(card.path[1]), 'o 2º clube ainda não aparece');
  assert.match(start, new RegExp(`vale ${TRAIL_POINTS[0]}`));

  // Os dois erram no 1º clube: sai o 2º na hora (sem esperar o prazo).
  assert.equal(asText(await t.say('Ana', 'Zé Ninguém')), '[react:❌]');
  assert.equal(asText(await t.say('Ana', card.name)), '', '1 palpite por pessoa a cada clube');
  const second = asText(await t.say('Bia', 'Fulano de Tal'));
  assert.match(second, new RegExp(`Clube 2 de ${card.path.length}\\*\\n${card.path[0]} → ${card.path[1]} → \\?`));
  assert.equal((await t.state()).trail?.step, 2);
  // No 2º clube vale 80.
  const hit = await t.say('Bia', card.name);
  const text = full(hit);
  assert.match(text, new RegExp(`Bia\\* acertou \\(\\+${TRAIL_POINTS[1]}\\)`));
  const img = hit.find((o) => o.type === 'image' && o.image.kind === 'trailBoard');
  assert.ok(img && img.type === 'image' && img.image.kind === 'trailBoard');
  assert.equal(img.image.hitStep, 2);
  assert.deepEqual(img.image.path, card.path);
  const buf = await renderImage(img.image);
  assert.equal(imageMime(buf).mimetype, 'image/png');
});

test('Trajetória: sem acerto, todos os clubes, 2 dicas e a revelação; último round fecha a partida', async () => {
  const t = trailSetup();
  await t.ready;
  await t.say('Ana', 'ativar jogos');
  await t.say('Ana', 'abrir trajetória');
  await t.say('Bia', 'entrar');
  await t.say('Ana', 'começar');
  const s = await t.state();
  const card = s.cards[0];
  let out = '';
  for (let step = 2; step <= card.path.length; step++) {
    out = asText(await t.tick());
    assert.match(out, new RegExp(`Clube ${step} de ${card.path.length}`));
  }
  assert.match(out, /É o último clube!/);
  assert.match(out, / \(fim\)/);
  const clue1 = asText(await t.tick());
  assert.match(clue1, new RegExp(`Dica 1:\\* Posição[\\s\\S]*Vale ${TRAIL_CLUE_POINTS[0]}`));
  const clue2 = asText(await t.tick());
  assert.match(clue2, /Dica 2:\* Iniciais/);
  // Acerto na última dica vale 10.
  assert.match(full(await t.say('Ana', card.name)), new RegExp(`Ana\\* acertou \\(\\+${TRAIL_CLUE_POINTS[1]}\\)`));
});

test('Trajetória Brasileirão: só quem passou por clube brasileiro', async () => {
  const t = trailSetup();
  await t.ready;
  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir trajetória brasileirão')), /Sala aberta: Trajetória Brasileirão/);
  await t.say('Bia', 'entrar');
  await t.say('Ana', 'começar');
  const s = await t.state();
  assert.ok(s.cards.length >= 3);
  for (const c of s.cards) assert.ok(!['Zlatan Ibrahimović', 'Thierry Henry'].includes(c.name), `${c.name} nunca jogou no Brasil`);
});

test('Rodada 23: lotes de conteúdo (Stop, Interrogatório, Conexões, Sobrevivente, Chute)', async () => {
  const { STOP_CATEGORIES, STOP_LETTERS, stopPool } = await import('../src/lib/party/content/stop');
  const { CONEXOES_R23, SURVIVOR_R23, CHUTE_R23 } = await import('../src/lib/party/content/rodada23');
  const { CONEXOES } = await import('../src/lib/party/content/conexoes');
  const { SURVIVOR_LISTS } = await import('../src/lib/party/content/sobrevivente');
  const { CHUTE_QUESTIONS } = await import('../src/lib/party/content/chute');
  const novas = ['roupa', 'transporte', 'brinquedo', 'videogame', 'app', 'turismo', 'famoso', 'instrumento', 'competicao', 'giria'];
  assert.ok(STOP_CATEGORIES.length >= 32, `Stop: ${STOP_CATEGORIES.length} categorias`);
  for (const id of novas) {
    const cat = STOP_CATEGORIES.find((c) => c.id === id);
    assert.ok(cat && cat.kind === 'list' && (cat.words?.length ?? 0) >= 60, `${id}: lista curta`);
    const covered = STOP_LETTERS.filter((l) => cat!.words!.some((w) => normalize(w).startsWith(l.toLowerCase())));
    assert.ok(covered.length >= 13, `${id}: só ${covered.length} letras (${covered.join('')})`);
  }
  assert.ok(['competicao', 'giria'].every((id) => stopPool('futebol').some((c) => c.id === id)));
  assert.ok(stopPool(null).every((c) => c.id !== 'competicao' && c.id !== 'giria'));
  assert.ok(['roupa', 'videogame', 'famoso'].every((id) => stopPool('geral').some((c) => c.id === id)));
  const banco = Object.values(INTERROGATION_QUESTIONS).reduce((n, l) => n + l.length, 0);
  assert.ok(banco >= 400, `Interrogatório: ${banco} perguntas de reserva`);
  // Os lotes novos entram nas listas dos jogos e não repetem id.
  assert.ok(CONEXOES_R23.length >= 16 && CONEXOES_R23.every((c) => CONEXOES.includes(c)));
  assert.ok(SURVIVOR_R23.length >= 20 && SURVIVOR_R23.every((l) => SURVIVOR_LISTS.includes(l)));
  assert.ok(CHUTE_R23.length >= 50 && CHUTE_R23.every((q) => CHUTE_QUESTIONS.includes(q)));
  for (const list of [CONEXOES, SURVIVOR_LISTS, CHUTE_QUESTIONS] as { id: string }[][]) {
    assert.equal(new Set(list.map((x) => x.id)).size, list.length);
  }
});
