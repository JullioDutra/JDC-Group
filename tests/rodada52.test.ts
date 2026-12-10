import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage, handleTick } from '../src/lib/game/engine';
import { normalize } from '../src/lib/game/text';
import type { AbecedarioParty, Outgoing } from '../src/lib/game/types';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import { ABC_MIN_LETTERS, ABC_THEMES, abcCheck, findAbcTheme, getAbcTheme, secondsForLap, themeLetters } from '../src/lib/party/abecedario';
import { ABC_CIDADES_BR, ABC_JOGADORES_BR, ABC_NOMES_MENINA, ABC_NOMES_MENINO, ABC_TIMES, ABC_TIMES_BR, ABC_VERBOS } from '../src/lib/party/content/abecedario-listas';
import { parsePartyStart } from '../src/lib/party/engine';
import { MemoryStore } from '../src/lib/store/memory';
import { asText } from './helpers';

// Plano 52: Abecedário (de A a Z, com eliminação) e punição de pontos pelo admin.

const full = (out: Outgoing[]) => out.map((o) => (o.type === 'image' ? `[img:${o.image.kind}] ${o.caption ?? ''}\n${imageAsText(o.image) ?? ''}` : asText([o]))).join('\n');

function setup(G: string, extra: Record<string, unknown> = {}) {
  const store = new MemoryStore();
  let id = 0;
  let clock = Date.parse('2026-12-10T22:00:00Z');
  const deps = { store, lookup: async () => null, rng: () => 0, now: () => new Date(clock), ...extra };
  const say = (who: string, text: string, more: Record<string, unknown> = {}): Promise<Outgoing[]> =>
    handleMessage({ id: `m${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text, ...more }, deps);
  const tick = () => {
    clock += 120_000;
    return handleTick(G, null, deps, true);
  };
  const state = async <T>() => (await store.getActiveMatch(G))!.state as T;
  return { store, deps, say, tick, state };
}

// ---------------------------------------------------------------- Abecedário: comandos e temas

test('Abecedário: comandos de abrir e o Alfabeto de sempre separado', () => {
  for (const [cmd, rest] of [
    ['abrir abecedário', ''],
    ['abrir abecedario times', 'times'],
    ['jogar o abecedário frutas', 'frutas'],
    ['abrir de a a z', ''],
    ['abrir a a z nomes de menina', 'nomes de menina'],
    ['abrir abecedário futebol', 'futebol'],
  ] as const) {
    assert.deepEqual(parsePartyStart(normalize(cmd)), { game: 'abecedario', rest }, cmd);
  }
  assert.deepEqual(parsePartyStart(normalize('abrir alfabeto')), { game: 'alfabeto', rest: '' }, 'o Alfabeto continua sendo o outro jogo');
  assert.equal(parsePartyStart(normalize('abecedário é legal')), null);
});

test('Abecedário: 30+ temas, todos de A a Z com 15+ letras, e listas novas generosas', () => {
  assert.ok(ABC_THEMES.length >= 30, `30+ temas (tem ${ABC_THEMES.length})`);
  assert.equal(new Set(ABC_THEMES.map((t) => t.id)).size, ABC_THEMES.length, 'id repetido');
  for (const t of ABC_THEMES) {
    const letters = themeLetters(t);
    assert.ok(letters.length >= ABC_MIN_LETTERS, `${t.id}: ${letters.length} letras`);
    assert.deepEqual([...letters].sort(), letters, `${t.id}: letras em ordem`);
    assert.ok(t.names.length > 0 && t.names.every((n) => n === normalize(n)), `${t.id}: nomes normalizados`);
  }
  for (const [name, list] of Object.entries({ ABC_TIMES, ABC_TIMES_BR, ABC_JOGADORES_BR, ABC_NOMES_MENINO, ABC_NOMES_MENINA, ABC_VERBOS, ABC_CIDADES_BR })) {
    assert.ok(new Set(list.map(normalize)).size >= 150, `${name}: 150+ itens`);
  }
  assert.ok(ABC_THEMES.filter((t) => t.futebol).length >= 6, 'temas de futebol');
  assert.ok(ABC_THEMES.filter((t) => !t.futebol).length >= 20, 'temas sem futebol');
  // O tema de times vai de A a Z inteiro (o exemplo do pedido).
  assert.equal(themeLetters(getAbcTheme('times')!).length, 26);
  // Frutas pula as letras sem fruta conhecida.
  assert.ok(!themeLetters(getAbcTheme('fruta')!).includes('Y'));
  for (const [q, id] of [['times', 'times'], ['frutas', 'fruta'], ['países', 'pais'], ['seleções', 'pais'], ['nomes de menina', 'menina'], ['times brasileiros', 'times-br'], ['cantores', 'artista'], ['verbos', 'verbo']]) {
    assert.equal(findAbcTheme(q)?.id, id, q);
  }
  assert.equal(findAbcTheme('xyzw'), undefined);
  assert.deepEqual([secondsForLap(0), secondsForLap(1), secondsForLap(2), secondsForLap(3), secondsForLap(9)], [25, 20, 15, 10, 10]);
});

test('Abecedário: validação por lista, IA e letra', async () => {
  const times = getAbcTheme('times')!;
  const none = { lookup: async () => null };
  assert.equal(await abcCheck(times, 'F', 'flamengo', none), 'flamengo');
  assert.equal(await abcCheck(times, 'F', 'o Flamengo', none), 'flamengo', 'artigo no começo');
  assert.equal(await abcCheck(times, 'F', 'Fluminence', none), 'fluminense', 'erro de digitação');
  assert.equal(await abcCheck(times, 'X', 'XV de Piracicaba', none), 'xv de piracicaba');
  assert.equal(await abcCheck(times, 'G', 'Flamengo', none), null, 'letra errada');
  assert.equal(await abcCheck(times, 'B', 'Bananinha FC', none), null, 'fora da lista e sem IA');
  // Fora da lista, a IA decide.
  const ia = { lookup: async () => null, checkWords: async (_l: string, items: Array<{ category: string; word: string }>) => items.map((i) => i.word === 'Boavista de Saquarema') };
  assert.equal(await abcCheck(times, 'B', 'Boavista de Saquarema', ia), 'boavista de saquarema');
  assert.equal(await abcCheck(times, 'B', 'Bananinha FC', ia), null);
  // Jogador de futebol: a busca de jogadores da base.
  const craques = getAbcTheme('jogador')!;
  const lookup = async (q: string) => (normalize(q) === 'zico' ? ({ name: 'Zico' } as never) : null);
  assert.equal(await abcCheck(craques, 'Z', 'Zico', { lookup }), 'zico');
  assert.equal(await abcCheck(craques, 'Z', 'Zezinho do Bairro', { lookup }), null);
});

// ---------------------------------------------------------------- Abecedário: partida

test('Abecedário: partida de A a Z com acerto, conversa, erro, vale, tempo e repetida', async () => {
  const G = 'abecedario@g.us';
  const t = setup(G);
  await t.say('Ana', 'ativar jogos');
  assert.match(asText(await t.say('Ana', 'abrir abecedário xyzw')), /Não achei o tema "xyzw"[\s\S]*Temas do Abecedário/);
  const lobby = await t.say('Ana', 'abrir abecedário times');
  assert.match(full(lobby), /Abecedário[\s\S]*Tema: \*Time de futebol\*/);
  await t.say('Bia', 'entrar');
  await t.say('Caio', 'entrar');
  const start = await t.say('Ana', 'começar');
  let s = await t.state<AbecedarioParty>();
  assert.equal(s.theme, 'times');
  assert.equal(s.letters.length, 26);
  assert.equal(s.order.length, 3);
  assert.match(full(start), /Abecedário\* valendo! Tema: \*Time de futebol\*[\s\S]*🔤 \*A\* · vez de/);
  const who = (i: number) => s.order[i].replace('@s', '');
  const [p1, p2, p3] = [who(0), who(1), who(2)];

  // Quem não está na vez e a conversa de quem está não contam.
  assert.equal(asText(await t.say(p2, 'Arsenal')), '');
  assert.equal(asText(await t.say(p1, 'kkkkk')), '');
  assert.equal(asText(await t.say(p1, 'calma ai, deixa eu pensar')), '', 'não começa com a letra: conversa');
  assert.equal(asText(await t.say(p1, 'Barcelona')), '', 'outra letra: não conta');

  // A: acertou; a B vai para o 2º.
  const a = await t.say(p1, 'Ajax');
  assert.match(full(a), /🔤 \*B\* · vez de \*/);
  assert.match(full(a), new RegExp(`vez de \\*${p2}\\*`));
  s = await t.state<AbecedarioParty>();
  assert.equal(s.hits[`${p1}@s`], 1);

  // B: resposta que não existe elimina; a C vai para o 3º.
  const b = await t.say(p2, 'Bananinha FC');
  assert.match(full(b), /"Bananinha FC" não vale para Time de futebol com B[\s\S]*está fora[\s\S]*vale[\s\S]*🔤 \*C\* · vez de/);
  s = await t.state<AbecedarioParty>();
  assert.equal(s.out.length, 1);
  assert.equal(s.out[0].jid, `${p2}@s`);

  // O anfitrião (Ana) manda "vale": a pessoa volta e a resposta conta.
  const host = 'Ana';
  const vale = await t.say(host, 'vale');
  assert.match(asText(vale), /Vale!.*Bananinha FC.*volta para o jogo/);
  s = await t.state<AbecedarioParty>();
  assert.equal(s.out.length, 0);
  assert.equal(s.hits[`${p2}@s`], 1);
  // Um segundo "vale" não faz nada (não há o que desfazer).
  assert.equal(asText(await t.say(host, 'vale')), '');

  // C: tempo! O 3º cai, a D vai para o 1º.
  const c = await t.tick();
  assert.match(full(c), /Tempo! \*.+\* está fora \(letra C\)[\s\S]*🔤 \*D\* · vez de/);
  s = await t.state<AbecedarioParty>();
  assert.deepEqual(s.out.map((o) => o.why), ['tempo']);
  assert.equal(s.out[0].jid, `${p3}@s`);

  // D e E: os dois que sobraram acertam, alternando a vez.
  await t.say(p1, 'Dínamo de Kiev');
  await t.say(p2, 'Everton');
  s = await t.state<AbecedarioParty>();
  assert.equal(s.letters[s.letter], 'F');
  assert.equal(s.order[s.turn], `${p1}@s`);

  // Pula até o fim da volta com respostas certas e confere a 2ª volta com 20 s.
  const answers: Record<string, string> = {
    F: 'Flamengo', G: 'Grêmio', H: 'Hamburgo', I: 'Internacional', J: 'Juventus', K: 'Krasnodar', L: 'Liverpool', M: 'Milan', N: 'Napoli', O: 'Olimpia',
    P: 'Palmeiras', Q: 'Quilmes', R: 'Roma', S: 'Santos', T: 'Torino', U: 'Udinese', V: 'Vasco', W: 'West Ham', X: 'Xerez', Y: 'Young Boys', Z: 'Zenit',
  };
  let last: Outgoing[] = [];
  for (const l of 'FGHIJKLMNOPQRSTUVWXYZ') {
    s = await t.state<AbecedarioParty>();
    last = await t.say(s.order[s.turn].replace('@s', ''), answers[l]);
  }
  assert.match(full(last), /Fim da volta 1![\s\S]*20s[\s\S]*🔤 \*A\* · vez de/);
  s = await t.state<AbecedarioParty>();
  assert.equal(s.lap, 1);

  // Na 2ª volta, repetir "Ajax" elimina; sobra 1 e a partida acaba.
  const rep = await t.say(s.order[s.turn].replace('@s', ''), 'Ajax');
  assert.match(full(rep), /"Ajax" já foi dito[\s\S]*último de pé! \(\+5\)[\s\S]*Resultado final[\s\S]*caiu no A \(repetiu\)[\s\S]*caiu no C \(tempo\)/);
  const ranking = await t.store.getRanking(G, 10);
  assert.equal(ranking.filter((r) => r.wins === 1).length, 1, 'um campeão');
  assert.equal(ranking.filter((r) => r.losses === 1).length, 2);
});

test('Abecedário: tema sorteado por tipo, letras puladas e imagens', async () => {
  const G = 'abecedario2@g.us';
  const t = setup(G);
  await t.say('Ana', 'ativar jogos');
  await t.say('Ana', 'abrir abecedário geral');
  await t.say('Bia', 'entrar');
  const start = await t.say('Ana', 'começar');
  const s = await t.state<AbecedarioParty>();
  const theme = getAbcTheme(s.theme)!;
  assert.equal(theme.futebol, false, 'geral: tema sem futebol');
  const skipped = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((l) => !s.letters.includes(l));
  if (skipped.length) assert.match(full(start), new RegExp(`ficam de fora: ${skipped.join(', ')}`));
  // "pular" do anfitrião passa a letra sem eliminar ninguém.
  const before = s.letters[s.letter];
  const skip = await t.say('Ana', 'pular');
  assert.match(full(skip), new RegExp(`Letra \\*${before}\\* pulada`));
  assert.equal((await t.state<AbecedarioParty>()).out.length, 0);
  // Placar no meio e as imagens renderizam.
  const board = await t.say('Ana', 'placar');
  assert.equal(board[0].type, 'image');
  for (const o of [...start, ...board]) if (o.type === 'image') assert.ok((await renderImage(o.image)).length > 1000);
  // "temas do abecedário" lista os temas.
  assert.match(asText(await t.say('Bia', 'temas do abecedário')), /Temas do Abecedário[\s\S]*Futebol: times[\s\S]*Geral: /);
});

// ---------------------------------------------------------------- Punição de pontos pelo admin

test('Punição: o admin tira pontos, o ranking desconta e mostra em vermelho; perdoar e virada zeram', async () => {
  const G = 'punicao@g.us';
  const t = setup(G, { canManageGroup: (jid: string) => jid === 'Ana@s' });
  await t.say('Ana', 'ativar jogos');
  const p = (name: string) => ({ jid: `${name}@s`, name });
  const rec = (name: string, result: 'win' | 'draw' | 'loss', n: number) =>
    t.store.recordResults(G, Array.from({ length: n }, () => ({ player: p(name), result })));
  await rec('João', 'win', 3); // 9 pts
  await rec('Bia', 'win', 2);
  await rec('Bia', 'draw', 1); // 7 pts
  await rec('Caio', 'win', 1); // 3 pts
  await t.store.getSeason(G);

  // Quem não é admin não pune; "punir" sozinho (pode ser resposta de jogo) não é comando.
  assert.match(asText(await t.say('Bia', 'punir @João 6 trapaça', { mentions: ['João@s'] })), /Só o admin do bot tira ou devolve pontos/);
  assert.doesNotMatch(asText(await t.say('Bia', 'punir')), /admin do bot tira/);
  assert.doesNotMatch(asText(await t.say('Ana', 'punir')), /Punição/);

  // Pelo @: pontos, motivo, antes e depois, posição.
  const out = asText(await t.say('Ana', 'punir @João 6 combinou a resposta no Impostor', { mentions: ['João@s'] }));
  assert.match(out, /🟥 \*Punição no ranking\*\n\*João\* perde \*6 pontos\* por trapaça comprovada\.\n📝 Motivo: combinou a resposta no Impostor\n📊 Agora: \*3 pts\* \(era 9\) · 2º lugar/);
  let rows = await t.store.getRanking(G, 10);
  assert.deepEqual(rows.map((r) => [r.name, r.penalty ?? 0]), [['Bia', 0], ['João', 6], ['Caio', 0]]);

  // Respondendo a mensagem da pessoa, com "pontos por" no meio.
  assert.match(asText(await t.say('Ana', 'punir 2 pontos por xingar no grupo', { quotedParticipant: 'Caio@s' })), /\*Caio\* perde \*2 pontos\*[\s\S]*Motivo: xingar no grupo[\s\S]*\*1 pts\* \(era 3\)/);
  // Pelo nome do ranking; motivo antes do número também vale com o @.
  assert.match(asText(await t.say('Ana', 'punir @Bia trapaça no Caô 1', { mentions: ['Bia@s'] })), /\*Bia\* perde \*1 ponto\*[\s\S]*Motivo: trapaça no Caô/);
  assert.match(asText(await t.say('Ana', 'punir joão 1 de novo')), /\*João\* perde \*1 ponto\*[\s\S]*Punições dele\(a\) na temporada: −7 pts/);

  // Erros: limite, motivo, quem não está no ranking, nome que não existe.
  assert.match(asText(await t.say('Ana', 'punir Bia 31 trapaça')), /de 1 a 30 pontos/);
  assert.match(asText(await t.say('Ana', 'punir Bia 3')), /motivo é obrigatório/);
  assert.match(asText(await t.say('Ana', 'punir @Dudu 3 trapaça', { mentions: ['Dudu@s'] })), /não está no ranking da \*Temporada 1\*/);
  assert.match(asText(await t.say('Ana', 'punir Zé 3 trapaça')), /Não achei "Zé" no ranking/);
  assert.match(asText(await t.say('Ana', 'punir @João @Bia 3 trapaça', { mentions: ['João@s', 'Bia@s'] })), /Uma pessoa por vez/);

  // Ranking: imagem com a punição e a ordem já descontada.
  const img = await t.say('Bia', 'ranking');
  assert.equal(img[0].type, 'image');
  if (img[0].type === 'image') {
    assert.match(imageAsText(img[0].image) ?? '', /1º Bia · 6 pts \(−1 de punição\)[\s\S]*2º João · 2 pts \(−7 de punição\)[\s\S]*3º Caio · 1 pts \(−2 de punição\)/);
    assert.ok((await renderImage(img[0].image)).length > 1000);
  }

  // Lista para todos.
  const lista = asText(await t.say('Caio', 'punições'));
  assert.match(lista, /Punições · Temporada 1[\s\S]*\*João\* · −7 pts no ranking\n• \d\d\/\d\d: −6 · combinou a resposta no Impostor\n• \d\d\/\d\d: −1 · de novo/);
  assert.match(lista, /\*Caio\* · −2 pts no ranking[\s\S]*xingar no grupo/);

  // Perdão parcial e total.
  assert.match(asText(await t.say('Ana', 'perdoar @João 2', { mentions: ['João@s'] })), /🕊️ \*João\* foi perdoado\(a\): \*2 pontos\* de volta[\s\S]*Ainda sobra punição de −5 pts/);
  assert.match(asText(await t.say('Ana', 'tirar a punição do Caio')), /\*Caio\* foi perdoado\(a\): \*2 pontos\* de volta/);
  assert.match(asText(await t.say('Ana', 'perdoar Caio')), /\*Caio\* não tem punição/);
  assert.match(asText(await t.say('Bia', 'perdoar @João', { mentions: ['João@s'] })), /Só o admin/);
  assert.match(asText(await t.say('Caio', 'punições')), /\*Caio\* · perdoado\(a\)/);
  rows = await t.store.getRanking(G, 10);
  assert.equal(rows.find((r) => r.name === 'João')?.penalty, 5);
  assert.equal(rows.find((r) => r.name === 'Caio')?.penalty, undefined);

  // Virada de temporada: o ranking fechado guarda a punição; a nova começa limpa.
  await t.say('Ana', 'virada de temporada');
  const [closed] = await t.store.listSeasons(G);
  assert.equal(closed.ranking?.find((r) => r.name === 'João')?.penalty, 5);
  assert.match(asText(await t.say('Caio', 'punições')), /Ninguém foi punido na \*Temporada 2\*/);
  assert.match(asText(await t.say('Ana', 'punir João 3 trapaça')), /Não achei "João" no ranking da \*Temporada 2\*/);
});

test('Rodada 27: ajuda, ajuda adm e novidades', async () => {
  const { GROUP_GAMES } = await import('../src/lib/game/commands');
  const { adminHelpText } = await import('../src/lib/game/adminHelp');
  const { NEWS, NEWS_LINE_MAX } = await import('../src/lib/game/novidades');
  assert.ok(GROUP_GAMES.some(([c]) => c === 'abrir abecedário'));
  const adm = adminHelpText('https://exemplo');
  assert.match(adm, /punir @pessoa 6 motivo[\s\S]*perdoar @pessoa[\s\S]*punições/);
  const news = NEWS.find((n) => n.id === '2026-12-10c')!;
  assert.ok(news.items.some((i) => /Abecedário/.test(i.head)));
  assert.ok(news.items.some((i) => /Trapaça/.test(i.head) && i.games?.includes('impostor')));
  for (const i of news.items) for (const l of [i.head, ...i.lines]) assert.ok(l.length <= NEWS_LINE_MAX, l);
});
