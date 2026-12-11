import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { NEWS } from '../src/lib/game/novidades';
import { normalize } from '../src/lib/game/text';
import type { Outgoing, PiorTimeParty } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import { PIOR_CLUBS, PIOR_SOURCES, getPiorClub } from '../src/lib/party/content/piortime';
import { parsePartyStart } from '../src/lib/party/engine';
import { PIOR_ROTATION, PIOR_SLOTS, addDays, buildPool, closePiorRound, findPiorClub, newPiorTime, openPiorRound, piorClubOfDay, piorVote, startPiorTime } from '../src/lib/party/piortime';
import { agendaText, resetPiorPreviewCache, splitPos } from '../src/lib/party/piortime-admin';
import { MemoryStore } from '../src/lib/store/memory';
import { dispatch } from '../src/lib/dispatch';
import { asText } from './helpers';

// Plano 55: Pior Time do Século — 1 por dia, o admin abre e marca os torcedores; o grupo vota.

const G = 'pior@g.us';
const ADMIN = 'Ana@s';
const FAN = '5521977776666';

function setup(start = '2026-12-11T22:00:00Z') {
  resetPiorPreviewCache();
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse(start);
  let seed = 3;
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
  const pv = (who: string, text: string): Promise<Outgoing[]> =>
    handleMessage({ id: `p${++id}`, groupJid: who, senderJid: who, senderName: who.split('@')[0], text, private: true }, deps);
  const tick = () => handleTick(G, null, deps, true);
  const advance = (ms: number) => {
    clock += ms;
  };
  const state = async () => (await store.getActiveMatch(G))?.state as PiorTimeParty | undefined;
  return { store, say, pv, tick, advance, state, deps };
}

async function openFlu(t: ReturnType<typeof setup>) {
  await t.say(ADMIN, 'ativar jogos');
  return t.say(ADMIN, `abrir pior time @${FAN}`, { mentions: [`${FAN}@s.whatsapp.net`] });
}

// ---------- Conteúdo ----------

test('Pior Time: 12 clubes, todos na rotação, com fonte em cada nome e sem nome repetido', () => {
  assert.equal(PIOR_CLUBS.length, 12);
  assert.deepEqual([...PIOR_ROTATION].sort(), PIOR_CLUBS.map((c) => c.id).sort());
  for (const club of PIOR_CLUBS) {
    const names = club.candidates.map((c) => normalize(c.name));
    assert.equal(new Set(names).size, names.length, `${club.id}: nome repetido`);
    assert.ok(club.candidates.length >= 14, `${club.id}: poucos nomes`);
    for (const pos of ['GOL', 'LD', 'LE', 'ZAG', 'MEI', 'ATA']) assert.ok(club.candidates.some((c) => c.pos === pos), `${club.id}: sem ${pos}`);
    for (const c of club.candidates) {
      assert.ok(PIOR_SOURCES[c.source], `${club.id}/${c.name}: fonte ${c.source} sem cadastro`);
      assert.ok(!c.note || c.note.length <= 60, `${club.id}/${c.name}: nota longa`);
      // Resenha de futebol: nada de corpo, vida pessoal ou polícia.
      assert.doesNotMatch(`${c.name} ${c.note ?? ''}`, /peso|festa|balada|pol[ií]cia|pres[oa]\b|crime|briga|\(/i, `${club.id}/${c.name}`);
    }
    for (const color of club.colors) assert.match(color, /^#[0-9A-F]{6}$/i);
  }
  for (const [key, src] of Object.entries(PIOR_SOURCES)) {
    if (key === 'reel') continue;
    assert.match(src.url, /^https:\/\//, key);
  }
  // O vídeo do Fluminense que o dono mandou está lá, com os 11 escolhidos.
  const flu = getPiorClub('fluminense')!;
  for (const n of ['Agenor', 'Fabrício', 'Milton do Ó', 'Ruy Cabeção', 'Orinho', 'Hudson', 'Bruno Silva', 'Victor Hugo', 'Júnior Dutra', 'Marcelinho das Arábias']) {
    assert.ok(flu.candidates.some((c) => c.name === n), n);
  }
});

test('Pior Time: clube do dia gira pelos 12 (hoje Fluminense) e acha clube por apelido', () => {
  assert.equal(piorClubOfDay('2026-12-11').id, 'fluminense');
  assert.equal(piorClubOfDay('2026-12-12').id, 'corinthians');
  const seen = new Set(Array.from({ length: 12 }, (_, i) => piorClubOfDay(addDays('2026-12-11', i)).id));
  assert.equal(seen.size, 12);
  assert.equal(piorClubOfDay(addDays('2026-12-11', 12)).id, 'fluminense');
  assert.equal(piorClubOfDay('2026-12-01').id, piorClubOfDay(addDays('2026-12-01', 12)).id);
  assert.equal(findPiorClub('galo')?.id, 'atletico-mg');
  assert.equal(findPiorClub('São Paulo')?.id, 'sao-paulo');
  assert.equal(findPiorClub('mengão')?.id, 'flamengo');
  assert.equal(findPiorClub('real madrid'), undefined);
  assert.match(agendaText('2026-12-11'), /Hoje: \*Fluminense\*[\s\S]*Amanhã: \*Corinthians\*/);
});

test('Pior Time: em todo clube saem 11 posições sem vaga vazia, com 5 nomes por votação quando a lista deixa', () => {
  for (const club of PIOR_CLUBS) {
    for (let run = 0; run < 25; run++) {
      let seed = run * 7 + 1;
      const rng = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      const st = { kind: 'party', status: 'LOBBY', host: { jid: 'a', name: 'A' }, players: [], createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [], ...newPiorTime(club, '2026-12-11', buildPool(club), [], []) } as unknown as PiorTimeParty;
      const deps = { now: new Date(0), rng } as never;
      startPiorTime(st, deps);
      for (let i = 0; i < 20 && st.status === 'PLAYING'; i++) {
        // Lista curta (Cruzeiro, Santos, Galo) pode cair para 3 no fim, para não repetir sempre os mesmos.
        assert.ok(st.offer.length >= 3 && st.offer.length <= 5, `${club.id}: ${st.offer.length} nomes`);
        if (st.round === 0) assert.equal(st.offer.length, 5, `${club.id}: a 1ª votação sempre tem 5`);
        assert.equal(new Set(st.offer).size, st.offer.length);
        // No gol só entra improvisado se faltar goleiro na lista.
        const gks = club.candidates.filter((c) => c.pos === 'GOL').length;
        if (PIOR_SLOTS[st.round].pos === 'GOL' && !club.script) assert.equal(st.improvised.length, Math.max(0, 5 - gks), `${club.id}: improvisado no gol`);
        st.votes = { x: Math.floor(rng() * st.offer.length) };
        closePiorRound(st, deps, '');
        if (st.status === 'PLAYING') {
          st.intermission = false;
          openPiorRound(st, deps);
        }
      }
      assert.equal(st.status, 'FINISHED');
      assert.equal(st.picks.length, 11, club.id);
      assert.ok(st.picks.every((p) => p.cand >= 0), `${club.id}: vaga vazia`);
      assert.equal(new Set(st.picks.map((p) => p.cand)).size, 11, `${club.id}: nome repetido no time`);
    }
  }
});

test('Pior Time: comando de abrir e o que é conversa', () => {
  for (const ok of ['abrir pior time', 'abrir pior time vasco', 'Abrir o pior time do século', 'pior time do século', 'montar pior time galo', 'abrir pior time 5521977776666']) {
    assert.equal(parsePartyStart(normalize(ok))?.game, 'piortime', ok);
  }
  for (const no of ['pior time que já vi', 'esse é o pior time', 'o pior time do brasil', 'pior time']) {
    assert.notEqual(parsePartyStart(normalize(no))?.game, 'piortime', no);
  }
  assert.deepEqual(splitPos('lateral direito Fulano de Tal'), { pos: 'LD', name: 'Fulano de Tal' });
  assert.deepEqual(splitPos('zagueiro Beltrano'), { pos: 'ZAG', name: 'Beltrano' });
  assert.equal(splitPos('Beltrano'), null);
});

// ---------- Partida ----------

test('Pior Time: só o admin abre; marca os torcedores (com @) e a votação já começa', async () => {
  const t = setup();
  await t.say(ADMIN, 'ativar jogos');
  assert.match(asText(await t.say('Bia', 'abrir pior time')), /aberto pelo admin/);
  assert.equal(await t.state(), undefined);
  const out = await t.say(ADMIN, `abrir pior time @${FAN}`, { mentions: [`${FAN}@s.whatsapp.net`] });
  const intro = out[0];
  assert.equal(intro.type, 'text');
  assert.match(asText(out), /O PIOR FLUMINENSE DO SÉCULO XXI[\s\S]*@5521977776666[\s\S]*vale \*2\*/);
  assert.deepEqual(intro.type === 'text' && intro.mentions, [`${FAN}@s.whatsapp.net`]);
  assert.ok(out.some((o) => o.type === 'image' && o.image.kind === 'piorRound'));
  assert.ok(out.some((o) => o.type === 'schedule'));
  const st = (await t.state())!;
  assert.equal(st.status, 'PLAYING');
  assert.equal(st.clubId, 'fluminense');
  assert.deepEqual(st.fans, [FAN]);
  assert.equal(PIOR_SLOTS[st.round].id, 'GOL');
  // Clube que não existe.
  const t2 = setup();
  await t2.say(ADMIN, 'ativar jogos');
  assert.match(asText(await t2.say(ADMIN, 'abrir pior time real madrid')), /Não conheço o clube "real madrid"/);
});

test('Pior Time: quem vota entra; torcedor vale 2, vale o último voto e o nome também vale', async () => {
  const t = setup();
  await openFlu(t);
  const st0 = (await t.state())!;
  const [a, b] = st0.offer.map((i) => st0.pool[i].name);
  assert.match(asText(await t.say('Bia', '1')), /react:🗳️/);
  assert.match(asText(await t.say('Caio', '1')), /react:🗳️/);
  assert.match(asText(await t.say('Caio', '2')), /react:🔁/); // mudou de ideia
  assert.equal(asText(await t.say('Caio', '2')), ''); // mesmo voto: nada
  assert.match(asText(await t.say(FAN, b)), /react:🗳️/); // pelo nome
  assert.equal(asText(await t.say('Duda', 'kkkk que time')), ''); // conversa não entra
  const st = (await t.state())!;
  assert.deepEqual(st.players.map((p) => p.name).sort(), ['Ana', 'Bia', 'Caio', FAN].sort());
  t.advance(41_000);
  const out = asText(await t.tick());
  // Bia 1 voto em A; Caio 1 + torcedor 2 = 3 em B.
  assert.match(out, new RegExp(`Goleiro\\* do pior Fluminense: \\*${b}\\*`));
  assert.match(out, new RegExp(`${b}: 3 votos`));
  assert.match(out, new RegExp(`${a}: 1 voto`));
});

test('Pior Time: empate desempata pelos torcedores; sem voto, o bot sorteia', async () => {
  const t = setup();
  await openFlu(t);
  const st0 = (await t.state())!;
  const names = st0.offer.map((i) => st0.pool[i].name);
  await t.say('Bia', '1');
  await t.say('Caio', '1'); // 2 votos para o 1
  await t.say(FAN, '2'); // torcedor: 2 votos para o 2
  t.advance(41_000);
  const out = asText(await t.tick());
  assert.match(out, new RegExp(`do pior Fluminense: \\*${names[1]}\\*`));
  assert.match(out, /desempatou o voto dos torcedores/);
  // Próxima posição: ninguém vota.
  t.advance(13_000);
  await t.tick();
  t.advance(41_000);
  assert.match(asText(await t.tick()), /Ninguém votou: o bot sorteou/);
});

test('Pior Time: o admin fecha a posição com "próxima"; outro não; no fim sai o campo', async () => {
  const t = setup();
  await openFlu(t);
  assert.equal(asText(await t.say('Bia', 'próxima')), '');
  for (let i = 0; i < 11; i++) {
    await t.say('Bia', '1');
    const out = await t.say(ADMIN, 'próxima');
    if (i === 10) {
      const fin = out.find((o) => o.type === 'image' && o.image.kind === 'piorFinal');
      assert.ok(fin && fin.type === 'image');
      assert.match(fin.caption ?? '', /O pior Fluminense do século XXI\*, segundo o grupo[\s\S]*GOL [\s\S]*ZAG [\s\S]*ATA [\s\S]*faltou\* \+ nome[\s\S]*Amanhã tem o pior \*Corinthians\*/);
    } else {
      assert.ok(out.some((o) => o.type === 'image' && o.image.kind === 'piorRound'), `posição ${i + 2}`);
    }
  }
  assert.equal(await t.state(), undefined); // partida fechada
  // Não vale ponto no ranking.
  assert.equal((await t.store.getRanking(G, 10)).length, 0);
});

test('Pior Time: 1 por dia; o admin abre outro clube no mesmo dia; "faltou" vira sugestão', async () => {
  const t = setup();
  await openFlu(t);
  await t.say(ADMIN, 'encerrar');
  assert.match(asText(await t.say(ADMIN, 'abrir pior time')), /Hoje o grupo já montou o pior \*Fluminense\*/);
  assert.match(asText(await t.say('Caio', 'faltou o Fulano de Tal!')), /react:📝/);
  assert.match(asText(await t.say('Duda', 'faltou Fulano de tal')), /react:📝/);
  const out = await t.say(ADMIN, 'abrir pior time vasco');
  assert.match(asText(out), /O PIOR VASCO DO SÉCULO XXI/);
  await t.say(ADMIN, 'encerrar');
  const sug = await t.pv(ADMIN, 'pior time sugestões');
  assert.match(asText(sug), /Fulano de Tal\* \(Fluminense\) · 2 pedidos/);
  // No dia seguinte, o "faltou" não pega mais (conversa normal).
  t.advance(24 * 3600_000);
  const noDm = (out: Outgoing[]) => asText(out.filter((o) => o.type !== 'dm')); // a prévia do dia novo vai no privado
  assert.equal(noDm(await t.say('Caio', 'faltou o Beltrano')), '');
  // E o clube do dia já é outro.
  assert.match(asText(await t.say(ADMIN, 'abrir pior time')), /O PIOR CORINTHIANS DO SÉCULO XXI/);
});

test('Pior Time: comandos do admin (agenda, lista, incluir, tirar) respondem no privado', async () => {
  const t = setup();
  await t.say(ADMIN, 'ativar jogos');
  assert.match(asText(await t.say('Bia', 'pior time agenda')), /são do admin/);
  const ag = await t.say(ADMIN, 'pior time agenda');
  assert.ok(ag[0].type === 'dm' && /Hoje: \*Fluminense\*/.test(ag[0].text));
  assert.match(asText(ag), /react:📩/);
  assert.match(asText(await t.pv(ADMIN, 'pior time lista vasco')), /Pior Vasco: candidatos[\s\S]*Goleiros/);
  assert.match(asText(await t.pv(ADMIN, 'pior time incluir vasco zagueiro Fulano Teste')), /Fulano Teste\* entrou na lista do pior Vasco/);
  assert.match(asText(await t.pv(ADMIN, 'pior time incluir vasco zagueiro Fulano Teste')), /já está na lista/);
  assert.match(asText(await t.pv(ADMIN, 'pior time lista vasco')), /Fulano Teste \(incluído\)/);
  const vasco = getPiorClub('vasco')!;
  const out = vasco.candidates[0].name;
  assert.match(asText(await t.pv(ADMIN, `pior time tirar vasco ${out}`)), /saiu da lista/);
  assert.doesNotMatch(asText(await t.pv(ADMIN, 'pior time lista vasco')), new RegExp(`${out}[,\\n]`));
  assert.match(asText(await t.pv(ADMIN, 'pior time tirar vasco Ninguém Daqui')), /Não achei/);
  // A partida usa a lista ajustada.
  await t.say(ADMIN, 'abrir pior time vasco');
  const st = (await t.state())!;
  assert.ok(st.pool.some((c) => c.name === 'Fulano Teste' && c.pos === 'ZAG'));
  assert.ok(!st.pool.some((c) => c.name === out));
  // Quem não é admin no privado.
  assert.match(asText(await t.pv('Bia@s', 'pior time lista')), /são do admin/);
});

test('Pior Time: a prévia do clube do dia vai no privado do admin, uma vez por dia', async () => {
  const t = setup('2026-12-11T10:00:00Z');
  await t.store.setGroupActive(G, 'Grupo', true);
  const first = await t.say('Bia', 'ranking');
  const dm = first.find((o) => o.type === 'dm');
  assert.ok(dm && dm.type === 'dm');
  assert.equal(dm.to, '5521988887777@s.whatsapp.net');
  assert.equal(dm.failNote, '');
  assert.match(dm.text, /Hoje \(11\/12\) é o pior \*Fluminense\*[\s\S]*abrir pior time @fulano/);
  assert.ok(!(await t.say('Caio', 'ranking')).some((o) => o.type === 'dm'));
  resetPiorPreviewCache(); // outro processo: o banco segura
  assert.ok(!(await t.say('Caio', 'ranking')).some((o) => o.type === 'dm'));
  t.advance(24 * 3600_000);
  const next = (await t.say('Bia', 'ranking')).find((o) => o.type === 'dm');
  assert.ok(next && next.type === 'dm' && /pior \*Corinthians\*/.test(next.text));
});

test('Pior Time: grupo não ativado não dispara a prévia; privado que falha não avisa o grupo', async () => {
  const t = setup();
  assert.ok(!(await t.say('Bia', 'oi')).some((o) => o.type === 'dm'));
  const sent: string[] = [];
  const provider = {
    sendText: async (to: string, text: string) => {
      if (to.endsWith('@s.whatsapp.net')) throw new Error('privado fora');
      sent.push(`${to}: ${text}`);
    },
    sendImage: async () => undefined,
    sendReaction: async () => undefined,
  };
  await dispatch(provider as never, G, [{ type: 'dm', to: '5521988887777@s.whatsapp.net', name: 'admin', text: 'prévia', failNote: '' }], 'http://x');
  assert.deepEqual(sent, []);
});

test('Pior Time: voto em número fora da oferta não vale; marcação vai para a Evolution', async () => {
  const st = { status: 'PLAYING', closed: false, intermission: false, round: 0, offer: [0, 1], pool: [{ name: 'Agenor', pos: 'GOL', source: 'reel' }, { name: 'De Amores', pos: 'GOL', source: 'reel' }] } as unknown as PiorTimeParty;
  assert.equal(piorVote(st, '3'), null);
  assert.equal(piorVote(st, 'voto 2'), 1);
  assert.equal(piorVote(st, 'agenor'), 0);
  assert.equal(piorVote(st, 'amores'), 1);
  assert.equal(piorVote(st, 'de'), null);
});

// ---------- Imagens, ajuda e novidades ----------

test('Pior Time: imagens da votação e do campo saem (e o plano B em texto)', async () => {
  const club = getPiorClub('atletico-mg')!;
  const st = { kind: 'party', status: 'LOBBY', host: { jid: 'a', name: 'A' }, players: [], createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [], ...newPiorTime(club, '2026-12-11', buildPool(club), [FAN], ['João Pedro']) } as unknown as PiorTimeParty;
  const deps = { now: new Date(0), rng: () => 0.4 } as never;
  startPiorTime(st, deps);
  const round = await renderImage({ kind: 'piorRound', state: st });
  assert.ok(round.length > 10_000);
  assert.match(imageAsText({ kind: 'piorRound', state: st }) ?? '', /Pior Atlético-MG do século · Goleiro\*\n1\. /);
  for (let i = 0; i < 11 && st.status === 'PLAYING'; i++) {
    st.votes = { x: 0 };
    closePiorRound(st, deps, '');
    if (st.status === 'PLAYING') {
      st.intermission = false;
      openPiorRound(st, deps);
    }
  }
  const fin = await renderImage({ kind: 'piorFinal', state: st });
  assert.ok(fin.length > 10_000);
  assert.match(imageAsText({ kind: 'piorFinal', state: st }) ?? '', /O pior Atlético-MG do século XXI\*\nGOL .+\nZAG .+, .+/);
});

test('Pior Time: ajuda, ajuda do admin e novidades', async () => {
  const { GROUP_GAMES } = await import('../src/lib/game/commands');
  assert.ok(GROUP_GAMES.some(([c]) => c === 'pior time do século'));
  const { adminHelpText } = await import('../src/lib/game/adminHelp');
  assert.match(adminHelpText('https://x'), /abrir pior time @fulano @ciclano[\s\S]*pior time agenda[\s\S]*pior time incluir/);
  const news = NEWS.find((n) => n.id === '2026-12-11')!;
  assert.ok(news);
  assert.match(news.items.map((i) => [i.head, ...i.lines].join(' ')).join(' '), /Pior Time do Século/);
  for (const it of news.items) for (const l of it.lines) assert.ok(l.length <= 48, l);
});
