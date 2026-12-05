import { NextResponse } from 'next/server';
import { secretMatches } from '@/lib/auth';
import { renderImage } from '@/lib/images/render';
import { getStore } from '@/lib/store';
import { EDITION_ID, effectiveStatus, tally } from '@/lib/votacao/logic';
import { adminSnapshot, changeStatus, importDossier, loadEdition, nominationSuggestions, saveFromAdmin, uploadAsset, type StatusAction } from '@/lib/votacao/service';
import { announceCaption, announceSpec, categorySpec, summarySpec, voteLink, type AnnouncePhase } from '@/lib/votacao/whatsapp';
import type { ImageSpec } from '@/lib/game/types';
import { getProvider } from '@/lib/whatsapp';

export const runtime = 'nodejs';
export const maxDuration = 60;

const authorized = (request: Request) =>
  secretMatches(request.headers.get('authorization')?.replace(/^Bearer /, ''), process.env.ADMIN_KEY);

const STATUS_ACTIONS: StatusAction[] = ['agendar', 'abrir', 'encerrar', 'rascunho', 'publicar', 'despublicar', 'reabrir'];
const PHASES: AnnouncePhase[] = ['aberta', 'lembrete', 'encerrada'];

/** Imagem pedida pela página do admin: anúncio (fase), categoria (índice) ou resumo. */
async function imageFor(img: unknown, phase: unknown, index: unknown): Promise<{ spec: ImageSpec; caption: string; categoryId?: string } | { error: string }> {
  const store = getStore();
  const edition = await loadEdition(store);
  const ballots = await store.listBallots(EDITION_ID);
  const voters = ballots.filter((b) => !b.voided).length;
  if (img === 'anuncio') {
    const p = PHASES.includes(phase as AnnouncePhase) ? (phase as AnnouncePhase) : 'aberta';
    return { spec: announceSpec(edition, p, voters), caption: announceCaption(edition, p) };
  }
  const tallies = tally(edition, ballots);
  if (img === 'resumo') return { spec: summarySpec(edition, tallies, voters), caption: `🏆 Os vencedores dos *${edition.name}*` };
  if (img === 'categoria') {
    const i = Number(index);
    if (!Number.isInteger(i) || i < 0 || i >= tallies.length) return { error: 'Categoria não encontrada.' };
    return { spec: categorySpec(edition, tallies[i], i), caption: `🏆 *${tallies[i].category.name}*`, categoryId: tallies[i].category.id };
  }
  return { error: 'Imagem desconhecida (anuncio, categoria, resumo).' };
}

const csvCell = (v: unknown) => {
  const s = String(v ?? '');
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/**
 * Melhores do Ano na web, lado do admin (Authorization: Bearer ADMIN_KEY).
 *
 * GET                                     edição, estado, parciais, participação, eleitores e sugestões
 * GET ?groups=1                           grupos em que o bot está (para mandar as imagens)
 * GET ?img=anuncio&phase=aberta|lembrete|encerrada · ?img=categoria&i=0 · ?img=resumo   PNG
 * GET ?csv=1                              eleitores e escolhas (planilha)
 * POST {"action":"save", name, intro, startsAt, endsAt, categories}
 * POST {"action":"status","to":"abrir|agendar|encerrar|reabrir|rascunho|publicar|despublicar"}
 * POST {"action":"dossier"}               carrega as 22 categorias do dossiê
 * POST {"action":"upload","kind":"logo|foto","image":"data:..."}
 * POST {"action":"void","id":"12","voided":true}
 * POST {"action":"wipe"}                  apaga nomes e e-mails (depois de encerrar)
 * POST {"action":"send","group":"...@g.us","img":"anuncio|categoria|resumo","phase":"...","i":0}
 */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const params = new URL(request.url).searchParams;
  const store = getStore();
  const now = new Date();
  try {
    if (params.get('groups') === '1') {
      const provider = getProvider();
      const groups = provider.listGroups ? await provider.listGroups() : [];
      return NextResponse.json({ groups });
    }
    const img = params.get('img');
    if (img) {
      const made = await imageFor(img, params.get('phase'), params.get('i'));
      if ('error' in made) return NextResponse.json({ error: made.error }, { status: 400 });
      const png = await renderImage(made.spec);
      return new NextResponse(new Uint8Array(png), { headers: { 'content-type': 'image/png', 'cache-control': 'private, no-store' } });
    }
    if (params.get('csv') === '1') {
      const edition = await loadEdition(store);
      const ballots = await store.listBallots(EDITION_ID);
      const nominee = new Map(edition.categories.flatMap((c) => c.nominees.map((n) => [n.id, n.name] as const)));
      const head = ['nome', 'email', 'hora', 'anulado', ...edition.categories.map((c) => c.name)];
      const rows = ballots.map((b) => [
        b.name, b.email, b.createdAt, b.voided ? 'sim' : 'não',
        ...edition.categories.map((c) => (b.choices[c.id] ? nominee.get(b.choices[c.id]!) ?? '' : '(não votou)')),
      ]);
      const csv = '﻿' + [head, ...rows].map((r) => r.map(csvCell).join(';')).join('\n');
      return new NextResponse(csv, {
        headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="melhores-do-ano-votos.csv"', 'cache-control': 'private, no-store' },
      });
    }
    const [snapshot, suggestions] = await Promise.all([adminSnapshot(store, now), nominationSuggestions(store)]);
    return NextResponse.json({ ...snapshot, suggestions, link: voteLink() });
  } catch (error) {
    console.error('admin votação GET falhou', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'erro' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const store = getStore();
  const now = new Date();
  try {
    switch (body.action) {
      case 'save': {
        const r = await saveFromAdmin(store, body);
        return 'error' in r ? NextResponse.json(r, { status: 400 }) : NextResponse.json({ ok: true, result: '✅ Salvo.' });
      }
      case 'status': {
        if (!STATUS_ACTIONS.includes(body.to as StatusAction)) return NextResponse.json({ error: 'estado desconhecido' }, { status: 400 });
        const r = await changeStatus(store, body.to as StatusAction, now);
        return 'error' in r ? NextResponse.json(r, { status: 400 }) : NextResponse.json({ ok: true, result: `✅ ${r.message}` });
      }
      case 'dossier': {
        const r = await importDossier(store);
        return 'error' in r ? NextResponse.json(r, { status: 400 }) : NextResponse.json({ ok: true, result: r.added ? `✅ ${r.added} categorias do dossiê entraram.` : 'As categorias do dossiê já estão todas aqui.' });
      }
      case 'upload': {
        const kind = body.kind === 'logo' ? 'logo' : 'foto';
        const r = await uploadAsset(store, body.image, kind);
        return 'error' in r ? NextResponse.json(r, { status: 400 }) : NextResponse.json({ ok: true, id: r.id, url: `/api/votacao/arquivo?id=${r.id}`, result: kind === 'logo' ? '✅ Logo trocada.' : '✅ Foto enviada (salve a categoria).' });
      }
      case 'void': {
        const changed = await store.setBallotVoided(EDITION_ID, String(body.id ?? ''), body.voided === true);
        return changed ? NextResponse.json({ ok: true, result: body.voided === true ? 'Voto anulado.' : 'Voto de volta na contagem.' }) : NextResponse.json({ error: 'voto não encontrado' }, { status: 404 });
      }
      case 'wipe': {
        const edition = await loadEdition(store);
        if (effectiveStatus(edition, now) !== 'encerrada') return NextResponse.json({ error: 'Apague os dados pessoais depois de encerrar a votação.' }, { status: 400 });
        const n = await store.wipeBallotPersonalData(EDITION_ID);
        return NextResponse.json({ ok: true, result: `✅ Nome e e-mail apagados de ${n} voto${n === 1 ? '' : 's'}. A contagem continua.` });
      }
      case 'send': {
        const group = typeof body.group === 'string' && /@g\.us$/.test(body.group) ? body.group : '';
        if (!group) return NextResponse.json({ error: 'Escolha o grupo.' }, { status: 400 });
        const made = await imageFor(body.img, body.phase, body.i);
        if ('error' in made) return NextResponse.json({ error: made.error }, { status: 400 });
        await getProvider().sendImage(group, await renderImage(made.spec), made.caption);
        if (made.categoryId) {
          const edition = await loadEdition(store);
          edition.revealed = [...new Set([...(edition.revealed ?? []), made.categoryId])];
          await store.saveVoteEdition(edition);
        }
        return NextResponse.json({ ok: true, result: '✅ Mandei no grupo.' });
      }
      default:
        return NextResponse.json({ error: 'ação desconhecida' }, { status: 400 });
    }
  } catch (error) {
    console.error('admin votação POST falhou', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'erro' }, { status: 500 });
  }
}
