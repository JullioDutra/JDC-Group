import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage } from '../src/lib/game/engine';
import { EXPLAIN_COOLDOWN_MS, EXPLAIN_CYCLE, parseExplain, pranchetaExplain, pranchetaExplainSpec, pranchetaExplainText } from '../src/lib/game/explica';
import { NEWS } from '../src/lib/game/novidades';
import { normalize } from '../src/lib/game/text';
import type { Outgoing } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import { PARTY_CONFIG } from '../src/lib/party/common';
import { DEFAULT_LINEUP, FATIGUE_CAP, FATIGUE_FROM, PRANCHETA_RULES, duel } from '../src/lib/party/prancheta';
import { MemoryStore } from '../src/lib/store/memory';
import { imageMime } from '../src/lib/whatsapp';
import { asText } from './helpers';

// Plano 54: "me explique sexta" — a Sexta-Feira explica a Prancheta (imagem + texto completo).

const BOT = '5511999990000@s.whatsapp.net';

function setup(G: string, opts: { admin?: string } = {}) {
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-12-10T22:00:00Z');
  const deps = {
    store,
    lookup: async () => null,
    rng: () => 0,
    now: () => new Date(clock),
    botIds: async () => [BOT],
    ...(opts.admin ? { canManageGroup: (jid: string) => jid === opts.admin } : {}),
  };
  const say = (who: string, text: string, group = G): Promise<Outgoing[]> => handleMessage({ id: `m${++id}`, groupJid: group, senderJid: `${who}@s`, senderName: who, text }, deps);
  const pv = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `p${++id}`, groupJid: `${who}@s`, senderJid: `${who}@s`, senderName: who, text, private: true }, deps);
  const advance = (ms: number) => {
    clock += ms;
  };
  return { store, say, pv, advance };
}

const isExplain = (out: Outgoing[]) =>
  out.length === 2 &&
  out[0].type === 'image' &&
  out[0].image.kind === 'sextaExplica' &&
  out[1].type === 'text' &&
  /A Sexta explica: Prancheta/.test(out[1].text);

test('Me explique, Sexta: o que é pedido e o que é conversa', () => {
  const asks = [
    'me explique sexta',
    'Me explica, Sexta!',
    'sexta me explica',
    'Sexta, me explica a prancheta por favor',
    'explica aí sexta',
    'me explique sexta prancheta',
    'como funciona a prancheta?',
    'como se joga a prancheta',
    'o que é a prancheta',
    'sexta como funciona',
  ];
  for (const a of asks) assert.ok(parseExplain(normalize(a)), a);
  assert.equal(parseExplain(normalize('me explique sexta'))?.game, null);
  assert.equal(parseExplain(normalize('como funciona a prancheta?'))?.game, 'prancheta');
  const chatter = ['me explica', 'como funciona', 'sexta tem jogo', 'sexta às 21:30 tem jogo', 'me explica o lance de ontem sexta', 'prancheta', 'abrir prancheta', 'explica isso pra mim'];
  for (const c of chatter) assert.equal(parseExplain(normalize(c)), null, c);
  // Marcando o bot, não precisa dizer "sexta".
  assert.deepEqual(parseExplain(normalize('me explica'), true), { game: null });
});

test('Me explique, Sexta: o conteúdo bate com as regras do jogo', async () => {
  const cfg = PARTY_CONFIG.prancheta;
  const text = pranchetaExplainText();
  assert.match(text, new RegExp(`${cfg.rounds} rodadas, de ${cfg.minPlayers} a ${cfg.maxPlayers} técnicos`));
  assert.match(text, new RegExp(`Pôs ${FATIGUE_FROM} ou mais numa faixa\\? Na rodada seguinte, ela aceita no máximo ${FATIGUE_CAP}`));
  assert.match(text, new RegExp(`Na 1ª rodada, vai de ${DEFAULT_LINEUP.join('-')}`));
  assert.match(text, /até o apito \(75 s\)/);
  // O exemplo: Ana 4-3-3 x Bia 2-6-2 = 2 x 1 (pela regra de verdade).
  assert.deepEqual(duel([4, 3, 3], [2, 6, 2]), [2, 1]);
  assert.match(text, /Esquerda: 4 x 2, gol da Ana\n• Centro: 3 x 6, gol da Bia\n• Direita: 3 x 2, gol da Ana\nAna vence por 2 x 1\./);
  // O ciclo da dica: cada escalação vence a seguinte (e a última vence a primeira).
  EXPLAIN_CYCLE.forEach((l, i) => {
    const [a, b] = duel(l, EXPLAIN_CYCLE[(i + 1) % EXPLAIN_CYCLE.length]);
    assert.ok(a > b, `${l.join('-')} vence a seguinte`);
  });
  assert.match(text, /4-3-3 vence 1-8-1, que vence 0-5-5, que vence 4-3-3/);
  assert.match(text, /abrir prancheta/);

  const spec = pranchetaExplainSpec();
  assert.equal(spec.example?.result, 'ANA VENCE 2 x 1');
  assert.equal(spec.steps.length, 4);
  assert.equal(spec.tips.length, 4);
  const png = await renderImage({ kind: 'sextaExplica', explain: spec });
  assert.equal(imageMime(png)?.mimetype, 'image/png');
  assert.match(imageAsText({ kind: 'sextaExplica', explain: spec }) ?? '', /Sexta explica: Prancheta[\s\S]*Cansaço/);
  assert.ok(isExplain(pranchetaExplain()));
  // As regras da Prancheta e a ajuda apontam para o comando; as novidades também.
  assert.match(PRANCHETA_RULES.join('\n'), /me explique sexta/);
  assert.ok(NEWS.find((n) => n.id === '2026-12-10e')?.items.some((i) => i.head === 'Me explique, Sexta'));
});

test('Me explique, Sexta: no grupo, com intervalo de 2 minutos; no privado, sempre', async () => {
  const G = 'explica@g.us';
  const t = setup(G);
  // Grupo desligado: nada.
  assert.deepEqual(await t.say('Ana', 'me explique sexta'), []);
  await t.say('Ana', 'ativar jogos');
  assert.ok(isExplain(await t.say('Ana', 'me explique sexta')));
  // Logo depois: só uma reação, para não encher o grupo.
  const again = await t.say('Bia', 'sexta, me explica a prancheta');
  assert.equal(again.length, 1);
  assert.ok(again[0].type === 'react' && again[0].emoji === '👆');
  t.advance(EXPLAIN_COOLDOWN_MS);
  assert.ok(isExplain(await t.say('Bia', 'como funciona a prancheta?')));
  // No privado do bot, sem intervalo.
  assert.ok(isExplain(await t.pv('Caio', 'me explique sexta')));
  assert.ok(isExplain(await t.pv('Caio', 'me explica a prancheta')));
});

test('Me explique, Sexta: na sala e no meio da Prancheta; com outro jogo aberto, aponta o caminho', async () => {
  const G = 'sala@g.us';
  const t = setup(G);
  await t.say('Ana', 'ativar jogos');
  const lobby = await t.say('Ana', 'abrir prancheta');
  assert.match(asText(lobby.filter((o) => o.type === 'text')) + (lobby.find((o) => o.type === 'image')?.caption ?? ''), /me explique sexta|Prancheta/);
  assert.ok(isExplain(await t.say('Bia', 'me explique sexta')));
  await t.say('Bia', 'entrar');
  const start = await t.say('Ana', 'começar');
  assert.match(asText(start.filter((o) => o.type === 'text')), /Dúvida\? \*me explique sexta\*/);
  t.advance(EXPLAIN_COOLDOWN_MS);
  // No meio da partida, o pedido não vira jogada.
  assert.ok(isExplain(await t.say('Bia', 'me explica sexta')));
  // No privado de quem está jogando, também (e a escalação continua valendo depois).
  assert.ok(isExplain(await t.pv('Bia', 'me explique sexta')));
  assert.match(asText(await t.pv('Bia', '4 3 3')), /Escalação anotada/);

  // Outro jogo aberto: sem dizer o jogo, ela explica só a Prancheta e aponta as regras.
  const H = 'corrida@g.us';
  await t.say('Ana', 'ativar jogos', H);
  await t.say('Ana', 'abrir corrida', H);
  assert.match(asText(await t.say('Bia', 'me explique sexta', H)), /só sei explicar a \*Prancheta\*[\s\S]*\*regras\*/);
  assert.ok(isExplain(await t.say('Bia', 'me explique sexta prancheta', H)));
});

test('Me explique, Sexta: marcando o bot, e o "sexta: texto" do admin continua sendo fala', async () => {
  const G = 'marca@g.us';
  const t = setup(G, { admin: 'Ana@s' });
  await t.say('Ana', 'ativar jogos');
  assert.ok(isExplain(await t.say('Bia', `@${BOT.split('@')[0]} me explica`)));
  t.advance(EXPLAIN_COOLDOWN_MS);
  // O admin manda a Sexta falar um texto: é a fala dela, não a explicação.
  const fala = await t.say('Ana', 'sexta: me explica a prancheta, Juninho');
  assert.ok(fala.length === 1 && fala[0].type === 'image' && fala[0].image.kind === 'sexta');
  // Sem dois-pontos, o admin também recebe a explicação.
  assert.ok(isExplain(await t.say('Ana', 'sexta me explica')));
  // Grupo só de Impostor: a Prancheta não roda lá.
  const I = 'impostor@g.us';
  await t.say('Ana', 'ativar impostor', I);
  assert.match(asText(await t.say('Bia', 'me explique sexta', I)), /só o \*Impostor\*/);
});
