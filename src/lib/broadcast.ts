import type { Outgoing } from './game/types';
import type { WhatsAppProvider } from './whatsapp';

/**
 * Avisos no privado de todos os membros (plano 48). O envio é lento de
 * propósito (2,5 a 6 s entre mensagens, sorteado), para o WhatsApp não tratar
 * como disparo em massa, e roda em segundo plano: o webhook responde na hora.
 * Dois envios do mesmo grupo nunca correm juntos (o segundo espera o primeiro).
 */

export type Broadcast = Extract<Outgoing, { type: 'broadcast' }>;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const digits = (jid: string) => jid.split('@')[0].split(':')[0].replace(/\D/g, '');

/** Espera entre mensagens: o envio todo cabe em ~3 a 4 minutos, sem passar de 1 a cada 2,5 s. */
export function gapMs(total: number): number {
  return Math.min(6, Math.max(2.5, 200 / Math.max(1, total))) * 1000;
}

const chains = new Map<string, Promise<unknown>>();

/** Põe o envio na fila do grupo e devolve a promessa (o despacho não espera). */
export function startBroadcast(provider: WhatsAppProvider, out: Broadcast, pause: (ms: number) => Promise<unknown> = wait): Promise<unknown> {
  const prev = chains.get(out.groupJid) ?? Promise.resolve();
  const next = prev.then(() => runBroadcast(provider, out, pause)).catch((error) => console.error('aviso no privado falhou', error));
  chains.set(out.groupJid, next);
  void next.finally(() => {
    if (chains.get(out.groupJid) === next) chains.delete(out.groupJid);
  });
  return next;
}

export async function runBroadcast(
  provider: WhatsAppProvider,
  out: Broadcast,
  pause: (ms: number) => Promise<unknown> = wait,
  rng: () => number = Math.random,
): Promise<{ total: number; sent: number; failed: number }> {
  let members: string[] = [];
  try {
    members = (await provider.groupParticipants?.(out.groupJid)) ?? [];
  } catch (error) {
    console.error('lista de membros falhou', error);
  }
  const self = await provider.selfJid?.().catch(() => null);
  const skip = new Set([...out.skip, ...(self ? [digits(self)] : [])].filter(Boolean));
  const seen = new Set<string>();
  const targets = members.filter((jid) => {
    const d = digits(jid) || jid;
    if (skip.has(d) || seen.has(d)) return false;
    seen.add(d);
    return true;
  });

  let sent = 0;
  let failed = 0;
  const gap = gapMs(targets.length);
  for (const [i, jid] of targets.entries()) {
    try {
      await provider.sendText(jid, out.text);
      sent++;
    } catch (error) {
      failed++;
      console.error('aviso no privado não saiu', digits(jid).slice(-4), error);
    }
    if (i < targets.length - 1) await pause(gap * (0.75 + rng() * 0.5));
  }

  if (out.reportTo) {
    const report = members.length
      ? `📣 Aviso no privado (${out.label}): ${sent} de ${targets.length} ${targets.length === 1 ? 'pessoa recebeu' : 'pessoas receberam'}${failed ? `; ${failed} não ${failed === 1 ? 'recebeu' : 'receberam'}` : ''}.`
      : `📣 Aviso no privado (${out.label}): não consegui a lista de membros do grupo. Nada foi enviado.`;
    await provider.sendText(out.reportTo, report).catch((error) => console.error('retorno do aviso falhou', error));
  }
  return { total: targets.length, sent, failed };
}
