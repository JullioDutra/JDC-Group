import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { renderImage } from '@/lib/images/render';
import { getStore } from '@/lib/store';
import { EDITION_ID, effectiveStatus } from '@/lib/votacao/logic';
import { loadEdition } from '@/lib/votacao/service';
import { announceSpec } from '@/lib/votacao/whatsapp';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Capa do link (prévia no WhatsApp): a imagem de abertura, ou a de encerramento depois do fim. */
export async function GET() {
  try {
    const store = getStore();
    const edition = await loadEdition(store);
    const closed = effectiveStatus(edition, new Date()) === 'encerrada';
    const voters = closed ? (await store.listBallots(EDITION_ID)).filter((b) => !b.voided).length : 0;
    const png = await renderImage(announceSpec(edition, closed ? 'encerrada' : 'aberta', voters));
    // JPEG leve: o WhatsApp só mostra a prévia de imagens pequenas.
    const jpg = await sharp(png).resize({ width: 720 }).jpeg({ quality: 78 }).toBuffer();
    return new NextResponse(new Uint8Array(jpg), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=600' } });
  } catch (error) {
    console.error('capa da votação falhou', error);
    return NextResponse.json({ error: 'erro' }, { status: 500 });
  }
}
