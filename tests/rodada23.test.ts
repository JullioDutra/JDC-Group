import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import sharp from 'sharp';
import { createLookup } from '../src/lib/ai';
import { lookupDemo } from '../src/lib/ai/demo';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { normalize } from '../src/lib/game/text';
import type { Outgoing, Top100Party } from '../src/lib/game/types';
import { flagSvg, top100Board } from '../src/lib/images/party2';
import { renderImage } from '../src/lib/images/render';
import { ANAGRAMS, findAnagramTheme } from '../src/lib/party/content/anagramas';
import { cravadaChoice, CRAVADA_LISTS, getCravadaList } from '../src/lib/party/content/cravada';
import { FLAGS } from '../src/lib/party/content/flags';
import { findImpostorTheme, impostorPool } from '../src/lib/party/content/impostor';
import { ANAGRAM_THEMES_R23 } from '../src/lib/party/content/rodada23';
import { STOP_CATEGORIES } from '../src/lib/party/content/stop';
import { listOfDay } from '../src/lib/party/content/top100';
import { TOP100_EXPANSAO } from '../src/lib/party/content/top100-expansao';
import { matchTop100 } from '../src/lib/party/top100';
import { matchSurvivorItem } from '../src/lib/party/sobrevivente';
import { SURVIVOR_EXTRA_R23 } from '../src/lib/party/content/rodada23-listas';
import { SURVIVOR_R23 } from '../src/lib/party/content/rodada23';
import { MemoryStore } from '../src/lib/store/memory';
import { asText } from './helpers';

test('Rodada 23: novos temas chegam ao Anagrama, ao Impostor/Duplas e ao Stop', () => {
  for (const theme of ANAGRAM_THEMES_R23) {
    for (const key of theme.keys) {
      assert.equal(findAnagramTheme(key)?.theme, theme.theme);
      assert.equal(findImpostorTheme(key), theme.theme);
    }
    const words = ANAGRAMS.filter((w) => w.theme === theme.theme);
    const secrets = impostorPool(theme.theme);
    assert.equal(words.length, 20);
    assert.equal(secrets.length, 20);
    for (const word of words) {
      const secret = secrets.find((s) => s.name === word.answer);
      assert.ok(secret, word.answer);
      assert.ok(secret.forbidden.length, word.answer);
    }
  }
  for (const [id, word] of [['comida', 'Bolo de rolo'], ['objeto', 'Mochila cargueira'], ['objeto', 'Transferidor']]) {
    assert.ok(STOP_CATEGORIES.find((c) => c.id === id)?.words?.some((w) => normalize(w) === normalize(word)), word);
  }
});

test('Rodada 23: Top 100 preserva empates e todos os nomes e aliases são alcançáveis', () => {
  for (const list of TOP100_EXPANSAO) {
    assert.ok(list.items.length >= 100);
    const ranks = list.items.map((i) => i.rank);
    for (const [index, item] of list.items.entries()) {
      assert.equal(item.rank, ranks.indexOf(item.rank) + 1, `${list.id}: ranking competitivo`);
      assert.ok(item.rank <= 100);
      if (index >= 100) assert.equal(item.rank, list.items[99].rank);
      for (const alias of [item.name, ...(item.aliases ?? [])]) {
        assert.deepEqual(matchTop100(list, alias), [index], `${list.id}: ${alias}`);
      }
      assert.ok([item.name, ...(item.aliases ?? [])].some((name) => name.length >= 2 && name.length <= 60), item.name);
    }
  }
  const days = Array.from({ length: 16 }, (_, i) => listOfDay(new Date(Date.UTC(2026, 11, 2 + i, 15))).id);
  assert.equal(new Set(days).size, 16);
  for (const list of TOP100_EXPANSAO) assert.ok(days.includes(list.id));
});

test('Rodada 23: Cravada recebe o estádio corrigido sem duplicar snapshots; saves antigos continuam legíveis', () => {
  assert.ok(getCravadaList('estadios-mundo'), 'ID antigo de partida salva');
  assert.ok(!CRAVADA_LISTS.some((l) => l.id === 'estadios-mundo'), 'não sortear snapshot antigo');
  assert.ok(cravadaChoice('estádios')?.listIds.includes('t100:r23-estadios-mundo'));
  assert.ok(cravadaChoice('johto')?.listIds.includes('t100:r23-pokemon-johto'));
  for (const id of ['jogos-selecoes', 'artilheiros-copas']) {
    assert.ok(CRAVADA_LISTS.some((l) => l.id === id));
    assert.ok(!CRAVADA_LISTS.some((l) => l.id === `t100:r23-${id}`));
  }
  const stadiums = getCravadaList('t100:r23-estadios-mundo')!;
  assert.ok(!stadiums.items.some((i) => ['Shah Alam Stadium', 'Nou Mestalla', 'München', 'Olympic Stadium'].includes(i.name)));
});

test('Rodada 23: partida real aceita último empatado, mantém pontos e mostra total na revelação', async () => {
  const store = new MemoryStore();
  const deps = { store, lookup: createLookup(store, lookupDemo), now: () => new Date('2026-12-02T15:00:00Z'), rng: () => 0 };
  let seq = 0;
  const say = (text: string): Promise<Outgoing[]> => handleMessage({ id: `r23-${++seq}`, groupJid: 'r23@g.us', senderJid: 'ana@s', senderName: 'Ana', text }, deps);
  const list = listOfDay(deps.now());
  assert.equal(list.items.length, 111);
  await say('ativar jogos');
  await say('top 100');
  assert.match(asText(await say('começar')), /111 respostas/);
  const last = list.items.at(-1)!;
  assert.match(asText(await say(last.name)), new RegExp(`\\(\\+${last.rank}\\)`));
  const match = (await store.getActiveMatch('r23@g.us'))!;
  const state = match.state as Top100Party;
  assert.equal(state.found.length, 111);
  assert.ok(state.found[110]);
  assert.equal(state.players[0].score, last.rank);
  const html = renderToStaticMarkup(top100Board(state, true));
  assert.ok(html.includes(last.name), 'última resposta também aparece na imagem');
  const buffer = await renderImage({ kind: 'top100Board', state, final: true });
  const meta = await sharp(buffer).metadata();
  assert.deepEqual([meta.width, meta.height], [1080, 1350]);
  assert.match(asText(await handleTick('r23@g.us', null, deps, true)), /O grupo achou 1 de 111/);
});

test('Rodada 23: bandeiras com estrelas são distintas e renderizam sem recursos externos', async () => {
  const senegal = FLAGS.find((f) => f.answer === 'Senegal')!;
  const mali = FLAGS.find((f) => f.answer === 'Mali')!;
  assert.notEqual(renderToStaticMarkup(flagSvg(senegal.flag, 300, 200)), renderToStaticMarkup(flagSvg(mali.flag, 300, 200)));
  for (const flag of FLAGS.filter((f) => f.id.startsWith('f-r23-') || ['f-chile', 'f-cuba', 'f-porto-rico'].includes(f.id))) {
    const svg = renderToStaticMarkup(flagSvg(flag.flag, 300, 200));
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    assert.ok(png.length > 500, flag.answer);
  }
});


test('Rodada 23: Sobrevivente prioriza a resposta exata antes da tolerância (Toy Story 2)', () => {
  for (const list of [...SURVIVOR_R23, ...SURVIVOR_EXTRA_R23]) {
    for (const [index, forms] of list.items.entries()) {
      for (const form of forms) assert.equal(matchSurvivorItem(list, form), index, `${list.id}: ${form}`);
    }
  }
  const pixar = SURVIVOR_EXTRA_R23.find((l) => l.id === 's-r23-pixar-ate2004')!;
  assert.equal(matchSurvivorItem(pixar, 'Toy Story 2'), 2);
  assert.equal(matchSurvivorItem(pixar, 'Toy Story'), 0);
});
