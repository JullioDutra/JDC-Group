import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { getMode } from '../src/lib/game/modes';
import { NATIONS, getTeam } from '../src/lib/game/teams';
import { normalize } from '../src/lib/game/text';
import type { GuerraParty, MaletaParty, Outgoing, PlayerProfile } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import { CLASSICOS, RESULT_LINES, THEME_CALLS } from '../src/lib/party/content/guerra';
import { MALETA_REACTIONS, MALETA_THEMES, maletaMix, maletaPackOf } from '../src/lib/party/content/maletas';
import { parsePartyStart } from '../src/lib/party/engine';
import { GUERRA_THEMES, guerraClassicoPool, guerraNationPool, guerraThemePool, marginOf, matchPoint } from '../src/lib/party/guerra';
import { planMaletaThemes } from '../src/lib/party/maleta';
import { MemoryStore } from '../src/lib/store/memory';
import { imageMime } from '../src/lib/whatsapp';
import { asText } from './helpers';

const kinds = (out: Outgoing[]) => out.flatMap((o) => (o.type === 'image' ? [o.image.kind] : []));
const full = (out: Outgoing[]) => out.map((o) => (o.type === 'image' ? `[img:${o.image.kind}] ${o.caption ?? ''}\n${imageAsText(o.image) ?? ''}` : asText([o]))).join('\n');

// ---------------------------------------------------------------- Maleta

test('Maleta: 48 temas, 12 por posição, pacotes completos e conteúdo auditado', () => {
  assert.ok(MALETA_THEMES.length >= 61, 'rodada 22: 61 temas');
  for (const pos of ['GOL', 'DEF', 'MEI', 'ATA']) assert.ok(MALETA_THEMES.filter((t) => t.position === pos).length >= 12, pos);
  const range = { 3: [88, 99], 2: [76, 89], 1: [55, 72] } as const;
  const need = maletaMix(12);
  for (const t of MALETA_THEMES) {
    const count = (k: 1 | 2 | 3) => t.players.filter((p) => p.tier === k).length;
    assert.ok(count(3) >= need.lendas && count(2) >= need.bons && count(1) >= need.frias, `${t.id}: faltam jogadores para 6 pessoas`);
    assert.ok(t.players.length >= 18, `${t.id}: tema curto`);
    assert.equal(new Set(t.players.map((p) => p.name)).size, t.players.length, `${t.id}: nome repetido`);
    for (const p of t.players) assert.ok(p.rating >= range[p.tier][0] && p.rating <= range[p.tier][1], `${t.id}: ${p.name} ${p.rating}`);
    assert.ok(t.title.length <= 40, `${t.id}: título longo para a imagem`);
  }
  // Critério de exclusão (plano 40.4): ninguém com condenação ou processo aberto por crime grave.
  const OUT = ['Robinho', 'Daniel Alves', 'Bruno', 'Arturo Vidal', 'Edmundo', 'Jérôme Boateng', 'Lucas Hernández', 'Achraf Hakimi', 'Thomas Partey',
    'Wissam Ben Yedder', 'Sebastián Villa', 'Jorge Valdivia', 'Valdivia', 'Patrick Kluivert', 'Bruno Henrique', 'Eduardo Bauermann', 'Antony', 'Mason Greenwood', 'Benjamin Mendy'];
  for (const t of MALETA_THEMES) for (const p of t.players) assert.ok(!OUT.includes(p.name), `${t.id}: ${p.name} não entra`);

  // Pacotes: cada um preenche as 6 vagas, com DEF e MEI diferentes.
  for (const pack of ['br', 'mundo'] as const) {
    for (const seed of [0, 0.3, 0.7, 0.99]) {
      const ids = planMaletaThemes(() => seed, [], pack);
      const themes = ids.map((id) => MALETA_THEMES.find((t) => t.id === id)!);
      assert.deepEqual(themes.map((t) => t.position), ['GOL', 'DEF', 'DEF', 'MEI', 'MEI', 'ATA'], `${pack} ${seed}`);
      assert.ok(themes.every((t) => t.pack === pack), `${pack}: tema de outro pacote`);
      assert.equal(new Set(ids).size, 6);
    }
  }
  assert.equal(maletaPackOf(''), null);
  assert.equal(maletaPackOf('brasil'), 'br');
  assert.equal(maletaPackOf('gringa'), 'mundo');
  assert.equal(maletaPackOf('do mundo'), 'mundo');
  assert.equal(maletaPackOf('xyz'), undefined);
  assert.deepEqual(parsePartyStart(normalize('abrir maleta Brasil')), { game: 'maleta', rest: 'brasil' });
  assert.deepEqual(parsePartyStart(normalize('abrir jogo da maleta gringa')), { game: 'maleta', rest: 'gringa' });
});

test('Maleta: pacote, mínimo de 5 maletas, faixa escondida na rodada e revelada no fim', async () => {
  const G = 'maleta20@g.us';
  const store = new MemoryStore();
  let id = 0;
  const clock = Date.parse('2026-11-29T12:00:00Z');
  const deps = { store, lookup: async () => null, rng: () => 0.42, now: () => new Date(clock) };
  const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const state = async () => (await store.getActiveMatch(G))!.state as MaletaParty;
  const TIER = /\b(LENDA|BOM|FRIA)\b/;

  await say('Ana', 'ativar jogos');
  assert.match(asText(await say('Ana', 'abrir maleta xyz')), /Não conheço o pacote/);
  assert.match(full(await say('Ana', 'abrir maleta brasil')), /Pacote: \*só futebol brasileiro\*/);
  await say('Bia', 'entrar');
  const start = await say('Ana', 'começar');
  assert.match(full(start), /Pacote: só futebol brasileiro/);
  assert.match(full(start), /5 maletas: 1 lenda, 3 bons e 1 fria/, 'com 2 jogadores: mínimo de 5 maletas');
  const s = await state();
  assert.equal(s.cases.length, 5);
  assert.ok(s.themes.every((t) => MALETA_THEMES.find((x) => x.id === t)!.pack === 'br'));

  // Durante a rodada, ninguém vê a faixa: decide quem conhece.
  const opened = full(await say('Ana', '1'));
  assert.match(opened, /Ana\* abriu: \*/);
  assert.doesNotMatch(opened, TIER, 'abrir não revela a faixa');
  const refused = full(await say('Ana', 'trocar'));
  assert.doesNotMatch(refused, TIER, 'recusar não revela a faixa');
  const swapped = full(await say('Ana', '2'));
  assert.doesNotMatch(swapped, TIER, 'trocar não revela a faixa');
  assert.match(swapped, /só no fim da rodada[\s\S]*Vez de \*Bia\*/);
  await say('Bia', '3');
  const end = full(await say('Bia', 'ok'));
  // Fim da rodada: a faixa de cada escolha, a troca e o que ficou fechado.
  assert.match(end, /Fim da rodada 1 \(GOLEIRO\):\n• \*Ana\*: .+ \((LENDA|BOM|FRIA)\)\. Trocou .+ \((LENDA|BOM|FRIA)\): /);
  assert.match(end, /• \*Bia\*: .+ \((LENDA|BOM|FRIA)\)\./);
  assert.match(end, /Ficaram fechadas: .+ \((LENDA|BOM|FRIA)\), .+ \((LENDA|BOM|FRIA)\)/);
  const verdicts = [...MALETA_REACTIONS.better, ...MALETA_REACTIONS.worse, ...MALETA_REACTIONS.same].map((l) => l.toLocaleLowerCase('pt-BR'));
  assert.ok(verdicts.some((line) => end.includes(line)), 'veredito da troca no fim');
});

// ---------------------------------------------------------------- Guerra

test('Guerra: temas, chamadas, clássicos, seleções e narração', () => {
  assert.equal(GUERRA_THEMES.length, 18);
  for (const id of [...guerraThemePool('br'), ...guerraThemePool(null, 'nation')]) {
    assert.ok(getMode(id), id);
    assert.ok(THEME_CALLS[id], `chamada do tema ${id}`);
  }
  assert.ok(!GUERRA_THEMES.includes('vitrine'), 'Vitrine depende do valor de 2026');
  assert.ok(guerraThemePool(null, 'nation').includes('champions'));

  // Clássicos: clubes existem, sem repetir par; sem liga, só grandes e médios.
  for (const c of CLASSICOS) for (const id of c.clubs) assert.ok(getTeam(id), `${c.name}: ${id}`);
  assert.equal(new Set(CLASSICOS.map((c) => [...c.clubs].sort().join('+'))).size, CLASSICOS.length);
  assert.ok(CLASSICOS.length >= 45);
  const free = guerraClassicoPool(null);
  assert.ok(free.length >= 25 && free.every((c) => c.clubs.every((id) => getTeam(id)!.tier <= 2)));
  // Desde 07/12, o Brasileirão só tem clássicos do G12 (teste em g12.test.ts); as outras ligas têm todos os seus.
  assert.ok(guerraClassicoPool('br').length >= 12);
  assert.ok(guerraClassicoPool('arg').some((c) => c.name === 'Clássico Platense'), 'com liga entram os de clubes menores');
  assert.equal(guerraNationPool().length, 13);
  for (const n of NATIONS.filter((x) => x.tier > 1)) assert.notDeepEqual(n.colors, ['#FFFFFF', '#111111'], `${n.id}: cor`);

  // Comandos das variantes.
  for (const cmd of ['abrir guerra de seleções', 'abrir guerra das seleções']) assert.equal(parsePartyStart(normalize(cmd))?.game, 'guerra', cmd);
  assert.deepEqual(parsePartyStart(normalize('abrir guerra de clubes clássicos brasileirão')), { game: 'guerra', rest: 'classicos brasileirao' });

  // Narração.
  assert.equal(marginOf('careerGoals', 900, 300), 'atropelo');
  assert.equal(marginOf('careerGoals', 301, 300), 'triz');
  assert.equal(marginOf('careerGoals', 360, 300), 'normal');
  assert.equal(marginOf('debutYear', 1940, 1975), 'atropelo');
  assert.equal(marginOf('heightCm', 193, 192), 'triz');
  const p = (jid: string, score: number) => ({ jid, name: jid, score, missed: 0, hits: 0, lastHitAt: 0 });
  const st = { players: [p('Ana', 2), p('Bia', 1)], round: 2, totalRounds: 5 } as unknown as GuerraParty;
  assert.ok((RESULT_LINES.matchPoint as readonly string[]).some((l) => matchPoint(st, () => 0) === l.replaceAll('{w}', 'Ana')), '2 x 1 faltando 2: match point');
  assert.equal(matchPoint({ ...st, players: [p('Ana', 1), p('Bia', 1)] } as unknown as GuerraParty, () => 0), null);
  assert.ok((RESULT_LINES.ultima as readonly string[]).includes(matchPoint({ ...st, round: 3, players: [p('Ana', 2), p('Bia', 2)] } as unknown as GuerraParty, () => 0)!));

  // Pedido do grupo (29/11): narração e reações sem emoji (a legenda já abre com ⚔️ ou 🧳).
  const emoji = /\p{Extended_Pictographic}/u;
  const texts = [
    ...Object.values(THEME_CALLS), ...(Object.values(RESULT_LINES).flat() as string[]),
    ...MALETA_REACTIONS.better, ...MALETA_REACTIONS.worse, ...MALETA_REACTIONS.same, ...MALETA_REACTIONS.lendaLeft,
  ];
  for (const line of texts) assert.ok(!emoji.test(line), `emoji em: ${line}`);
});

/** Busca de mentira: nacionalidade = a seleção pedida (menos os "Gringo ..."); clube = o pedido. */
function fakeLookup(values: Record<string, number>) {
  return async (raw: string, ctx?: { teamId?: string; kind?: string }): Promise<PlayerProfile | null> => {
    const name = raw.trim();
    const v = values[name] ?? 50;
    const team = getTeam(ctx?.teamId);
    const nationality = name.startsWith('Gringo') ? 'Japão' : ctx?.kind === 'country' ? (team?.name ?? null) : 'Brasil';
    return {
      exists: true, name, positions: ['ATA'], nationality, birthDate: `${2026 - (20 + (v % 15))}-01-01`, clubs: [ctx?.kind === 'club' ? (team?.name ?? 'X') : 'Clube X'],
      heightCm: 160 + (v % 40), careerGoals: v, careerAssists: v, peakValueEurM: v, intlCaps: v, intlGoals: v, worldCupGoals: v % 20, uclGoals: v, titles: v % 30,
      careerApps: v * 3, brasileiraoGoals: v, libertadoresGoals: v % 40, worldCupsPlayed: 1 + (v % 5), debutYear: 2020 - v, marketValueEurM: v,
      careerCards: v, freeKickGoals: v % 90, finalGoals: v % 50, penaltyGoals: v,
    } as PlayerProfile;
  };
}

test('Guerra de Seleções: cada um com um país; jogador de outro país gasta tentativa', async () => {
  const G = 'selecoes@g.us';
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-11-29T12:00:00Z');
  const deps = { store, lookup: fakeLookup({ Alto: 90, Baixo: 10 }), rng: () => 0.2, now: () => new Date(clock) };
  const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const state = async () => (await store.getActiveMatch(G))!.state as GuerraParty;

  await say('Ana', 'ativar jogos');
  const lobby = await say('Ana', 'abrir guerra de seleções');
  assert.match(full(lobby), /Sala aberta: Guerra de Seleções/);
  await say('Bia', 'entrar');
  const start = await say('Ana', 'começar');
  assert.match(full(start), /Guerra de Seleções\* valendo! As seleções foram sorteadas/);
  assert.match(full(start), /Mande 1 jogador da SUA seleção/);
  const s = await state();
  assert.equal(s.scope, 'nation');
  for (const teamId of Object.values(s.clubs)) assert.ok(guerraNationPool().some((n) => n.id === teamId), teamId);

  assert.match(asText(await say('Ana', 'Gringo Fulano')), /não é da seleção[\s\S]*Tentativa 1\/3[\s\S]*da seleção/);
  assert.equal(asText(await say('Ana', 'Alto')), '[react:✅]');
  const reveal = full(await say('Bia', 'Baixo'));
  assert.match(reveal, /Todos jogaram\. Rodada 1 \(/, 'resultado sem troféu no meio da partida');

  let last: Outgoing[] = [];
  for (let r = 0; r < 6 && (await store.getActiveMatch(G)); r++) {
    clock += 80_000;
    last = await handleTick(G, null, deps, true);
  }
  assert.equal(await store.getActiveMatch(G), null);
  assert.match(full(last), /abrir guerra de seleções/);
});

test('Guerra de Clássicos: pares de rivais; liga com poucos clássicos não deixa ninguém de fora', async () => {
  for (const [cmd, n] of [['abrir guerra de clubes clássicos', 4], ['abrir guerra de clubes clássicos francês', 6]] as const) {
    const G = `classicos${n}@g.us`;
    const store = new MemoryStore();
    let id = 0;
    const deps = { store, lookup: fakeLookup({}), rng: () => 0.37, now: () => new Date('2026-11-29T12:00:00Z') };
    const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
    await say('P0', 'ativar jogos');
    assert.match(full(await say('P0', cmd)), /Clássicos/);
    for (let k = 1; k < n; k++) await say(`P${k}`, 'entrar');
    const start = full(await say('P0', 'começar'));
    assert.match(start, /Guerra de Clássicos\* valendo! Os clássicos foram sorteados:\n• \*/);
    const s = (await store.getActiveMatch(G))!.state as GuerraParty;
    assert.equal(s.players.length, n, `${cmd}: ninguém fica de fora`);
    assert.equal(new Set(Object.values(s.clubs)).size, n, 'clubes diferentes');
    for (const c of s.classicos!.filter((x) => x.jids.length === 2)) {
      const pair = c.jids.map((jid) => s.clubs[jid]).sort().join('+');
      assert.ok(CLASSICOS.some((x) => x.name === c.name && [...x.clubs].sort().join('+') === pair), `${c.name} é par de rivais`);
    }
    if (n === 6) assert.ok(Object.values(s.clubs).every((teamId) => ['psg', 'marseille', 'lyon', 'saint-etienne', 'monaco', 'lille', 'nice', 'rennes', 'bordeaux', 'lens', 'nantes'].includes(teamId)));
  }
});

test('Rodada 20: imagens das variantes e do tema com recorte geram PNG', async () => {
  const players = ['Ana', 'Bia', 'Caio', 'Duda'].map((n) => ({ jid: `${n}@s`, name: n, score: 1, missed: 0, hits: 0, lastHitAt: 0 }));
  const base = { kind: 'party' as const, status: 'PLAYING' as const, host: { jid: 'Ana@s', name: 'Ana' }, players, createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [] };
  const picks = Object.fromEntries(players.map((p) => [p.jid, [null, null, null, null, null]]));
  const nation: GuerraParty = {
    ...base, game: 'guerra', league: null, scope: 'nation', clubs: { 'Ana@s': 'brasil', 'Bia@s': 'argentina', 'Caio@s': 'franca', 'Duda@s': 'holanda' },
    themes: ['convocados', 'matadores', 'copa', 'raiz', 'champions'], round: -1, totalRounds: 5, picks, tries: {}, winners: [], closed: false,
  };
  const classico: GuerraParty = {
    ...nation, scope: 'club', classico: true, clubs: { 'Ana@s': 'flamengo', 'Bia@s': 'fluminense', 'Caio@s': 'gremio', 'Duda@s': 'internacional' },
    classicos: [{ name: 'Fla-Flu', jids: ['Ana@s', 'Bia@s'] }, { name: 'Gre-Nal', jids: ['Caio@s', 'Duda@s'] }],
  };
  for (const state of [nation, classico]) {
    assert.equal(imageMime(await renderImage({ kind: 'guerraBoard', phase: 'sorteio', state })).mimetype, 'image/png');
    assert.equal(imageMime(await renderImage({ kind: 'partyLobby', state } as never)).mimetype, 'image/png');
  }
  const theme = MALETA_THEMES.find((t) => t.id === 'gol-rio')!;
  const maleta: MaletaParty = {
    ...base, game: 'maleta', round: 0, totalRounds: 6, themes: ['gol-rio', 'def-brasileirao', 'def-selecao-copa', 'mei-rio', 'mei-brasileirao', 'ata-sp'],
    cases: theme.players.slice(0, 8).map((p) => ({ name: p.name, tier: p.tier, rating: p.rating, status: 'closed' as const })),
    order: players.map((p) => p.jid), turn: 0, phase: 'decide', opened: 0, teams: {}, pack: 'br',
  };
  assert.equal(imageMime(await renderImage({ kind: 'maletaBoard', state: maleta, focus: 0 })).mimetype, 'image/png');
});
