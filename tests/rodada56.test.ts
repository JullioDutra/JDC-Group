import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { NEWS, NEWS_LINE_MAX } from '../src/lib/game/novidades';
import { normalize } from '../src/lib/game/text';
import type { BingoParty, Outgoing, PiorTimeParty, RaraParty } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import { BINGO_BALLS, BINGO_CELLS, BINGO_DECK, BINGO_LINES, buildBingo, cellName, parseCell, simulateLine } from '../src/lib/party/bingo';
import { shuffle } from '../src/lib/party/common';
import { parsePartyStart } from '../src/lib/party/engine';
import { criterionLabel, parseCriterion } from '../src/lib/party/gridCriteria';
import { PIOR_ROTATION, addDays, piorClubOfDay, pruneSwaps, swapPiorDay, unswapPiorDay } from '../src/lib/party/piortime';
import { resetPiorPreviewCache, splitDay } from '../src/lib/party/piortime-admin';
import { RARA_POINTS, RARA_TRIES, raraApply, raraCell } from '../src/lib/party/rara';
import { MemoryStore } from '../src/lib/store/memory';
import { CRAQUES } from './craques-fixture';
import { asText } from './helpers';

// Plano 56: Bingo de Craques e Grade Rara (grade para o grupo todo) + troca do clube do dia no Pior Time.

const G = 'grade@g.us';
const ADMIN = 'Ana@s';

function setup(start = '2026-12-11T22:00:00Z') {
  resetPiorPreviewCache();
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse(start);
  let seed = 7;
  const deps = {
    store,
    lookup: async () => null,
    rng: () => ((seed = (seed * 9301 + 49297) % 233280) / 233280),
    now: () => new Date(clock),
    canManageGroup: (jid: string) => jid === ADMIN,
    admins: ['5521988887777'],
  };
  const say = (who: string, text: string, extra: Record<string, unknown> = {}): Promise<Outgoing[]> =>
    handleMessage({ id: `m${++id}`, groupJid: G, senderJid: who.includes('@') ? who : `${who}@s`, senderName: who.split('@')[0], text, ...extra }, deps);
  const pv = (who: string, text: string): Promise<Outgoing[]> => {
    const jid = who.includes('@') ? who : `${who}@s`;
    return handleMessage({ id: `p${++id}`, groupJid: jid, senderJid: jid, senderName: jid.split('@')[0], text, private: true }, deps);
  };
  const tick = () => handleTick(G, null, deps, true);
  const advance = (ms: number) => {
    clock += ms;
  };
  const state = async <T>() => (await store.getActiveMatch(G))?.state as T | undefined;
  const put = async (st: unknown) => {
    const m = (await store.getActiveMatch(G))!;
    await store.saveMatch({ ...m, state: st } as never);
  };
  return { store, say, pv, tick, advance, state, put, deps, ready: store.upsertPlayers(CRAQUES) };
}

async function openGame(t: ReturnType<typeof setup>, cmd: string) {
  await t.ready;
  await t.say(ADMIN, 'ativar jogos');
  await t.say('Ana', cmd);
  await t.say('Bia', 'entrar');
  await t.say('Caio', 'entrar');
  return t.say('Ana', 'começar');
}

const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// ---------- Comandos ----------

test('Bingo e Grade Rara: comandos de abrir (e o que é conversa)', () => {
  assert.deepEqual(parsePartyStart('abrir bingo'), { game: 'bingo', rest: '' });
  assert.deepEqual(parsePartyStart(normalize('jogar bingo de craques brasileirão')), { game: 'bingo', rest: 'brasil' });
  assert.deepEqual(parsePartyStart('abrir o bingo gringa'), { game: 'bingo', rest: 'gringa' });
  assert.deepEqual(parsePartyStart('abrir grade rara'), { game: 'rara', rest: '' });
  assert.deepEqual(parsePartyStart('jogar a grade rara completa'), { game: 'rara', rest: 'completa' });
  assert.equal(parsePartyStart('abrir grade')?.game, 'grade');
  for (const no of ['bingo', 'bingo!', 'que bingo', 'grade rara', 'abrir bingo de natal na casa da vó']) {
    assert.ok(!['bingo', 'rara'].includes(parsePartyStart(normalize(no))?.game ?? ''), no);
  }
  assert.equal(parseCell('B3'), 6);
  assert.equal(parseCell('3b'), 6);
  assert.equal(parseCell('a1'), 0);
  assert.equal(parseCell('D4'), 15);
  assert.equal(parseCell('E1'), null);
  assert.equal(parseCell('B5'), null);
  assert.equal(cellName(15), 'D4');
});

// ---------- Cartelas ----------

test('Bingo: cartelas de 16 casas diferentes, globo de 40 e 20 pedras cantadas', () => {
  const rng = seeded(99);
  for (let g = 0; g < 20; g++) {
    const setupB = buildBingo(shuffle(CRAQUES, rng), 8, rng);
    assert.ok(setupB, `jogo ${g}: sem cartelas`);
    assert.equal(setupB.balls.length, BINGO_BALLS);
    assert.equal(BINGO_DECK, BINGO_BALLS * 2);
    assert.equal(new Set(setupB.balls.map((b) => b.id)).size, BINGO_BALLS);
    assert.equal(setupB.cards.length, 8);
    assert.equal(new Set(setupB.cards.map((c) => [...c].sort().join('|'))).size, 8, 'duas cartelas iguais');
    for (const card of setupB.cards) {
      assert.equal(card.length, BINGO_CELLS);
      assert.equal(new Set(card).size, BINGO_CELLS, 'casa repetida');
      const groups: Record<string, number> = {};
      for (const crit of card) {
        const c = parseCriterion(crit, 'club');
        assert.ok(criterionLabel(c).name.length > 1, crit);
        const g2 = c.kind === 'position' || c.kind === 'decade' ? 'extra' : c.kind;
        groups[g2] = (groups[g2] ?? 0) + 1;
      }
      assert.ok((groups.club ?? 0) <= 7 && (groups.nation ?? 0) <= 4 && (groups.extra ?? 0) <= 1, JSON.stringify(groups));
    }
    // Cartelas justas: a pedra média da 1ª linha varia pouco entre elas.
    const avg = setupB.expected.reduce((a, b) => a + b) / setupB.expected.length;
    assert.ok((Math.max(...setupB.expected) - Math.min(...setupB.expected)) / avg < 0.2, 'cartelas desiguais');
  }
});

test('Bingo: com jogador perfeito, a 1ª linha sai lá pela 8ª pedra (não na 4ª)', () => {
  const rng = seeded(2026);
  const firsts: number[] = [];
  for (let g = 0; g < 60; g++) {
    const s = buildBingo(shuffle(CRAQUES, rng), 8, rng);
    assert.ok(s);
    const fits = s.balls.map((b) => new Set(b.fits));
    const cov = new Map<string, number>();
    for (const f of fits) for (const c of f) cov.set(c, (cov.get(c) ?? 0) + 1);
    const order = s.balls.map((_, i) => i);
    firsts.push(Math.min(...s.cards.map((card) => simulateLine(card, fits, order, cov))));
  }
  firsts.sort((a, b) => a - b);
  const median = firsts[Math.floor(firsts.length / 2)];
  assert.ok(median >= 7 && median <= 12, `mediana ${median}`);
  assert.ok(firsts.filter((f) => f <= 4).length <= firsts.length * 0.1, `linha cedo demais: ${firsts.join(',')}`);
  assert.equal(BINGO_LINES.length, 10);
});

// ---------- Partida do Bingo ----------

test('Bingo: cartela no privado, marcação no privado, erro custa ponto e a pedra fecha quando todos jogam', async () => {
  const t = setup();
  const out = await openGame(t, 'abrir bingo');
  const dms = out.filter((o) => o.type === 'dm');
  assert.equal(dms.length, 3);
  assert.ok(dms.every((d) => d.type === 'dm' && d.image?.kind === 'bingoCard' && Boolean(d.failNote)));
  assert.ok(out.some((o) => o.type === 'image' && o.image.kind === 'bingoBall'));
  assert.match(asText(out), /Bingo de Craques\* valendo! 3 cartelas, 20 pedras \(de 40 no globo\)/);
  const st = (await t.state<BingoParty>())!;
  assert.equal(st.balls.length, 20);
  assert.equal(st.call, 0);
  const ball = st.balls[0];
  // Bia: garante uma casa que serve.
  const bia = st.cards['Bia@s'];
  let i = bia.findIndex((c) => ball.fits.includes(c));
  if (i < 0) {
    bia[0] = ball.fits.find((c) => !bia.includes(c))!;
    i = 0;
    await t.put(st);
  }
  // Caio: uma casa que não serve.
  const j = st.cards['Caio@s'].findIndex((c) => !ball.fits.includes(c));
  assert.match(asText(await t.pv('Bia', 'cartela')), /Sua cartela/);
  assert.match(asText(await t.pv('Bia', 'qualquer coisa')), /Mande a casa/);
  assert.match(asText(await t.say('Bia', 'B3')), /marcação é no \*privado do bot\*/);
  assert.match(asText(await t.pv('Bia', cellName(i))), new RegExp(`✅ ${cellName(i)} marcada: ${ball.name}`));
  assert.match(asText(await t.pv('Bia', cellName(i))), /já jogou nesta pedra/);
  assert.match(asText(await t.pv('Caio', cellName(j))), /❌ .*continua aberta \(−1\)/);
  const mid = (await t.state<BingoParty>())!;
  assert.equal(mid.players.find((p) => p.jid === 'Bia@s')!.score, 1);
  assert.equal(mid.players.find((p) => p.jid === 'Caio@s')!.score, -1);
  assert.equal(mid.errors['Caio@s'], 1);
  // Ana passa: todos jogaram, a pedra fecha já.
  assert.match(asText(await t.pv('Ana', 'passo')), /Passou a pedra 1/);
  const next = await t.tick();
  const img = next.find((o) => o.type === 'image' && o.image.kind === 'bingoBall');
  assert.ok(img && img.type === 'image' && img.image.kind === 'bingoBall' && img.image.number === 2);
  assert.match(img.caption ?? '', /Pedra 1 \(.+\): ✅ 1 marcaram, ❌ 1 errou/);
  // No grupo, "minha cartela" manda a cartela no privado.
  const mine = await t.say('Bia', 'minha cartela');
  assert.ok(mine.some((o) => o.type === 'dm' && o.image?.kind === 'bingoCard'));
});

test('Bingo: coringa marca todas as casas da pedra (1 vez); linha fechada dá o BINGO', async () => {
  const t = setup();
  await openGame(t, 'abrir bingo');
  const st = (await t.state<BingoParty>())!;
  const ball = st.balls[0];
  const crits = ball.fits.slice(0, 2);
  assert.ok(crits.length >= 2);
  // Caio: duas casas da pedra 1 na cartela.
  const caio = st.cards['Caio@s'].filter((c) => !crits.includes(c)).slice(0, 14);
  st.cards['Caio@s'] = [...crits, ...caio];
  // Bia: linha A com 3 casas marcadas; a 4ª (A4) cabe na pedra.
  const bia = st.cards['Bia@s'].filter((c) => c !== crits[0]);
  st.cards['Bia@s'] = [...bia.slice(0, 3), crits[0], ...bia.slice(3, 15)];
  st.marks['Bia@s'][0] = 0;
  st.marks['Bia@s'][1] = 0;
  st.marks['Bia@s'][2] = 0;
  await t.put(st);
  const joker = asText(await t.pv('Caio', 'coringa'));
  assert.match(joker, /🃏 Coringa! .* marcou A1, A2.* \(\+\d\)/);
  assert.match(asText(await t.pv('Bia', 'A4')), /✅ A4 marcada/);
  await t.pv('Ana', 'passo');
  const out = await t.tick();
  const win = out.find((o) => o.type === 'image' && o.image.kind === 'bingoCard' && o.image.win);
  assert.ok(win && win.type === 'image');
  assert.match(win.caption ?? '', /🎉 \*BINGO!\* \*Bia\* na pedra 1 \(\+5\)/);
  const after = (await t.state<BingoParty>())!;
  assert.deepEqual(after.prizes.linha, { jids: ['Bia@s'], call: 1 });
  // Coringa só uma vez por partida.
  assert.match(asText(await t.pv('Caio', 'coringa')), /já usou o coringa/);
});

test('Bingo: depois das 20 pedras sai a cartela campeã e o ranking', async () => {
  const t = setup();
  await openGame(t, 'abrir bingo');
  let end: Outgoing[] = [];
  for (let k = 0; k < 40 && (await t.state<BingoParty>()); k++) {
    for (const who of ['Ana', 'Bia', 'Caio']) await t.pv(who, 'passo');
    end = await t.tick();
  }
  assert.equal(await t.state<BingoParty>(), undefined);
  const text = asText(end);
  assert.match(text, /Acabaram as pedras[\s\S]*Ninguém fechou linha desta vez[\s\S]*abrir bingo/);
  assert.ok(end.some((o) => o.type === 'image' && o.image.kind === 'bingoCard'));
});

// ---------- Grade Rara ----------

test('Grade Rara: a casa vai no privado; resposta única vale mais que a da dupla', async () => {
  const t = setup();
  const out = await openGame(t, 'abrir grade rara');
  assert.ok(out.some((o) => o.type === 'image' && o.image.kind === 'raraBoard'));
  assert.equal(out.filter((o) => o.type === 'dm').length, 3);
  assert.match(asText(out), /Grade Rara\* valendo! 3 pessoas, 5 casas/);
  const st = (await t.state<RaraParty>())!;
  assert.equal(st.totalRounds, 5);
  assert.equal(st.order.length, 5);
  const ex = st.examples[String(raraCell(st))];
  assert.ok(ex.length >= 3, 'poucos exemplos na casa');
  assert.match(asText(await t.pv('Bia', ex[0].name)), new RegExp(`✅ \\*${ex[0].name}\\* vale!`));
  assert.match(asText(await t.pv('Caio', ex[0].name)), /vale!/);
  assert.match(asText(await t.pv('Ana', 'Fulano Que Não Existe')), /não achei esse jogador\. 2 tentativas/);
  assert.match(asText(await t.pv('Ana', ex[2].name)), /vale!/);
  assert.match(asText(await t.pv('Ana', ex[1].name)), /vale!/); // a última certa é a que vale
  const done = await t.tick();
  const reveal = done.find((o) => o.type === 'image' && o.image.kind === 'raraReveal');
  assert.ok(reveal && reveal.type === 'image' && reveal.image.kind === 'raraReveal');
  const lb = (f: number) => (f < 30 ? RARA_POINTS.ladoB : 0);
  const ana = reveal.image.groups.find((g) => g.name === ex[1].name)!;
  assert.equal(ana.count, 1);
  assert.equal(ana.pts, RARA_POINTS.ok + RARA_POINTS.unique + lb(ex[1].fame));
  assert.match(ana.tag, /ÚNICA/);
  const pair = reveal.image.groups.find((g) => g.name === ex[0].name)!;
  assert.equal(pair.count, 2);
  assert.equal(pair.pts, RARA_POINTS.ok + RARA_POINTS.pair + lb(ex[0].fame));
  assert.match(reveal.caption ?? '', new RegExp(`💎 \\*${ex[1].name}\\*, de Ana: ninguém mais lembrou!`));
  const after = (await t.state<RaraParty>())!;
  assert.equal(after.owners[raraCell(st)]?.name, ex[1].name);
  assert.ok(after.used['Ana@s'].includes(ex[1].key));
});

test('Grade Rara: 3 tentativas por casa; jogador já usado não vale de novo', () => {
  const st = {
    status: 'PLAYING', round: 0, closed: false, intermission: false, answers: {}, used: { a: ['Q1'] },
    players: [{ jid: 'a', name: 'Ana', score: 0, missed: 0 }, { jid: 'b', name: 'Bia', score: 0, missed: 0 }],
  } as unknown as RaraParty;
  const wrong = { name: 'X', key: 'X', ok: false, why: 'não jogou no Flamengo', fame: 50 };
  assert.match(raraApply(st, 'a', 0, { name: 'Pelé', key: 'Q1', ok: true, fame: 90 }).reply, /já usou \*Pelé\*/);
  assert.match(raraApply(st, 'a', 0, wrong).reply, /2 tentativas/);
  assert.match(raraApply(st, 'a', 0, wrong).reply, /1 tentativa\./);
  const last = raraApply(st, 'a', 0, wrong);
  assert.match(last.reply, /Acabaram as tentativas/);
  assert.equal(last.all, false); // a Bia ainda não respondeu
  assert.match(raraApply(st, 'a', 0, { name: 'Zico', key: 'Q2', ok: true, fame: 80 }).reply, /Acabaram as tentativas desta casa/);
  assert.equal(RARA_TRIES, 3);
  // Rodada que já fechou.
  assert.match(raraApply(st, 'b', 1, wrong).reply, /já fechou/);
});

test('Grade Rara: 5 casas e no fim sai a Grade do Grupo e o ranking', async () => {
  const t = setup();
  await openGame(t, 'abrir grade rara');
  let end: Outgoing[] = [];
  for (let k = 0; k < 20 && (await t.state<RaraParty>()); k++) {
    const st = (await t.state<RaraParty>())!;
    if (!st.intermission && !st.closed) {
      const ex = st.examples[String(raraCell(st))];
      const used = new Set(st.used['Bia@s'] ?? []);
      const pick = ex.find((e) => !used.has(e.key));
      if (pick) await t.pv('Bia', pick.name);
    }
    t.advance(46_000);
    end = await t.tick();
  }
  assert.equal(await t.state<RaraParty>(), undefined);
  const fin = end.find((o) => o.type === 'image' && o.image.kind === 'raraBoard' && o.image.final);
  assert.ok(fin && fin.type === 'image');
  assert.match(fin.caption ?? '', /A Grade do Grupo/);
  assert.match(asText(end), /abrir grade rara/);
});

// ---------- Pior Time: o admin troca o clube do dia ----------

const dayOf = (id: string, from = '2026-12-11') => {
  for (let i = 0; i < PIOR_ROTATION.length; i++) if (piorClubOfDay(addDays(from, i)).id === id) return addDays(from, i);
  throw new Error(id);
};

test('Pior Time: troca de dia é uma troca de verdade (o que saiu vai para o dia do outro) e volta', () => {
  const today = '2026-12-11';
  const vascoDay = dayOf('vasco');
  const r = swapPiorDay({}, today, 'vasco', today);
  assert.equal(r.same, false);
  assert.equal(r.movedTo, vascoDay);
  assert.equal(piorClubOfDay(today, r.swaps).id, 'vasco');
  assert.equal(piorClubOfDay(vascoDay, r.swaps).id, 'fluminense');
  // Os 12 clubes continuam aparecendo uma vez a cada 12 dias.
  const ids = Array.from({ length: PIOR_ROTATION.length }, (_, i) => piorClubOfDay(addDays(today, i), r.swaps).id);
  assert.equal(new Set(ids).size, PIOR_ROTATION.length);
  assert.equal(swapPiorDay(r.swaps, today, 'vasco', today).same, true);
  const back = unswapPiorDay(r.swaps, today, today);
  assert.equal(back.had, true);
  assert.equal(back.partner, vascoDay);
  assert.deepEqual(back.swaps, {});
  assert.equal(unswapPiorDay({}, today, today).had, false);
  // Troca que já passou some sozinha.
  assert.deepEqual(pruneSwaps({ '2026-12-01': 'vasco', '2026-12-20': 'santos' }, today), { '2026-12-20': 'santos' });
  // Dias por extenso.
  assert.deepEqual(splitDay('amanhã galo', today), { day: '2026-12-12', rest: 'galo' });
  assert.deepEqual(splitDay('15/12 santos', today), { day: '2026-12-15', rest: 'santos' });
  assert.deepEqual(splitDay('02/01 santos', today), { day: '2027-01-02', rest: 'santos' });
  assert.deepEqual(splitDay('vasco da gama', today), { day: today, rest: 'vasco da gama' });
  assert.deepEqual(splitDay('31/02 vasco', today), { day: today, rest: '31/02 vasco' });
});

test('Pior Time: o admin troca o clube de hoje no privado; agenda, abertura e "voltar" seguem a troca', async () => {
  const t = setup();
  await t.say(ADMIN, 'ativar jogos');
  assert.match(asText(await t.pv('Bia', 'pior time trocar vasco')), /são do admin/);
  const sw = asText(await t.pv(ADMIN, 'pior time trocar vasco'));
  assert.match(sw, /✅ Hoje \(11\/12\) agora é o pior \*Vasco\* \(era o Fluminense\)/);
  assert.match(sw, /O Fluminense foi para \d\d\/12, o dia que era do Vasco/);
  assert.match(asText(await t.pv(ADMIN, 'pior time agenda')), /Hoje: \*Vasco\* \(trocado\)/);
  assert.match(asText(await t.pv(ADMIN, 'pior time trocar vasco')), /Hoje já é o pior \*Vasco\*/);
  assert.match(asText(await t.pv(ADMIN, 'pior time trocar real madrid')), /Não conheço o clube "real madrid"/);
  // A abertura do dia já é o Vasco.
  assert.match(asText(await t.say(ADMIN, 'abrir pior time')), /O PIOR VASCO DO SÉCULO XXI/);
  await t.say(ADMIN, 'encerrar');
  // Voltar: hoje é o Fluminense de novo (e o Vasco volta ao dia dele).
  const back = asText(await t.pv(ADMIN, 'pior time voltar'));
  assert.match(back, /↩️ Hoje \(11\/12\) voltou a ser o pior \*Fluminense\*[\s\S]*também voltou: pior \*Vasco\*/);
  // O grupo já montou o Vasco hoje; o Fluminense (outro clube) ainda pode abrir.
  assert.match(asText(await t.say(ADMIN, 'abrir pior time')), /O PIOR FLUMINENSE DO SÉCULO XXI/);
});

test('Pior Time: trocar amanhã muda o convite do fim; "pior time hoje santos" também troca', async () => {
  const t = setup();
  await t.say(ADMIN, 'ativar jogos');
  assert.match(asText(await t.pv(ADMIN, 'pior time trocar amanhã galo')), /Amanhã \(12\/12\) agora é o pior \*Atlético-MG\* \(era o Corinthians\)/);
  assert.match(asText(await t.pv(ADMIN, 'pior time hoje santos')), /Hoje \(11\/12\) agora é o pior \*Santos\*/);
  await t.say(ADMIN, 'abrir pior time');
  const st = (await t.state<PiorTimeParty>())!;
  assert.equal(st.clubId, 'santos');
  let fin = '';
  // (No Santos o goleiro entra direto: é o único da lista.)
  for (let i = 0; i < 11 && (await t.state<PiorTimeParty>()); i++) {
    await t.say('Bia', '1');
    const out = await t.say(ADMIN, 'próxima');
    fin = out.map((o) => (o.type === 'image' ? o.caption ?? '' : '')).join('\n');
  }
  assert.match(fin, /Amanhã tem o pior \*Atlético-MG\*/);
  // Dia que já passou.
  assert.match(asText(await t.pv(ADMIN, 'pior time trocar 01/12/2026 vasco')), /Esse dia já passou/);
});

// ---------- Imagens ----------

test('Bingo e Grade Rara: imagens saem (e o plano B em texto)', async () => {
  const t = setup();
  const out = await openGame(t, 'abrir bingo');
  const card = out.find((o) => o.type === 'dm' && o.image?.kind === 'bingoCard');
  assert.ok(card && card.type === 'dm' && card.image);
  assert.ok((await renderImage(card.image)).length > 10_000);
  assert.match(imageAsText(card.image) ?? '', /A1 .+/);
  const ball = out.find((o) => o.type === 'image' && o.image.kind === 'bingoBall');
  assert.ok(ball && ball.type === 'image');
  assert.ok((await renderImage(ball.image)).length > 10_000);
  assert.match(imageAsText(ball.image) ?? '', /Pedra 1\/20/);

  const t2 = setup();
  const out2 = await openGame(t2, 'abrir grade rara');
  const board = out2.find((o) => o.type === 'image' && o.image.kind === 'raraBoard');
  assert.ok(board && board.type === 'image');
  assert.ok((await renderImage(board.image)).length > 10_000);
  const st = (await t2.state<RaraParty>())!;
  const ex = st.examples[String(raraCell(st))];
  await t2.pv('Bia', ex[0].name);
  await t2.pv('Caio', ex[1].name);
  await t2.pv('Ana', 'Fulano Que Não Existe');
  t2.advance(46_000);
  const rev = (await t2.tick()).find((o) => o.type === 'image' && o.image.kind === 'raraReveal');
  assert.ok(rev && rev.type === 'image');
  assert.ok((await renderImage(rev.image)).length > 10_000);
  assert.match(imageAsText(rev.image) ?? '', new RegExp(ex[0].name));
});

// ---------- Ajuda, página e novidades ----------

test('Bingo e Grade Rara: ajuda, regras, ajuda do admin e novidades', async () => {
  const { GROUP_GAMES } = await import('../src/lib/game/commands');
  assert.ok(GROUP_GAMES.some(([c]) => c === 'abrir bingo'));
  assert.ok(GROUP_GAMES.some(([c]) => c === 'abrir grade rara'));
  for (const [c, w] of GROUP_GAMES) if (c === 'abrir bingo' || c === 'abrir grade rara') assert.ok(w.length <= 46, `${c}: descrição longa`);
  assert.ok((await renderImage({ kind: 'help' })).length > 10_000);
  const { adminHelpText } = await import('../src/lib/game/adminHelp');
  assert.match(adminHelpText('https://x'), /pior time trocar vasco[\s\S]*pior time voltar/);
  // A entrada do Bingo e da Grade Rara virou 11c na rodada 32 (ganhou o item do Pior Time).
  const news = NEWS.find((n) => n.items.some((i) => i.head === 'Bingo de Craques'))!;
  assert.equal(news.id, '2026-12-11c');
  const all = news.items.map((i) => [i.head, ...i.lines].join(' ')).join(' ');
  assert.match(all, /Bingo de Craques[\s\S]*Grade Rara/);
  assert.doesNotMatch(all, /pior time trocar/); // a troca é só do admin
  for (const it of news.items) for (const l of it.lines) assert.ok(l.length <= NEWS_LINE_MAX, l);
  // Regras da sala.
  const t = setup();
  await t.ready;
  await t.say(ADMIN, 'ativar jogos');
  await t.say('Ana', 'abrir bingo');
  assert.match(asText(await t.say('Ana', 'regras')), /coringa[\s\S]*globo tem 40 craques e só 20 saem/);
  await t.say('Ana', 'encerrar');
  await t.say('Ana', 'abrir grade rara');
  assert.match(asText(await t.say('Ana', 'regras')), /privado/);
});
