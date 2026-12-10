import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { getMode } from '../src/lib/game/modes';
import { getTeam, playedForClub } from '../src/lib/game/teams';
import { normalize } from '../src/lib/game/text';
import type { GuerraParty, IntrusoParty, MariaParty, Outgoing, PlayerProfile, ProibidaParty } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import type { PlayerRecord } from '../src/lib/players/types';
import { parsePartyStart } from '../src/lib/party/engine';
import { mataCut, mataLosers } from '../src/lib/party/guerra';
import { buildClubSets, careerLine } from '../src/lib/party/intruso-clube';
import { MARIA_PROMPTS } from '../src/lib/party/content/maria';
import { PROIBIDA_CARDS, getProibidaCard } from '../src/lib/party/content/proibida';
import { answerKey, groupAnswers } from '../src/lib/party/maria';
import { bannedHit, guessHits } from '../src/lib/party/proibida';
import { MemoryStore } from '../src/lib/store/memory';
import { parseSextaCommand } from '../src/lib/game/sexta';
import { duelRows, isAzaraoMark, isMilestone, isStreakMark, pickReaction, setSextaReactions, sextaAfterResults } from '../src/lib/game/sexta-reacoes';
import { imageMime } from '../src/lib/whatsapp';
import { asText } from './helpers';

// Plano 51: Intruso do Clube, Mata-Mata, jogos sem futebol e reações da Sexta.

const kinds = (out: Outgoing[]) => out.flatMap((o) => (o.type === 'image' ? [o.image.kind] : []));
const full = (out: Outgoing[]) => out.map((o) => (o.type === 'image' ? `[img:${o.image.kind}] ${o.caption ?? ''}\n${imageAsText(o.image) ?? ''}` : asText([o]))).join('\n');

function setup(G: string, extra: Record<string, unknown> = {}) {
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-12-10T22:00:00Z');
  const deps = { store, lookup: async () => null, rng: () => 0, now: () => new Date(clock), ...extra };
  const say = (who: string, text: string, more: Record<string, unknown> = {}): Promise<Outgoing[]> =>
    handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text, ...more }, deps);
  const pv = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `p${++id}`, groupJid: `${who}@s`, senderJid: `${who}@s`, senderName: who, text, private: true }, deps);
  const tick = () => {
    clock += 120_000;
    return handleTick(G, null, deps, true);
  };
  const state = async <T>() => (await store.getActiveMatch(G))!.state as T;
  return { store, deps, say, pv, tick, state, advance: (ms: number) => (clock += ms) };
}

// ---------------------------------------------------------------- Intruso do Clube

const CLUBES = ['Flamengo', 'Inter de Milão', 'FC Barcelona', 'Real Madrid', 'AC Milan', 'Palmeiras'];

/** 40 craques: cada trio de clubes aparece duas vezes (cada clube tem 20 que passaram por ele). */
function baseDeClubes(): PlayerRecord[] {
  const out: PlayerRecord[] = [];
  let n = 0;
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) {
    for (const k of [0, 1]) {
      n += 1;
      out.push({
        id: `Q${n}`, name: `Craque ${n}`, aliases: [], positions: ['MEI'], nationality: 'Brasil', birthDate: '1990-01-01', heightCm: 180,
        clubs: [CLUBES[a], CLUBES[b], CLUBES[c]], debutYear: 2008, sitelinks: 60 + ((n * 7 + k) % 60), stats: {}, source: 'wikidata',
      });
    }
  }
  return out;
}

test('Intruso do Clube: comandos e rodadas montadas da base', () => {
  for (const cmd of ['abrir intruso do clube', 'jogar intruso de clube', 'abrir intruso clube', 'abrir quem nunca jogou', 'abrir o intruso dos clubes']) {
    assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'intruso', rest: 'clube' }, cmd);
  }
  assert.deepEqual(parsePartyStart(normalize('abrir intruso do clube brasileirão')), { game: 'intruso', rest: 'clube brasileirao' });
  assert.deepEqual(parsePartyStart(normalize('abrir intruso')), { game: 'intruso', rest: '' }, 'o Intruso de sempre continua');

  const records = baseDeClubes();
  // Uma ficha só da IA nunca entra (o clube dela não prova a passagem).
  records.push({ ...records[0], id: 'ai:x', name: 'Fantasma', sitelinks: 200, source: 'ai' });
  const sets = buildClubSets(records, 5, () => 0.3);
  assert.equal(sets.length, 5);
  assert.equal(new Set(sets.map((s) => s.id)).size, 5, 'clubes diferentes');
  const names = sets.flatMap((s) => [...s.members, s.intruder]);
  assert.equal(new Set(names).size, names.length, 'ninguém aparece em duas rodadas');
  assert.ok(!names.includes('Fantasma'));
  for (const set of sets) {
    const team = getTeam(set.id.replace('clube:', ''))!;
    const clubsOf = (name: string) => records.find((r) => r.name === name)!.clubs;
    assert.equal(set.members.length, 4);
    for (const m of set.members) assert.ok(playedForClub(team, clubsOf(m)), `${m} jogou no ${team.name}`);
    assert.ok(!playedForClub(team, clubsOf(set.intruder)), `${set.intruder} nunca jogou no ${team.name}`);
    assert.equal(set.club, team.name);
    assert.match(set.reason, /nunca no clube|nunca jogou no clube/);
    assert.match(set.reason, /Passou por: /);
  }
  // O grupo que já viu um clube recebe os outros primeiro.
  const seen = sets.map((s) => s.id);
  const next = buildClubSets(records, 1, () => 0.3, seen);
  assert.ok(!seen.includes(next[0].id), 'clube novo primeiro');
  // Nome conhecido do clube na prova ("FC Barcelona" vira "Barcelona").
  assert.equal(careerLine(['FC Barcelona', 'AC Milan', 'Clube Desconhecido']), 'Barcelona, Milan, Clube Desconhecido');
  // Liga: só clubes dela.
  const br = buildClubSets(records, 5, () => 0.3, [], 'br');
  assert.ok(br.length >= 1 && br.every((s) => ['clube:flamengo', 'clube:palmeiras'].includes(s.id)), br.map((s) => s.id).join(','));
});

test('Intruso do Clube: partida (clube na imagem, palpite, prova e fim)', async () => {
  const G = 'intrusoclube@g.us';
  const t = setup(G);
  await t.store.upsertPlayers(baseDeClubes());
  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir intruso do clube xyz')), /Não conheço a liga/);
  const lobby = await t.say('Ana', 'abrir intruso do clube');
  assert.match(full(lobby), /Sala aberta: Intruso do Clube/);
  assert.match(asText(await t.say('Ana', 'regras')), /4 jogaram lá e 1 NUNCA jogou/);
  await t.say('Bia', 'entrar');
  const start = await t.say('Ana', 'começar');
  let s = await t.state<IntrusoParty>();
  assert.equal(s.clube, true);
  assert.equal(s.sets?.length, 5);
  assert.match(full(start), /Intruso do Clube\* valendo![\s\S]*Rodada 1\/5 · Clube: [\s\S]*NUNCA jogou/);
  const set = s.sets![0];
  const right = 'ABCDE'[s.intruderIndex];
  const wrong = 'ABCDE'[(s.intruderIndex + 1) % 5];
  assert.equal(s.options[s.intruderIndex], set.intruder);
  assert.match(asText(await t.say('Ana', right.toLowerCase())), /🔒/);
  const reveal = await t.say('Bia', wrong);
  assert.match(full(reveal), new RegExp(`Quem nunca jogou no clube ${set.club}: \\*${right}\\) ${set.intruder}\\*[\\s\\S]*Prova: [\\s\\S]*Acertaram: Ana \\+150`));
  s = await t.state<IntrusoParty>();
  assert.equal(s.players.find((p) => p.jid === 'Ana@s')!.score, 150);

  // As imagens da rodada e da revelação viram PNG.
  for (const reveal of [false, true]) {
    const png = await renderImage({ kind: 'intrusoBoard', state: { ...s, round: 0 }, reason: set.reason, reveal });
    assert.equal(imageMime(png)?.mimetype, 'image/png');
  }
  let last: Outgoing[] = [];
  for (let r = 0; r < 12 && (await t.store.getActiveMatch(G)); r++) last = await t.tick();
  assert.equal(await t.store.getActiveMatch(G), null);
  assert.match(full(last), /abrir intruso do clube/);
  // O grupo não vê os mesmos clubes na próxima.
  assert.ok((await t.store.getSeen(G, 'intruso')).filter((x) => x.startsWith('clube:')).length >= 5);
});

test('Intruso do Clube: sem base, a sala avisa e não começa', async () => {
  const t = setup('vazio@g.us');
  await t.say('Ana', 'ativar jogos');
  await t.say('Ana', 'abrir intruso do clube');
  await t.say('Bia', 'entrar');
  assert.match(asText(await t.say('Ana', 'começar')), /base de jogadores ainda está carregando/);
});

// ---------------------------------------------------------------- Mata-Mata

/** Busca de mentira: todo nome "passou" pelo clube pedido; o número vem do nome. */
function fakeLookup(values: Record<string, number>) {
  return async (raw: string, ctx?: { teamId?: string }): Promise<PlayerProfile | null> => {
    const name = raw.trim();
    const v = values[name] ?? 50;
    const club = name.startsWith('Fora') ? 'Clube de Outro Lugar' : getTeam(ctx?.teamId)?.name ?? 'Sem clube';
    return {
      exists: true, name, positions: ['ATA'], nationality: 'Brasil', birthDate: `${2026 - (20 + (v % 15))}-01-01`, clubs: [club],
      heightCm: 150 + v, careerGoals: v, careerAssists: v, peakValueEurM: v, intlCaps: v, intlGoals: v, worldCupGoals: v, uclGoals: v, titles: v,
      careerApps: v, brasileiraoGoals: v, libertadoresGoals: v, worldCupsPlayed: v, debutYear: 2020 - v, marketValueEurM: v,
      careerCards: v, freeKickGoals: v, finalGoals: v, penaltyGoals: v,
    } as PlayerProfile;
  };
}

test('Mata-Mata: comandos e quem sai (um por rodada: pior valor, último a mandar, sorteio)', () => {
  for (const cmd of ['abrir mata-mata', 'abrir mata mata', 'jogar o mata-mata de clubes', 'abrir eliminação']) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'guerra', rest: 'mata' }, cmd);
  assert.deepEqual(parsePartyStart(normalize('abrir mata-mata brasileirão')), { game: 'guerra', rest: 'mata brasileirao' });
  assert.deepEqual(parsePartyStart(normalize('abrir mata-mata de seleções')), { game: 'guerra', rest: 'mata de selecoes' });

  const high = GUERRA_HIGH();
  const pick = (value: number | null, at?: number) => ({ name: 'X', key: `x${value}`, value, ...(at === undefined ? {} : { at }) });
  const base = (vals: Array<number | null>, ats: Array<number | undefined> = []) => ({
    game: 'guerra', mata: true, fora: [], themes: [high], round: 0,
    players: vals.map((_, i) => ({ jid: `p${i}`, name: `P${i}`, score: 0 })),
    picks: Object.fromEntries(vals.map((v, i) => [`p${i}`, [pick(v, ats[i])]])),
  }) as unknown as GuerraParty;
  assert.deepEqual(mataLosers(base([10, 5, 20])), ['p1'], 'o menor sai num tema de "maior vence"');
  assert.deepEqual(mataCut(base([10, 5, 5], [1, 3, 2])), { jid: 'p1', why: 'ultimo' }, 'empate no pior: sai só quem mandou por último');
  assert.deepEqual(mataCut(base([10, 5, 5], [1, 2, 3])), { jid: 'p2', why: 'ultimo' });
  assert.equal(mataLosers(base([7, 7, 7], [1, 2, 3])).length, 1, 'todos empatados: ainda sai um');
  assert.deepEqual(mataLosers(base([7, 7, 7], [3, 2, 1])), ['p0']);
  assert.deepEqual(mataLosers(base([10, null, 1])), ['p1'], 'sem valor sai antes do pior valor');
  assert.deepEqual(mataCut(base([null, 4, null]), 0, () => 0.99), { jid: 'p2', why: 'sorteio' }, 'vários sem valor: sai um sorteado');
  assert.deepEqual(mataCut(base([null, 4, null]), 0, () => 0), { jid: 'p0', why: 'sorteio' });
  assert.equal(mataCut(base([5, 5]), 0, () => 0)!.why, 'sorteio', 'empate sem hora: sorteio');
  assert.equal(mataCut(base([5])), null, 'sozinho: ninguém sai');
});

const GUERRA_HIGH = () => ['artilheiros', 'raiz', 'gigantes', 'casca-grossa'].find((id) => getMode(id)?.direction === 'high')!;

test('Mata-Mata: partida até o último de pé', async () => {
  const G = 'mata@g.us';
  const t = setup(G, { lookup: fakeLookup({ Forte: 40, Medio: 25, Fraco: 10, Outro: 30, Zeca: 38, Tico: 12 }) });
  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir mata-mata xyz')), /Não conheço a liga/);
  const lobby = await t.say('Ana', 'abrir mata-mata');
  assert.match(full(lobby), /Sala aberta: Mata-Mata de Clubes[\s\S]*PIOR valor/);
  assert.match(asText(await t.say('Ana', 'regras')), /Sai UM por rodada: o PIOR valor/);
  await t.say('Bia', 'entrar');
  await t.say('Caio', 'entrar');
  const start = await t.say('Ana', 'começar');
  assert.deepEqual(kinds(start), ['guerraBoard', 'guerraBoard']);
  assert.match(full(start), /Mata-Mata de Clubes\* valendo![\s\S]*o PIOR valor sai[\s\S]*Rodada 1\* · [\s\S]*3 de pé/);
  let s = await t.state<GuerraParty>();
  assert.equal(s.mata, true);
  const mode = getMode(s.themes[0])!;
  // Quem tem o pior valor do tema sai (o fake dá o mesmo número para todos os temas).
  const [best, worst] = mode.direction === 'high' ? ['Forte', 'Fraco'] : ['Fraco', 'Forte'];
  await t.say('Ana', best);
  await t.say('Bia', 'Medio');
  const r1 = await t.say('Caio', worst);
  assert.match(full(r1), /💀 Rodada 1[\s\S]*sai \*Caio\*[\s\S]*De pé: Ana, Bia/);
  s = await t.state<GuerraParty>();
  assert.deepEqual(s.fora?.[0], ['Caio@s']);
  const png = await renderImage({ kind: 'guerraBoard', phase: 'revelacao', state: s });
  assert.equal(imageMime(png)?.mimetype, 'image/png');

  // Eliminado só assiste: a mensagem dele é ignorada.
  // (Nos testes não há pausa entre rodadas: a 2ª já abriu.)
  assert.equal(asText(await t.say('Caio', 'Outro')), '');
  // Rodada 2: Bia não manda nada e sai no prazo. Ana é a última de pé.
  s = await t.state<GuerraParty>();
  const m2 = getMode(s.themes[1])!;
  assert.equal(s.round, 1);
  assert.equal(asText(await t.say('Ana', m2.direction === 'high' ? 'Zeca' : 'Tico')), '[react:✅]');
  const end = await t.tick();
  assert.match(full(end), /sai \*Bia\*[\s\S]*sem valor[\s\S]*🏆 \*Ana\* \([^)]+\) é o último de pé![\s\S]*abrir mata-mata/);
  assert.equal(await t.store.getActiveMatch(G), null);
  const final = end.find((o) => o.type === 'image' && (o.image as { phase?: string }).phase === 'final');
  assert.ok(final && final.type === 'image');
  assert.equal(imageMime(await renderImage(final.image))?.mimetype, 'image/png');
  // Ranking: Ana venceu, os outros perderam.
  const ranking = await t.store.getRanking(G, 10);
  assert.equal(ranking.find((r) => r.jid === 'Ana@s')?.wins, 1);
  assert.equal(ranking.find((r) => r.jid === 'Caio@s')?.losses, 1);
});

// ---------------------------------------------------------------- Palavra Proibida

const dmsOf = (out: Outgoing[]) => out.filter((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm');
const timerOf = (out: Outgoing[]) => out.find((o): o is Extract<Outgoing, { type: 'schedule' }> => o.type === 'schedule');

test('Palavra Proibida: comandos, proibidas pegas e chutes', () => {
  for (const cmd of ['abrir palavra proibida', 'jogar proibida', 'abrir tabu', 'abrir a palavra proibida']) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'proibida', rest: '' }, cmd);
  assert.equal(parsePartyStart(normalize('palavra proibida hoje?')), null);
  const ids = new Set<string>();
  for (const c of PROIBIDA_CARDS) {
    assert.ok(!ids.has(c.id), `id repetido: ${c.id}`);
    ids.add(c.id);
    assert.equal(c.banned.length, 4, `${c.word}: 4 proibidas`);
  }
  assert.ok(PROIBIDA_CARDS.length >= 200, `200+ cartas (tem ${PROIBIDA_CARDS.length})`);
  const card = { id: 'x', word: 'Girafa', banned: ['pescoço', 'manchas', 'alta', 'savana'] };
  assert.equal(bannedHit(card, 'animal de pescoço comprido'), 'pescoço');
  assert.equal(bannedHit(card, 'tem umas mancha no corpo'), 'manchas', 'singular pega');
  assert.equal(bannedHit(card, 'é a girafinha'), 'Girafa', 'a própria palavra (diminutivo) pega');
  assert.equal(bannedHit(card, 'animal amarelo e enorme da África'), null);
  assert.ok(guessHits(card, 'girafa'));
  assert.ok(guessHits(card, 'é girafa?'));
  assert.ok(guessHits(card, 'GIRAFAS'));
  assert.ok(!guessHits(card, 'zebra'));
});

test('Palavra Proibida: partida com acerto, proibida, pulo e fim', async () => {
  const G = 'proibida@g.us';
  const t = setup(G);
  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir palavra proibida')), /Sala aberta: Palavra Proibida[\s\S]*privado do bot/);
  await t.say('Bia', 'entrar');
  assert.match(asText(await t.say('Ana', 'começar')), /Precisa de pelo menos 3/);
  await t.say('Caio', 'entrar');
  const start = await t.say('Ana', 'começar');
  let s = await t.state<ProibidaParty>();
  assert.equal(s.totalRounds, 3, 'uma rodada por pessoa');
  const desc = s.turns[0].replace('@s', '');
  const others = ['Ana', 'Bia', 'Caio'].filter((n) => n !== desc);
  let card = getProibidaCard(s.card!)!;
  assert.match(asText(start), /Palavra Proibida\* valendo![\s\S]*Rodada 1\/3[\s\S]*quem explica é/);
  const dm = dmsOf(start);
  assert.equal(dm.length, 1);
  assert.equal(dm[0].to, `${desc}@s`);
  assert.ok(dm[0].text.includes(card.word.toLocaleUpperCase('pt-BR')) && dm[0].text.includes(card.banned[0]), 'palavra e proibidas no privado');

  // Chute certo: +1 para quem chutou e para quem explicou; próxima palavra no privado.
  const hit = await t.say(others[0], card.word.toLowerCase());
  assert.match(asText(hit), /acertou/);
  assert.equal(dmsOf(hit).length, 1);
  s = await t.state<ProibidaParty>();
  assert.equal(s.players.find((p) => p.jid === `${others[0]}@s`)!.score, 1);
  assert.equal(s.players.find((p) => p.jid === `${desc}@s`)!.score, 1);

  // Explicador escreve uma proibida: perde a palavra e 1 ponto.
  card = getProibidaCard(s.card!)!;
  const banned = await t.say(desc, `é tipo ${card.banned[0]}`);
  assert.match(asText(banned), /🚨/);
  s = await t.state<ProibidaParty>();
  assert.equal(s.players.find((p) => p.jid === `${desc}@s`)!.score, 0);

  // Pula: outra palavra.
  const before = s.card;
  assert.match(asText(await t.say(desc, 'passa')), /Pulou/);
  s = await t.state<ProibidaParty>();
  assert.notEqual(s.card, before);
  // Chute errado e conversa não fazem nada.
  assert.equal(asText(await t.say(others[1], 'sei lá, cachorro quente com vinagrete')), '');

  // Tempo: revelação com o log e as próximas duas rodadas até o fim.
  const reveal = await t.tick();
  assert.deepEqual(kinds(reveal), ['textBoard']);
  assert.match(full(reveal), /PROIBIDA|ACERTOU/);
  let out: Outgoing[] = [];
  for (let i = 0; i < 2; i++) out = await t.tick();
  assert.ok(kinds(out).includes('partyScore'), 'placar final');
  assert.match(asText(out), /abrir palavra proibida/);
  assert.equal(await t.store.getActiveMatch(G), null, 'sala fechada');
});

// ---------------------------------------------------------------- Maria vai com as Outras

test('Maria vai com as Outras: comandos, agrupamento e conteúdo', () => {
  for (const cmd of ['abrir maria vai com as outras', 'jogar maria', 'abrir ovelha negra', 'abrir a maria']) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'maria', rest: '' }, cmd);
  const ids = new Set(MARIA_PROMPTS.map((p) => p.id));
  assert.equal(ids.size, MARIA_PROMPTS.length, 'ids únicos');
  assert.ok(MARIA_PROMPTS.length >= 150, `150+ perguntas (tem ${MARIA_PROMPTS.length})`);
  const groups = groupAnswers({ a: 'Morango', b: 'morangos', c: 'Um morango', d: 'Maçã', e: 'maca', f: 'Cereja', g: 'Moranguo' });
  assert.deepEqual(groups.map((g) => g.jids.length), [4, 2, 1], 'plural, artigo, acento e 1 letra contam juntos');
  assert.equal(groups[0].text, 'Morango');
  assert.equal(answerKey('Leões'), answerKey('leão'));
});

test('Maria vai com as Outras: resposta no privado, maioria pontua e ovelha negra', async () => {
  const G = 'maria@g.us';
  const t = setup(G);
  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir maria vai com as outras')), /Sala aberta: Maria vai com as Outras[\s\S]*privado do bot/);
  for (const n of ['Bia', 'Caio', 'Duda']) await t.say(n, 'entrar');
  const start = await t.say('Ana', 'começar');
  let s = await t.state<MariaParty>();
  assert.equal(s.totalRounds, 6);
  assert.match(asText(start), /Maria vai com as Outras\* valendo![\s\S]*Rodada 1\/6/);
  assert.deepEqual(dmsOf(start).map((d) => d.to).sort(), ['Ana@s', 'Bia@s', 'Caio@s', 'Duda@s']);

  // Resposta no grupo: aviso (uma vez).
  assert.match(asText(await t.say('Bia', 'banana')), /privado do bot/);
  assert.match(asText(await t.pv('Ana', 'Pizza')), /Anotado: \*Pizza\*/);
  assert.match(asText(await t.pv('Ana', 'Sushi')), /Sua resposta: \*Pizza\*/, 'não troca depois de anotada');
  await t.pv('Bia', 'pizzas');
  await t.pv('Caio', 'Hambúrguer');
  const last = await t.pv('Duda', 'Pizza');
  assert.ok(timerOf(last)?.groupJid === G, 'todos responderam: fecha na hora');
  const reveal = await t.tick();
  assert.match(asText(reveal), /maioria disse \*Pizza\* \(3\)[\s\S]*Caio\* foi o único do contra e pegou a \*ovelha negra/);
  s = await t.state<MariaParty>();
  assert.equal(s.sheep, 'Caio@s');
  assert.deepEqual(s.players.map((p) => p.score), [1, 1, 0, 1]);

  // Rodada 2 (abre na hora nos testes): empate no topo, ninguém pontua; a ovelha continua com o Caio.
  await t.pv('Ana', 'azul');
  await t.pv('Bia', 'azul');
  await t.pv('Caio', 'verde');
  await t.pv('Duda', 'verde');
  const r2 = await t.tick();
  assert.match(asText(r2), /Empate no topo[\s\S]*continua com \*Caio\*/);

  // Rodadas 3 a 6: a Ana fica sozinha e leva a ovelha; ela não pode vencer.
  for (let r = 2; r < 6; r++) {
    for (const n of ['Ana', 'Bia', 'Caio', 'Duda']) await t.pv(n, n === 'Ana' ? 'sozinha' : 'junto');
    if (r < 5) await t.tick();
  }
  const fim = await t.tick();
  assert.equal(await t.store.getActiveMatch(G), null, 'sala fechada');
  assert.match(asText(fim), /Ana\* terminou com a ovelha negra e não pode vencer/);
  // Bia e Duda: 1 + 4; Caio: 0 + 4; Ana: 1 + 0 (e a ovelha).
  assert.match(asText(fim), /Empate: \*Bia\* e \*Duda\*, com 5 pontos/);
});

test('Palavra Proibida e Maria: imagens saem', async () => {
  const board = (game: 'proibida' | 'maria') => renderImage({
    kind: 'textBoard', game, title: game === 'maria' ? 'Uma fruta vermelha' : 'Ana: 3 acertos', subtitle: 'Rodada 1 de 6',
    rows: [{ head: 'Morango · 3', lines: ['Ana, Bia, Caio'], highlight: true }, { head: 'Cereja · 1', lines: ['Duda 🐑'] }], pill: 'RODADA 1',
  });
  for (const g of ['proibida', 'maria'] as const) assert.equal(imageMime(await board(g)).mimetype, 'image/png');
});

// ---------------------------------------------------------------- Reações da Sexta

test('Sexta reações: marcas, prioridade e comando do admin', () => {
  for (const n of [3, 5, 7, 10, 15, 20, 30]) assert.ok(isStreakMark(n), `sequência ${n}`);
  for (const n of [1, 2, 4, 6, 25]) assert.ok(!isStreakMark(n), `não é sequência ${n}`);
  for (const n of [10, 25, 50, 75, 100, 150, 200, 300]) assert.ok(isMilestone(n), `marco ${n}`);
  for (const n of [20, 250]) assert.ok(!isMilestone(n), `não é marco ${n}`);
  for (const n of [10, 20, 30, 50, 75, 100, 150]) assert.ok(isAzaraoMark(n), `azarão ${n}`);
  for (const n of [40, 125]) assert.ok(!isAzaraoMark(n), `não é azarão ${n}`);
  const pick = pickReaction([
    { kind: 'azarao', jid: 'b', name: 'Bia', n: 50 },
    { kind: 'marco', jid: 'a', name: 'Ana', n: 25 },
    { kind: 'sequencia', jid: 'c', name: 'Caio', n: 3 },
    { kind: 'sequencia', jid: 'd', name: 'Duda', n: 5 },
  ]);
  assert.deepEqual([pick?.kind, pick?.name], ['sequencia', 'Duda'], 'sequência primeiro; no empate, o maior número');
  assert.equal(pickReaction([]), null);
  assert.deepEqual(parseSextaCommand('sexta reações off'), { kind: 'reactions', on: false });
  assert.deepEqual(parseSextaCommand('Sexta reacoes on'), { kind: 'reactions', on: true });
  assert.deepEqual(parseSextaCommand('sexta-feira reações desligar'), { kind: 'reactions', on: false });
  assert.equal(parseSextaCommand('sexta tem reação do grupo?'), null, 'conversa não vira comando');
});

test('Sexta reações: sequência, empate, azarão, jejum quebrado, marco e desligar', async () => {
  const store = new MemoryStore();
  const G = 'reacoes@g.us';
  const A = { jid: 'ana@s', name: 'Ana Souza' };
  const B = { jid: 'bia@s', name: 'Bia' };
  const play = async (winner: 0 | 1 | 'draw') => {
    await store.recordResult(G, [A, B], winner);
    return sextaAfterResults(store, G, duelRows([A, B], winner), () => 0);
  };
  const said = (out: Outgoing[]) => out.map((o) => (o.type === 'image' && o.image.kind === 'sexta' ? `${o.image.pose}|${o.image.text}` : '?')).join(' ');
  const seq: Array<0 | 1 | 'draw'> = [0, 0, 0, 'draw', 0, 0, 0, 0, 0, 0, 1, 0];
  const got: string[] = [];
  for (const w of seq) {
    const out = await play(w);
    assert.ok(out.length <= 1, 'no máximo uma imagem por partida');
    got.push(said(out));
  }
  assert.equal(got[0] + got[1], '', 'duas vitórias ainda não é sequência');
  assert.match(got[2], /^comemorando\|Parabéns, Ana! 3 vitórias seguidas/);
  assert.equal(got[3], '', 'empate zera a sequência e não comenta');
  assert.equal(got[4] + got[5], '');
  assert.match(got[6], /^comemorando\|.*Ana.*3 vitórias seguidas/, 'depois do empate, conta de novo');
  assert.equal(got[7], '');
  assert.match(got[8], /^comemorando\|.*5 vitórias seguidas/);
  assert.match(got[9], /^pensando\|Azarão da vez: Bia, com 10 jogos sem vencer/, 'empate também conta como jogo sem vencer');
  assert.match(got[10], /^joinha\|Acabou o jejum! Bia venceu depois de 10 jogos/);
  assert.match(got[11], /^numero1\|Ana chegou a 10 vitórias no ranking da temporada/);
  await play(1);
  await play(1);

  // Desligada: continua contando, mas não comenta.
  await setSextaReactions(store, G, false);
  assert.deepEqual(await play(1), [], 'Bia chega a 3 seguidas sem reação');
  await setSextaReactions(store, G, true);
  await play(1);
  assert.match(said(await play(1)), /Bia.*5 vitórias seguidas/, 'a contagem seguiu enquanto estava desligada');
  // Conversa privada ou grupo inválido não reage.
  assert.deepEqual(await sextaAfterResults(store, 'ana@s', duelRows([A, B], 0)), []);
});

test('Sexta reações: no fim de uma sala, a imagem vem depois do placar; admin desliga no grupo', async () => {
  const G = 'reage@g.us';
  const t = setup(G, { canManageGroup: (j: string) => j === 'Ana@s' });
  await t.say('Ana', 'ativar jogos');
  // Duas vitórias seguidas guardadas para os três: quem ganhar agora faz 3.
  await t.store.setImportState(`sexta-reacoes:${G}`, { players: Object.fromEntries(['Ana', 'Bia', 'Caio'].map((n) => [`${n}@s`, { w: 2, nw: 0 }])) });
  await t.say('Ana', 'abrir palavra proibida');
  await t.say('Bia', 'entrar');
  await t.say('Caio', 'entrar');
  await t.say('Ana', 'começar');
  const s = await t.state<ProibidaParty>();
  const desc = s.turns[0].replace('@s', '');
  const guesser = ['Ana', 'Bia', 'Caio'].find((n) => n !== desc)!;
  await t.say(guesser, getProibidaCard(s.card!)!.word.toLowerCase());
  // O explicador perde o ponto: quem chutou termina sozinho na frente.
  await t.say(desc, `é tipo ${getProibidaCard((await t.state<ProibidaParty>()).card!)!.banned[0]}`);
  let out: Outgoing[] = [];
  for (let i = 0; i < 3; i++) out = await t.tick();
  const order = kinds(out);
  assert.ok(order.includes('partyScore') && order.at(-1) === 'sexta', `placar e depois a Sexta: ${order.join(', ')}`);
  const last = out.at(-1)!;
  assert.ok(last.type === 'image' && last.image.kind === 'sexta' && last.image.text.includes(`${guesser}! 3 vitórias seguidas`));

  assert.match(asText(await t.say('Bia', 'sexta reações off')), /^$/, 'quem não é admin não desliga');
  assert.match(asText(await t.say('Ana', 'sexta reações off')), /Reações desligadas/);
  const saved = (await t.store.getImportState(`sexta-reacoes:${G}`)) as { off?: boolean };
  assert.equal(saved.off, true);
  assert.match(asText(await t.say('Ana', 'sexta status')), /Reações neste grupo: desligadas/);
  assert.match(asText(await t.say('Ana', 'sexta reações on')), /Reações ligadas/);
});
