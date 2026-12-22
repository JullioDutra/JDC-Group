/**
 * Rodada 65: o cartão "Ligado!" do admin, as novidades de 22/12, a ajuda e o
 * lote novo de conteúdo.
 */
import './helpers';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEATURES, featuresCard } from '../src/lib/extras/recursos';
import { adminHelpText } from '../src/lib/game/adminHelp';
import { GROUP_GAMES, helpText } from '../src/lib/game/commands';
import { NEWS, NEWS_LINE_MAX, newsOutgoing } from '../src/lib/game/novidades';
import { normalize } from '../src/lib/game/text';
import { imageMime } from '../src/lib/whatsapp/index';
import { renderImage } from '../src/lib/images/render';
import { CAO_FACTS } from '../src/lib/party/content/cao';
import { CHUTE_QUESTIONS } from '../src/lib/party/content/chute';
import { CONEXOES } from '../src/lib/party/content/conexoes';
import { EMOJI_CARDS, RELAMPAGO_CARDS } from '../src/lib/party/content/cards';
import { FACTS } from '../src/lib/party/content/fato';
import { INTRUSO_SETS } from '../src/lib/party/content/intruso';
import { TIMELINE } from '../src/lib/party/content/linha';
import { MARIA_PROMPTS } from '../src/lib/party/content/maria';
import { PROIBIDA_CARDS } from '../src/lib/party/content/proibida';
import * as R65 from '../src/lib/party/content/rodada65';
import { WHOIS } from '../src/lib/party/content/whois';
import { Mundo } from './mundo';

test('Extras: ligar no grupo mostra o cartão com o jeito de usar; no privado, só avisa o admin', async () => {
  const m = await new Mundo('2026-12-22T15:00:00Z').active();
  assert.equal((await m.raw('ana', 'extras')).length, 0, 'nada ligado: quem não é admin não recebe nada');
  const out = await m.raw('chefe', 'ligar treino e álbum');
  const card = out.find((o) => o.type === 'image');
  assert.ok(card?.type === 'image' && card.image.kind === 'sexta');
  assert.deepEqual(card.image.rows?.map((r) => r.head), ['Treino do Dia', 'Álbum do Grupo']);
  const dm = await m.raw('chefe', 'ligar semana 1', { private: true, groupJid: 'chefe@s.whatsapp.net', groupName: undefined });
  assert.ok(!dm.some((o) => o.type === 'image'));
  assert.match(JSON.stringify(dm), /apresentar extras/);
  // Depois, qualquer pessoa vê o que está ligado; o admin apresenta de novo.
  for (const [who, cmd] of [['ana', 'extras'], ['chefe', 'apresentar extras']]) {
    const again = (await m.raw(who, cmd)).find((o) => o.type === 'image');
    assert.ok(again?.type === 'image' && again.image.kind === 'sexta' && again.image.rows?.length === 3, cmd);
  }
});

test('Extras: as linhas do cartão cabem, e o cartão com os 10 vira PNG', async () => {
  for (const f of FEATURES) {
    assert.ok(f.how.length >= 1, f.id);
    for (const l of f.how) assert.ok(l.length <= NEWS_LINE_MAX, `${l} (${l.length})`);
  }
  const card = featuresCard(FEATURES.map((f) => f.id), 'Grupo com um nome bem comprido, daqueles que não acabam', true);
  assert.ok(card?.type === 'image');
  assert.equal(imageMime(await renderImage(card.image)).ext, 'png');
  assert.equal(featuresCard([], 'Grupo', true), null);
});

test('Novidades de 22/12: jogos novos e temas, sem anunciar o que o admin ainda não ligou', () => {
  const top = NEWS.find((n) => n.id === '2026-12-22')!;
  for (const i of top.items) for (const l of i.lines) assert.ok(l.length <= NEWS_LINE_MAX, `${l} (${l.length})`);
  const heads = top.items.map((i) => i.head).join(' | ');
  assert.match(heads, /Corpo Mole[\s\S]*Desafio dos Times[\s\S]*Melhor Time/);
  const all = JSON.stringify(newsOutgoing(top, false));
  for (const f of FEATURES) if (f.id !== 'sexta') assert.ok(!all.includes(f.name), f.name);
});

test('Ajuda: os jogos novos, os temas e os comandos do admin', () => {
  const cmds = GROUP_GAMES.map(([c]) => c);
  assert.ok(cmds.includes('abrir corpo mole') && cmds.includes('abrir desafio dos times'));
  assert.match(helpText('Duelo de Craques'), /temas melhor time/);
  const adm = adminHelpText('https://exemplo');
  for (const c of ['extras 2', 'ligar treino 2', 'apresentar extras', 'raio-x', 'abrir concentração', 'fecho admin']) assert.ok(adm.includes(c), c);
});

test('Conteúdo da rodada 65: entrou em todos os jogos e nada repete o que já existia', () => {
  const lots: Array<[string, Array<{ id: string }>, Array<{ id: string }>, (x: never) => string]> = [
    ['conexões', R65.CONEXOES_R65, CONEXOES, (x: { id: string }) => x.id],
    ['quem é', R65.WHOIS_R65, WHOIS, (x: { answer: string }) => x.answer],
    ['emoji', R65.EMOJI_R65, EMOJI_CARDS, (x: { answer: string }) => x.answer],
    ['quiz', R65.RELAMPAGO_R65, RELAMPAGO_CARDS, (x: { prompt: string }) => x.prompt],
    ['fato', R65.FACTS_R65, FACTS, (x: { text: string }) => x.text],
    ['linha', R65.TIMELINE_R65, TIMELINE, (x: { text: string }) => x.text],
    ['chute', R65.CHUTE_R65, CHUTE_QUESTIONS, (x: { prompt: string }) => x.prompt],
    ['intruso', R65.INTRUSO_R65, INTRUSO_SETS, (x: { members: string[] }) => [...x.members].sort().join(' ')],
    ['caô', R65.CAO_R65, CAO_FACTS, (x: { q: string }) => x.q],
    ['maria', R65.MARIA_R65, MARIA_PROMPTS, (x: { q: string }) => x.q],
    ['proibida', R65.PROIBIDA_R65, PROIBIDA_CARDS, (x: { word: string }) => x.word],
  ] as never;
  let total = 0;
  for (const [name, lot, all, key] of lots) {
    total += lot.length;
    for (const x of lot) {
      const same = all.filter((y) => normalize(key(y as never)) === normalize(key(x as never)));
      assert.equal(same.length, 1, `${name}: ${key(x as never)}`);
    }
    assert.equal(new Set(all.map((x) => x.id)).size, all.length, `${name}: id repetido`);
  }
  assert.equal(total, 327);
});
