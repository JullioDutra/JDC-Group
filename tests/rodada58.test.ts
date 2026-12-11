/**
 * Rodada 32 (plano 58): mais nomes no Pior Time do Século.
 * Confere o tamanho das listas, as fontes, as posições e as correções.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PIOR_CLUBS, PIOR_SOURCES } from '../src/lib/party/content/piortime';
import { NEWS, NEWS_LINE_MAX } from '../src/lib/game/novidades';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const club = (id: string) => PIOR_CLUBS.find((c) => c.id === id)!;
const names = (id: string) => club(id).candidates.map((c) => c.name);

test('Pior Time: listas maiores, com no mínimo 15 nomes por clube', () => {
  const total = PIOR_CLUBS.reduce((a, c) => a + c.candidates.length, 0);
  assert.ok(total >= 400, `total ${total}`);
  for (const c of PIOR_CLUBS) {
    assert.ok(c.candidates.length >= 15, `${c.id}: ${c.candidates.length}`);
    // Todas as posições do 4-3-3 têm alguém, e meio e ataque têm de sobra para 3 vagas.
    for (const pos of ['GOL', 'LD', 'LE', 'ZAG', 'MEI', 'ATA'] as const) assert.ok(c.candidates.some((x) => x.pos === pos), `${c.id}: sem ${pos}`);
    assert.ok(c.candidates.filter((x) => x.pos === 'MEI').length >= 4, `${c.id}: meio curto`);
    assert.ok(c.candidates.filter((x) => x.pos === 'ATA').length >= 4, `${c.id}: ataque curto`);
  }
});

test('Pior Time: sem nome repetido no clube, mesmo com acento diferente', () => {
  for (const c of PIOR_CLUBS) {
    const seen = new Set<string>();
    for (const x of c.candidates) {
      const k = norm(x.name);
      assert.ok(!seen.has(k), `${c.id}: ${x.name} repetido`);
      seen.add(k);
    }
  }
});

test('Pior Time: toda fonte nova é registrada e usada', () => {
  const used = new Set(PIOR_CLUBS.flatMap((c) => c.candidates.map((x) => x.source)));
  for (const k of used) assert.ok(PIOR_SOURCES[k], `fonte sem registro: ${k}`);
  for (const k of Object.keys(PIOR_SOURCES)) assert.ok(used.has(k), `fonte registrada e não usada: ${k}`);
  for (const k of ['vasco-2024', 'gre-laterais', 'spfc-nem', 'turno-2025', 'cru-gilberto']) {
    assert.match(PIOR_SOURCES[k].url, /^https:\/\/www\.90min\.com\/pt-br\//, k);
  }
});

test('Pior Time: nomes novos nos clubes certos', () => {
  assert.ok(names('vasco').includes('Manuel Capasso'));
  assert.ok(names('gremio').includes('Tiago Volpi'));
  assert.ok(names('sao-paulo').includes('James Rodríguez'));
  assert.ok(names('corinthians').includes('Matías Rojas'));
  assert.ok(names('fluminense').includes('Douglas Costa'));
  assert.ok(names('cruzeiro').includes('Dudu'));
  // Mesmo nome em dois clubes é permitido (passagens diferentes).
  assert.ok(names('corinthians').includes('Pedro Raul') && names('vasco').includes('Pedro Raul'));
});

test('Pior Time: William sai do Cruzeiro (foi à Seleção em 2024) e Gilberto entra', () => {
  assert.ok(!names('cruzeiro').includes('William'));
  const g = club('cruzeiro').candidates.find((x) => x.name === 'Gilberto')!;
  assert.equal(g.pos, 'ATA');
  assert.equal(g.source, 'cru-gilberto');
});

test('Pior Time: o item novo está na entrada mais nova das novidades', () => {
  const news = NEWS[0];
  assert.equal(news.id, '2026-12-11d');
  const item = news.items.find((i) => i.head === 'Pior Time do Século')!;
  assert.ok(item, 'sem item do Pior Time');
  const total = PIOR_CLUBS.reduce((a, c) => a + c.candidates.length, 0);
  // O número é o da versão da entrada (410); depois disso o Flu ganhou nomes sem ir para as novidades (plano 60).
  assert.match(item.lines.join(' '), /410 no total/);
  assert.ok(total >= 410);
  for (const it of news.items) for (const l of it.lines) assert.ok(l.length <= NEWS_LINE_MAX, l);
  // Bingo e Grade Rara continuam na mesma entrada.
  assert.deepEqual(news.items.map((i) => i.head), ['Bingo de Craques', 'Grade Rara', 'Pior Time do Século']);
});
