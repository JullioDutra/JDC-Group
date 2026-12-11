import type { IncomingMessage } from '../game/types';
import { evolution } from './evolution';
import { zapi } from './zapi';

/**
 * Adaptador de gateway de WhatsApp. O jogo só conhece esta interface;
 * trocar de provedor (ou ir para 2x2 em outro canal) não toca no motor.
 */
export interface WhatsAppProvider {
  /** Converte o corpo do webhook em mensagem de grupo; null = ignorar. */
  parseWebhook(body: unknown): IncomingMessage | null;
  /** Diagnóstico: por que uma mensagem de grupo foi ignorada (null = não era mensagem de grupo de outra pessoa). */
  ignoredReason?(body: unknown): string | null;
  /** mentions: ids marcados (o texto traz o @número); o WhatsApp avisa cada um. */
  sendText(groupJid: string, text: string, mentions?: string[]): Promise<void>;
  sendImage(groupJid: string, png: Buffer, caption?: string): Promise<void>;
  /** Reage a uma mensagem recebida (ex.: ✅). */
  sendReaction(groupJid: string, messageId: string, senderJid: string, emoji: string): Promise<void>;
  /** Envio travado (ex.: mídia com "Connection Closed"): tenta recuperar a conexão. true = tentou. */
  recover?(): Promise<boolean>;
  /** Grupos em que o número do jogo está (para o "falar" do admin no privado). */
  listGroups?(): Promise<Array<{ jid: string; name: string; size?: number }>>;
  /** Membros do grupo (ids do WhatsApp; o número quando houver) — avisos no privado. */
  groupParticipants?(groupJid: string): Promise<string[]>;
  /** O próprio número do jogo (fica fora dos avisos). */
  selfJid?(): Promise<string | null>;
  /** Ids do próprio bot (número e @lid), para saber quando o marcam no grupo (Sexta-Feira). */
  botIds?(groupJid: string): Promise<string[]>;
}

export function getProvider(): WhatsAppProvider {
  return process.env.WHATSAPP_PROVIDER === 'zapi' ? zapi : evolution;
}

/** Tipo da imagem pelos primeiros bytes: as imagens do jogo são PNG; as fotos do Rosto Borrado, JPEG. */
export function imageMime(buf: Buffer): { mimetype: 'image/png' | 'image/jpeg'; ext: 'png' | 'jpg' } {
  return buf[0] === 0xff && buf[1] === 0xd8 ? { mimetype: 'image/jpeg', ext: 'jpg' } : { mimetype: 'image/png', ext: 'png' };
}

export async function postJson(url: string, headers: Record<string, string>, body: unknown): Promise<void> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    throw new Error(`WhatsApp gateway ${response.status}: ${(await response.text()).slice(0, 200)}`);
  }
}
