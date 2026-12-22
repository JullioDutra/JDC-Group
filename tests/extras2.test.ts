/**
 * Plano 65, pacotes 3 e 4 e a Sexta que conversa: a Concentração inteira
 * (3 semanas simuladas), o Fecho Com e a conversa.
 */
import './helpers';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CYCLES, FINALISTS, agenda, applyCut, cutsNow, formList, inside, newReality, pickPerson, readReality, startDay, type Reality } from '../src/lib/extras/concentracao';
import { FECHO_CLUBS, fechoClub, fechoTable, parseGames, pickPoints } from '../src/lib/extras/fecho';
import { AI_PER_DAY, cleanForAi, vocative } from '../src/lib/extras/conversa';
import { nightAfterMatch, readNight } from '../src/lib/extras/noite';
import { realityNightDone } from '../src/lib/extras/concentracao';
import type { ExtrasCtx } from '../src/lib/extras/contexto';
import { beltOf } from '../src/lib/extras/cinturao';
import { Mundo } from './mundo';

const NAMES = ['ana', 'beto', 'caio', 'duda', 'edu', 'fabi', 'gil', 'hugo', 'iris', 'joca', 'kaka', 'lia', 'mari', 'nando'];

test('Concentração: de 8 a 14 convocados, sobram sempre 3 finalistas (com a repescagem)', () => {
  for (let n = 8; n <= 14; n++) {
    let alive = n;
    for (let c = 1; c <= CYCLES; c++) {
      const cuts = cutsNow(alive, c, c > 4);
      assert.ok(cuts <= 2);
      alive -= cuts;
      if (c === 4) alive += 1;
    }
    assert.equal(alive, FINALISTS, `${n} convocados`);
  }
});

test('Concentração: calendário, começo na segunda e nomes parecidos', () => {
  assert.equal(startDay(undefined, Date.parse('2026-12-22T15:00:00Z')), '2026-12-28');
  assert.equal(startDay('11/01', Date.parse('2026-12-22T15:00:00Z')), '2027-01-11');
  assert.deepEqual(agenda('2027-01-11', '2027-01-11'), { kind: 'treino', cycle: 1 });
  assert.deepEqual(agenda('2027-01-11', '2027-01-15'), { kind: 'lista', cycle: 2 });
  assert.deepEqual(agenda('2027-01-11', '2027-01-30'), { kind: 'corte', cycle: 6 });
  assert.deepEqual(agenda('2027-01-11', '2027-01-31'), { kind: 'domingo', week: 3 });
  assert.equal(agenda('2027-01-11', '2027-02-01'), null);
  const list = [{ jid: '1', name: 'João Pedro' }, { jid: '2', name: 'João Lucas' }, { jid: '3', name: 'Marina' }];
  assert.equal(pickPerson(list, 'joao'), null, 'dois Joões: precisa do sobrenome ou do número');
  assert.equal(pickPerson(list, 'joao lucas')?.jid, '2');
  assert.equal(pickPerson(list, 'mari')?.jid, '3');
  assert.equal(pickPerson(list, '1')?.jid, '1');
});

test('Concentração: Capitão e atestado não vão para a lista, e quem está na lista não decide sozinho', () => {
  const r: Reality = newReality('2027-01-11');
  r.status = 'rolando';
  r.phase = 'voto';
  r.people = NAMES.slice(0, 8).map((n) => ({ jid: n, name: n, in: true, card: null, missed: 0 }));
  Object.assign(r.cycle, { n: 1, captain: 'ana', captainPick: 'beto', immune: ['caio'], votes: { beto: 'ana', duda: 'caio', edu: 'fabi', gil: 'fabi' } });
  formList(r, () => 0.4);
  const jids = r.cycle.list.map((x) => x.jid);
  assert.ok(!jids.includes('ana') && !jids.includes('caio'));
  assert.deepEqual(jids, ['beto', 'fabi']);
  r.cycle.stays = { ana: 'beto', caio: 'beto', torcida: 'fabi' };
  const out = applyCut(r, () => 0.4);
  assert.deepEqual(out.map((p) => p.jid), ['fabi']);
  // Quem saiu vira comissão técnica: o "fica" vale 2.
  r.cycle.list = [{ jid: 'beto', why: '' }, { jid: 'duda', why: '' }];
  r.cycle.stays = { fabi: 'beto', caio: 'duda' };
  assert.deepEqual(applyCut(r, () => 0.4).map((p) => p.jid), ['duda']);
});

/** Encerra a noite aberta com um placar inventado (o jogo em si é testado à parte). */
async function endNight(m: Mundo, order: string[]) {
  const on = ['concentracao', 'cinturao'] as ExtrasCtx['on'];
  const ctx: ExtrasCtx = { store: m.store, deps: m.deps, now: new Date(m.now), nowMs: m.now, rng: m.deps.rng!, groupJid: m.group, groupName: 'Resenha FC', on };
  for (let guard = 0; guard < 9; guard++) {
    const n = (await readNight(m.store, m.group))!;
    if (n.status === 'fim') return;
    if (n.status !== 'jogando') {
      await m.until(new Date(m.now + 60_000).toISOString());
      continue;
    }
    const open = (await m.store.getActiveMatch(m.group))!;
    open.state.status = 'FINISHED';
    await m.store.saveMatch(open);
    const players = order.map((p, i) => ({ jid: `${p}@s.whatsapp.net`, name: p, score: 100 - i }));
    const { out, finished } = await nightAfterMatch(ctx, n.matchId!, { players } as never);
    for (const o of out) if (o.type === 'schedule') m.jobs.push({ at: m.now + o.delaySeconds * 1000, group: m.group, token: o.token });
    if (finished) {
      const done = await realityNightDone(ctx, finished);
      if (done.champion) await (await import('../src/lib/extras/cinturao')).giveBelt(ctx, done.champion);
    }
  }
}

test('Concentração: as 3 semanas inteiras, da convocação ao campeão', async () => {
  const m = await new Mundo('2027-01-05T15:00:00Z').active();
  await m.say('chefe', 'ligar concentração e cinturão');
  assert.equal(await m.say('ana', 'abrir concentração 11/01'), '', 'só o admin abre');
  assert.match(await m.say('chefe', 'abrir concentração 11/01'), /começar/);
  for (const p of NAMES.slice(0, 10)) assert.match(await m.say(p, 'quero ser convocado'), /react:🏕️/);
  assert.match(await m.until('2027-01-10T23:01:00Z'), /começa amanhã\*, com 10 convocados/);
  let r = (await readReality(m.store, m.group))!;
  const start = Date.parse('2027-01-11T00:00:00Z');
  const at = (d: number, hm: string) => new Date(start + d * 86400_000 + Number(hm.slice(0, 2)) * 3600_000 + Number(hm.slice(3)) * 60_000).toISOString();
  for (let c = 0; c < CYCLES; c++) {
    const d = Math.floor(c / 2) * 7 + (c % 2) * 3;
    // 21h em Brasília = 0h UTC do dia seguinte.
    const train = await m.until(at(d + 1, '00:01'));
    assert.match(train, new RegExp(`Treino ${c + 1}`), `ciclo ${c + 1}: ${train.slice(0, 200)}`);
    r = (await readReality(m.store, m.group))!;
    const alive = inside(r).map((p) => p.name.toLowerCase());
    for (const p of alive.slice(0, 4)) await m.say(p, 'tô dentro');
    await m.until(at(d + 1, '00:05'));
    await endNight(m, alive.slice(0, 4));
    r = (await readReality(m.store, m.group))!;
    assert.equal(r.cycle.captain, `${alive[0]}@s.whatsapp.net`, 'o melhor do treino é o Capitão');
    // Voto secreto no privado, todos no último da lista; o Capitão indica outro.
    const last = alive.at(-1)!;
    for (const p of alive.slice(0, -1)) assert.match(await m.dm(p, `voto ${last}`), /Voto anotado/);
    assert.match(await m.say(alive[0], `indico ${alive.at(-2)}`), /na lista de corte/);
    const list = await m.until(at(d + 2, '00:01'));
    assert.match(list, /Lista de corte/);
    assert.ok(!/\d+ votos? (em|contra)/.test(list), 'voto contra nunca aparece');
    assert.match(await m.say('torcida', `fica ${alive.at(-2)}`), /react:🧣/);
    assert.match(await m.say(last, `fica ${last}`), /não vota/);
    const cut = await m.until(at(d + 3, '00:01'));
    assert.match(cut, /comissão técnica/, cut);
    r = (await readReality(m.store, m.group))!;
    if (c === 3) {
      assert.match(cut, /Repescagem/);
      const gone = r.people.find((p) => !p.in)!;
      assert.match(await m.say('torcida', `volta ${gone.name}`), /react:🎒/);
      assert.match(await m.until(at(d + 3, '23:01')), new RegExp(`${gone.name}\\* venceu a repescagem`));
    }
  }
  r = (await readReality(m.store, m.group))!;
  assert.equal(r.status, 'final');
  assert.equal(inside(r).length, 3);
  // Final: domingo, 21h, já com os 3 dentro.
  assert.match(await m.until(at(21, '00:01')), /A Grande Final/);
  await m.until(at(21, '00:05'));
  const three = inside(r).map((p) => p.name.toLowerCase());
  await endNight(m, ['torcida', ...three]);
  r = (await readReality(m.store, m.group))!;
  assert.equal(r.status, 'fim');
  assert.equal(r.champion?.jid, `${three[0]}@s.whatsapp.net`, 'quem é da torcida não leva');
  assert.equal((await beltOf({ store: m.store, groupJid: m.group }))?.holder?.jid, `${three[0]}@s.whatsapp.net`);
});

test('Concentração: com menos de 8, vira copinha de uma noite; cartas secretas no privado', async () => {
  const m = await new Mundo('2027-01-05T15:00:00Z').active();
  await m.say('chefe', 'ligar concentração');
  await m.say('chefe', 'abrir concentração 11/01');
  for (const p of NAMES.slice(0, 4)) await m.say(p, 'quero ser convocado');
  assert.match(await m.until('2027-01-10T23:01:00Z'), /Copinha de uma noite/);
  assert.match(await m.until('2027-01-12T00:01:00Z'), /Copinha da Concentração/);

  const w = await new Mundo('2027-01-05T15:00:00Z').active();
  await w.say('chefe', 'ligar concentração');
  await w.say('chefe', 'abrir concentração 11/01');
  for (const p of NAMES.slice(0, 8)) await w.say(p, 'quero ser convocado');
  await w.until('2027-01-12T00:01:00Z');
  const r = (await readReality(w.store, w.group))!;
  const snitch = r.people.find((p) => p.card === 'dedoduro')!.name.toLowerCase();
  const voter = r.people.find((p) => p.name.toLowerCase() !== snitch)!.name.toLowerCase();
  assert.match(await w.dm(snitch, 'minha carta'), /Dedo-duro/);
  await w.dm(voter, `voto ${snitch}`);
  assert.match(await w.dm(snitch, 'usar carta'), new RegExp(voter, 'i'));
  assert.match(await w.dm(r.people.find((p) => p.card === 'bracadeira')!.name.toLowerCase(), 'usar carta'), /Quem vai para a lista/);
  assert.equal(await w.dm('estranho', 'voto ana'), '');
});

test('Fecho Com: clubes, jogos e pontos', () => {
  assert.equal(FECHO_CLUBS.length, 20);
  assert.equal(fechoClub('o Galo')?.id, 'atletico');
  assert.equal(fechoClub('furacão')?.id, 'athletico');
  assert.equal(fechoClub('botafogo'), undefined);
  const { games, bad } = parseGames('Flamengo x Vasco, Bahia 3 x 0 Vitória\nSantos x Boca');
  assert.equal(games.length, 2);
  assert.deepEqual(games[1].score, [3, 0]);
  assert.deepEqual(bad, ['Santos x Boca']);
  const round = { lockAt: 0, games };
  assert.equal(pickPoints(round, { club: 'bahia' }, false), 4);
  assert.equal(pickPoints(round, { club: 'bahia', double: true }, true), 10);
  assert.equal(pickPoints(round, { club: 'vitoria' }, true), 0);
  assert.equal(pickPoints(round, { club: 'flamengo' }, false), null, 'sem placar ainda');
  const rows = fechoTable({ 1: round }, { a: { name: 'A', groups: ['g'], picks: { 1: { club: 'bahia' } } }, b: { name: 'B', groups: ['g'], picks: { 1: { club: 'bahia' } } }, c: { name: 'C', groups: ['x'], picks: { 1: { club: 'bahia' } } } }, 'g', 1, 10);
  assert.deepEqual(rows.map((r) => r.turn), [4, 4], 'dois do mesmo grupo: ninguém ficou sozinho');
});

test('Fecho Com: o admin cria a rodada, o palpite é no privado e a revelação sai na hora do 1º jogo', async () => {
  const m = await new Mundo('2027-01-20T15:00:00Z').active();
  await m.say('chefe', 'ligar fecho');
  assert.equal(await m.dm('ana', 'fecho rodada 1 28/01 19:00: Flamengo x Vasco, Bahia x Vitória'), '', 'só o admin cria');
  assert.match(await m.dm('chefe', 'fecho rodada 1 28/01 19:00: Flamengo x Vasco, Bahia x Vitória'), /Rodada 1\* salva: 2 jogos/);
  await m.say('ana', 'fecho');
  await m.say('beto', 'fecho');
  await m.say('caio', 'fecho');
  assert.match(await m.dm('ana', 'fecho com o mengão'), /Fechado: \*Flamengo\*/);
  assert.match(await m.dm('ana', 'fecho com vasco dobra'), /valendo dobro[\s\S]*Troquei o Flamengo/);
  assert.match(await m.dm('beto', 'fecho com bahia'), /Fechado/);
  assert.match(await m.dm('caio', 'fecho com santos'), /não joga na rodada 1/);
  const reveal = await m.until('2027-01-28T22:02:00Z');
  assert.match(reveal, /Fecho Com, rodada 1/);
  assert.match(await m.dm('ana', 'fecho com bahia'), /Não há rodada aberta/);
  assert.match(await m.dm('chefe', 'fecho placar 1: Flamengo 0 x 3 Vasco, Bahia 1 x 1 Vitória'), /Rodada completa/);
  const t = await m.raw('beto', 'fecho tabela');
  assert.ok(t[0].type === 'image' && t[0].image.kind === 'cartaz');
  assert.deepEqual(t[0].type === 'image' && t[0].image.kind === 'cartaz' ? t[0].image.rows.map((r) => [r.head, r.value]) : [], [['Ana', '10'], ['Beto', '1']]);
  // Não repete clube no turno.
  await m.dm('chefe', 'fecho rodada 2 04/02 20:00: Vasco x Bahia, Santos x Flamengo');
  assert.match(await m.dm('ana', 'fecho com vasco'), /já fechou com \*Vasco\* na rodada 1/);
  assert.match(await m.dm('ana', 'fecho com santos dobra'), /dobra\* deste turno já foi/);
  assert.match(await m.dm('ana', 'fecho com santos'), /Já gastos neste turno: Vasco/);
});

test('Sexta: sabe quando é com ela e quando "sexta" é o dia', () => {
  assert.equal(vocative('oi sexta'), 'oi');
  assert.equal(vocative('Sexta?'), '');
  assert.equal(vocative('Sexta, quem lidera?'), 'quem lidera?');
  assert.equal(vocative('me zoa, sexta'), 'me zoa');
  assert.equal(vocative('valeu sexta-feira!'), 'valeu');
  assert.equal(vocative('sexta tem jogo do Vasco'), null);
  assert.equal(vocative('sexta, às 20h, na minha casa'), null);
  assert.equal(vocative('sexta, dia 25, não tem jogo'), null);
  assert.equal(vocative('vamos sexta'), null);
  assert.equal(vocative('na sexta eu vou'), null);
});

test('Sexta: responde com os dados do grupo, lembra e esquece quando pedem', async () => {
  const m = await new Mundo('2026-12-22T15:00:00Z').active();
  await m.win('ana', 'beto', 3);
  await m.say('chefe', 'ligar conversa');
  const said = async (who: string, t: string) => {
    const out = await m.raw(who, t);
    m.now += 61_000;
    const o = out.find((x) => x.type === 'text' || x.type === 'image');
    return o?.type === 'text' ? o.text : o?.type === 'image' && o.image.kind === 'sexta' ? o.image.text : '';
  };
  assert.match(await said('beto', 'sexta, quem lidera?'), /Ana lidera a temporada, com 9 pontos/);
  assert.match(await said('beto', 'sexta, como eu tô?'), /2º lugar, Beto: 0 vitórias em 3 partidas/);
  assert.match(await said('beto', 'sexta, me chama de Betão'), /Betão/);
  assert.match(await said('beto', 'sexta, sou flamengo'), /Flamengo/);
  assert.match(await said('beto', 'sexta, o que você sabe de mim?'), /te chamo de Betão; você torce para o Flamengo/);
  assert.match(await said('beto', 'sexta, esquece de mim'), /Apaguei/);
  assert.doesNotMatch(await said('beto', 'sexta, o que você sabe de mim?'), /Betão|Flamengo/);
  assert.match(await said('beto', 'sexta, escolhe: pizza ou hambúrguer'), /pizza|hambúrguer/);
  assert.match(await said('beto', 'sexta, zoa a ana'), /Só zoo quem pede|Falar mal/);
  assert.match(await said('beto', 'sexta, eu ou @ana?'), /./);
  // Marcaram o bot, sem nada escrito.
  assert.match(await said('beto', '@5599000000000'), /./);
  // Quem não ligou continua como antes; conversa comum não chama ninguém.
  assert.equal(await said('beto', 'sexta tem churrasco'), '');
  assert.equal(await said('beto', 'bom dia grupo'), '');
});

test('Sexta: em partida só acena; a IA recebe a frase sem nome nem telefone e tem limite por dia', async () => {
  const seen: string[] = [];
  const m = await new Mundo('2026-12-22T15:00:00Z', '1@g.us', { chat: async (ctx, s) => (seen.push(`${ctx}|${s}`), { fala: 'Boa pergunta, {nome}. 🤖', pose: 'joinha' }) }).active();
  await m.say('chefe', 'ligar conversa');
  await m.say('ana', 'abrir emoji');
  assert.equal(await m.say('beto', 'sexta, qual o sentido da vida?'), '[react:👋]');
  await m.say('ana', 'encerrar');
  const out = await m.raw('beto', 'sexta, o Beto (11 98765-4321) merece folga?');
  const img = out.find((o) => o.type === 'image');
  assert.ok(img?.type === 'image' && img.image.kind === 'sexta');
  assert.equal(img.image.text, 'Boa pergunta, Beto.', 'troca o nome e tira o emoji');
  assert.ok(!/Beto|98765/i.test(seen[0]), seen[0]);
  assert.equal(cleanForAi('fala com @5511987654321 agora', 'Ana'), 'fala com [número] agora');
  for (let i = 0; i < AI_PER_DAY + 5; i++) {
    m.now += 61_000;
    await m.say('beto', 'sexta, o que é o amor?');
  }
  assert.equal(seen.length, AI_PER_DAY);
});

test('Sexta: a resenha sai na sexta às 18h, e responder a pergunta dela ganha uma reação', async () => {
  const m = await new Mundo('2026-12-22T15:00:00Z').active();
  await m.say('chefe', 'ligar conversa');
  const said = await m.until('2026-12-25T21:01:00Z');
  assert.match(said, /Pergunta da Sexta/);
  const r = await m.say('ana', 'o Romário, sem dúvida', { quotedParticipant: '5599000000000@s.whatsapp.net', quotedText: '🎙️ *Pergunta da Sexta*: ...' });
  assert.match(r, /^\[react:/);
  // Sumiu por mais de 10 dias (e já jogou): ela repara, uma vez.
  await m.win('beto', 'ana', 3);
  await m.say('beto', 'bom dia');
  await m.until('2027-01-07T15:00:00Z');
  assert.match(await m.say('beto', 'voltei galera'), /dias/);
  assert.equal(await m.say('beto', 'tudo certo?'), '');
});
