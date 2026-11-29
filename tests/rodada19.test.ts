import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { getMode } from '../src/lib/game/modes';
import { getTeam } from '../src/lib/game/teams';
import { normalize } from '../src/lib/game/text';
import type { GuerraParty, MaletaParty, Outgoing, PlayerProfile } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import { MALETA_THEMES, maletaMix } from '../src/lib/party/content/maletas';
import { parsePartyStart } from '../src/lib/party/engine';
import { GUERRA_THEMES, guerraClubPool, guerraDecided, guerraThemePool } from '../src/lib/party/guerra';
import { drawCases, planMaletaThemes } from '../src/lib/party/maleta';
import { MemoryStore } from '../src/lib/store/memory';
import { imageMime } from '../src/lib/whatsapp';
import { asText } from './helpers';

const kinds = (out: Outgoing[]) => out.flatMap((o) => (o.type === 'image' ? [o.image.kind] : []));
const full = (out: Outgoing[]) => out.map((o) => (o.type === 'image' ? `[img:${o.image.kind}] ${o.caption ?? ''}\n${imageAsText(o.image) ?? ''}` : asText([o]))).join('\n');

test('Ajuda adm: no privado só o admin recebe; no grupo vai para o privado', async () => {
  const store = new MemoryStore();
  const deps = { store, lookup: async () => null, canManageGroup: (jid: string) => jid === 'admin@s' };
  const dm = (who: string, text: string) => handleMessage({ id: `d${Math.random()}`, groupJid: `${who}`, senderJid: who, senderName: 'X', text, private: true }, deps);
  const help = asText(await dm('admin@s', 'ajuda adm'));
  for (const cmd of ['ativar jogos', 'virada de temporada', 'bloquear próxima', 'liberar top 100', 'corrigir', 'tm ', 'nome famoso', 'melhores do ano', '/admin/rostos']) {
    assert.ok(help.includes(cmd), `faltou "${cmd}" na ajuda`);
  }
  assert.equal(asText(await dm('admin@s', 'Ajuda Admin')).length > 0, true);
  assert.equal(asText(await dm('outro@s', 'ajuda adm')), '', 'quem não é admin não recebe');

  const G = 'adm@g.us';
  const say = (who: string, text: string) => handleMessage({ id: `g${Math.random()}`, groupJid: G, senderJid: who, senderName: who, text }, deps);
  await say('admin@s', 'ativar jogos');
  const inGroup = await say('admin@s', 'ajuda adm');
  assert.equal(inGroup[0].type, 'dm');
  assert.match(asText(inGroup), /Mandei a ajuda do admin no seu privado/);
  assert.match(asText(await say('bia@s', 'ajuda adm')), /só do admin/);
});

/** Busca de mentira: o jogador "passou" pelo clube pedido (menos os "Fora ..."); o número vem do nome. */
function fakeLookup(values: Record<string, number>) {
  return async (raw: string, ctx?: { teamId?: string }): Promise<PlayerProfile | null> => {
    const name = raw.trim();
    if (name.startsWith('Ninguem')) return null;
    const v = values[name] ?? 50;
    const club = name.startsWith('Fora') ? 'Clube de Outro Lugar' : getTeam(ctx?.teamId)?.name ?? 'Sem clube';
    return {
      exists: true, name, positions: ['ATA'], nationality: 'Brasil', birthDate: `${2026 - (20 + (v % 15))}-01-01`, clubs: [club, ...Array.from({ length: v % 6 }, (_, i) => `Clube ${i}`)],
      heightCm: 160 + (v % 40), careerGoals: v, careerAssists: v, peakValueEurM: v, intlCaps: v, intlGoals: v, worldCupGoals: 1, uclGoals: v, titles: v % 30,
      careerApps: v * 3, brasileiraoGoals: v, libertadoresGoals: v % 40, worldCupsPlayed: 1 + (v % 5), debutYear: 2020 - v, marketValueEurM: v,
      careerCards: v, freeKickGoals: v % 90, finalGoals: v % 50, penaltyGoals: v,
    } as PlayerProfile;
  };
}

test('Guerra de Clubes: comandos, sorteio, temas e "decidido antes do fim"', () => {
  for (const cmd of ['abrir guerra de clubes', 'abrir guerra', 'jogar guerra dos clubes']) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'guerra', rest: '' }, cmd);
  assert.deepEqual(parsePartyStart(normalize('abrir guerra de clubes brasileirão')), { game: 'guerra', rest: 'brasileirao' });
  assert.ok(guerraClubPool(null, 8).length >= 8 && guerraClubPool(null, 8).every((t) => t.tier === 1));
  for (const lg of ['br', 'eng', 'esp', 'ita', 'ger', 'fra', 'arg'] as const) assert.ok(guerraClubPool(lg, 8).length >= 8, lg);
  // Rodada 20: entram também os temas de seleção (jogos, gols, Copas) aplicados ao clube de cada um.
  for (const id of [...GUERRA_THEMES, ...guerraThemePool('br'), ...guerraThemePool('eng')]) assert.ok(getMode(id), id);
  const s = { players: [{ score: 3 }, { score: 0 }], round: 2, totalRounds: 5 } as unknown as GuerraParty;
  assert.equal(guerraDecided(s), true, '3 x 0 com 2 rodadas faltando: decidido');
  assert.equal(guerraDecided({ ...s, players: [{ score: 2 }, { score: 1 }] } as unknown as GuerraParty), false);
});

test('Guerra de Clubes: partida (clube de cada um, palpite errado, melhor valor leva, final)', async () => {
  const G = 'guerra@g.us';
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-11-29T12:00:00Z');
  const deps = { store, lookup: fakeLookup({ Alto: 90, Baixo: 10, Medio: 50, Outro: 70 }), rng: () => 0, now: () => new Date(clock) };
  const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const state = async () => (await store.getActiveMatch(G))!.state as GuerraParty;

  await say('Ana', 'ativar jogos');
  assert.match(asText(await say('Ana', 'abrir guerra de clubes xyz')), /Não conheço a liga/);
  assert.match(asText(await say('Ana', 'abrir guerra de clubes')), /Guerra de Clubes/);
  await say('Bia', 'entrar');
  const start = await say('Ana', 'começar');
  assert.deepEqual(kinds(start), ['guerraBoard', 'guerraBoard'], 'sorteio + 1ª rodada');
  let s = await state();
  assert.equal(new Set(Object.values(s.clubs)).size, 2, 'clubes diferentes');
  assert.equal(s.themes.length, 5);
  assert.match(full(start), /Os clubes foram sorteados[\s\S]*Ana\*: /);

  // Errou o clube: gasta tentativa. Acertou: ✅ (número escondido).
  assert.match(asText(await say('Ana', 'Fora Fulano')), /Tentativa 1\/3/);
  assert.equal(asText(await say('Ana', 'Alto')), '[react:✅]');
  const mode = getMode(s.themes[0])!;
  const reveal = await say('Bia', 'Baixo');
  assert.ok(kinds(reveal).includes('guerraBoard'));
  s = await state();
  const expected = mode.direction === 'high' ? 'Ana@s' : 'Bia@s';
  assert.deepEqual(s.winners[0], [expected], `tema ${mode.name}`);
  assert.equal(s.players.find((p) => p.jid === expected)!.score, 1);

  // Mesmo jogador de novo: não vale para a mesma pessoa.
  assert.match(asText(await say('Ana', 'Alto')), /já usou \*Alto\*/);
  // O resto da partida: ninguém joga; o prazo fecha as rodadas até o fim.
  let last: Outgoing[] = [];
  for (let r = 0; r < 6 && (await store.getActiveMatch(G)); r++) {
    clock += 80_000;
    last = await handleTick(G, null, deps, true);
  }
  assert.equal(await store.getActiveMatch(G), null, 'partida terminou');
  assert.ok(kinds(last).includes('guerraBoard'));
  assert.match(full(last), /venceu com 1 rodadas|Ninguém pontuou|Empate/);
});

test('Jogo da Maleta: temas, mistura de lendas/bons/frias e conteúdo', () => {
  for (const cmd of ['abrir maleta', 'abrir jogo da maleta', 'jogar maletas']) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'maleta', rest: '' }, cmd);
  assert.deepEqual(maletaMix(4), { lendas: 1, bons: 2, frias: 1 });
  assert.deepEqual(maletaMix(12), { lendas: 3, bons: 5, frias: 4 });
  assert.equal(new Set(MALETA_THEMES.map((t) => t.id)).size, MALETA_THEMES.length);
  for (const pos of ['GOL', 'DEF', 'MEI', 'ATA']) assert.ok(MALETA_THEMES.filter((t) => t.position === pos).length >= 4, pos);
  const range = { 3: [88, 99], 2: [76, 89], 1: [55, 72] } as const;
  for (const t of MALETA_THEMES) {
    const count = (k: 1 | 2 | 3) => t.players.filter((p) => p.tier === k).length;
    const need = maletaMix(12);
    assert.ok(count(3) >= need.lendas && count(2) >= need.bons && count(1) >= need.frias, `${t.id}: faltam jogadores para 6 pessoas`);
    assert.equal(new Set(t.players.map((p) => p.name)).size, t.players.length, `${t.id}: nome repetido`);
    for (const p of t.players) assert.ok(p.rating >= range[p.tier][0] && p.rating <= range[p.tier][1], `${t.id}: ${p.name} ${p.rating}`);
  }
  const themes = planMaletaThemes(() => 0.3);
  assert.deepEqual(themes.map((id) => MALETA_THEMES.find((t) => t.id === id)!.position), ['GOL', 'DEF', 'DEF', 'MEI', 'MEI', 'ATA']);
  assert.notEqual(themes[1], themes[2]);
  assert.notEqual(themes[3], themes[4]);
  const cases = drawCases(MALETA_THEMES[0].players, 12, () => 0.5);
  assert.deepEqual([3, 2, 1].map((k) => cases.filter((c) => c.tier === k).length), [3, 5, 4]);
});

test('Jogo da Maleta: partida (abre, ok, trocar, prazo, serpente e o melhor time)', async () => {
  const G = 'maleta@g.us';
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-11-29T12:00:00Z');
  const deps = { store, lookup: async () => null, rng: () => 0.42, now: () => new Date(clock) };
  const say = (who: string, text: string) => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const state = async () => (await store.getActiveMatch(G))!.state as MaletaParty;

  await say('Ana', 'ativar jogos');
  await say('Ana', 'abrir maleta');
  await say('Bia', 'entrar');
  const start = await say('Ana', 'começar');
  assert.ok(kinds(start).includes('maletaBoard'));
  assert.match(full(start), /5 maletas: 1 lenda, 3 bons e 1 fria[\s\S]*Vez de \*Ana\*/);
  let s = await state();
  assert.equal(s.cases.length, 5, 'mínimo de 5 maletas');

  // Fora da vez: ignorado. Na vez: abre, e "trocar" abre outra (que fica).
  assert.equal(asText(await say('Bia', '1')), '');
  const opened = await say('Ana', '1');
  assert.ok(kinds(opened).includes('maletaBoard'));
  assert.match(full(opened), /Ana\* abriu: [\s\S]*\*ok\* fica · \*trocar\* abre outra/);
  assert.match(asText(await say('Ana', 'trocar')), /recusou[\s\S]*Escolha outra maleta/);
  assert.match(asText(await say('Ana', '1')), /já foi aberta/);
  const swapped = await say('Ana', '2');
  assert.match(full(swapped), /trocou: [\s\S]*Vez de \*Bia\*/);
  assert.equal(swapped.filter((o) => o.type === 'text').length, 0, 'a vez da Bia vai na legenda, não num balão à parte');
  s = await state();
  assert.equal(s.teams['Ana@s'][0]?.name, s.cases[1].name);
  assert.equal(s.cases[0].status, 'discarded');

  // Bia abre e dá ok: fim da rodada 1 (imagem dos times) e a rodada 2 começa com a Bia (serpente).
  await say('Bia', '3');
  const endRound = await say('Bia', 'ok');
  assert.ok(kinds(endRound).includes('maletaTeams'));
  assert.match(full(endRound), /Fim da rodada 1[\s\S]*Rodada 2\/6[\s\S]*Vez de \*Bia\*/);

  // O resto: o prazo escolhe por quem está na vez.
  let last: Outgoing[] = [];
  for (let k = 0; k < 40 && (await store.getActiveMatch(G)); k++) {
    clock += 50_000;
    last = await handleTick(G, null, deps, true);
  }
  assert.equal(await store.getActiveMatch(G), null, 'partida terminou');
  assert.ok(kinds(last).includes('maletaTeams'));
  assert.match(full(last), /pontos[\s\S]*abrir maleta/);
});

test('Guerra e Maleta: imagens geram PNG', async () => {
  const players = ['Ana', 'Bia', 'Caio'].map((n) => ({ jid: `${n}@s`, name: n, score: 1, missed: 0, hits: 0, lastHitAt: 0 }));
  const base = { kind: 'party' as const, status: 'PLAYING' as const, host: { jid: 'Ana@s', name: 'Ana' }, players, createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [] };
  const guerra: GuerraParty = {
    ...base, game: 'guerra', league: null, clubs: { 'Ana@s': 'flamengo', 'Bia@s': 'real-madrid', 'Caio@s': 'boca' }, themes: ['raiz', 'artilheiros', 'gigantes', 'joias', 'rodados'],
    round: 1, totalRounds: 5, picks: { 'Ana@s': [{ name: 'Zico', key: 'zico', value: 1971 }, { name: 'Zico', key: 'zico', value: 508 }, null, null, null], 'Bia@s': [{ name: 'Di Stéfano', key: 'd', value: 1943 }, { name: 'Raúl', key: 'r', value: 400 }, null, null, null], 'Caio@s': [{ name: 'Sem resposta', key: 'x', value: null }, { name: 'Palermo', key: 'p', value: 300 }, null, null, null] },
    tries: {}, winners: [['Bia@s'], ['Ana@s']], closed: true,
  };
  for (const phase of ['sorteio', 'rodada', 'revelacao', 'final'] as const) {
    assert.equal(imageMime(await renderImage({ kind: 'guerraBoard', phase, state: guerra })).mimetype, 'image/png', phase);
  }
  const theme = MALETA_THEMES[0];
  const cases = drawCases(theme.players, 6, () => 0.3);
  cases[0].status = 'kept';
  cases[0].owner = 'Ana@s';
  cases[1].status = 'discarded';
  const maleta: MaletaParty = {
    ...base, game: 'maleta', round: 0, totalRounds: 6, themes: planMaletaThemes(() => 0.1), cases, order: ['Ana@s', 'Bia@s', 'Caio@s'], turn: 1, phase: 'decide', opened: 2,
    teams: { 'Ana@s': [{ name: cases[0].name, tier: cases[0].tier, rating: cases[0].rating, theme: theme.title }, null, null, null, null, null], 'Bia@s': [null, null, null, null, null, null], 'Caio@s': [null, null, null, null, null, null] },
  };
  assert.equal(imageMime(await renderImage({ kind: 'maletaBoard', state: maleta })).mimetype, 'image/png');
  assert.equal(imageMime(await renderImage({ kind: 'maletaBoard', state: maleta, focus: 2 })).mimetype, 'image/png');
  for (const final of [false, true]) assert.equal(imageMime(await renderImage({ kind: 'maletaTeams', state: maleta, final })).mimetype, 'image/png');
});
