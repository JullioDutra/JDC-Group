import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage } from '../src/lib/game/engine';
import { normalize } from '../src/lib/game/text';
import type { DuplasParty, Outgoing } from '../src/lib/game/types';
import type { PlayerRecord } from '../src/lib/players/types';
import { getImpostorSecret } from '../src/lib/party/content/impostor';
import { impostorQuestionPool } from '../src/lib/party/content/impostor-perguntas';
import { MALETA_THEMES } from '../src/lib/party/content/maletas';
import { RIVALS } from '../src/lib/party/content/rivais';
import { giverOf, guesserOf } from '../src/lib/party/duplas';
import { parsePartyStart } from '../src/lib/party/engine';
import { LEILAO_THEMES, leilaoModeOf, leilaoValueFor } from '../src/lib/party/leilao';
import { planMaletaThemes } from '../src/lib/party/maleta';
import { MemoryStore } from '../src/lib/store/memory';
import { asText } from './helpers';

const rec = (extra: Partial<PlayerRecord> = {}): PlayerRecord => ({
  id: 'x', name: 'X', aliases: [], positions: ['ATA'], nationality: 'Brasil', birthDate: null, heightCm: null,
  clubs: ['Santos FC', 'FC Barcelona', 'Paris Saint-Germain'], debutYear: 2010, sitelinks: 100, stats: {}, source: 'wikidata', ...extra,
});

test('Rodada 22: conteúdo (250 perguntas, 61 temas da Maleta, rivais novos, temas do Leilão)', () => {
  assert.ok(impostorQuestionPool('futebol').length >= 150);
  assert.ok(impostorQuestionPool('geral').length >= 100);
  assert.ok(MALETA_THEMES.length >= 61);
  // Pacote "gringa" continua cobrindo as 6 vagas com os temas novos.
  const ids = planMaletaThemes(() => 0.95, [], 'mundo');
  assert.equal(new Set(ids).size, 6);
  for (const t of ['gol-argentinos', 'def-franceses', 'mei-ingleses', 'ata-alemaes-holandeses']) assert.ok(MALETA_THEMES.some((x) => x.id === t), t);
  assert.equal(RIVALS['west-ham'], 'tottenham');
  assert.equal(RIVALS.fulham, 'chelsea');
  assert.equal(RIVALS.bordeaux, 'nantes');
  assert.equal(leilaoModeOf('gigantes'), 'gigantes');
  assert.equal(leilaoModeOf('rodados'), 'rodados');
  assert.equal(leilaoValueFor(LEILAO_THEMES.gigantes, rec({ heightCm: 193 })), 193);
  assert.equal(leilaoValueFor(LEILAO_THEMES.gigantes, rec()), null, 'sem altura: fora do leilão do tema');
  assert.equal(leilaoValueFor(LEILAO_THEMES.rodados, rec()), 3);
});

test('Duplas com tema: geral, tudo e qualquer tema do Impostor; tema desconhecido avisa', async () => {
  assert.deepEqual(parsePartyStart(normalize('abrir duplas filmes')), { game: 'duplas', rest: 'filmes' });
  assert.deepEqual(parsePartyStart(normalize('abrir duplas de capitais')), { game: 'duplas', rest: 'capitais' });
  const G = 'duplas22@g.us';
  const store = new MemoryStore();
  let id = 0;
  const deps = { store, lookup: async () => null, rng: () => 0.4, now: () => new Date('2026-11-29T12:00:00Z') };
  const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  await say('Ana', 'ativar jogos');
  assert.match(asText(await say('Ana', 'abrir duplas xyzabc')), /Não achei o tema/);
  const lobby = await say('Ana', 'abrir duplas geral');
  assert.match(asText(lobby.filter((o) => o.type !== 'image')) + (lobby[0].type === 'image' ? lobby[0].caption : ''), /Tema: \*temas gerais/);
  for (const p of ['Bia', 'Caio', 'Duda']) await say(p, 'entrar');
  const start = await say('Ana', 'começar');
  assert.match((start[0] as Extract<Outgoing, { type: 'image' }>).caption ?? '', /Tema: \*temas gerais/);
  const s = (await store.getActiveMatch(G))!.state as DuplasParty;
  assert.equal(s.pack, 'geral');
  assert.ok(s.secrets.every((sid) => getImpostorSecret(sid)!.category !== 'futebol'), 'só segredos gerais');

  // Fora da vez nada vale, nem o nome do segredo (a pessoa pode estar falando de outra coisa).
  const secret = getImpostorSecret(s.secrets[0])!;
  const other = (s.turn + 1) % 2;
  assert.equal(asText(await say(giverOf(s, other).replace('@s', ''), secret.name)), '');
  assert.equal(asText(await say(guesserOf(s, other).replace('@s', ''), secret.name)), '');
  assert.equal(((await store.getActiveMatch(G))!.state as DuplasParty).closed, false);
});

test('Admin no privado: "grupos" lista e "falar N texto" posta no grupo como mensagem do bot', async () => {
  const groups = [
    { jid: '111@g.us', name: 'Amigos do Futebol', size: 12 },
    { jid: '222@g.us', name: 'Pelada de Quinta', size: 8 },
  ];
  const store = new MemoryStore();
  const deps = { store, lookup: async () => null, canManageGroup: (jid: string) => jid === 'admin@s', listGroups: async () => groups };
  const pv = (who: string, text: string) => handleMessage({ id: `p${Math.random()}`, groupJid: who, senderJid: who, senderName: 'X', text, private: true }, deps);

  assert.equal(asText(await pv('outro@s', 'grupos')), '', 'quem não é admin não recebe nada');
  assert.equal((await pv('outro@s', 'falar 1 oi')).length, 0);
  assert.match(asText(await pv('admin@s', 'grupos')), /1\. Amigos do Futebol \(12 pessoas\)\n2\. Pelada de Quinta[\s\S]*falar 2 texto/);
  const out = await pv('admin@s', 'falar 2 Boa noite, galera!\nHoje tem jogo novo.');
  const dm = out.find((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm')!;
  assert.equal(dm.to, '222@g.us');
  assert.equal(dm.text, 'Boa noite, galera!\nHoje tem jogo novo.', 'o texto vai como está, sem dizer quem pediu');
  assert.match(asText(out.filter((o) => o.type === 'text')), /Mandei no grupo \*Pelada de Quinta\*/);
  assert.match(asText(await pv('admin@s', 'falar oi')), /Diga o número do grupo/);
  assert.match(asText(await pv('admin@s', 'falar 9 oi')), /Diga o número do grupo/);
  // Com um grupo só: o número no começo é parte do texto quando não é um grupo.
  groups.splice(1);
  const one = await pv('admin@s', 'falar 10 minutos para começar');
  assert.equal(one.find((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm')!.text, '10 minutos para começar');
  assert.match(asText(await pv('admin@s', 'ajuda adm')), /falar 2 texto/);
});
