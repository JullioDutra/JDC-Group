import { NextResponse } from 'next/server';
import { createLookup } from '@/lib/ai';
import { defaultJudge, defaultWordCheck, defaultFactCheck } from '@/lib/ai/judge';
import { defaultQuestionMaker } from '@/lib/ai/interrogatorio';
import { defaultSextaChat } from '@/lib/ai/sexta';
import { secretMatches } from '@/lib/auth';
import { handleMessage } from '@/lib/game/engine';
import { dispatch } from '@/lib/dispatch';
import { adminNumbers, ownerCheck } from '@/lib/owners';
import { getStore } from '@/lib/store';
import { publicOrigin } from '@/lib/scheduler';
import { getProvider } from '@/lib/whatsapp';
import { loadBrasileirao } from '@/lib/sim/data';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * Webhook do gateway de WhatsApp: recebe cada mensagem dos grupos,
 * passa pelo motor do jogo e envia as respostas (texto/imagem) em ordem.
 */
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get('token');
  if (!secretMatches(token, process.env.WEBHOOK_SECRET)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const provider = getProvider();
  const body = await request.json().catch(() => null);
  const message = provider.parseWebhook(body);
  if (!message) {
    // Diagnóstico (sem texto nem telefone): mensagem de grupo que o jogo não usou.
    const why = provider.ignoredReason?.(body);
    if (why) console.log(`webhook: ignorada (${why})`);
    return NextResponse.json({ ok: true, ignored: true });
  }

  const store = getStore();
  // Gateways reenviam webhooks: cada mensagem é processada uma única vez.
  if (!(await store.markProcessed(message.id))) {
    console.log('webhook: repetida (já processada)');
    return NextResponse.json({ ok: true, duplicate: true });
  }

  try {
    const started = Date.now();
    const outgoing = await handleMessage(message, { store, lookup: createLookup(store), canManageGroup: ownerCheck(), judge: defaultJudge(), checkWords: defaultWordCheck(), checkFact: defaultFactCheck(), askQuestions: defaultQuestionMaker(), chat: defaultSextaChat(), brasileirao: () => loadBrasileirao(), announce: true, admins: adminNumbers(), listGroups: async () => (await provider.listGroups?.()) ?? [], botIds: async () => (await provider.botIds?.(message.groupJid)) ?? [] });
    const handled = Date.now();
    await dispatch(provider, message.groupJid, outgoing, publicOrigin(request));
    // Uma linha por mensagem (sem texto nem telefone): onde veio, quantas saídas e o tempo do jogo e do envio.
    const where = message.private ? 'privado' : `grupo …${message.groupJid.replace(/@g\.us$/, '').slice(-4)}`;
    console.log(`webhook: ${where} → ${outgoing.length} saída(s) · jogo ${handled - started} ms · envio ${Date.now() - handled} ms`);
    return NextResponse.json({ ok: true, sent: outgoing.length });
  } catch (error) {
    console.error('webhook failed', error);
    // 200 para o gateway não reenviar em loop; o erro fica nos logs da Vercel.
    return NextResponse.json({ ok: false });
  }
}
