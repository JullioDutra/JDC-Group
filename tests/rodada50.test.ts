import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { normalize } from '../src/lib/game/text';
import type { CaoParty, CorridaParty, Outgoing } from '../src/lib/game/types';
import { NEWS, NEWS_LINE_MAX, newsOutgoing } from '../src/lib/game/novidades';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import { carInitials } from '../src/lib/images/corrida';
import type { PlayerRecord } from '../src/lib/players/types';
import { buildOptions, caoFact, isTruth } from '../src/lib/party/cao';
import { CAO_FACTS } from '../src/lib/party/content/cao';
import { CORRIDA_CATS, CORRIDA_FINISH, corridaMove, getCorridaCat, orderCats, parseCorridaChoice, rankValues } from '../src/lib/party/corrida';
import { parsePartyStart } from '../src/lib/party/engine';
import { MemoryStore } from '../src/lib/store/memory';
import { imageMime } from '../src/lib/whatsapp';
import { asText } from './helpers';

// Plano 50: Corrida de Craques e Caô.

function setup(G: string, rng: () => number = () => 0) {
  const store = new MemoryStore();
  let id = 0;
  const deps = { store, lookup: async () => null, rng, now: () => new Date('2026-12-10T22:00:00Z') };
  const say = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const pv = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `p${++id}`, groupJid: `${who}@s`, senderJid: `${who}@s`, senderName: who, text, private: true }, deps);
  const tick = () => handleTick(G, null, deps, true);
  const state = async <T>() => (await store.getActiveMatch(G))!.state as T;
  return { store, say, pv, tick, state };
}

const images = (out: Outgoing[]) => out.filter((o): o is Extract<Outgoing, { type: 'image' }> => o.type === 'image');
const timer = (out: Outgoing[]) => out.find((o): o is Extract<Outgoing, { type: 'schedule' }> => o.type === 'schedule');
const dms = (out: Outgoing[]) => out.filter((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm');

// ---------------------------------------------------------------- Corrida de Craques

test('Corrida: comandos, escolhas e a regra de quanto o carro anda', () => {
  for (const cmd of ['abrir corrida', 'jogar corrida', 'abrir corrida de craques', 'abrir a corrida maluca']) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'corrida', rest: '' }, cmd);
  assert.equal(parsePartyStart(normalize('corrida amanhã?')), null);
  for (const [w, c] of [['acelera', 'acelera'], ['Acelera!', 'acelera'], ['pé embaixo', 'acelera'], ['segura', 'segura'], ['freia', 'segura'], ['NITRO', 'nitro'], ['turbo', 'nitro']] as const) assert.equal(parseCorridaChoice(w), c, w);
  assert.equal(parseCorridaChoice('acelera aí, Messi'), null, 'conversa não vira escolha');

  // 4 pilotos: 1º, metade de cima (2º), metade de baixo (3º e 4º). Tabela da rodada 28 (plano 53.2).
  assert.deepEqual([1, 2, 3, 4].map((r) => corridaMove('acelera', r, 4)), [4, 3, -1, -1]);
  assert.deepEqual([1, 2, 3, 4].map((r) => corridaMove('segura', r, 4)), [2, 2, 1, 1]);
  assert.deepEqual([1, 2, 3, 4].map((r) => corridaMove('nitro', r, 4)), [6, 5, -3, -3]);
  // 3 pilotos: o do meio conta como metade de cima; 2 pilotos: só o 1º.
  assert.deepEqual([1, 2, 3].map((r) => corridaMove('acelera', r, 3)), [4, 3, -1]);
  assert.deepEqual([1, 2].map((r) => corridaMove('acelera', r, 2)), [4, -1]);
  // O nitro não fecha a corrida: nem o melhor caso (1º com nitro) passa de 1/3 da pista.
  assert.ok(corridaMove('nitro', 1, 6) * 3 <= CORRIDA_FINISH);

  // Colocação: empate fica com a melhor; "low" = o menor vence.
  assert.deepEqual(rankValues([800, 300, 800, 100], 'high'), [1, 3, 1, 4]);
  assert.deepEqual(rankValues([170, 190, 180], 'low'), [1, 3, 2]);

  // Categorias opostas nunca saem seguidas.
  for (let seed = 0; seed < 30; seed++) {
    let x = seed + 1;
    const rng = () => ((x = (x * 16807) % 2147483647) / 2147483647);
    const order = orderCats(CORRIDA_CATS.map((c) => c.id), rng);
    assert.equal(order.length, CORRIDA_CATS.length);
    assert.equal(new Set(order).size, CORRIDA_CATS.length, 'uma volta: todas, sem repetir');
    order.forEach((id, i) => {
      if (i === 0) return;
      const pair = [order[i - 1], id].sort().join('/');
      assert.ok(!['baixinhos/gigantes', 'garotada/veterano'].includes(pair), `${pair} seguidos`);
    });
    // Poucas categorias: elas voltam até completar as rodadas, nunca a mesma duas vezes seguidas.
    const few = orderCats(['gols', 'jogos', 'fama', 'gigantes', 'rodados'], rng, 12);
    assert.equal(few.length, 12);
    few.forEach((id, i) => assert.ok(i === 0 || few[i - 1] !== id, `${id} repetiu seguido`));
  }
  assert.equal(carInitials('Cristiano Ronaldo'), 'CR');
  assert.equal(carInitials('Neymar'), 'NE');
  assert.equal(carInitials('Kevin De Bruyne'), 'KB');
});

const craque = (id: string, name: string, n: number): PlayerRecord => ({
  id, name, aliases: [], positions: ['ATA'], nationality: 'Brasil', birthDate: `${1980 + n}-0${(n % 9) + 1}-1${n % 9}`, heightCm: 168 + n * 3,
  clubs: ['Santos', 'Barcelona', 'PSG'].slice(0, 2 + (n % 2)), debutYear: 2000 + n, sitelinks: 90 + n * 10,
  stats: { careerGoals: 100 + n * 50, careerApps: 300 + n * 40, intlCaps: 20 + n * 10, intlGoals: 5 + n * 4 }, source: 'wikidata',
});

test('Corrida: cada piloto recebe um craque, as escolhas movem os carros e a bandeirada encerra', async () => {
  const G = 'corrida@g.us';
  const t = setup(G);
  await t.store.upsertPlayers([
    ...['Neymar', 'Messi', 'Cristiano Ronaldo', 'Mbappé', 'Haaland', 'Vinícius Júnior'].map((name, i) => craque(`C${i}`, name, i)),
    { ...craque('G1', 'Goleiro Famoso', 3), positions: ['GOL'] },
  ]);
  await t.say('Ana', 'ativar jogos');
  const lobby = asText(await t.say('Ana', 'abrir corrida'));
  assert.match(lobby, /Sala aberta: Corrida de Craques[\s\S]*Cada piloto recebe um craque/);
  assert.match(asText(await t.say('Ana', 'regras')), /20 casas[\s\S]*acelera VOLTA 1[\s\S]*Vácuo/);
  await t.say('Bia', 'entrar');
  await t.say('Caio', 'entrar');
  const start = await t.say('Ana', 'começar');
  let s = await t.state<CorridaParty>();
  assert.equal(s.status, 'PLAYING');
  assert.equal(Object.keys(s.cars).length, 3);
  assert.equal(new Set(Object.values(s.cars).map((c) => c.id)).size, 3, 'craques diferentes');
  assert.ok(!Object.values(s.cars).some((c) => c.id === 'G1'), 'goleiro não entra');
  assert.ok(s.cats.length >= 8, `categorias: ${s.cats.join(', ')}`);
  assert.ok(!s.cats.includes('copas') && !s.cats.includes('garcons'), 'só categoria em que todos têm número');
  assert.match(asText(start), /\[img:corridaBoard\][\s\S]*Corrida de Craques\* valendo![\s\S]*Rodada 1\/\d+[\s\S]*\[timer:41s\]/);
  assert.deepEqual(images(start).map((o) => (o.image as { phase: string }).phase), ['largada', 'rodada']);

  // Rodada 1: nitro ainda travado. Ana acelera, Bia segura, Caio não responde (segura).
  assert.match(asText(start), /Nitro libera na rodada 3/);
  const cat = getCorridaCat(s.cats[0])!;
  assert.match(asText(await t.say('Bia', 'nitro')), /o nitro só libera na rodada 3/);
  assert.match(asText(await t.say('Ana', 'acelera')), /\[react:🏎️\]/);
  assert.equal(asText(await t.say('Ana', 'segura')), '', 'a 1ª escolha vale');
  assert.match(asText(await t.say('Bia', 'segura')), /\[react:🛑\]/);
  const reveal = await t.tick();
  s = await t.state<CorridaParty>();
  const jids = ['Ana@s', 'Bia@s', 'Caio@s'];
  const ranks = rankValues(jids.map((j) => s.cars[j].values[cat.id]), cat.direction);
  const expected = jids.map((j, i) => Math.max(0, corridaMove((['acelera', 'segura', 'segura'] as const)[i], ranks[i], 3)));
  assert.deepEqual(jids.map((j) => s.pos[j]), expected);
  assert.equal(s.log[0]['Caio@s'].auto, true);
  assert.match(asText(reveal), new RegExp(`Tempo esgotado\\. \\*${cat.name}\\*:[\\s\\S]*não respondeu, segurou`));
  assert.ok(images(reveal).some((o) => (o.image as { phase: string }).phase === 'revelacao'));

  // Rodada 2 (todos seguram) e rodada 3: o nitro libera, uma vez só.
  await t.say('Ana', 'segura');
  await t.say('Bia', 'segura');
  const r3 = await t.say('Caio', 'segura');
  assert.match(asText(r3), /Rodada 3\/\d+[\s\S]*Nitro disponível: Ana, Bia, Caio/);
  s = await t.state<CorridaParty>();
  const before = s.pos['Bia@s'];
  const cat3 = getCorridaCat(s.cats[2])!;
  assert.match(asText(await t.say('Bia', 'nitro')), /\[react:🔥\]/);
  await t.say('Ana', 'segura');
  await t.say('Caio', 'segura');
  s = await t.state<CorridaParty>();
  const rank3 = rankValues(jids.map((j) => s.cars[j].values[cat3.id]), cat3.direction)[1];
  assert.equal(s.log[2]['Bia@s'].choice, 'nitro');
  assert.equal(s.pos['Bia@s'] - before, Math.max(-before, corridaMove('nitro', rank3, 3) + (s.log[2]['Bia@s'].vacuo ? 1 : 0)));
  assert.match(asText(await t.say('Bia', 'nitro')), /o seu nitro já foi/);

  // Até a bandeirada: todos aceleram (todos escolheram = fecha na hora).
  let end: Outgoing[] = [];
  for (let r = 0; r < 12 && (await t.store.getActiveMatch(G)); r++) {
    await t.say('Ana', 'acelera');
    await t.say('Bia', 'acelera');
    end = await t.say('Caio', 'acelera');
  }
  const text = asText(end);
  assert.match(text, /Todos escolheram/);
  assert.match(text, /(Bandeirada!|Acabaram as rodadas\.)[\s\S]*(venceu com|Empate na frente)[\s\S]*abrir corrida/);
  const final = images(end).find((o) => (o.image as { phase: string }).phase === 'final')!;
  assert.ok(final, 'imagem da bandeirada');
  const fs = (final.image as { state: CorridaParty }).state;
  if (/Bandeirada/.test(text)) assert.ok(Object.values(fs.pos).some((p) => p >= CORRIDA_FINISH));
  assert.ok((fs.winners ?? []).length >= 1);
  assert.equal(await t.store.getActiveMatch(G), null, 'a corrida acabou');

  // As quatro telas viram PNG e têm o texto de reserva.
  for (const phase of ['largada', 'rodada', 'revelacao', 'final'] as const) {
    const spec = { kind: 'corridaBoard' as const, phase, state: { ...fs, round: 0, status: 'PLAYING' as const } };
    const png = await renderImage(spec);
    assert.equal(imageMime(png).ext, 'png', phase);
    assert.ok(imageAsText(spec)?.includes('Ana'), phase);
  }
});

test('Corrida: sem craques na base, a sala avisa e não trava', async () => {
  const t = setup('vazia@g.us');
  await t.say('Ana', 'ativar jogos');
  await t.say('Ana', 'abrir corrida');
  await t.say('Bia', 'entrar');
  const out = asText(await t.say('Ana', 'começar'));
  assert.match(out, /base|carregando|instantes/i);
  assert.equal(await t.store.getActiveMatch('vazia@g.us'), null);
});

// ---------------------------------------------------------------- Caô

test('Caô: comandos, fatos bem formados, verdade reconhecida e opções', () => {
  for (const cmd of ['abrir caô', 'jogar cao', 'abrir o mentiroso', 'abrir jogo do caô']) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'cao', rest: '' }, cmd);
  assert.ok(CAO_FACTS.length >= 100, `${CAO_FACTS.length} fatos`);
  assert.equal(new Set(CAO_FACTS.map((f) => f.id)).size, CAO_FACTS.length, 'ids únicos');
  for (const f of CAO_FACTS) {
    assert.equal(f.q.split('____').length, 2, `uma lacuna: ${f.id}`);
    assert.ok(f.a.length <= 40, f.id);
    assert.equal(f.house.length, 2, f.id);
    for (const h of f.house) assert.notEqual(normalize(h), normalize(f.a), `mentira da casa = verdade: ${f.id}`);
  }

  const st = { facts: ['zico-nome'], round: 0, lies: {}, players: [] } as unknown as CaoParty;
  assert.equal(caoFact(st).a, 'Arthur');
  assert.ok(isTruth(st, 'Arthur'));
  assert.ok(isTruth(st, 'artur'));
  assert.ok(!isTruth(st, 'Antônio'));
  const num = { ...st, facts: ['neymar-222'] } as CaoParty;
  assert.ok(isTruth(num, '222 milhões'));
  assert.ok(!isTruth(num, '220'));

  // Mentiras iguais viram uma opção só (com os dois autores); com poucas opções, entram as da casa.
  const opts = buildOptions({ ...st, lies: { 'a@s': 'José', 'b@s': 'jose', 'c@s': null } } as unknown as CaoParty, () => 0);
  assert.equal(opts.filter((o) => o.truth).length, 1);
  assert.deepEqual(opts.find((o) => normalize(o.text) === 'jose')?.authors.sort(), ['a@s', 'b@s']);
  assert.equal(opts.length, 3, 'José (2 autores) + verdade + 1 da casa (Antônio; "José" da casa já existe)');
  assert.ok(opts.some((o) => o.house && o.text === 'Antônio'));
});

test('Caô: mentira e voto no privado, pontos e fim de jogo', async () => {
  const G = 'cao@g.us';
  const t = setup(G);
  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir caô')), /Sala aberta: Caô[\s\S]*privado do bot/);
  await t.say('Bia', 'entrar');
  assert.match(asText(await t.say('Ana', 'começar')), /Precisa de pelo menos 3/);
  await t.say('Caio', 'entrar');
  const start = await t.say('Ana', 'começar');
  let s = await t.state<CaoParty>();
  const fact = caoFact(s);
  assert.match(asText(start), /Caô\* valendo![\s\S]*Rodada 1\/5[\s\S]*_____[\s\S]*\[timer:76s\]/);
  assert.deepEqual(dms(start).map((d) => d.to).sort(), ['Ana@s', 'Bia@s', 'Caio@s']);
  assert.ok(dms(start)[0].text.includes(fact.q.split('____')[0].trim()), 'a pergunta vai no privado');

  // No privado: a verdade não vale; mentira longa também não.
  assert.match(asText(await t.pv('Ana', fact.a)), /Essa é a \*verdade\*/);
  assert.match(asText(await t.pv('Ana', 'x'.repeat(50))), /comprido demais/);
  const lie = 'Mentira da Ana';
  assert.match(asText(await t.pv('Ana', lie)), /Caô anotado/);
  assert.match(asText(await t.pv('Ana', 'mudei')), /Seu caô: \*Mentira da Ana\*/, 'depois de anotado, só mostra o cartão');
  assert.equal(timer(await t.pv('Bia', 'Caô da Bia')), undefined);
  // Número no grupo durante as mentiras não faz nada.
  assert.equal(asText(await t.say('Bia', '1')), '');
  const last = await t.pv('Caio', 'caô da bia');
  const early = timer(last);
  assert.ok(early && early.groupJid === G, 'todos mandaram: a votação abre na hora');

  // Votação: 3 opções (2 mentiras, Bia e Caio juntos) + verdade + 1 da casa = 4.
  const votes = await t.tick();
  s = await t.state<CaoParty>();
  assert.equal(s.phase, 'votes');
  assert.equal(s.options.length, 4);
  assert.match(asText(votes), /\[img:textBoard\] 🤥 \*Qual é a verdade\?\*[\s\S]*Vote no \*privado do bot\*/);
  const idx = (pred: (o: CaoParty['options'][number]) => boolean) => s.options.findIndex(pred) + 1;
  const truth = idx((o) => Boolean(o.truth));
  const anaLie = idx((o) => o.authors.includes('Ana@s'));
  const biaLie = idx((o) => o.authors.includes('Bia@s'));
  assert.ok(s.options[biaLie - 1].authors.includes('Caio@s'), 'mentiras iguais juntas');
  // Voto no grupo leva aviso; no privado, não vale a própria mentira.
  assert.match(asText(await t.say('Bia', String(truth))), /o voto é no \*privado do bot\*/);
  assert.match(asText(await t.pv('Ana', String(anaLie))), /sua\* mentira/);
  assert.match(asText(await t.pv('Ana', '9')), /só o número da opção \(1 a 4\)/);
  assert.match(asText(await t.pv('Ana', String(truth))), /Voto anotado/);
  assert.match(asText(await t.pv('Ana', String(biaLie))), /Você já votou/);
  await t.pv('Bia', String(anaLie));
  const allVoted = await t.pv('Caio', String(anaLie));
  assert.ok(timer(allVoted)?.groupJid === G);
  const reveal = await t.tick();
  s = await t.state<CaoParty>();
  // Ana: +2 (verdade) + 2 (Bia e Caio caíram no caô dela).
  assert.deepEqual(s.gains[0], { 'Ana@s': 4 });
  assert.match(asText(reveal), new RegExp(`A verdade: \\*${fact.a}\\*\\.[\\s\\S]*Melhor caô: \\*${lie}\\*, de Ana \\(2 caíram\\)[\\s\\S]*Ana \\+4`));
  const board = images(reveal)[0].image as unknown as { rows: Array<{ head: string; lines: string[]; highlight?: boolean }> };
  assert.ok(board.rows.some((r) => r.highlight && r.lines.includes('A VERDADE')));
  assert.ok(board.rows.some((r) => r.lines.some((l) => l === 'Caíram: Bia, Caio')));
  assert.equal(s.round, 1, 'sem pausa nos testes: a rodada 2 já abriu');

  // Rodadas sem ninguém mandar: a verdade sai e o jogo segue até o fim.
  let out: Outgoing[] = [];
  for (let r = 0; r < 4; r++) out = await t.tick();
  assert.match(asText(out), /Ninguém mandou caô a tempo[\s\S]*Ana\* venceu com 4 pontos[\s\S]*abrir caô/);
  assert.equal(await t.store.getActiveMatch(G), null);

  // As imagens da votação e da revelação viram PNG.
  for (const o of [...images(votes), ...images(reveal)]) assert.equal(imageMime(await renderImage(o.image)).ext, 'png');
});

test('Novidades de 10/12: os dois jogos e a Sexta, com linhas que cabem', () => {
  const top = NEWS.find((n) => n.id === '2026-12-10')!;
  assert.ok(top, 'entrada de 10/12');
  assert.match(top.items.map((i) => i.head).join(' | '), /Corrida de Craques[\s\S]*Caô[\s\S]*Sexta-Feira/);
  for (const i of top.items) for (const l of i.lines) assert.ok(l.length <= NEWS_LINE_MAX, l);
  const out = newsOutgoing(top, false);
  assert.ok(out && out.type === 'image' && out.image.kind === 'sexta' && out.image.rows?.length === 3);
  // O grupo só de Impostor recebe só o item da Sexta.
  const imp = newsOutgoing(top, true);
  assert.ok(imp && imp.type === 'image' && imp.image.kind === 'sexta' && imp.image.rows?.length === 1);
});
