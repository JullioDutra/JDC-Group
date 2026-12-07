import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { handleMessage } from '../src/lib/game/engine';
import { adminHelpText } from '../src/lib/game/adminHelp';
import { helpText } from '../src/lib/game/commands';
import type { EleicaoChapaView, ImageSpec, Outgoing } from '../src/lib/game/types';
import { ballotEdition, eleicaoKey, eleicaoSpec, newEleicao, parseChapa, parseVote, splitChapa, type Eleicao } from '../src/lib/eleicao/logic';
import { handleEleicao } from '../src/lib/eleicao/whatsapp';
import { imageAsText } from '../src/lib/images/fallback';
import { renderImage } from '../src/lib/images/render';
import { MemoryStore } from '../src/lib/store/memory';
import { asText } from './helpers';

/** Eleições ADM (plano 47): 3 chapas, só o admin conduz, voto secreto no privado. */

const ADMIN = 'admin@s.whatsapp.net';
const jid = (who: string) => `${who.toLowerCase()}@s.whatsapp.net`;
type Img = Extract<Outgoing, { type: 'image' }>;
type Dm = Extract<Outgoing, { type: 'dm' }>;
type EleicaoImg = Extract<ImageSpec, { kind: 'eleicao' }>;
const img = (out: Outgoing[]) => out.find((o): o is Img => o.type === 'image');
const dm = (out: Outgoing[]) => out.find((o): o is Dm => o.type === 'dm');
const spec = (out: Outgoing[]): EleicaoImg => {
  const s = img(out)?.image;
  assert.ok(s && s.kind === 'eleicao', `esperava imagem da eleição, veio: ${asText(out)}`);
  return s as EleicaoImg;
};
const chapa = (s: EleicaoImg, id: string) => s.chapas.find((c) => c.id === id) as EleicaoChapaView;

function setup(G: string, store = new MemoryStore()) {
  let id = 0;
  const deps = { store, lookup: async () => null, canManageGroup: (j: string) => j === ADMIN, now: () => new Date('2026-12-07T15:00:00Z') };
  const say = (who: string, text: string, extra: { senderJid?: string; senderAliases?: string[]; mentions?: string[]; quotedParticipant?: string } = {}) =>
    handleMessage({ id: `e${++id}`, groupJid: G, groupName: 'Resenha FC', senderJid: who === 'admin' ? ADMIN : jid(who), senderName: who, text, ...extra }, deps);
  const pv = (who: string, text: string) => handleMessage({ id: `p${++id}`, groupJid: jid(who), senderJid: jid(who), senderName: who, text, private: true }, deps);
  return { store, say, pv };
}

test('Eleições ADM: segredo do admin (fora do ajuda, das novidades e da página)', async () => {
  const { say } = setup('segredo@g.us');
  // Antes de o admin abrir, nenhum comando da eleição responde, nem para revelar que existe.
  for (const cmd of ['candidatar chapa cartola', 'candidatos', 'eleições', 'votar', 'encerrar candidatura', 'iniciar votação adm', 'resultado eleições']) {
    assert.equal(asText(await say('Ana', cmd)), '', cmd);
  }
  assert.equal(asText(await say('Ana', 'ativar eleições adm')), '', 'quem não é admin não abre (e não fica sabendo)');
  assert.doesNotMatch(helpText('Duelo de Craques'), /elei[cç]/i);
  for (const file of ['src/lib/game/novidades.ts', 'src/app/page.tsx', 'src/lib/game/commands.ts', 'src/lib/images/help.ts']) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /elei[cç][aãõo]/i, file);
  }
  const adm = adminHelpText('https://duelo.exemplo');
  assert.match(adm, /ativar eleições adm/);
  assert.match(adm, /candidatar chapa entretenimento \| cartola \| gestão/);
  assert.match(adm, /iniciar votação adm[\s\S]*encerrar votação adm/);
});

test('Eleições ADM: chapas pelo nome, apelido, erro de digitação ou número', () => {
  const cases: Array<[string, string | null]> = [
    ['entretenimento', 'entretenimento'], ['entreterimento', 'entretenimento'], ['chapa 1', 'entretenimento'], ['jogos', 'entretenimento'],
    ['cartola', 'cartola'], ['da cartola', 'cartola'], ['2', 'cartola'],
    ['gestão', 'gestao'], ['gestao grupo', 'gestao'], ['gestão do grupo', 'gestao'], ['gestão membros', 'gestao'], ['3', 'gestao'],
    ['presidente', null], ['', null],
  ];
  for (const [raw, want] of cases) assert.equal(parseChapa(raw)?.id ?? null, want, raw);

  const e = newEleicao('g', undefined, 'admin', 0, null);
  const add = (c: 'entretenimento' | 'cartola' | 'gestao', n: string) => e.candidates[c].push({ jid: n, ids: [n], name: n, at: 0 });
  add('entretenimento', 'a'); add('entretenimento', 'b'); add('cartola', 'c'); add('gestao', 'd'); add('gestao', 'e'); add('gestao', 'f');
  // Cédula: Entretenimento (2) e Gestão (3); Cartola tem 1 só (aclamação).
  assert.deepEqual(parseVote('2 3', e), { numbers: [2, 3] });
  assert.deepEqual(parseVote('23', e), { numbers: [2, 3] });
  assert.deepEqual(parseVote('voto 0 1', e), { numbers: [0, 1] });
  assert.deepEqual(parseVote('votar 1, 2', e), { numbers: [1, 2] }, 'com vírgula também vale');
  assert.match((parseVote('2', e) as { error: string }).error, /2 números/);
  assert.match((parseVote('3 1', e) as { error: string }).error, /Entretenimento.*de 1 a 2/);
  assert.equal(parseVote('bom dia', e), null);
});

test('Eleições ADM: candidaturas, votação secreta no privado e resultado', async () => {
  const { store, say, pv } = setup('eleicao@g.us');

  const open = await say('admin', 'ativar eleições adm');
  const abertura = spec(open);
  assert.equal(abertura.phase, 'abertura');
  assert.equal(abertura.group, 'Resenha FC');
  assert.deepEqual(abertura.chapas.map((c) => c.name), ['Entretenimento', 'Cartola', 'Gestão do Grupo']);
  assert.ok(abertura.chapas.every((c) => c.duties.length === 3), 'cada chapa mostra as funções');
  assert.match(img(open)!.caption!, /Entretenimento\*: jogos, quiz, bolão[\s\S]*Cartola[\s\S]*Gestão do Grupo\*: convidar, remover \(ban\)/);
  assert.match(asText(await say('admin', 'ativar eleições adm')), /Já há Eleições ADM em andamento/);

  // Candidaturas (uma chapa por pessoa).
  const ana = spec(await say('Ana', 'candidatar chapa entretenimento'));
  assert.equal(ana.phase, 'candidatos');
  assert.deepEqual(chapa(ana, 'entretenimento').candidates, [{ n: 1, name: 'Ana', isNew: true }]);
  await say('Bia', 'candidatar chapa cartola');
  await say('Caio', 'candidatar chapa gestão');
  await say('Duda', 'me candidatar gestao do grupo', { senderJid: 'duda@lid', senderAliases: [jid('Duda')] });
  await say('Edu', 'candidatar chapa 1');
  await say('Fabi', 'candidatar chapa entreterimento');
  assert.match(asText(await say('Ana', 'candidatar chapa entretenimento')), /já está na chapa \*Entretenimento\*/);
  assert.match(asText(await say('Fabi', 'candidatar chapa cartola')), /trocou de chapa[\s\S]*Cartola[\s\S]*saiu de Entretenimento/);
  assert.match(asText(await say('Gabi', 'candidatar')), /Qual chapa\?/);
  assert.match(asText(await say('Gabi', 'candidatar chapa presidente')), /Qual chapa\?/);
  assert.match(asText(await say('Fabi', 'desistir candidatura')), /Fabi\* saiu da chapa \*Cartola\*/);
  assert.match(asText(await say('Fabi', 'desistir candidatura')), /não está em nenhuma chapa/);
  await say('Hugo', 'candidatar chapa cartola');
  assert.match(asText(await say('admin', 'remover candidato cartola 9')), /tem 2 candidatos/);
  assert.match(asText(await say('admin', 'remover candidato cartola 2')), /Hugo saiu da chapa \*Cartola\*/);
  assert.match(asText(await say('Bia', 'encerrar candidatura')), /Só o admin/);

  const quadro = spec(await say('Ana', 'candidatos'));
  assert.deepEqual(quadro.chapas.map((c) => c.candidates.map((x) => x.name)), [['Ana', 'Edu'], ['Bia'], ['Caio', 'Duda']]);

  // "iniciar votação" sem o "adm" é dos Melhores do Ano enquanto a eleição não está nessa etapa.
  assert.match(asText(await say('admin', 'iniciar votação')), /Ainda não dá/);
  assert.match(asText(await say('admin', 'iniciar votação adm')), /Encerre as candidaturas antes/);

  const fechada = spec(await say('admin', 'encerrar candidatura'));
  assert.equal(fechada.phase, 'fechada');
  assert.deepEqual(fechada.chapas.map((c) => c.status), ['disputa', 'aclamacao', 'disputa']);
  assert.match(asText(await say('Hugo', 'candidatar chapa cartola')), /já foram encerradas/);
  assert.match(asText(await say('Bia', 'iniciar votação adm')), /Só o admin/);

  const votacao = await say('admin', 'iniciar votação');
  const cedulaGrupo = spec(votacao);
  assert.equal(cedulaGrupo.phase, 'cedula');
  assert.equal(cedulaGrupo.note, 'grupo');
  assert.deepEqual(cedulaGrupo.chapas.map((c) => c.order ?? null), [1, null, 2], 'Cartola (aclamação) fica fora da cédula');
  assert.match(img(votacao)!.caption!, /Votação aberta[\s\S]*Mande \*votar\* aqui no grupo/);

  // Quem não pediu a cédula no grupo não vota pelo privado (e o bot não revela nada).
  assert.equal(asText(await pv('Zé', '1 2')), '');

  // Ana: pede no grupo, a cédula (imagem) chega no privado.
  const pedido = await say('Ana', 'votar');
  assert.match(asText(pedido), /\[react:📩\]/);
  const cedula = dm(pedido)!;
  assert.equal(cedula.to, jid('Ana'));
  assert.ok(cedula.image?.kind === 'eleicao' && cedula.image.phase === 'cedula' && !cedula.image.note);
  assert.match(cedula.text, /1ª Entretenimento: 1\. Ana · 2\. Edu\n2ª Gestão do Grupo: 1\. Caio · 2\. Duda/);
  assert.match(asText(await pv('Ana', '1 9')), /Gestão do Grupo\* o número vai de 1 a 2/);
  assert.match(asText(await pv('Ana', '1')), /Mande 2 números/);
  const conf = await pv('Ana', '2 1');
  const confirmado = spec(conf);
  assert.equal(confirmado.phase, 'confirmado');
  assert.deepEqual(confirmado.chapas.map((c) => c.choice ?? null), ['Edu', null, 'Caio']);
  assert.match(img(conf)!.caption!, /Voto confirmado[\s\S]*Entretenimento\*: Edu[\s\S]*Gestão do Grupo\*: Caio/);

  // Sem segundo voto, nem pelo privado nem pelo grupo.
  await pv('Ana', '1 1');
  assert.equal((await store.listBallots(ballotEdition((await store.getImportState(eleicaoKey('eleicao@g.us'))) as Eleicao))).length, 1);
  assert.match(asText(await pv('Ana', 'votar')), /já votou/);
  const again = await say('Ana', 'votar');
  assert.match(dm(again)!.text, /já votou/);
  assert.equal(dm(again)!.image, undefined);

  // Bia pede a cédula de novo no privado e vota em branco no Entretenimento.
  await say('Bia', 'quero votar');
  assert.equal(spec(await pv('Bia', 'cédula')).phase, 'cedula');
  await pv('Bia', '0 2');
  await say('Caio', 'votar');
  await pv('Caio', 'voto 2 2');
  // Duda pede no grupo pelo @lid e responde do número: é a mesma pessoa.
  await say('Duda', 'votar', { senderJid: 'duda@lid', senderAliases: [jid('Duda')] });
  assert.equal(spec(await pv('Duda', '22')).phase, 'confirmado');
  assert.match(dm(await say('Duda', 'votar'))!.text, /já votou/);

  // Parcial: só quantos votaram, nunca quem está na frente.
  const parcial = await say('Gabi', 'eleições');
  const p = spec(parcial);
  assert.equal(p.phase, 'parcial');
  assert.equal(p.voters, 4);
  assert.ok(p.chapas.every((c) => c.candidates.every((x) => x.votes === undefined)));
  assert.match(asText(await say('Gabi', 'resultado eleições')), /O resultado sai quando o admin encerrar/);
  assert.match(asText(await say('Bia', 'encerrar votação adm')), /Só o admin/);

  // O voto não guarda nome nem número.
  const e = (await store.getImportState(eleicaoKey('eleicao@g.us'))) as Eleicao;
  const ballots = await store.listBallots(ballotEdition(e));
  assert.equal(ballots.length, 4);
  // As escolhas guardam o id do candidato votado (público); do eleitor, só a marca cifrada.
  const voterIds = ['Ana', 'Bia', 'Caio', 'Duda'].flatMap((n) => [jid(n), n.toLowerCase()]).concat('duda@lid');
  for (const { choices: _c, ...b } of ballots) {
    assert.equal(b.name, 'eleitor');
    assert.match(b.email, /^[0-9a-f]{40}$/);
    assert.equal(b.ipHash, null);
    assert.ok(!Object.values(b).some((v) => typeof v === 'string' && voterIds.some((id) => v.toLowerCase() === id || v.includes('@'))), JSON.stringify(b));
  }

  const fim = await say('admin', 'encerrar votação');
  const r = spec(fim);
  assert.equal(r.phase, 'resultado');
  assert.equal(r.voters, 4);
  const ent = chapa(r, 'entretenimento');
  assert.deepEqual(ent.candidates.map((x) => [x.name, x.votes, x.win ?? false]), [['Edu', 3, true], ['Ana', 0, false]]);
  assert.equal(ent.brancos, 1);
  assert.equal(chapa(r, 'cartola').status, 'aclamacao');
  assert.deepEqual(chapa(r, 'gestao').candidates.map((x) => [x.name, x.votes, x.pct]), [['Duda', 3, 75], ['Caio', 1, 25]]);
  assert.match(img(fim)!.caption!, /Entretenimento\*: Edu \(3 votos, 100%\)[\s\S]*Cartola\*: Bia \(aclamação\)[\s\S]*Gestão do Grupo\*: Duda \(3 votos, 75%\)[\s\S]*4 pessoas votaram/);

  // Depois do fim: o resultado de novo; "votar" e "iniciar votação" voltam a ser de outros comandos.
  assert.equal(spec(await say('Gabi', 'resultado eleições')).phase, 'resultado');
  assert.equal(asText(await say('Edu', 'votar')), '');
  assert.match(asText(await pv('Edu', '1 1')), /^$/);
  assert.match(asText(await say('admin', 'iniciar votação')), /Ainda não dá/);
  assert.match(asText(await say('admin', 'encerrar votação adm')), /já foi encerrada/);
});

test('Eleições ADM: sem disputa sai direto (aclamação e vaga), cancelar e recomeçar', async () => {
  const { say } = setup('aclama@g.us');
  await say('admin', 'abrir eleições adm');
  await say('Ana', 'candidatar chapa cartola');
  const fechada = await say('admin', 'fechar candidaturas');
  assert.match(img(fechada)!.caption!, /resultado sai direto \(aclamação\)/);
  assert.match(asText(await say('admin', 'reabrir candidatura')), /Candidaturas reabertas/);
  await say('admin', 'encerrar candidatura');
  const r = spec(await say('admin', 'iniciar votação adm'));
  assert.equal(r.phase, 'resultado');
  assert.deepEqual(r.chapas.map((c) => c.status), ['vaga', 'aclamacao', 'vaga']);
  assert.match(asText(await say('admin', 'cancelar eleições adm')), /já terminaram/);

  // Nova eleição depois do fim; cancelar some com ela.
  assert.equal(spec(await say('admin', 'ativar eleições adm')).phase, 'abertura');
  assert.deepEqual(spec(await say('Bia', 'candidatos')).chapas.map((c) => c.candidates.length), [0, 0, 0], 'começa do zero');
  assert.equal(asText(await say('Bia', 'cancelar eleições adm')), '', 'quem não é admin não cancela');
  assert.match(asText(await say('admin', 'cancelar eleições adm')), /canceladas/);
  assert.equal(asText(await say('Bia', 'candidatos')), '');
  assert.equal(asText(await say('Bia', 'candidatar chapa cartola')), '');
});

test('Eleições ADM: candidaturas ao mesmo tempo não se perdem; "votar" do anfitrião do Impostor segue para o jogo', async () => {
  const { store, say } = setup('corrida@g.us');
  await say('admin', 'ativar eleições adm');
  const names = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fabi', 'Gabi', 'Hugo', 'Iara'];
  await Promise.all(names.map((n, i) => say(n, `candidatar chapa ${['entretenimento', 'cartola', 'gestão'][i % 3]}`)));
  const e = (await store.getImportState(eleicaoKey('corrida@g.us'))) as Eleicao;
  assert.equal(Object.values(e.candidates).flat().length, names.length, 'todas as candidaturas foram gravadas');
  assert.equal(e.rev, names.length + 1);

  await say('Ana', 'desistir candidatura');
  await say('admin', 'encerrar candidatura');
  await say('admin', 'iniciar votação adm');
  // Partida de Impostor aberta com Bia de anfitriã: o "votar" dela é do jogo; "votar adm" é da eleição.
  const fake = Object.create(store) as MemoryStore;
  fake.getActiveMatch = async () => ({ id: 'm', groupJid: 'corrida@g.us', version: 1, state: { kind: 'party', status: 'PLAYING', host: { jid: jid('Bia'), name: 'Bia' } } }) as never;
  const msg = (who: string, text: string) => ({ id: `x${who}${text}`, groupJid: 'corrida@g.us', senderJid: jid(who), senderName: who, text });
  const now = new Date('2026-12-07T15:00:00Z');
  assert.equal(await handleEleicao(msg('Bia', 'votar'), fake, false, now), null);
  assert.ok(dm((await handleEleicao(msg('Bia', 'votar adm'), fake, false, now))!));
  assert.ok(dm((await handleEleicao(msg('Caio', 'votar'), fake, false, now))!), 'quem não é o anfitrião vota normal');
});

test('Eleições ADM: o admin adiciona candidato pelo @, pela resposta ou pelo número', async () => {
  const { store, say } = setup('adiciona@g.us');
  const JOAO = '5511988887777@s.whatsapp.net';
  const LID = '123456789012345@lid';
  await say('admin', 'ativar eleições adm');
  assert.deepEqual(splitChapa('gestão do grupo João Silva'), { chapa: parseChapa('gestao')!, rest: 'João Silva' });
  assert.deepEqual(splitChapa('na chapa Cartola'), { chapa: parseChapa('cartola')!, rest: '' });
  assert.equal(splitChapa('João cartola'), null);

  // Só o admin; o nome vem do fim da mensagem, com acento e maiúscula.
  assert.match(asText(await say('Ana', 'adicionar candidato cartola @5511988887777', { mentions: [JOAO] })), /Só o admin/);
  const add = await say('admin', 'adicionar candidato cartola @5511988887777 João Silva', { mentions: [JOAO] });
  assert.match(img(add)!.caption!, /João Silva\* entrou na chapa \*Cartola\*/);
  assert.deepEqual(chapa(spec(add), 'cartola').candidates, [{ n: 1, name: 'João Silva', isNew: true }]);
  assert.match(asText(await say('admin', 'adicionar candidato cartola @5511988887777 João', { mentions: [JOAO] })), /já está na chapa \*Cartola\*/);
  // A chapa também pode vir depois do @; sem nome digitado, usa o nome que já está no quadro.
  assert.match(img(await say('admin', 'incluir candidato @5511988887777 na chapa gestão', { mentions: [JOAO] }))!.caption!, /João Silva\* foi para a chapa \*Gestão do Grupo\* \(saiu de Cartola\)/);

  // Sem nome conhecido: pede o nome. Com o nome no ranking do grupo: usa o ranking.
  assert.match(asText(await say('admin', 'adicionar candidato cartola @123456789012345', { mentions: [LID] })), /Não sei o nome dessa pessoa[\s\S]*adicionar candidato cartola @pessoa João/);
  await store.recordResult('adiciona@g.us', [{ jid: LID, name: 'Rafa Lid' }, { jid: 'x@s.whatsapp.net', name: 'X' }], 0);
  assert.match(img(await say('admin', 'adicionar candidato cartola @123456789012345', { mentions: [LID] }))!.caption!, /Rafa Lid\* entrou na chapa \*Cartola\*/);

  // Respondendo a mensagem da pessoa, ou com o número digitado.
  assert.match(img(await say('admin', 'adicionar candidato entretenimento Bia Souza', { quotedParticipant: '5521977776666@s.whatsapp.net' }))!.caption!, /Bia Souza\* entrou na chapa \*Entretenimento\*/);
  assert.match(img(await say('admin', 'adicionar candidato 1 +55 31 96666-5555 Caio'))!.caption!, /Caio\* entrou na chapa \*Entretenimento\*/);

  // Erros: sem pessoa, duas pessoas, sem chapa.
  assert.match(asText(await say('admin', 'adicionar candidato cartola Fulano')), /Marque a pessoa com @/);
  assert.match(asText(await say('admin', 'adicionar candidato cartola @a @b', { mentions: [JOAO, LID] })), /Uma pessoa por vez/);
  assert.match(asText(await say('admin', 'adicionar candidato @5511988887777 João', { mentions: [JOAO] })), /Qual chapa\?/);

  // A pessoa adicionada pode desistir sozinha (o bot reconhece pelo número).
  assert.match(asText(await say('Caio', 'desistir candidatura', { senderJid: '5531966665555@s.whatsapp.net' })), /saiu da chapa \*Entretenimento\*/);

  // Também com as candidaturas encerradas; com a votação aberta, não.
  await say('admin', 'encerrar candidatura');
  const closed = spec(await say('admin', 'adicionar candidato gestão @5521977776666', { mentions: ['5521977776666@s.whatsapp.net'] }));
  assert.equal(closed.phase, 'fechada');
  assert.deepEqual(closed.chapas.map((c) => c.candidates.map((x) => x.name)), [[], ['Rafa Lid'], ['João Silva', 'Bia Souza']]);
  await say('admin', 'iniciar votação adm');
  assert.match(asText(await say('admin', 'adicionar candidato cartola @5511988887777', { mentions: [JOAO] })), /votação aberta, os candidatos não mudam/);
});

test('Eleições ADM: as imagens de todas as etapas saem (e o texto de reserva)', async () => {
  const e = newEleicao('g', 'Grupo dos Resenheiros do Futebol', 'admin', 0, null);
  const long = ['Maria Eduarda Albuquerque', 'João Pedro Vasconcelos', 'Ana Beatriz 🦁⚽', 'Carlos', 'Luiz Fernando', 'Gabriel', 'Rafaela', 'Wellington'];
  for (const c of ['entretenimento', 'gestao'] as const) long.forEach((n, i) => e.candidates[c].push({ jid: `${c}${i}`, ids: [], name: n, at: 0 }));
  e.candidates.cartola.push({ jid: 'solo', ids: [], name: 'Solo', at: 0 });
  const results = (await import('../src/lib/eleicao/logic')).apurar(e, []);
  const specs: ImageSpec[] = [
    eleicaoSpec(e, 'abertura'),
    eleicaoSpec(e, 'candidatos', { highlight: 'gestao7' }),
    eleicaoSpec({ ...e, phase: 'fechada' }, 'fechada'),
    eleicaoSpec({ ...e, phase: 'votacao' }, 'cedula', { note: 'grupo' }),
    eleicaoSpec({ ...e, phase: 'votacao' }, 'cedula'),
    eleicaoSpec({ ...e, phase: 'votacao' }, 'confirmado', { choices: { entretenimento: 'entretenimento0', gestao: null } }),
    eleicaoSpec({ ...e, phase: 'votacao' }, 'parcial', { voters: 1 }),
    eleicaoSpec({ ...e, phase: 'encerrada' }, 'resultado', { results, voters: 0 }),
  ];
  for (const s of specs) {
    const png = await renderImage(s);
    assert.ok(png.length > 20_000, `${(s as EleicaoImg).phase} renderizou`);
    assert.match(imageAsText(s) ?? '', /Eleições ADM/);
  }
});
