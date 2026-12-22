import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mundo } from './mundo';
import { parseModeChoice } from '../src/lib/game/modes';
import { PICK_RULES, clubCountry, drawRule, extractRule, getRule, nationKey } from '../src/lib/game/regras';
import { CLUBS, NATIONS, getTeam } from '../src/lib/game/teams';
import type { MatchState, MelhorTimeParty, PlayerProfile, Position, QuizParty } from '../src/lib/game/types';
import { MELHOR_TIME_MENU, RIVALS, parseMelhorTimeOptions } from '../src/lib/party/temas';
import { splitSpices, turboSeconds } from '../src/lib/party/temperos';
import { parsePartyStart } from '../src/lib/party/engine';
import { getCard } from '../src/lib/party/content/cards';

const player = (o: Partial<PlayerProfile> & { name: string }): PlayerProfile =>
  ({ exists: true, positions: ['ATA'], nationality: 'Brasil', birthDate: '1990-01-01', clubs: ['Flamengo'], heightCm: 180, peakValueEurM: 10, careerGoals: 100, ...o }) as PlayerProfile;
const check = (id: string, p: PlayerProfile, more: { pos?: Position; club?: string; mates?: Array<{ name: string; nation?: string; strength?: number }> } = {}) =>
  getRule(id)!.check({ profile: p, pos: more.pos ?? 'ATA', club: getTeam(more.club), mates: more.mates });

test('Regras: cada uma aceita e recusa o que promete; sem dado, vale', () => {
  assert.match(check('estrangeiro', player({ name: 'Zico' }), { club: 'flamengo' })!, /conterrâneo do clube \(Brasil\)/);
  assert.equal(check('estrangeiro', player({ name: 'Arrascaeta', nationality: 'Uruguai' }), { club: 'flamengo' }), null);
  assert.equal(check('conterraneo', player({ name: 'Zico' }), { club: 'flamengo' }), null);
  assert.match(check('conterraneo', player({ name: 'Messi', nationality: 'Argentina' }), { club: 'barcelona' })!, /Espanha/);
  assert.match(check('mundo', player({ name: 'Zico' }), { mates: [{ name: 'Pelé', nation: 'brasil' }] })!, /você já tem Pelé/);
  assert.match(check('iniciais', player({ name: 'Zidane' }), { mates: [{ name: 'Zico' }] })!, /começa com Z/);
  assert.match(check('rodado', player({ name: 'A', clubs: ['x', 'y'] }))!, /2 clubes/);
  assert.match(check('fiel', player({ name: 'A', clubs: ['a', 'b', 'c', 'd'] }))!, /4 clubes/);
  assert.match(check('alto', player({ name: 'A', heightCm: 170 }))!, /1,70 m; precisa de 1,85/);
  assert.equal(check('baixinho', player({ name: 'G', heightCm: 184 }), { pos: 'GOL' }), null, 'goleiro baixinho tem outro limite');
  assert.match(check('baixinho', player({ name: 'A', heightCm: 184 }))!, /limite é 1,75/);
  assert.match(check('veterano', player({ name: 'A', birthDate: '1999-02-02' }))!, /1999/);
  assert.match(check('geracao', player({ name: 'A', birthDate: '1985-02-02' }))!, /1985/);
  assert.match(check('teto', player({ name: 'A', peakValueEurM: 100 }), { mates: [{ name: 'B', strength: 90 }] })!, /só sobram 60/);
  assert.match(check('teto', player({ name: 'A', peakValueEurM: null }))!, /não tem valor/);
  for (const r of PICK_RULES.filter((x) => x.id !== 'teto')) {
    const blank = player({ name: 'A', nationality: null, birthDate: null, clubs: [], heightCm: null, peakValueEurM: null });
    assert.equal(check(r.id, blank, { club: 'flamengo', mates: [] }), null, `${r.id}: sem dado, vale`);
  }
});

test('Regras: país de todo clube gigante, apelidos sem choque e sorteio que cabe na rodada', () => {
  for (const c of CLUBS.filter((x) => x.tier <= 2)) assert.ok(clubCountry(c.id), `sem país: ${c.id}`);
  const known = new Set(NATIONS.map((n) => n.id));
  for (const c of CLUBS) if (clubCountry(c.id)) assert.ok(known.has(clubCountry(c.id)!.id));
  const words = PICK_RULES.flatMap((r) => r.words);
  assert.equal(new Set(words).size, words.length, 'apelido repetido');
  for (const r of PICK_RULES) for (const w of r.words) assert.deepEqual(extractRule(w), { rest: '', rule: r.id }, w);
  assert.equal(nationKey('Brasil'), 'brasil');
  let seed = 1;
  const rng = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 300; i++) {
    assert.ok(!getRule(drawRule(rng, { club: getTeam('ceara') }))!.needsClub, 'clube médio não sorteia regra de país');
    assert.ok(!['alto', 'baixinho'].includes(drawRule(rng, { club: getTeam('flamengo'), metric: 'heightCm' })));
    assert.ok(!getRule(drawRule(rng, {}))!.whole);
  }
});

test('Melhor Time: comandos dos temas; frase da conversa não abre', () => {
  assert.deepEqual(parseMelhorTimeOptions('sem conterraneo votacao'), { judge: 'votacao', rule: 'estrangeiro' });
  assert.deepEqual(parseMelhorTimeOptions('volta ao mundo premier dificil'), { hard: true, rule: 'mundo', source: 'eng' });
  assert.deepEqual(parseMelhorTimeOptions('classico das antigas'), { source: 'classico', rule: 'veterano' });
  assert.deepEqual(parseMelhorTimeOptions('selecoes'), { source: 'selecoes' });
  assert.deepEqual(parseMelhorTimeOptions('surpresa'), { rule: 'surpresa' });
  assert.equal(parseMelhorTimeOptions('do mundo hoje em casa'), null);
  assert.equal(parsePartyStart('jogar melhor time que o seu'), null);
  assert.deepEqual(parsePartyStart('iniciar melhor time surpresa'), { game: 'melhortime', rest: 'surpresa' });
  assert.deepEqual(parsePartyStart('abrir draft das antigas'), { game: 'draft', rest: 'veterano' });
  assert.equal(parsePartyStart('abrir draft de casa'), null);
  for (const [a, b] of RIVALS) assert.ok(getTeam(a) && getTeam(b), `${a} x ${b}`);
  assert.match(MELHOR_TIME_MENU, /sem conterraneo|sem conterrâneo/i);
  assert.equal(parseModeChoice('1 sem conterraneo', () => 0)?.twists.rule, 'estrangeiro');
  assert.equal(parseModeChoice('aleatorio maluco', () => 0)?.twists.rule, 'surpresa');
  assert.equal(parseModeChoice('rodados', () => 0)?.mode.id, 'rodados', 'o nome do tema vem antes da regra');
  assert.equal(parseModeChoice('surpresa', () => 0)?.random, true);
  assert.equal(parseModeChoice('17', () => 0)?.twists.rule, undefined);
});

const everywhere = (over: (name: string) => Partial<PlayerProfile>) => async (name: string) =>
  player({ name, positions: ['GOL', 'DEF', 'MEI', 'ATA'], clubs: CLUBS.map((c) => c.name), ...over(name) });

test('Melhor Time sem conterrâneo: sorteia gigante, recusa quem é da casa e aceita o gringo', async () => {
  const m = await new Mundo('2026-12-22T15:00:00Z', '1@g.us', { lookup: everywhere((n) => ({ nationality: n.startsWith('Gringo') ? 'Camarões' : 'Brasil' })) }).active();
  assert.match(await m.say('ana', 'iniciar melhor time sem conterrâneo'), /Tema: \*sem conterrâneo\*/);
  const open = await m.say('beto', 'aceitar');
  assert.match(open, /Sem conterrâneo\*: não vale jogador do mesmo país[\s\S]*Regra: \*não pode ser do país do clube/);
  const s = (await m.store.getActiveMatch(m.group))!.state as MelhorTimeParty;
  assert.ok(s.clubs.every((c) => getTeam(c)!.tier === 1));
  // Rodada em clube brasileiro: brasileiro não vale.
  s.clubs[0] = 'flamengo';
  const match = (await m.store.getActiveMatch(m.group))!;
  (match.state as MelhorTimeParty).clubs[0] = 'flamengo';
  await m.store.saveMatch(match);
  assert.match(await m.say('ana', 'atacante Pelé da Silva'), /❌.*conterrâneo do clube \(Brasil\)/);
  assert.match(await m.say('ana', 'atacante Gringo Um'), /✅ \*Ana\*: Gringo Um/);
});

test('Melhor Time: clássico dá um rival para cada lado; seleções e troca de tema na sala', async () => {
  const m = await new Mundo('2026-12-22T15:00:00Z', '1@g.us', { lookup: everywhere(() => ({})) }).active();
  await m.say('ana', 'iniciar melhor time');
  assert.match(await m.say('ana', 'clássico'), /Tema: \*clássico\*/);
  const open = await m.say('beto', 'aceitar');
  assert.match(open, /⚔️ \*Clássico: .+ x .+\*\. Ana monta o/);
  const s = (await m.store.getActiveMatch(m.group))!.state as MelhorTimeParty;
  assert.equal(s.rivals?.length, 2);
  const nameA = getTeam(s.rivals![0])!.name;
  const nameB = getTeam(s.rivals![1])!.name;
  assert.ok(open.includes(`Clube: ${nameA}`));
  assert.ok((await m.say('ana', 'atacante Fulano Um')).includes(`Clube: ${nameB}`));
  await m.say('ana', 'encerrar');
  await m.say('ana', 'iniciar melhor time seleções');
  assert.match(await m.say('beto', 'aceitar'), /6 seleções sorteadas[\s\S]*Seleção: /);
});

test('Melhor Time: volta ao mundo e surpresa seguem o time de cada um', async () => {
  const m = await new Mundo('2026-12-22T15:00:00Z', '1@g.us', { lookup: everywhere((n) => ({ nationality: n.startsWith('Hermano') ? 'Argentina' : 'Brasil' })) }).active();
  await m.say('ana', 'iniciar melhor time volta ao mundo');
  await m.say('beto', 'aceitar');
  assert.match(await m.say('ana', 'atacante Bola Um'), /✅/);
  assert.match(await m.say('beto', 'atacante Bola Dois'), /✅/, 'o país repetido só conta no próprio time');
  assert.match(await m.say('beto', 'goleiro Bola Tres'), /você já tem Bola Dois de lá/);
  assert.match(await m.say('beto', 'goleiro Hermano Quatro'), /✅/);
  await m.say('ana', 'encerrar');
  await m.say('ana', 'iniciar melhor time surpresa');
  await m.say('beto', 'aceitar');
  const s = (await m.store.getActiveMatch(m.group))!.state as MelhorTimeParty;
  assert.equal(s.rules?.length, 6);
  assert.equal(new Set(s.rules).size, 6, 'uma regra diferente por rodada');
});

test('Duelo e Escalação: regra extra gasta tentativa e aparece no pedido', async () => {
  const m = await new Mundo('2026-12-22T15:00:00Z', '1@g.us', { lookup: everywhere((n) => ({ birthDate: n.startsWith('Vovo') ? '1960-01-01' : '2001-01-01' })) }).active();
  await m.say('ana', 'iniciar');
  await m.say('beto', 'aceitar');
  assert.match(await m.say('ana', '1 das antigas'), /das antigas\)[\s\S]*Regra: \*nascido até 1980\*/);
  assert.match(await m.say('ana', 'Menino Novo'), /Regra \*Das antigas\*: \*Menino Novo\* nasceu em 2001\. Tentativa 1\/3/);
  assert.match(await m.say('ana', 'Vovo Garoto'), /✅ \*Vovo Garoto\*/);
  await m.say('ana', 'cancelar');
  assert.match(await m.say('ana', 'abrir sala 1 maluco'), /uma regra por rodada/);
  await m.say('beto', 'entrar');
  assert.match(await m.say('ana', 'começar'), /Regra: \*/);
  const s = (await m.store.getActiveMatch(m.group))!.state as unknown as MatchState;
  assert.ok(s.restrictions.every((r) => r.rule));
});

test('Draft: regra extra em cada rodada', async () => {
  const m = await new Mundo('2026-12-22T15:00:00Z', '1@g.us', { lookup: everywhere(() => ({ nationality: null, clubs: ['a'] })) }).active();
  await m.say('ana', 'abrir draft surpresa');
  await m.say('beto', 'entrar');
  assert.match(await m.say('ana', 'começar'), /📌 Regra: \*/);
});

test('Temperos: comandos, tempo pela metade, virada em dobro e placar secreto', async () => {
  assert.deepEqual(splitSpices('abrir quem e turbo virada'), { rest: 'abrir quem e', spices: ['virada', 'turbo'] });
  assert.deepEqual(parsePartyStart('abrir emoji futebol placar secreto'), { game: 'emoji', rest: 'futebol', spices: ['secreto'] });
  assert.equal(parsePartyStart('abrir impostor turbo')?.spices, undefined, 'o Impostor já tem o próprio turbo');
  assert.equal(parsePartyStart('abrir stop turbo'), null);
  assert.equal(turboSeconds(40), 20);

  const m = await new Mundo('2026-12-22T15:00:00Z').active();
  assert.match(await m.say('ana', 'abrir relâmpago turbo virada placar secreto'), /⚡ \*Turbo\*[\s\S]*🔥 \*Virada\*[\s\S]*🙈 \*Placar secreto\*|🙈[\s\S]*🔥[\s\S]*⚡/);
  await m.say('beto', 'entrar');
  const start = await m.raw('ana', 'começar');
  assert.equal(start.find((o) => o.type === 'schedule' && 'delaySeconds' in o && o.delaySeconds)?.type, 'schedule');
  assert.ok(start.some((o) => o.type === 'schedule' && o.delaySeconds === 21), 'relâmpago de 40 s vira 20 s');
  assert.match(await m.say('ana', 'placar'), /secreto/);
  let all = '';
  let doubles = 0;
  for (let r = 0; r < 10; r++) {
    const s = (await m.store.getActiveMatch(m.group))!.state as QuizParty;
    assert.equal(s.round, r);
    const before = s.players[0].score;
    const out = await m.say('ana', getCard(s.order[r])!.answer);
    all += `${out}\n`;
    const now = (await m.store.getActiveMatch(m.group))?.state as QuizParty | undefined;
    if (now) {
      const gain = now.players[0].score - before;
      assert.equal(gain, r >= 8 ? 200 : 100, `rodada ${r + 1}`);
      if (gain === 200) doubles += 1;
    }
  }
  assert.equal(doubles, 1, 'a 9ª rodada; a 10ª termina o jogo');
  assert.match(all, /Rodada da virada/);
  assert.match(all, /\*Ana\* venceu com 1200 pontos/, '8 × 100 + 2 × 200, já no placar final');
  assert.ok(!/Placar após/.test(all));
});
