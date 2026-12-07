import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { normalize } from '../src/lib/game/text';
import type { BatataParty, CampeonatoParty, Outgoing, TelefoneParty } from '../src/lib/game/types';
import type { PlayerProfile } from '../src/lib/game/types';
import { getMode } from '../src/lib/game/modes';
import { getTeam } from '../src/lib/game/teams';
import { CAMPEONATO_WIN, campeonatoTable, classicoOf, matchScore, roundRobin } from '../src/lib/party/campeonato';
import { getImpostorSecret } from '../src/lib/party/content/impostor';
import { roleJid } from '../src/lib/party/telefone';
import { renderImage } from '../src/lib/images/render';
import { imageMime } from '../src/lib/whatsapp';
import { BATATA_SURVIVOR_BONUS, lettersFor } from '../src/lib/party/batata';
import { STOP_CATEGORIES, getStopCategory, type StopCategory } from '../src/lib/party/content/stop';
import { parsePartyStart } from '../src/lib/party/engine';
import { MemoryStore } from '../src/lib/store/memory';
import { asText } from './helpers';
import { TOP100_LISTS, getTop100, listOfDay } from '../src/lib/party/content/top100';
import { TOP100_R24 } from '../src/lib/party/content/top100-r24';
import { matchTop100 } from '../src/lib/party/top100';

// ---------------------------------------------------------------- Top 100: listas novas

test('Top 100: 5 listas novas, completas e no rodízio', () => {
  assert.equal(TOP100_R24.length, 5);
  assert.ok(TOP100_LISTS.length >= 17);
  for (const l of TOP100_R24) {
    assert.ok(getTop100(l.id), `fora do rodízio: ${l.id}`);
    assert.deepEqual(
      l.items.map((it) => it.rank),
      Array.from({ length: 100 }, (_, i) => i + 1),
      `ranks de ${l.id}`,
    );
    assert.ok(l.source.length > 10 && l.title.length > 10);
    for (const it of l.items) assert.ok(it.name.trim() && it.detail, `${l.id}: ${it.rank}`);
  }
  // A partir de 08/12 as novas abrem o rodízio, e dois dias seguidos não repetem assunto.
  assert.equal(listOfDay(new Date('2026-12-08T15:00:00Z')).id, 'afi-100-filmes');
  const ids = Array.from({ length: TOP100_LISTS.length }, (_, d) => listOfDay(new Date(Date.parse('2026-12-08T15:00:00Z') + d * 86_400_000)).id);
  assert.equal(new Set(ids).size, TOP100_LISTS.length, 'o rodízio passa por todas as listas');
  // Nenhum filme de 2026 na bilheteria (ainda em cartaz).
  const bil = getTop100('bilheteria-filmes-br')!;
  assert.ok(bil.items.every((it) => Number(it.detail!.slice(0, 4)) <= 2025));
  assert.ok(!bil.items.some((it) => normalize(it.name) === normalize('Minha Melhor Amiga')));
});

test('Top 100: título curto, nome original e homônimos', () => {
  const afi = getTop100('afi-100-filmes')!;
  const rankOf = (id: string, guess: string) => matchTop100(getTop100(id)!, guess).map((i) => getTop100(id)!.items[i].rank);
  assert.deepEqual(rankOf('afi-100-filmes', 'Pulp Fiction'), [94]);
  assert.deepEqual(rankOf('afi-100-filmes', 'the godfather'), [2]);
  assert.deepEqual(rankOf('afi-100-filmes', 'poderoso chefao'), [2]);
  assert.deepEqual(rankOf('afi-100-filmes', 'Star Wars'), [13]);
  assert.deepEqual(rankOf('afi-100-filmes', 'E o vento levou'), [6]);
  assert.equal(afi.items[0].name, 'Cidadão Kane');
  assert.deepEqual(rankOf('bilheteria-filmes-br', 'tropa de elite 2'), [3]);
  assert.deepEqual(rankOf('bilheteria-filmes-br', 'Minha mãe é uma peça 3'), [4]);
  assert.deepEqual(rankOf('abraccine-100-filmes', 'pixote'), [12]);
  assert.deepEqual(rankOf('rs-100-discos-br', 'Tropicália'), [2]);
  assert.deepEqual(rankOf('pokemon-101-200', 'mr mime'), [22]);
  assert.deepEqual(rankOf('pokemon-101-200', 'Misdreavus'), [100]);
  // Dois discos chamados "Cartola": o ano desempata; só "Cartola" dá o mais bem colocado que falta.
  assert.deepEqual(rankOf('rs-100-discos-br', 'Cartola'), [8, 52]);
  assert.deepEqual(rankOf('rs-100-discos-br', 'Cartola 1974'), [52]);
  assert.deepEqual(rankOf('afi-100-filmes', 'MASH'), [54]);
});

test('Top 100: no jogo, o palpite "Cartola" dá o 8º e depois o 52º', async () => {
  const G = 't100r24@g.us';
  const store = new MemoryStore();
  let id = 0;
  const deps = { store, lookup: async () => null, rng: () => 0, now: () => new Date('2026-12-10T15:00:00Z') };
  const say = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  assert.equal(listOfDay(deps.now()).id, 'rs-100-discos-br', '10/12: o dia dos discos');
  await say('Ana', 'ativar jogos');
  await say('Ana', 'top 100');
  await say('Ana', 'começar');
  assert.match(asText(await say('Ana', 'Cartola')), /8º · \*Cartola \(1976\)\*/);
  assert.match(asText(await say('Bia', 'cartola')), /52º · \*Cartola \(1974\)\*/);
  assert.match(asText(await say('Ana', 'Cartola')), /já foi/);
});

// ---------------------------------------------------------------- Batata Quente

function setup(G: string, rng: () => number = () => 0) {
  const store = new MemoryStore();
  let id = 0;
  const deps = { store, lookup: async () => null, rng, now: () => new Date('2026-12-07T12:00:00Z') };
  const say = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const tick = () => handleTick(G, null, deps, true);
  const state = async <T>() => (await store.getActiveMatch(G))!.state as T;
  return { store, say, tick, state };
}

/** n-ésima resposta certa (sem IA) para a categoria e a letra. */
function validWord(cat: StopCategory, letter: string, n: number): string {
  if (cat.kind === 'name') return `${letter}${['ilson', 'aura', 'elia', 'ivo'][n]}`;
  const words = (cat.words ?? []).filter((w) => normalize(w).startsWith(letter.toLowerCase()) && !/[?\n]/.test(w) && w.split(' ').length <= 4 && w.length <= 40);
  return words[n];
}

test('Batata Quente: comandos e letras boas para cada categoria', () => {
  for (const [cmd, rest] of [
    ['abrir batata quente', ''],
    ['jogar batata quente', ''],
    ['abrir a batata', ''],
    ['abrir batata quente futebol', 'futebol'],
    ['abrir batata quente geral', 'geral'],
  ]) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'batata', rest }, cmd);
  for (const c of STOP_CATEGORIES) {
    if (c.kind !== 'list') continue;
    for (const l of lettersFor(c)) {
      const n = (c.words ?? []).filter((w) => normalize(w).startsWith(l.toLowerCase())).length;
      assert.ok(n >= 6, `${c.id} com ${l}: só ${n} palavras`);
    }
  }
});

test('Batata Quente: a batata pula com resposta certa, estoura no pavio e o último de pé leva o bônus', async () => {
  const t = setup('batata@g.us');
  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir batata quente geral')), /Sala aberta: Batata Quente[\s\S]*sem futebol/i);
  assert.match(asText(await t.say('Ana', 'regras')), /pavio é secreto/);
  await t.say('Bia', 'entrar');
  assert.match(asText(await t.say('Ana', 'começar')), /Precisa de pelo menos 3/);
  await t.say('Caio', 'entrar');
  const start = asText(await t.say('Ana', 'começar'));
  let s = await t.state<BatataParty>();
  const cat = getStopCategory(s.cats[0])!;
  const letter = s.letters[0];
  assert.ok(!cat.futebol, 'geral: sem categoria de futebol');
  assert.match(start, new RegExp(`Batata 1/12\\*: \\*${cat.label} com ${letter}\\*[\\s\\S]*Está com \\*Ana\\*[\\s\\S]*\\[timer:26s\\]`));
  assert.deepEqual(s.lives, { 'Ana@s': 2, 'Bia@s': 2, 'Caio@s': 2 });

  // Quem não está com a batata é ignorado; letra errada fica com a batata.
  const w0 = validWord(cat, letter, 0);
  const w1 = validWord(cat, letter, 1);
  assert.equal(asText(await t.say('Bia', w0)), '');
  assert.equal(asText(await t.say('Ana', 'Xilofone')), '[react:❌]');
  assert.equal(asText(await t.say('Ana', 'O que eu mando?')), '', 'pergunta é conversa');
  assert.match(asText(await t.say('Ana', w0)), /✅[\s\S]*\*Ana\* passou para \*Bia\*/);
  // Repetida na mesma batata: continua com quem está.
  assert.equal(asText(await t.say('Bia', w0)), '[react:🔁]');
  assert.match(asText(await t.say('Bia', w1)), /\*Bia\* passou para \*Caio\*/, 'não volta direto para quem passou');
  s = await t.state<BatataParty>();
  assert.equal(s.holder, 'Caio@s');
  assert.equal(s.chain.length, 2);

  // O pavio acaba: estoura na mão do Caio e a próxima batata começa com ele.
  const boom = await t.tick();
  assert.match(asText(boom), /BUM!\* Estourou na mão de \*Caio\*: perdeu 1 vida \(resta 1\)[\s\S]*Batata 2\/12[\s\S]*Está com \*Caio\*/);
  const img = boom.find((o) => o.type === 'image');
  assert.ok(img && img.type === 'image' && img.image.kind === 'textBoard');
  assert.equal(imageMime(await renderImage(img.image)).mimetype, 'image/png');
  assert.match(asText(await t.tick()), /Caio\*: eliminado![\s\S]*Batata 3\/12[\s\S]*Está com \*Ana\*/);
  // Eliminado não recebe a batata.
  s = await t.state<BatataParty>();
  assert.equal(s.lives['Caio@s'], 0);
  await t.tick();
  const end = asText(await t.tick());
  assert.match(end, new RegExp(`Só sobrou \\*Bia\\* de pé![\\s\\S]*Sobreviveu: \\*Bia\\* \\(\\+${BATATA_SURVIVOR_BONUS}\\)[\\s\\S]*Bia\\* venceu com 6 pontos`));
  assert.equal(await t.store.getActiveMatch('batata@g.us'), null, 'a partida acabou');
});

// ---------------------------------------------------------------- Telefone sem Fio

test('Telefone sem Fio: trios, emissor → ponte → receptor no privado, corrente no grupo', async () => {
  for (const [cmd, rest] of [
    ['abrir telefone sem fio', ''],
    ['jogar telefone', ''],
    ['abrir telefone sem fio filmes', 'filmes'],
    ['abrir o telefone sem fio de capitais', 'capitais'],
  ]) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'telefone', rest }, cmd);

  const G = 'telefone@g.us';
  const t = setup(G);
  let id = 0;
  const pv = (who: string, text: string) => handleMessage({ id: `p${++id}`, groupJid: `${who}@s`, senderJid: `${who}@s`, senderName: who, text, private: true }, { store: t.store, lookup: async () => null, rng: () => 0, now: () => new Date('2026-12-07T12:00:00Z') });
  const dms = (out: Outgoing[]) => out.filter((o): o is Extract<Outgoing, { type: 'dm' }> => o.type === 'dm');
  const timer = (out: Outgoing[]) => out.find((o): o is Extract<Outgoing, { type: 'schedule' }> => o.type === 'schedule');

  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir telefone sem fio xyzw')), /Não achei o tema "xyzw"/);
  assert.match(asText(await t.say('Ana', 'abrir telefone sem fio filmes')), /Sala aberta: Telefone sem Fio[\s\S]*Tema: \*filme\*[\s\S]*trios/);
  assert.match(asText(await t.say('Ana', 'regras')), /Ponte\*: só vê as palavras do emissor/);
  for (const p of ['Bia', 'Caio', 'Duda', 'Edu']) await t.say(p, 'entrar');
  assert.match(asText(await t.say('Ana', 'começar')), /em trios: são 5 na sala\. Mais 1 pessoa/);
  await t.say('Fê', 'entrar');
  const start = await t.say('Ana', 'começar');
  let s = await t.state<TelefoneParty>();
  assert.equal(s.trios.length, 2);
  assert.ok(s.trios.every((x) => x.length === 3));
  const secret = getImpostorSecret(s.secrets[0])!;
  assert.equal(secret.theme, 'filme');
  const name = (jid: string) => jid.replace('@s', '');
  const [e1, p1, r1] = (['emissor', 'ponte', 'receptor'] as const).map((r) => name(roleJid(s, 0, r)));
  const [e2, p2, r2] = (['emissor', 'ponte', 'receptor'] as const).map((r) => name(roleJid(s, 1, r)));
  assert.match(asText(start), /\[img:textBoard\][\s\S]*Telefone sem Fio\* valendo![\s\S]*Rodada 1\/6[\s\S]*Etapa 1[\s\S]*\[timer:46s\]/);
  const first = dms(start);
  assert.deepEqual(first.map((d) => d.to).sort(), [`${e1}@s`, `${e2}@s`].sort(), 'só os emissores recebem o segredo');
  for (const d of first) assert.ok(d.text.includes(`O segredo é *${secret.name}*`));

  // No grupo: quem está na vez leva aviso (uma vez); o resto é ignorado.
  assert.match(asText(await t.say(e1, 'é um filme')), /responda no \*privado do bot\*/);
  assert.equal(asText(await t.say(e1, 'kkk')), '');
  assert.equal(asText(await t.say(p1, 'oi')), '');
  // No privado: o nome é barrado (ninguém vê), mais de 3 palavras não vale.
  assert.match(asText(await pv(e1, secret.name)), /entrega o segredo/);
  assert.match(asText(await pv(e1, 'um dois tres quatro')), /no máximo \*3 palavras\*/);
  const e1Out = await pv(e1, 'clássico, antigo; famoso');
  assert.match(asText(e1Out), /Anotado: \*clássico · antigo · famoso\*/);
  assert.equal(timer(e1Out), undefined, 'falta o outro emissor');
  assert.match(asText(await pv(p1, 'oi')), /Espere: quando for a sua vez/);
  const e2Out = await pv(e2, 'cinema');
  const early = timer(e2Out);
  assert.ok(early && early.groupJid === G, 'todos os emissores mandaram: o grupo avança na hora');

  // Etapa 2: as pontes veem só as palavras do emissor (nunca o segredo).
  const step2 = await t.tick();
  assert.match(asText(step2), /Etapa 2: as \*pontes\*/);
  const pontes = dms(step2);
  assert.deepEqual(pontes.map((d) => d.to).sort(), [`${p1}@s`, `${p2}@s`].sort());
  const toP1 = pontes.find((d) => d.to === `${p1}@s`)!;
  assert.match(toP1.text, /mandou: \*clássico · antigo · famoso\*/);
  assert.ok(!toP1.text.includes(secret.name), 'a ponte não vê o segredo');
  assert.match(asText(await pv(p1, 'famosos')), /o emissor já disse/, 'plural da palavra do emissor também não vale');
  assert.match(asText(await pv(p1, 'pipoca, Oscar')), /Anotado/);

  // A ponte do trio 2 não mandou: o receptor dele fica de fora.
  const step3 = await t.tick();
  assert.match(asText(step3), /Etapa 3: os \*receptores\*/);
  const rec = dms(step3);
  const toR1 = rec.find((d) => d.to === `${r1}@s`)!;
  assert.match(toR1.text, /mandou: \*pipoca · Oscar\*/);
  assert.ok(!toR1.text.includes('clássico'), 'o receptor só vê as palavras da ponte');
  assert.match(rec.find((d) => d.to === `${r2}@s`)!.text, /fica de fora nesta rodada/);
  const guess = await pv(r1, secret.name);
  assert.match(asText(guess), /Anotado/);
  assert.ok(timer(guess), 'o único receptor da etapa chutou: fecha a rodada');

  const reveal = await t.tick();
  const text = asText(reveal);
  assert.match(text, new RegExp(`Era \\*${secret.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\*! Acertou: \\*trio 1\\*`));
  assert.match(text, /O mais rápido foi o trio 1 \(\+1\)/);
  assert.match(text, /Rodada 2\/6/, 'a próxima rodada abre (pausa desligada nos testes)');
  const img = reveal.find((o) => o.type === 'image');
  assert.ok(img && img.type === 'image' && img.image.kind === 'textBoard');
  assert.equal(imageMime(await renderImage(img.image)).mimetype, 'image/png');
  s = await t.state<TelefoneParty>();
  assert.deepEqual(s.points[0], [4, 0]);
  for (const jid of s.trios[0]) assert.equal(s.players.find((p) => p.jid === jid)!.score, 4);
  assert.equal(s.players.find((p) => p.jid === `${p2}@s`)!.missed, 1);
  // Os papéis giram: quem foi emissor agora é receptor.
  assert.equal(roleJid(s, 0, 'receptor'), `${e1}@s`);
  assert.equal(roleJid(s, 0, 'emissor'), `${p1}@s`);
});

// ---------------------------------------------------------------- Brasileirão do Grupo

test('Brasileirão do Grupo: comandos, tabela todos contra todos e placar pelo tema', () => {
  for (const [cmd, rest] of [
    ['abrir brasileirão', ''],
    ['abrir brasileirao do grupo', ''],
    ['jogar campeonato', ''],
    ['abrir brasileirão ida e volta', 'ida e volta'],
    ['abrir campeonato turno e returno', 'ida e volta'],
  ]) assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'campeonato', rest }, cmd);
  assert.equal(parsePartyStart(normalize('brasileirão')), null, '"brasileirão" sozinho continua sendo o simulador');

  for (let n = 3; n <= 8; n++) {
    const jids = Array.from({ length: n }, (_, i) => `p${i}`);
    for (const idaVolta of [false, true]) {
      const { fixtures, byes } = roundRobin(jids, idaVolta);
      const turns = idaVolta ? 2 : 1;
      assert.equal(fixtures.length, (n % 2 ? n : n - 1) * turns, `rodadas com ${n}`);
      const pairs = new Map<string, number>();
      const homes = new Map<string, number>();
      fixtures.forEach((games, r) => {
        const inRound = games.flat();
        assert.equal(new Set(inRound).size, inRound.length, `ninguém joga 2 vezes na rodada (${n}, ${r})`);
        assert.equal(inRound.length + (byes[r] ? 1 : 0), n);
        for (const [h, a] of games) {
          const key = [h, a].sort().join('-');
          pairs.set(key, (pairs.get(key) ?? 0) + 1);
          homes.set(`${h}>${a}`, (homes.get(`${h}>${a}`) ?? 0) + 1);
        }
      });
      assert.equal(pairs.size, (n * (n - 1)) / 2, 'todos contra todos');
      assert.ok([...pairs.values()].every((c) => c === turns));
      if (idaVolta) assert.ok([...homes.values()].every((c) => c === 1), 'no returno o mando inverte');
      if (n % 2) for (const j of jids) assert.equal(byes.filter((b) => b === j).length, turns, `folga de ${j}`);
    }
  }

  const gols = getMode('artilheiros')!;
  assert.equal(gols.direction, 'high');
  assert.deepEqual(matchScore(gols, 300, 100), [3, 0], 'atropelo');
  assert.deepEqual(matchScore(gols, 100, 80), [2, 1], 'normal');
  assert.deepEqual(matchScore(gols, 99, 100), [0, 1], 'por um triz, fora de casa');
  assert.deepEqual(matchScore(gols, 100, 100), [1, 1]);
  assert.deepEqual(matchScore(gols, null, null), [0, 0]);
  assert.deepEqual(matchScore(gols, null, 5), [0, 2], 'W.O.');
  assert.equal(classicoOf('gremio', 'internacional'), 'Gre-Nal');
  assert.equal(classicoOf('gremio', 'flamengo'), null);
});

function clubLookup(values: Record<string, number>) {
  return async (raw: string, ctx?: { teamId?: string }): Promise<PlayerProfile | null> => {
    const name = raw.trim();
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

test('Brasileirão do Grupo: clubes do BR, folga, W.O., 0x0, empate, tabela e campeão', async () => {
  const G = 'campeonato@g.us';
  const store = new MemoryStore();
  let id = 0;
  const deps = { store, lookup: clubLookup({ Alto: 90, Igual: 50 }), rng: () => 0, now: () => new Date('2026-12-07T12:00:00Z') };
  const say = (who: string, text: string): Promise<Outgoing[]> => handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const tick = () => handleTick(G, null, deps, true);
  const state = async () => (await store.getActiveMatch(G))!.state as CampeonatoParty;
  const who = (jid: string) => jid.replace('@s', '');

  await say('Ana', 'ativar jogos');
  assert.match(asText(await say('Ana', 'abrir brasileirão')), /Sala aberta: Brasileirão do Grupo[\s\S]*Turno único/);
  assert.match(asText(await say('Ana', 'regras')), /Clássico\* \(Fla-Flu, Gre-Nal\.\.\.\) vale o dobro/);
  await say('Bia', 'entrar');
  await say('Caio', 'entrar');
  const start = asText(await say('Ana', 'começar'));
  let s = await state();
  assert.equal(s.totalRounds, 3, '3 clubes: 3 rodadas, um folga em cada');
  const br = ['flamengo', 'palmeiras', 'corinthians', 'sao-paulo', 'santos', 'gremio', 'internacional', 'atletico-mg', 'cruzeiro', 'vasco', 'fluminense', 'botafogo', 'athletico-pr', 'bahia', 'vitoria', 'sport', 'ceara', 'fortaleza', 'goias', 'coritiba', 'bragantino', 'america-mg'];
  assert.ok(Object.values(s.clubs).every((c) => br.includes(c)), 'só clubes grandes e médios do Brasil');
  assert.match(start, /Brasileirão do Grupo\* valendo![\s\S]*Rodada 1\/3[\s\S]*Folga:[\s\S]*\[timer:76s\]/);

  // Rodada 1: o mandante joga, o visitante não manda: W.O. 2x0. Quem folga é ignorado.
  let [[h, a]] = s.fixtures[0];
  assert.equal(asText(await say(who(s.byes[0]!), 'Alto')), '', 'quem folga não joga');
  assert.match(asText(await say(who(h), 'Fora do Clube')), /Tentativa 1\/3/);
  assert.equal(asText(await say(who(h), 'Alto')), '[react:✅]');
  let out = asText(await tick());
  assert.match(out, new RegExp(`Resultados da rodada 1:\\n[^\\n]+ 2 x 0 `));
  assert.match(out, /Classificação\*\n🟢 1º/);
  assert.match(out, /Rodada 2\/3/);
  const mult = (x: string, y: string) => (classicoOf(s.clubs[x], s.clubs[y]) ? 2 : 1);
  const firstWin = CAMPEONATO_WIN * mult(h, a);

  // Rodada 2: ninguém joga: 0x0 (empate vale 1, ou 2 no clássico). Jogador repetido não vale.
  s = await state();
  [[h, a]] = s.fixtures[1];
  out = asText(await tick());
  assert.match(out, /Resultados da rodada 2:\n[^\n]+ 0 x 0 /);

  // Rodada 3: valores iguais: 1x1. O mesmo jogador não vale duas vezes para a mesma pessoa.
  s = await state();
  const [h3, a3] = s.fixtures[2][0];
  const repeat = s.picks[h3].some((p) => p?.name === 'Alto');
  if (repeat) assert.match(asText(await say(who(h3), 'Alto')), /já usou \*Alto\* neste campeonato/);
  await say(who(h3), 'Igual');
  const last = asText(await say(who(a3), 'Igual'));
  assert.match(last, /Resultados da rodada 3:\n[^\n]+ 1 x 1 /);
  assert.match(last, /é o campeão do Brasileirão do Grupo!/);
  assert.match(last, /Melhor ataque:[\s\S]*Lanterna:/);
  assert.equal(await store.getActiveMatch(G), null);
  // A pontuação dos jogos bate com a tabela.
  const final = campeonatoTable({ ...s, results: [[[2, 0]], [[0, 0]], [[1, 1]]] } as CampeonatoParty);
  assert.equal(final.reduce((sum, r) => sum + r.j, 0), 6, '3 jogos, 2 clubes em cada');
  assert.ok(final[0].pts >= firstWin);
});

// ---------------------------------------------------------------- Conteúdo sem futebol

test('Conteúdo sem futebol: metas do plano 45.7 batidas, sem 2026 e no jogo', async () => {
  const { EMOJI_CARDS, RELAMPAGO_CARDS } = await import('../src/lib/party/content/cards');
  const { FACTS } = await import('../src/lib/party/content/fato');
  const { TIMELINE } = await import('../src/lib/party/content/linha');
  const { CHUTE_QUESTIONS } = await import('../src/lib/party/content/chute');
  const { INTRUSO_SETS } = await import('../src/lib/party/content/intruso');
  const { SURVIVOR_LISTS } = await import('../src/lib/party/content/sobrevivente');
  const { CONEXOES } = await import('../src/lib/party/content/conexoes');
  const { WHOIS } = await import('../src/lib/party/content/whois');
  const { TOP10_LISTS } = await import('../src/lib/party/top10-lists');
  const r24 = await import('../src/lib/party/content/rodada24');
  const geral = <T extends { category?: string }>(xs: T[]) => xs.filter((x) => (x.category ?? 'futebol') !== 'futebol').length;
  const metas: Array<[string, number, number]> = [
    ['Quiz Relâmpago', geral(RELAMPAGO_CARDS), 237],
    ['Fato ou Fake', geral(FACTS), 182],
    ['Linha do Tempo', geral(TIMELINE), 227],
    ['Emoji', geral(EMOJI_CARDS), 168],
    ['Chute Certo', geral(CHUTE_QUESTIONS), 161],
    ['Intruso', geral(INTRUSO_SETS), 124],
    ['Sobrevivente', geral(SURVIVOR_LISTS), 81],
    ['Conexões', geral(CONEXOES), 52],
    ['Quem É', geral(WHOIS), 98],
    ['Top 10', geral(TOP10_LISTS), 72],
  ];
  for (const [jogo, hoje, meta] of metas) assert.ok(hoje >= meta, `${jogo}: ${hoje} < ${meta}`);
  // O lote todo é fora do futebol e não usa fato de 2026 que ainda pode mudar.
  const lote = [
    ...r24.RELAMPAGO_R24, ...r24.EMOJI_R24, ...r24.FACTS_R24, ...r24.TIMELINE_R24, ...r24.CHUTE_R24,
    ...r24.INTRUSO_R24, ...r24.SURVIVOR_R24, ...r24.CONEXOES_R24, ...r24.WHOIS_R24, ...r24.TOP10_R24,
  ];
  for (const x of lote) assert.notEqual(x.category ?? 'futebol', 'futebol', x.id);
  for (const ev of r24.TIMELINE_R24) assert.ok(ev.year <= 2025, ev.id);
  for (const x of [...r24.RELAMPAGO_R24, ...r24.FACTS_R24, ...r24.CHUTE_R24]) {
    const txt = 'prompt' in x ? x.prompt : x.text;
    assert.ok(!/2026/.test(txt), `${x.id}: fala de 2026`);
  }
  // Os ditados longos passam do limite de 40 letras do jogo: o começo tem de valer.
  for (const card of r24.EMOJI_R24) {
    const forms = [card.answer, ...(card.aliases ?? [])];
    assert.ok(forms.some((f) => f.length <= 40), `${card.id}: nenhuma forma cabe em 40 letras`);
  }
  // Top 10: os nomes cabem num palpite (até 5 palavras) ou têm apelido curto.
  for (const l of r24.TOP10_R24) {
    for (const item of l.items) {
      const forms = [item.name, ...(item.aliases ?? [])];
      assert.ok(forms.some((f) => normalize(f).split(' ').length <= 5 && f.length <= 40), `${l.id}: ${item.name}`);
    }
  }
});
