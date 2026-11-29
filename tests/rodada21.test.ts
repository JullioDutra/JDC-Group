import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLookup } from '../src/lib/ai';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { getTeam } from '../src/lib/game/teams';
import { normalize } from '../src/lib/game/text';
import type { CarreiraParty, DuplasParty, ImpostorParty, LeilaoParty, Outgoing } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import type { PlayerRecord } from '../src/lib/players/types';
import { rivalPath } from '../src/lib/party/basegames';
import { carreiraTimeout, invertible } from '../src/lib/party/carreira';
import { getImpostorSecret } from '../src/lib/party/content/impostor';
import { IMPOSTOR_QUESTIONS, impostorQuestionPool } from '../src/lib/party/content/impostor-perguntas';
import { CLASSICOS } from '../src/lib/party/content/guerra';
import { RIVALS } from '../src/lib/party/content/rivais';
import { DUPLAS_MAX_CLUES, duplasDecided, giverOf, guesserOf, mentionsSecret } from '../src/lib/party/duplas';
import { parsePartyStart } from '../src/lib/party/engine';
import { LEILAO_THEMES, leilaoModeOf, leilaoThemeValue, teamScore } from '../src/lib/party/leilao';
import { MemoryStore } from '../src/lib/store/memory';
import { imageMime } from '../src/lib/whatsapp';
import { asText } from './helpers';

const kinds = (out: Outgoing[]) => out.flatMap((o) => (o.type === 'image' ? [o.image.kind] : []));
const full = (out: Outgoing[]) =>
  out.map((o) => (o.type === 'image' ? `[img:${o.image.kind}] ${o.caption ?? ''}\n${imageAsText(o.image) ?? ''}` : o.type === 'dm' ? `[pv:${o.name}] ${o.text}` : asText([o]))).join('\n');

// ---------------------------------------------------------------- Leilão com temas

const rec = (id: string, name: string, pos: PlayerRecord['positions'], sitelinks: number, stats: PlayerRecord['stats'] = {}): PlayerRecord => ({
  id, name, aliases: [], positions: pos, nationality: 'Brasil', birthDate: null, heightCm: null,
  clubs: ['Flamengo', 'Real Madrid'], debutYear: 2010, sitelinks, stats, source: 'wikidata',
});

test('Leilão: temas (artilheiros, mais jogos, convocados, gols pela seleção) e soma do número escondido', async () => {
  for (const [w, mode] of [['artilheiros', 'gols'], ['mais jogos', 'jogos'], ['convocados', 'convocados'], ['gols pela selecao', 'gols-selecao'], ['votacao', 'votacao'], ['overall', 'overall']] as const) {
    assert.equal(leilaoModeOf(w), mode, w);
  }
  assert.equal(leilaoModeOf('xyz'), null);
  assert.deepEqual(parsePartyStart(normalize('abrir leilão mais jogos')), { game: 'leilao', rest: 'mais jogos' });
  assert.equal(leilaoThemeValue(rec('a', 'A', ['ATA'], 50, { careerGoals: 300 }), 'careerGoals'), 300);
  assert.equal(leilaoThemeValue(rec('b', 'B', ['ATA'], 50), 'careerGoals'), null, 'sem número: não entra no tema');
  const squad = [{ name: 'X', positions: ['ATA' as const], overall: 90, price: 10, value: 300 }, { name: 'Y', positions: ['GOL' as const], overall: 80, price: 5, value: 2 }];
  assert.equal(teamScore(squad, 'gols').total, 302);
  assert.equal(teamScore(squad).total, 170);

  // Partida: base com gols na carreira; o resultado soma os gols.
  const store = new MemoryStore();
  const records: PlayerRecord[] = [];
  let n = 0;
  for (const pos of ['GOL', 'DEF', 'MEI', 'ATA'] as const) for (let i = 0; i < 6; i++) records.push(rec(`L${++n}`, `Craque ${pos} ${i + 1}`, [pos], 30 + n * 8, { careerGoals: n * 10 }));
  records.push(rec('semgols', 'Sem Gols', ['ATA'], 200));
  await store.upsertPlayers(records);
  let id = 0;
  const deps = { store, lookup: createLookup(store, async () => null), now: () => new Date('2026-11-29T12:00:00Z'), rng: () => 0.5 };
  const say = (who: string, text: string) => handleMessage({ id: `l${++id}`, groupJid: 'lt@g.us', senderJid: `${who}@s`, senderName: who, text }, deps);
  await say('Ana', 'ativar jogos');
  assert.match(asText(await say('Ana', 'abrir leilão xyz')), /Não conheço o modo/);
  await say('Ana', 'abrir leilão artilheiros');
  await say('Bia', 'entrar');
  const start = asText(await say('Ana', 'começar'));
  assert.match(start, /Tema: \*Artilheiros\*\. Os gols de cada craque ficam escondidos/);
  const st = (await store.getActiveMatch('lt@g.us'))!.state as LeilaoParty;
  assert.ok(st.lots.every((l) => typeof l.value === 'number'), 'todo lote tem o número do tema');
  assert.ok(!st.lots.some((l) => l.name === 'Sem Gols'), 'quem não tem o número não entra');
  let out = '';
  for (let i = 0; i < 40 && (await store.getActiveMatch('lt@g.us')); i++) {
    const s = (await store.getActiveMatch('lt@g.us'))!.state as LeilaoParty;
    const slot = s.lots[s.round].positions[0];
    const who = ['Ana', 'Bia'].find((w) => s.squads[`${w}@s`].length < 6 && s.squads[`${w}@s`].filter((x) => (x.slot ?? x.positions[0]) === slot).length < { GOL: 1, DEF: 2, MEI: 2, ATA: 1 }[slot]);
    if (who) await say(who, '1');
    out = full(await handleTick('lt@g.us', null, deps, true));
  }
  assert.match(out, /montou o melhor time: \d+ gols[\s\S]*abrir leilão artilheiros/);
  assert.equal(Object.keys(LEILAO_THEMES).length, 6, 'rodada 22: + gigantes e rodados');
});

// ---------------------------------------------------------------- Carreira Invertida

test('Carreira Invertida: rivais dos clássicos, trajetória trocada e a de verdade na revelação', () => {
  for (const [club, rival] of Object.entries(RIVALS)) {
    assert.ok(getTeam(club), `clube ${club}`);
    assert.ok(getTeam(rival), `rival ${rival}`);
    assert.notEqual(club, rival);
  }
  // O primeiro clássico de cada clube vale nos dois sentidos.
  assert.equal(RIVALS.flamengo, 'fluminense');
  assert.equal(RIVALS.fluminense, 'flamengo');
  assert.equal(RIVALS['real-madrid'], 'barcelona');
  assert.equal(RIVALS.gremio, 'internacional');
  assert.ok(Object.keys(RIVALS).length >= 100);
  assert.ok(CLASSICOS.every((c) => RIVALS[c.clubs[0]] && RIVALS[c.clubs[1]]));

  const r = rec('n', 'Neymar', ['ATA'], 200);
  const inv = rivalPath({ ...r, clubs: ['Santos FC', 'FC Barcelona', 'Paris Saint-Germain', 'Al-Hilal', 'Clube Sem Rival'] });
  assert.deepEqual(inv.path.slice(0, 2), [getTeam(RIVALS.santos)!.name, 'Real Madrid']);
  assert.equal(inv.path.at(-1), '?', 'clube sem rival vira "?"');
  assert.equal(inv.known, 4);
  assert.ok(invertible(inv.path, inv.known));
  assert.ok(!invertible(['?', '?', 'Real Madrid'], 1));

  for (const cmd of ['abrir carreira invertida', 'abrir carreira dos rivais']) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'carreira', rest: 'invertida' });
  assert.deepEqual(parsePartyStart(normalize('abrir carreira')), { game: 'carreira', rest: '' });

  const state = {
    kind: 'party', status: 'PLAYING', game: 'carreira', host: { jid: 'a', name: 'A' }, players: [{ jid: 'a', name: 'A', score: 0, missed: 0, hits: 0, lastHitAt: 0 }], createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [],
    round: 0, totalRounds: 1, clue: 3, attempts: [], guesses: [], solved: false, inverted: true,
    cards: [{ id: 'n', name: 'Neymar', names: ['Neymar'], path: ['São Paulo', 'Real Madrid'], truePath: ['Santos', 'Barcelona'], clues: ['a', 'b', 'c'] }],
  } as unknown as CarreiraParty;
  const out = full(carreiraTimeout(state, { now: new Date(), rng: () => 0 } as never));
  assert.match(out, /Era \*Neymar\*\.\nA carreira de verdade: Santos → Barcelona\.[\s\S]*abrir carreira invertida/);
});

// ---------------------------------------------------------------- Impostor da Pergunta

test('Impostor da Pergunta: 100 pares, resposta no privado, revelação no grupo e votação', async () => {
  assert.ok(IMPOSTOR_QUESTIONS.length >= 100);
  assert.equal(new Set(IMPOSTOR_QUESTIONS.map((q) => q.id)).size, IMPOSTOR_QUESTIONS.length);
  for (const q of IMPOSTOR_QUESTIONS) {
    assert.notEqual(normalize(q.group), normalize(q.odd), q.id);
    assert.ok(q.group.endsWith('?') && q.odd.endsWith('?'), q.id);
  }
  assert.ok(impostorQuestionPool('futebol').length >= 60 && impostorQuestionPool('geral').length >= 40);

  const G = 'pergunta@g.us';
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-11-29T12:00:00Z');
  const deps = { store, lookup: async () => null, rng: () => 0.3, now: () => new Date(clock) };
  const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const pv = (who: string, text: string) => handleMessage({ id: `p${++id}`, groupJid: `${who}@s`, senderJid: `${who}@s`, senderName: who, text, private: true }, deps);
  const state = async () => (await store.getActiveMatch(G))!.state as ImpostorParty;

  await say('Ana', 'ativar jogos');
  for (const cmd of ['abrir impostor pergunta', 'abrir impostor da pergunta geral']) assert.equal(parsePartyStart(normalize(cmd))?.game, 'impostor');
  assert.match(full(await say('Ana', 'abrir impostor pergunta')), /Sala aberta: Impostor da Pergunta[\s\S]*privado do bot/);
  for (const p of ['Bia', 'Caio', 'Duda']) await say(p, 'entrar');
  const start = await say('Ana', 'começar');
  const s = await state();
  assert.equal(s.variant, 'pergunta');
  assert.equal(s.phase, 'answers');
  const q = IMPOSTOR_QUESTIONS.find((x) => x.id === s.secretId)!;
  const dms = start.filter((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm');
  assert.equal(dms.length, 4);
  // O impostor recebe a outra pergunta, no mesmo formato (não sabe que é o impostor).
  for (const d of dms) {
    assert.match(d.text, /^❓ \*Impostor da Pergunta\*: a sua pergunta é\n\*/);
    assert.ok(d.text.includes(d.to === s.impostor ? q.odd : q.group));
    assert.ok(!/IMPOSTOR\b/.test(d.text.replace('Impostor da Pergunta', '')), 'a carta não diz quem é o impostor');
  }
  // No grupo: avisa (1 vez) que a resposta vai no privado. No privado: anota e deixa trocar.
  assert.match(asText(await say('Bia', 'Mbappé')), /privado do bot/);
  assert.match(asText(await pv('Ana', 'Mbappé')), /Resposta anotada: \*Mbappé\*/);
  assert.match(asText(await pv('Ana', 'Vinícius')), /Resposta trocada: \*Vinícius\*/);
  assert.match(asText(await pv('Ana', 'carta')), /a sua pergunta é/);
  await pv('Bia', 'Yamal');
  await pv('Caio', 'Kane');
  const last = await pv('Duda', 'De Bruyne');
  const timer = last.find((o): o is Extract<Outgoing, { type: 'schedule' }> => o.type === 'schedule');
  assert.ok(timer && timer.groupJid === G, 'a revelação é agendada no grupo');
  clock += 2000;
  const reveal = full(await handleTick(G, timer!.token, deps));
  assert.match(reveal, new RegExp(`Respostas!\\* A pergunta do grupo era:\\n\\*${q.group.replace(/[?()]/g, '\\$&')}\\*`));
  assert.match(reveal, /Vinícius[\s\S]*Debate!/);
  assert.equal((await state()).phase, 'debate');

  // Votação: todos no impostor (quem não é o impostor vota nele; ele vota em outro).
  await say('Ana', 'votar');
  const ballot = (await state()).ballot;
  const target = ballot.indexOf(s.impostor) + 1;
  let end: Outgoing[] = [];
  for (const p of ['Ana', 'Bia', 'Caio', 'Duda']) {
    const jid = `${p}@s`;
    end = await say(p, String(jid === s.impostor ? (target === 1 ? 2 : 1) : target));
  }
  const fin = full(end);
  assert.match(fin, /Pegaram o impostor[\s\S]*A pergunta dele era[\s\S]*Vitória do grupo[\s\S]*A pergunta do grupo:[\s\S]*A do impostor:[\s\S]*abrir impostor pergunta/);
  assert.equal(await store.getActiveMatch(G), null);
});

// ---------------------------------------------------------------- Duplas

test('Duplas: sorteio, segredo no privado do dicador, dica, palpite, nome falado e fim', async () => {
  const G = 'duplas@g.us';
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-11-29T12:00:00Z');
  const deps = { store, lookup: async () => null, rng: () => 0.3, now: () => new Date(clock) };
  const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const pv = (who: string, text: string) => handleMessage({ id: `p${++id}`, groupJid: `${who}@s`, senderJid: `${who}@s`, senderName: who, text, private: true }, deps);
  const state = async () => (await store.getActiveMatch(G))!.state as DuplasParty;
  const who = (jid: string) => jid.replace('@s', '');

  for (const cmd of ['abrir duplas', 'jogar duplas', 'abrir jogo das duplas']) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'duplas', rest: '' }, cmd);
  await say('Ana', 'ativar jogos');
  assert.match(full(await say('Ana', 'abrir duplas')), /Sala aberta: Duplas[\s\S]*Número par/);
  for (const p of ['Bia', 'Caio', 'Duda', 'Edu']) await say(p, 'entrar');
  assert.match(asText(await say('Ana', 'começar')), /número par: são 5/);
  await say('Edu', 'sair');
  const start = await say('Ana', 'começar');
  assert.deepEqual(kinds(start), ['duplasBoard', 'duplasBoard'], 'sorteio + 1ª rodada');
  let s = await state();
  assert.equal(s.teams.length, 2);
  assert.equal(new Set(s.teams.flat()).size, 4);
  const secret = getImpostorSecret(s.secrets[0])!;
  const dms = start.filter((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm');
  assert.deepEqual(dms.map((d) => d.to).sort(), s.teams.map((_, t) => giverOf(s, t)).sort(), 'só quem dá a dica recebe o segredo');
  assert.ok(dms.every((d) => d.text.includes(secret.name)));
  assert.match(asText(await pv(who(giverOf(s, 0)), 'carta')), new RegExp(secret.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));

  // Rodada 1: dica longa não vale; dica, palpite errado, passa a vez; acerto leva.
  const t0 = s.turn;
  const t1 = (t0 + 1) % 2;
  assert.match(asText(await say(who(giverOf(s, t0)), 'uma dica com palavras demais')), /até 3 palavras/);
  assert.match(asText(await say(who(giverOf(s, t0)), 'dica curta')), /Dica da dupla \d: \*dica curta\*/);
  assert.match(asText(await say(who(guesserOf(s, t0)), 'Ninguém Conhecido')), /\[react:❌\][\s\S]*Vez da \*dupla/);
  await say(who(giverOf(s, t1)), 'outra dica');
  const won = full(await say(who(guesserOf(s, t1)), secret.name));
  assert.match(won, /acertou! Era \*[\s\S]*Ponto para a \*dupla/);
  s = await state();
  assert.deepEqual(s.winners[0], [t1]);

  // Rodada 2 (nos testes a pausa entre rodadas fica desligada: já abriu).
  // Quem dá a dica fala o nome: a rodada vai para a outra dupla.
  assert.match(won, /Rodada 2\/5/);
  s = await state();
  assert.equal(s.round, 1);
  assert.notEqual(giverOf(s, 0), s.teams[0][0], 'os papéis trocam');
  const secret2 = getImpostorSecret(s.secrets[1])!;
  assert.ok(mentionsSecret(s.secrets[1], `é o ${secret2.name}`));
  const giver = s.turn;
  // Fora da vez, nada vale (nem o nome): a pessoa pode estar falando de outra coisa.
  const other = (giver + 1) % 2;
  assert.equal(asText(await say(who(giverOf(s, other)), `é o ${secret2.name}`)), '', 'dicador fora da vez: ignorado');
  assert.equal(asText(await say(who(guesserOf(s, other)), secret2.name)), '', 'palpite fora da vez: ignorado');
  assert.equal((await state()).closed, false);
  const pen = full(await say(who(giverOf(s, giver)), `é o ${secret2.name}`));
  assert.match(pen, /A dica de \*\w+\* tinha o segredo![\s\S]*Ponto para a \*dupla/);
  s = await state();
  assert.deepEqual(s.winners[1], [(giver + 1) % 2]);
  assert.equal(s.penalty[1], giver);

  // O resto: os prazos passam sem dica até acabar (ou decidir antes).
  let last: Outgoing[] = [];
  for (let k = 0; k < 80 && (await store.getActiveMatch(G)); k++) {
    clock += 50_000;
    last = await handleTick(G, null, deps, true);
  }
  assert.equal(await store.getActiveMatch(G), null, 'partida terminou');
  assert.match(full(last), /(venceu com|Empate)[\s\S]*abrir duplas/);
  assert.ok(DUPLAS_MAX_CLUES >= 3);
  assert.equal(duplasDecided({ ...s, round: 2, totalRounds: 5, winners: [[0], [0], [0]] } as DuplasParty), true);
});

test('Rodada 21: imagens geram PNG (duplas, respostas do impostor, leilão com tema)', async () => {
  const players = ['Ana', 'Bia', 'Caio', 'Duda'].map((n) => ({ jid: `${n}@s`, name: n, score: 1, missed: 0, hits: 0, lastHitAt: 0 }));
  const base = { kind: 'party' as const, status: 'PLAYING' as const, host: { jid: 'Ana@s', name: 'Ana' }, players, createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [] };
  const duplas: DuplasParty = {
    ...base, game: 'duplas', teams: [['Ana@s', 'Bia@s'], ['Caio@s', 'Duda@s']], round: 1, totalRounds: 5, secrets: ['imp-clube-brasileiro-flamengo', 'imp-clube-brasileiro-palmeiras'],
    turn: 0, phase: 'guess', clues: [{ team: 0, text: 'rubro-negro', guess: 'Sport' }, { team: 1, text: null, guess: null }], winners: [[1]], penalty: [null], closed: false,
  };
  for (const phase of ['sorteio', 'rodada', 'resultado', 'final'] as const) {
    assert.equal(imageMime(await renderImage({ kind: 'duplasBoard', phase, state: duplas })).mimetype, 'image/png', phase);
  }
  const q = IMPOSTOR_QUESTIONS[0];
  const imp = {
    ...base, game: 'impostor', theme: 'futebol', secretId: q.id, impostor: 'Bia@s', order: players.map((p) => p.jid), lap: 2, turn: 0, phase: 'debate', variant: 'pergunta',
    clues: players.map((p) => ({ jid: p.jid, lap: 0, word: 'Resposta de teste' })), votes: {}, runoffVotes: {}, runoff: [], ballot: [], fast: false, round: 0, totalRounds: 2,
  } as unknown as ImpostorParty;
  const { impostorBoard } = await import('../src/lib/party/impostor');
  for (const final of [false, true]) {
    const o = impostorBoard(imp, final) as Extract<Outgoing, { type: 'image' }>;
    assert.equal(imageMime(await renderImage(o.image)).mimetype, 'image/png');
  }
});
