import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleMessage } from '../src/lib/game/engine';
import type { Outgoing } from '../src/lib/game/types';
import { renderImage } from '../src/lib/images/render';
import { getStore } from '../src/lib/store';
import { MemoryStore } from '../src/lib/store/memory';
import {
  EDITION_ID, effectiveStatus, emptyEdition, ipHash, lockedChange, normalizeEmail, publicEdition, readinessProblems, tally, validateChoices,
} from '../src/lib/votacao/logic';
import { adminSnapshot, castVote, changeStatus, importDossier, loadEdition, saveFromAdmin } from '../src/lib/votacao/service';
import type { Ballot, VoteEdition } from '../src/lib/votacao/types';
import { announceSpec, categorySpec, summarySpec } from '../src/lib/votacao/whatsapp';
import { asText } from './helpers';

const cats = [
  { id: 'c1', name: 'Cartoleiro do Ano', nominees: [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Bia' }, { id: 'c', name: 'Caio' }] },
  { id: 'c2', name: 'Pérola do Ano', nominees: [{ id: 'd', name: 'Duda' }, { id: 'e', name: 'Edu' }] },
];

const ballot = (id: string, choices: Record<string, string | null>, voided = false): Ballot => ({
  id, editionId: EDITION_ID, name: id, email: `${id}@x.com`, choices, createdAt: '2026-12-10T12:00:00.000Z', voided,
});

test('Votação: e-mail normalizado (Gmail sem pontos e sem +), estado pelo relógio e prontidão', () => {
  assert.equal(normalizeEmail(' Joao.Silva+mda@GMAIL.com '), 'joaosilva@gmail.com');
  assert.equal(normalizeEmail('joao.silva@googlemail.com'), 'joaosilva@gmail.com');
  assert.equal(normalizeEmail('joao.silva@empresa.com.br'), 'joao.silva@empresa.com.br', 'fora do Gmail o ponto conta');
  assert.equal(normalizeEmail('sem-arroba'), null);
  assert.equal(normalizeEmail('a@b'), null);

  const base = { startsAt: '2026-12-10T12:00:00Z', endsAt: '2026-12-20T23:00:00Z' };
  assert.equal(effectiveStatus({ status: 'agendada', ...base }, new Date('2026-12-09T00:00:00Z')), 'agendada');
  assert.equal(effectiveStatus({ status: 'agendada', ...base }, new Date('2026-12-11T00:00:00Z')), 'aberta', 'agendada abre sozinha');
  assert.equal(effectiveStatus({ status: 'aberta', ...base }, new Date('2026-12-21T00:00:00Z')), 'encerrada', 'aberta fecha sozinha');
  assert.equal(effectiveStatus({ status: 'rascunho', ...base }, new Date('2026-12-11T00:00:00Z')), 'rascunho', 'rascunho não abre pelo relógio');

  const e: VoteEdition = { ...emptyEdition(2026), categories: [{ id: 'x', name: 'Só um', nominees: [{ id: 'n', name: 'N' }] }] };
  assert.match(readinessProblems(e).join(' '), /pelo menos 2 indicados/);
  assert.deepEqual(readinessProblems({ ...e, categories: cats }), []);
  assert.match(readinessProblems({ ...e, categories: cats, startsAt: base.endsAt, endsAt: base.startsAt }).join(' '), /fim precisa ser depois/);
});

test('Votação: cédula completa (pular vale), contagem com empate, abstenção e voto anulado', () => {
  const e: VoteEdition = { ...emptyEdition(2026), categories: cats };
  assert.equal(validateChoices(e, { c1: 'a' }).ok, false, 'falta categoria');
  assert.equal(validateChoices(e, { c1: 'zzz', c2: 'd' }).ok, false, 'indicado de outra categoria');
  assert.equal(validateChoices(e, { c1: null, c2: null }).ok, false, 'ao menos uma escolha');
  assert.deepEqual(validateChoices(e, { c1: 'a', c2: null, extra: 'x' }), { ok: true, choices: { c1: 'a', c2: null } });

  const t = tally(e, [
    ballot('1', { c1: 'a', c2: 'd' }),
    ballot('2', { c1: 'b', c2: 'd' }),
    ballot('3', { c1: 'a', c2: null }),
    ballot('4', { c1: 'b', c2: 'e' }),
    ballot('5', { c1: 'c', c2: 'e' }, true),
  ]);
  assert.deepEqual(t[0].rows.map((r) => [r.nominee.name, r.votes, r.pct]), [['Ana', 2, 50], ['Bia', 2, 50], ['Caio', 0, 0]]);
  assert.deepEqual(t[0].leaders, ['a', 'b'], 'empate no topo');
  assert.equal(t[1].abstentions, 1);
  assert.equal(t[1].total, 3);
  assert.deepEqual(t[1].leaders, ['d']);
  assert.equal(Math.round(t[1].rows[0].pct), 67);

  // Com votos: texto pode mudar, indicados não.
  const renamed = structuredClone(cats);
  renamed[0].nominees[0].name = 'Ana Clara';
  assert.equal(lockedChange(cats, renamed), null);
  const removed = structuredClone(cats);
  removed[0].nominees.pop();
  assert.match(lockedChange(cats, removed) ?? '', /não incluir nem tirar/);

  // A página pública não leva votos nem e-mails.
  const pub = JSON.stringify(publicEdition({ ...e, status: 'aberta' }, new Date()));
  assert.doesNotMatch(pub, /email|votes|@/);
});

test('Votação: abrir, votar, e-mail repetido, limite por rede e parciais do admin', async () => {
  const store = new MemoryStore();
  const now = new Date();
  assert.match((await castVote(store, { name: 'Ana', email: 'ana@x.com', choices: {} }, now, null) as { error: string }).error, /ainda não abriu/);
  assert.match((await changeStatus(store, 'abrir', now) as { error: string }).error, /Ainda não dá/);

  const dossier = await importDossier(store);
  assert.equal((dossier as { added: number }).added, 22);
  assert.equal(((await importDossier(store)) as { added: number }).added, 0, 'não duplica');
  await saveFromAdmin(store, { name: 'Melhores do Ano 2026', categories: cats, endsAt: new Date(now.getTime() + 86_400_000).toISOString() });
  const opened = await changeStatus(store, 'abrir', now);
  assert.ok('edition' in opened && opened.edition.status === 'aberta');

  const vote = (email: string, ip: string | null, choices: Record<string, string | null> = { c1: 'a', c2: 'd' }) =>
    castVote(store, { name: 'Pessoa', email, choices }, now, ipHash(ip, 'segredo'));
  assert.deepEqual(await vote('joao.silva@gmail.com', '10.0.0.1'), { ok: true });
  const dup = await vote('JoaoSilva+outro@gmail.com', '10.0.0.2');
  assert.equal((dup as { status: number }).status, 409, 'mesmo Gmail com ponto e + é o mesmo e-mail');
  assert.match((await vote('x', '10.0.0.2') as { error: string }).error, /e-mail/);
  assert.match((await castVote(store, { name: 'A', email: 'a@x.com', choices: {} }, now, null) as { error: string }).error, /nome/);

  // Mesma rede: até 6 votos por hora (uma casa com várias pessoas consegue votar).
  for (let i = 0; i < 5; i += 1) assert.deepEqual(await vote(`casa${i}@x.com`, '10.0.0.1'), { ok: true });
  assert.equal(((await vote('casa9@x.com', '10.0.0.1')) as { status: number }).status, 429);
  assert.deepEqual(await vote('outra@x.com', '10.0.0.3', { c1: 'b', c2: null }), { ok: true });

  // Com votos, não dá para tirar indicado.
  const blocked = await saveFromAdmin(store, { categories: [cats[0]] });
  assert.match((blocked as { error: string }).error, /Já há votos/);

  const snap = await adminSnapshot(store, now);
  assert.equal(snap.voters, 7);
  assert.equal(snap.tally[0].rows[0].name, 'Ana');
  assert.equal(snap.tally[0].rows[0].votes, 6);
  assert.equal(snap.turnout.at(-1)?.cumulative, 7);
  assert.ok(snap.ballots.every((b) => !('ipHash' in b)), 'a lista do admin não mostra a marca da rede');

  await store.setBallotVoided(EDITION_ID, snap.ballots[0].id, true);
  assert.equal((await adminSnapshot(store, now)).voters, 6, 'voto anulado sai da contagem');
  assert.match((await changeStatus(store, 'rascunho', now) as { error: string }).error, /Já há votos/);
  assert.ok('edition' in (await changeStatus(store, 'encerrar', now)));
  assert.match((await castVote(store, { name: 'Tarde', email: 'tarde@x.com', choices: { c1: 'a', c2: 'd' } }, now, null) as { error: string }).error, /encerrada/);
  assert.equal(await store.wipeBallotPersonalData(EDITION_ID), 7);
  assert.ok((await store.listBallots(EDITION_ID)).every((b) => b.name === 'apagado' && !b.ipHash));
  assert.equal((await adminSnapshot(store, now)).tally[0].rows[0].votes, 5, 'os votos continuam depois de apagar os dados');
});

test('Votação no WhatsApp: iniciar, link para todos, lembrete, encerrar e revelar (só o admin)', async () => {
  const G = 'gala@g.us';
  const store = new MemoryStore();
  let id = 0;
  const deps = { store, lookup: async () => null, canManageGroup: (jid: string) => jid === 'admin@s' };
  const say = (who: string, text: string) => handleMessage({ id: `v${++id}`, groupJid: G, senderJid: `${who}@s`, senderName: who, text }, deps);
  const img = (out: Outgoing[]) => out.find((o): o is Extract<Outgoing, { type: 'image' }> => o.type === 'image');

  assert.equal(asText(await say('admin', 'votação')), '', 'sem votação montada, "votação" é conversa');
  assert.match(asText(await say('admin', 'iniciar votação')), /Ainda não dá/);
  await saveFromAdmin(store, { name: 'Melhores do Ano 2026', categories: cats });
  assert.equal(asText(await say('Bia', 'iniciar votação')), '', 'quem não é admin não abre');

  const open = img(await say('admin', 'iniciar votação'))!;
  assert.equal(open.image.kind, 'votoAnuncio');
  assert.match(open.caption ?? '', /votação está aberta[\s\S]*\/melhores-do-ano/);
  assert.equal(effectiveStatus(await loadEdition(store), new Date()), 'aberta');
  assert.match(asText(await say('Bia', 'link da votação')), /melhores-do-ano/);

  await castVote(store, { name: 'Ana', email: 'ana@x.com', choices: { c1: 'a', c2: 'd' } }, new Date(), null);
  await castVote(store, { name: 'Bia', email: 'bia@x.com', choices: { c1: 'a', c2: 'e' } }, new Date(), null);
  const remind = img(await say('admin', 'lembrete votação'))!;
  assert.equal(remind.image.kind === 'votoAnuncio' && remind.image.phase === 'lembrete' && remind.image.voters, 2);
  assert.match(asText(await say('admin', 'revelar 1')), /Encerre a votação antes/);

  const closed = img(await say('admin', 'encerrar votação'))!;
  assert.ok(closed.image.kind === 'votoAnuncio' && closed.image.phase === 'encerrada');
  const first = img(await say('admin', 'revelar próxima'))!;
  assert.ok(first.image.kind === 'votoCategoria' && first.image.index === 1 && first.image.rows[0].name === 'Ana');
  const second = img(await say('admin', 'revelar próxima'))!;
  assert.ok(second.image.kind === 'votoCategoria' && second.image.index === 2);
  assert.match(asText(await say('admin', 'revelar próxima')), /já foram reveladas/);
  assert.match(asText(await say('admin', 'revelar 9')), /de 1 a 2/);
  assert.equal((await say('admin', 'revelar todos')).filter((o) => o.type === 'image').length, 2);
  const summary = img(await say('admin', 'resultado votação'))!;
  assert.ok(summary.image.kind === 'votoResumo' && summary.image.winners.length === 2 && summary.image.winners[1].tie === true);
  assert.equal(asText(await say('Bia', 'revelar 1')), '', 'quem não é admin não revela');
});

test('Votação: imagens de gala saem (com e sem logo guardada)', async () => {
  const store = getStore();
  const logo = await (await import('sharp')).default({ create: { width: 300, height: 120, channels: 4, background: { r: 212, g: 175, b: 55, alpha: 1 } } }).png().toBuffer();
  await store.putVoteAsset('logo-teste123', 'image/png', logo);
  const e: VoteEdition = { ...emptyEdition(2026), categories: cats, logoId: 'logo-teste123', endsAt: '2026-12-20T23:00:00Z' };
  const t = tally(e, [ballot('1', { c1: 'a', c2: 'd' }), ballot('2', { c1: 'b', c2: 'd' })]);
  for (const spec of [announceSpec(e, 'aberta', 0), announceSpec({ ...e, logoId: null }, 'lembrete', 12), categorySpec(e, t[0], 0), summarySpec(e, t, 2)]) {
    const out = await renderImage(spec);
    assert.ok(out.length > 10_000, `${spec.kind} renderizou`);
  }
});
