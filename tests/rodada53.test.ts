import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { normalize } from '../src/lib/game/text';
import type { Lineup, Outgoing, PranchetaParty } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { imageMime } from '../src/lib/whatsapp';
import { renderImage } from '../src/lib/images/render';
import { TOP100_LISTS, getTop100 } from '../src/lib/party/content/top100';
import { TOP100_R28 } from '../src/lib/party/content/top100-r28';
import { parsePartyStart } from '../src/lib/party/engine';
import { DEFAULT_LINEUP, capsFor, duel, fitToCaps, parseLineup, playRound, pranchetaStandings } from '../src/lib/party/prancheta';
import { matchTop100 } from '../src/lib/party/top100';
import { MemoryStore } from '../src/lib/store/memory';
import { asText } from './helpers';

// Plano 53: Corrida, Mata-Mata e Top 100 (correções) e a Prancheta (jogo de estratégia).

const full = (out: Outgoing[]) => out.map((o) => (o.type === 'image' ? `[img:${o.image.kind}] ${o.caption ?? ''}\n${imageAsText(o.image) ?? ''}` : asText([o]))).join('\n');
const dms = (out: Outgoing[]) => out.filter((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm');

function setup(G: string) {
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-12-10T22:00:00Z');
  const deps = { store, lookup: async () => null, rng: () => 0, now: () => new Date(clock) };
  const say = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const pv = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `p${++id}`, groupJid: `${who}@s`, senderJid: `${who}@s`, senderName: who, text, private: true }, deps);
  const tick = () => {
    clock += 120_000;
    return handleTick(G, null, deps, true);
  };
  const state = async <T>() => (await store.getActiveMatch(G))!.state as T;
  return { store, say, pv, tick, state };
}

// ---------------------------------------------------------------- Top 100: listas novas

test('Top 100: 5 listas novas da rodada 28, completas e no sorteio', () => {
  assert.equal(TOP100_R28.length, 5);
  assert.equal(TOP100_LISTS.length, 22);
  assert.equal(new Set(TOP100_LISTS.map((l) => l.id)).size, TOP100_LISTS.length, 'id repetido');
  for (const l of TOP100_R28) {
    assert.ok(getTop100(l.id), l.id);
    assert.equal(l.items.length, 100, l.id);
    assert.ok(l.items.every((it, i) => i === 0 || it.rank >= l.items[i - 1].rank), `ordem em ${l.id}`);
    assert.ok(l.source.includes('10/12/2026'), `fonte com data em ${l.id}`);
  }
  const cbf = getTop100('ranking-cbf-2027')!;
  assert.equal(cbf.category, 'futebol');
  assert.deepEqual(cbf.items.filter((it) => it.rank === 92).map((it) => it.name), ['Cianorte', 'Iguatu'], 'empate em 92º');
  const rankOf = (id: string, guess: string) => matchTop100(getTop100(id)!, guess).map((i) => getTop100(id)!.items[i].rank);
  assert.deepEqual(rankOf('ranking-cbf-2027', 'Flamengo'), [1]);
  assert.deepEqual(rankOf('ranking-cbf-2027', 'galo'), [4]);
  assert.deepEqual(rankOf('ranking-cbf-2027', 'Vasco'), [5]);
  assert.deepEqual(rankOf('ranking-cbf-2027', 'Botafogo'), [11]);
  assert.deepEqual(rankOf('ranking-cbf-2027', 'botafogo sp'), [37]);
  assert.deepEqual(rankOf('ranking-cbf-2027', 'Portuguesa'), [83]);
  assert.deepEqual(rankOf('ranking-cbf-2027', 'Mixto'), [100]);
  assert.deepEqual(rankOf('pokemon-201-300', 'Unown'), [1]);
  assert.deepEqual(rankOf('pokemon-301-400', 'Kecleon'), [52]);
  assert.deepEqual(rankOf('pokemon-301-400', 'Rayquaza'), [84]);
  assert.deepEqual(rankOf('pokemon-401-500', 'mime jr'), [39]);
  assert.deepEqual(rankOf('pokemon-401-500', 'Giratina'), [87]);
  assert.deepEqual(rankOf('ilhas-area', 'Groenlândia'), [1]);
  assert.deepEqual(rankOf('ilhas-area', 'Marajó'), [35]);
  assert.deepEqual(rankOf('ilhas-area', 'Príncipe de Gales'), [40, 97], 'duas ilhas com o mesmo nome: a mais bem colocada primeiro');
  // Nada de símbolo da fonte (‡, †) nos nomes.
  assert.ok(TOP100_R28.every((l) => l.items.every((it) => !/[‡†♭]/.test(it.name) && it.name !== 'None')));
});

// ---------------------------------------------------------------- Prancheta: regras puras

test('Prancheta: comandos, leitura da escalação e o cansaço', () => {
  for (const cmd of ['abrir prancheta', 'jogar prancheta', 'abrir tática', 'abrir jogo tático', 'abrir jogo de estratégia', 'abrir a prancheta']) {
    assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'prancheta', rest: '' }, cmd);
  }
  assert.equal(parsePartyStart(normalize('prancheta é legal')), null);

  assert.deepEqual(parseLineup('4 3 3'), [4, 3, 3]);
  assert.deepEqual(parseLineup('4-3-3'), [4, 3, 3]);
  assert.deepEqual(parseLineup('433'), [4, 3, 3]);
  assert.deepEqual(parseLineup('10 0 0'), [10, 0, 0]);
  assert.deepEqual(parseLineup('0, 5, 5'), [0, 5, 5]);
  assert.deepEqual(parseLineup('E2 C6 D2'), [2, 6, 2]);
  assert.equal(parseLineup('repetir'), 'repetir');
  assert.deepEqual(parseLineup('4 4 4'), { error: 'A soma deu 12; tem que dar 10.' });
  assert.equal(parseLineup('vou de 4 3 3 hoje'), null, 'conversa não vira escalação');
  assert.equal(parseLineup('kkk'), null);

  // Cansaço: faixa com 6+ fica com no máximo 3; o excesso vai para as outras.
  assert.deepEqual(capsFor([2, 6, 2]), [10, 3, 10]);
  assert.deepEqual(capsFor([3, 4, 3]), [10, 10, 10]);
  assert.deepEqual(fitToCaps([2, 6, 2], capsFor([2, 6, 2])), [4, 3, 3]);
  assert.deepEqual(fitToCaps([0, 0, 10], capsFor([0, 0, 10])), [4, 3, 3]);
  assert.deepEqual(fitToCaps(DEFAULT_LINEUP, capsFor(null)), DEFAULT_LINEUP);
});

test('Prancheta: confronto por faixas, todos contra todos e o equilíbrio (nenhuma escalação vence todas)', () => {
  assert.deepEqual(duel([4, 3, 3], [3, 4, 3]), [1, 1]);
  assert.deepEqual(duel([0, 5, 5], [4, 3, 3]), [2, 1]);
  assert.deepEqual(duel([5, 5, 0], [0, 5, 5]), [1, 1]);
  assert.deepEqual(duel([10, 0, 0], [3, 4, 3]), [1, 2]);

  const res = playRound({ a: [4, 3, 3], b: [0, 5, 5], c: [5, 0, 5] });
  // a x b: 1x2 (b); a x c: 1x2 (c); b x c: 1x1.
  assert.deepEqual(res.a, { pts: 0, w: 0, d: 0, l: 2, gf: 2, ga: 4 });
  assert.deepEqual(res.b, { pts: 4, w: 1, d: 1, l: 0, gf: 3, ga: 2 });
  assert.equal(playRound({ a: [4, 3, 3], b: [0, 5, 5] }, 2).b.pts, 6, 'decisão: pontos em dobro');

  // Para cada escalação possível, existe outra que a vence (não há jogada perfeita).
  const all: Lineup[] = [];
  for (let e = 0; e <= 10; e++) for (let c = 0; c <= 10 - e; c++) all.push([e, c, 10 - e - c]);
  assert.equal(all.length, 66);
  for (const l of all) assert.ok(all.some((o) => { const [x, y] = duel(o, l); return x > y; }), `${l} não perde para ninguém`);

  // Tabela: pontos, depois saldo, depois gols marcados.
  const table = {
    a: { pts: 6, w: 2, d: 0, l: 1, gf: 5, ga: 4 },
    b: { pts: 6, w: 2, d: 0, l: 1, gf: 6, ga: 3 },
    c: { pts: 6, w: 2, d: 0, l: 1, gf: 7, ga: 4 },
  };
  const players = ['a', 'b', 'c'].map((jid) => ({ jid, name: jid, score: 0, missed: 0, hits: 0, lastHitAt: 0 }));
  assert.deepEqual(pranchetaStandings({ players, table }).map((x) => x.jid), ['c', 'b', 'a']);
});

// ---------------------------------------------------------------- Prancheta: partida

test('Prancheta: escalação no privado, revelação, cansaço, decisão em dobro e campeão', async () => {
  const G = 'prancheta@g.us';
  const t = setup(G);
  await t.say('Ana', 'ativar jogos');
  const lobby = await t.say('Ana', 'abrir prancheta');
  assert.match(full(lobby), /Sala aberta: Prancheta[\s\S]*privado do bot/);
  assert.match(asText(await t.say('Ana', 'regras')), /\*Prancheta\*[\s\S]*esquerda, centro e direita[\s\S]*Cansaço[\s\S]*dobro/);
  await t.say('Bia', 'entrar');
  await t.say('Caio', 'entrar');
  const start = await t.say('Ana', 'começar');
  assert.match(full(start), /Prancheta\* valendo! 3 técnicos[\s\S]*Rodada 1\/5[\s\S]*\[timer:76s\]/);
  assert.deepEqual(dms(start).map((d) => d.to).sort(), ['Ana@s', 'Bia@s', 'Caio@s'], 'cada técnico recebe o cartão no privado');
  assert.match(dms(start)[0].text, /esquerda centro direita/);

  // Escalação no grupo: aviso (todo mundo veria), e não vale.
  assert.match(asText(await t.say('Bia', '4 3 3')), /é no \*privado do bot\*/);
  let s = await t.state<PranchetaParty>();
  assert.equal(s.lineups['Bia@s'][0], null);

  // No privado: erro de soma, depois vale; dá para trocar.
  assert.match(asText(await t.pv('Ana', '5 5 5')), /soma deu 15/);
  assert.match(asText(await t.pv('Ana', '2 6 2')), /✅ Escalação anotada: \*2-6-2\*/);
  assert.match(asText(await t.pv('Ana', '1 8 1')), /🔁 Trocou: \*1-8-1\*/);
  assert.match(asText(await t.pv('Bia', '4 3 3')), /✅/);
  // Último a mandar: o grupo avança na hora (prazo vence agora).
  const last = await t.pv('Caio', '0 5 5');
  assert.ok(last.some((o) => o.type === 'schedule'), 'todos mandaram: agenda o fim da rodada');
  // Nos testes não há pausa: a revelação da rodada 1 já abre a 2ª.
  const r1 = await t.tick();
  const r1t = full(r1);
  // Ciclo perfeito: Ana 1-8-1 vence Caio 0-5-5 (esquerda e centro), Caio vence Bia 4-3-3 (centro e direita),
  // Bia vence Ana (esquerda e direita). Cada um: 1 vitória, 1 derrota, 3 pontos.
  assert.match(r1t, /\[img:pranchetaBoard\][\s\S]*Rodada 1:[\s\S]*\*Ana\* 1-8-1: 1V 0E 1D, gols 3:3, \+3[\s\S]*\*Caio\* 0-5-5: 1V 0E 1D/);
  assert.match(r1t, /Cansam na próxima: Ana \(centro\)/);
  s = await t.state<PranchetaParty>();
  assert.deepEqual(['Ana@s', 'Bia@s', 'Caio@s'].map((j) => s.table[j].pts), [3, 3, 3]);

  // Rodada 2: Ana está cansada no centro (máximo 3).
  assert.equal(s.round, 1);
  assert.match(r1t, /Rodada 2\/5[\s\S]*Cansados[\s\S]*Ana \(centro\)/);
  const anaCard = dms(r1).find((d) => d.to === 'Ana@s')!;
  assert.match(anaCard.text, /Cansaço: no máximo 3 na centro[\s\S]*repetir/);
  assert.match(asText(await t.pv('Ana', '2 6 2')), /Cansaço/);
  assert.match(asText(await t.pv('Ana', 'repetir')), /✅ Escalação anotada: \*4-3-3\*/);
  // Bia e Caio não mandam: repetem a anterior.
  const r2end = await t.tick();
  assert.match(full(r2end), /Bia\* 4-3-3 \(não mandou: repetiu\)/);

  // Rodadas 3 e 4 no prazo (cada tick fecha uma e abre a seguinte); a 5ª é a decisão.
  await t.tick();
  const open5 = await t.tick();
  assert.match(full(open5), /Rodada 5\/5\* · \*DECISÃO: pontos em dobro!/);
  s = await t.state<PranchetaParty>();
  const before = { ...s.table['Bia@s'] };
  await t.pv('Ana', '3 4 3');
  await t.pv('Bia', '0 5 5');
  await t.pv('Caio', '5 0 5');
  const end = await t.tick();
  const endText = full(end);
  assert.match(endText, /Rodada decisiva \(pontos em dobro\)/);
  assert.match(endText, /(🏆 \*\w+\* venceu a Prancheta!|Empate no topo)[\s\S]*abrir prancheta/);
  assert.equal(await t.store.getActiveMatch(G), null, 'a partida acabou');
  const final = end.find((o) => o.type === 'image' && (o.image as { phase?: string }).phase === 'final');
  assert.ok(final && final.type === 'image');
  const fs = (final.image as { state: PranchetaParty }).state;
  // Bia 0-5-5 x Ana 3-4-3: 2x1 (vitória, 6 pts); x Caio 5-0-5: 1x1 (empate, 2 pts).
  assert.equal(fs.table['Bia@s'].pts - before.pts, 8);
  assert.ok((fs.winners ?? []).length >= 1);

  // As três telas viram PNG e têm texto de reserva.
  for (const phase of ['rodada', 'revelacao', 'final'] as const) {
    const png = await renderImage({ kind: 'pranchetaBoard', phase, state: fs });
    assert.equal(imageMime(png)?.mimetype, 'image/png', phase);
    assert.ok((imageAsText({ kind: 'pranchetaBoard', phase, state: fs }) ?? '').length > 10, phase);
  }
  // Ranking do grupo: o campeão venceu.
  const ranking = await t.store.getRanking(G, 10);
  const champ = fs.winners!.length === 1 ? fs.winners![0] : null;
  if (champ) assert.equal(ranking.find((r) => r.jid === champ)?.wins, 1);
});

test('Prancheta: fora de partida, o privado não é engolido', async () => {
  const t = setup('outro@g.us');
  const out = asText(await t.pv('Zé', '4 3 3'));
  assert.doesNotMatch(out, /Escalação anotada/);
});
