import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export const runtime = 'nodejs';

/** Logo e fotos dos indicados. O id muda a cada envio, então o arquivo pode ficar em cache. */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  if (!/^(logo|foto)-[a-z0-9]{6,40}$/.test(id)) return NextResponse.json({ error: 'arquivo inválido' }, { status: 400 });
  const asset = await getStore().getVoteAsset(id).catch(() => null);
  if (!asset) return NextResponse.json({ error: 'arquivo não encontrado' }, { status: 404 });
  return new NextResponse(new Uint8Array(asset.data), {
    headers: { 'content-type': asset.mime, 'cache-control': 'public, max-age=31536000, immutable' },
  });
}
