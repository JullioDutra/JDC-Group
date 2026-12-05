import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';
import { EDITION_ID, effectiveStatus, ipHash, publicEdition, tally } from '@/lib/votacao/logic';
import { castVote, loadEdition } from '@/lib/votacao/service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const noStore = { 'cache-control': 'no-store' };

/** IP de quem vota (o Caddy põe o X-Forwarded-For). Só a marca cifrada é guardada. */
function clientIp(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip') || null;
}

/**
 * Página pública dos Melhores do Ano.
 * GET   a edição (categorias e indicados, sem votos); com o resultado publicado, a contagem final.
 * POST  {"name","email","choices":{categoria:indicado|null},"device"} grava a cédula inteira.
 */
export async function GET() {
  try {
    const store = getStore();
    const now = new Date();
    const edition = await loadEdition(store);
    const view = publicEdition(edition, now);
    if (!view.published) return NextResponse.json({ edition: view, results: null }, { headers: noStore });
    const ballots = await store.listBallots(EDITION_ID);
    const results = {
      voters: ballots.filter((b) => !b.voided).length,
      categories: tally(edition, ballots).map((t) => ({
        id: t.category.id,
        name: t.category.name,
        total: t.total,
        leaders: t.leaders,
        rows: t.rows.map((r) => ({ id: r.nominee.id, name: r.nominee.name, votes: r.votes, pct: r.pct })),
      })),
    };
    return NextResponse.json({ edition: view, results }, { headers: noStore });
  } catch (error) {
    console.error('votação GET falhou', error);
    return NextResponse.json({ error: 'Não consegui carregar a votação. Tente de novo.' }, { status: 500, headers: noStore });
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'Pedido inválido.' }, { status: 400 });
  try {
    const store = getStore();
    const now = new Date();
    const secret = process.env.VOTE_SALT || process.env.ADMIN_KEY || 'duelo';
    const result = await castVote(store, body, now, ipHash(clientIp(request), secret));
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status ?? 400, headers: noStore });
    const edition = await loadEdition(store);
    return NextResponse.json({ ok: true, status: effectiveStatus(edition, now) }, { headers: noStore });
  } catch (error) {
    console.error('voto falhou', error);
    return NextResponse.json({ error: 'Não consegui gravar o voto. Tente de novo.' }, { status: 500, headers: noStore });
  }
}
