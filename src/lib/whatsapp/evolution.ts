import type { IncomingMessage } from '../game/types';
import { imageMime, postJson, type WhatsAppProvider } from './index';
import { getStore, hasDatabase } from '../store';

/**
 * Evolution API v2 (self-hosted, baseada em Baileys).
 * Formatos conferidos nos tipos do SDK oficial da v2 (evolution-api-sdk).
 */

interface ContextInfo {
  mentionedJid?: string[] | null;
  participant?: string | null;
  stanzaId?: string | null;
  quotedMessage?: TextContent | null;
}

interface TextContent {
  conversation?: string;
  /** contextInfo: quem foi marcado (@) e de quem é a mensagem respondida. */
  extendedTextMessage?: { text?: string; contextInfo?: ContextInfo };
  /** Grupos com mensagens temporárias embrulham o conteúdo aqui. */
  ephemeralMessage?: { message?: TextContent };
}

interface UpsertPayload {
  event?: string;
  instance?: string;
  data?: {
    key?: {
      remoteJid?: string;
      fromMe?: boolean;
      id?: string;
      participant?: string;
      /** Em conversas privadas, o outro id da pessoa (número ou @lid). */
      remoteJidAlt?: string;
      participantAlt?: string;
      participantPn?: string;
      senderPn?: string;
      participantLid?: string;
    };
    participant?: string;
    participantPn?: string;
    /**
     * Evolution v2: o texto vem em message.conversation e o contexto (marcações,
     * mensagem respondida) vem aqui, fora da mensagem.
     */
    contextInfo?: ContextInfo | null;
    pushName?: string;
    message?: TextContent;
  };
}

export function evolutionConfig() {
  return {
    url: (process.env.EVOLUTION_API_URL ?? '').replace(/\/$/, ''),
    instance: process.env.EVOLUTION_INSTANCE ?? '',
    headers: { apikey: process.env.EVOLUTION_API_KEY ?? '' },
  };
}

function textOf(message: TextContent | undefined, depth = 0): string | undefined {
  if (!message || depth > 2) return undefined;
  return (
    message.conversation ??
    message.extendedTextMessage?.text ??
    textOf(message.ephemeralMessage?.message, depth + 1)
  );
}

/** Marcações (@) e o autor da mensagem respondida, se houver. */
type Context = { mentions: string[]; quoted?: string; quotedId?: string; quotedText?: string };

function fromContextInfo(ctx: ContextInfo): Context {
  return {
    mentions: (ctx.mentionedJid ?? []).filter((v): v is string => typeof v === 'string' && v.length > 0),
    quoted: ctx.participant || undefined,
    quotedId: ctx.stanzaId || undefined,
    quotedText: ctx.quotedMessage ? textOf(ctx.quotedMessage) : undefined,
  };
}

/** Contexto dentro da mensagem (formato antigo, extendedTextMessage). */
function messageContext(message: TextContent | undefined, depth = 0): Context {
  if (!message || depth > 2) return { mentions: [] };
  const ctx = message.extendedTextMessage?.contextInfo;
  if (ctx) return fromContextInfo(ctx);
  return messageContext(message.ephemeralMessage?.message, depth + 1);
}

/**
 * Marcações (@) e o autor da mensagem respondida, se houver. A Evolution v2
 * manda o contexto em data.contextInfo (e o texto em message.conversation);
 * versões antigas, dentro de extendedTextMessage. Vale o que tiver dado.
 * Exportado para teste.
 */
export function contextOf(data: { message?: TextContent; contextInfo?: ContextInfo | null } | undefined): Context {
  const inner = messageContext(data?.message);
  const outer = data?.contextInfo ? fromContextInfo(data.contextInfo) : { mentions: [] };
  return {
    mentions: [...new Set([...outer.mentions, ...inner.mentions])],
    quoted: outer.quoted ?? inner.quoted,
    quotedId: outer.quotedId ?? inner.quotedId,
    quotedText: outer.quotedText ?? inner.quotedText,
  };
}

/** Prefere o JID de telefone (@s.whatsapp.net) ao @lid, que muda entre versões. */
function pickSender(candidates: Array<string | undefined>): string | undefined {
  const list = candidates.filter((c): c is string => Boolean(c));
  const phone = list.find((c) => c.endsWith('@s.whatsapp.net'));
  return (phone ?? list[0])?.replace(/:\d+@/, '@'); // remove sufixo de dispositivo
}

export const evolution: WhatsAppProvider = {
  /** Só para o log: mensagem de grupo, de outra pessoa, que o jogo não usou (sem texto, outra instância...). */
  ignoredReason(body) {
    const payload = body as UpsertPayload;
    const event = (payload?.event ?? '').toLowerCase().replace(/_/g, '.');
    const key = payload?.data?.key;
    if (event !== 'messages.upsert' || !key?.remoteJid?.endsWith('@g.us') || key.fromMe) return null;
    const expected = evolutionConfig().instance;
    if (expected && payload.instance && payload.instance !== expected) return 'outra instância';
    if (!textOf(payload.data?.message)) return 'sem texto (foto, figurinha, áudio...)';
    return 'sem remetente reconhecido';
  },

  parseWebhook(body) {
    const payload = body as UpsertPayload;
    const event = (payload?.event ?? '').toLowerCase().replace(/_/g, '.');
    if (event !== 'messages.upsert') return null;

    // Defesa extra: se o servidor Evolution mandar eventos de outras instâncias
    // (webhook global ligado), o jogo ignora tudo que não for do seu número.
    const expected = evolutionConfig().instance;
    if (expected && payload.instance && payload.instance !== expected) return null;

    const key = payload.data?.key;
    if (!key?.id || key.fromMe) return null;
    if (!key.remoteJid) return null;
    if (!key.remoteJid.endsWith('@g.us')) {
      // Privado: só passa adiante; o motor responde apenas a quem está numa partida do Impostor (*oi*/*carta*).
      if (!/@(s\.whatsapp\.net|lid)$/.test(key.remoteJid)) return null; // status, canais, listas
      const dmText = textOf(payload.data?.message);
      const dmCandidates = [key.remoteJid, key.remoteJidAlt, key.senderPn, key.participantPn, key.participantAlt];
      const dmSender = pickSender(dmCandidates);
      if (!dmText || !dmSender) return null;
      return {
        id: key.id,
        groupJid: key.remoteJid,
        senderJid: dmSender,
        senderAliases: [...new Set(dmCandidates.filter((c): c is string => Boolean(c)).map((c) => c.replace(/:\d+@/, '@')))],
        senderName: payload.data?.pushName?.trim() || 'Jogador',
        text: dmText,
        private: true,
      };
    }
    const text = textOf(payload.data?.message);
    const candidates = [key.participant, payload.data?.participant, key.participantAlt, key.participantPn, key.senderPn, payload.data?.participantPn, key.participantLid];
    const sender = pickSender(candidates);
    if (!text || !sender) return null;
    const message: IncomingMessage = {
      id: key.id,
      groupJid: key.remoteJid,
      senderJid: sender,
      keyParticipant: key.participant ?? payload.data?.participant,
      senderAliases: [...new Set(candidates.filter((c): c is string => Boolean(c)).map((c) => c.replace(/:\d+@/, '@')))],
      senderName: payload.data?.pushName?.trim() || 'Jogador',
      text,
    };
    const ctx = contextOf(payload.data);
    if (ctx.mentions.length) message.mentions = ctx.mentions;
    if (ctx.quoted) message.quotedParticipant = ctx.quoted;
    if (ctx.quotedId) message.quotedMessageId = ctx.quotedId;
    if (ctx.quotedText) message.quotedText = ctx.quotedText;
    return message;
  },

  async sendText(groupJid, text, mentions) {
    const { url, instance, headers } = evolutionConfig();
    // Marcações (Pior Time: os torcedores convocados): a Evolution pede só os números.
    const mentioned = (mentions ?? []).map((j) => j.split('@')[0].split(':')[0]).filter((d) => /^\d{8,}$/.test(d));
    await postJson(`${url}/message/sendText/${encodeURIComponent(instance)}`, headers, { number: groupJid, text, ...(mentioned.length ? { mentioned } : {}) });
  },

  async sendImage(groupJid, png, caption) {
    const { url, instance, headers } = evolutionConfig();
    const { mimetype, ext } = imageMime(png);
    await postJson(`${url}/message/sendMedia/${encodeURIComponent(instance)}`, headers, {
      number: groupJid,
      mediatype: 'image',
      mimetype,
      fileName: `duelo-de-craques.${ext}`,
      caption: caption ?? '',
      media: png.toString('base64'),
    });
  },

  async sendReaction(groupJid, messageId, participant, emoji) {
    await evoReaction(groupJid, messageId, participant, emoji);
  },

  /**
   * Reinicia SÓ a instância do jogo (EVOLUTION_INSTANCE), com o token dela:
   * nenhuma outra instância do servidor é tocada. No máximo 1 vez a cada 15 min.
   */
  async recover() {
    const store = hasDatabase() ? getStore() : null;
    const last = (await store?.getImportState(RESTART_KEY).catch(() => null)) as { at?: number } | null;
    const now = Date.now();
    if ((last?.at && now - last.at < RESTART_EVERY_MS) || now - lastRestartHere < RESTART_EVERY_MS) return false;
    lastRestartHere = now;
    await store?.setImportState(RESTART_KEY, { at: now }).catch(() => undefined);
    const { url, instance, headers } = evolutionConfig();
    for (const method of ['POST', 'PUT']) {
      const response = await fetch(`${url}/instance/restart/${encodeURIComponent(instance)}`, {
        method,
        headers,
        signal: AbortSignal.timeout(15_000),
      }).catch((error: Error) => {
        console.warn(`reiniciar ${instance} (${method}) falhou: ${error.message}`);
        return null;
      });
      if (!response) continue;
      const detail = (await response.text().catch(() => '')).slice(0, 200);
      console.warn(`reiniciar ${instance}: ${method} ${response.status} ${detail}`);
      if (response.status !== 404 && response.status !== 405) return response.ok;
    }
    return false;
  },

  listGroups: () => evolutionGroups(),
  groupParticipants: (groupJid: string) => evolutionParticipants(groupJid),
  selfJid: () => evolutionSelfJid(),
  botIds: (groupJid: string) => evolutionBotIds(groupJid),
};

/** Grupos da instância do jogo (só dela), em ordem alfabética. */
export async function evolutionGroups(): Promise<Array<{ jid: string; name: string; size?: number }>> {
  const { url, instance, headers } = evolutionConfig();
  const response = await fetch(`${url}/group/fetchAllGroups/${encodeURIComponent(instance)}?getParticipants=false`, {
    headers,
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Evolution grupos ${response.status}`);
  const data = (await response.json().catch(() => [])) as Array<{ id?: string; subject?: string; size?: number }>;
  return (Array.isArray(data) ? data : [])
    .filter((g) => g.id?.endsWith('@g.us'))
    .map((g) => ({ jid: g.id!, name: (g.subject ?? '').trim() || 'Grupo sem nome', ...(typeof g.size === 'number' ? { size: g.size } : {}) }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

/**
 * Membros de um grupo (avisos no privado). Com o WhatsApp novo (LID), o id pode
 * vir como @lid: quando a Evolution manda também o número, fica o número.
 */
export async function evolutionParticipants(groupJid: string): Promise<string[]> {
  return participantIds(await participantsRaw(groupJid));
}

async function participantsRaw(groupJid: string): Promise<unknown[]> {
  const { url, instance, headers } = evolutionConfig();
  const response = await fetch(`${url}/group/participants/${encodeURIComponent(instance)}?groupJid=${encodeURIComponent(groupJid)}`, {
    headers,
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Evolution participantes ${response.status}`);
  const data = (await response.json().catch(() => null)) as { participants?: unknown[] } | unknown[] | null;
  return Array.isArray(data) ? data : data?.participants ?? [];
}

/**
 * Todos os ids do bot: o número (dono da instância) e, achando o bot na lista
 * de membros do grupo, o @lid dele (a marcação em grupo com @lid usa esse id).
 * Exportado para teste.
 */
export function botIdsFrom(self: string, list: unknown[]): string[] {
  const digits = self.split('@')[0].split(':')[0].replace(/\D/g, '');
  const ids = new Set<string>([self]);
  for (const p of list) {
    if (!p || typeof p !== 'object') continue;
    const fields = ['jid', 'phoneNumber', 'id', 'lid'].map((k) => (p as Record<string, unknown>)[k]).filter((v): v is string => typeof v === 'string' && v.includes('@'));
    if (digits && fields.some((v) => v.split('@')[0].split(':')[0].replace(/\D/g, '') === digits)) fields.forEach((v) => ids.add(v));
  }
  return [...ids];
}

/** Ids do bot guardados por 6 horas (o @lid não muda); sem achar o @lid, tenta de novo em 10 minutos. */
let botIdsCache: { at: number; ids: string[]; lid: boolean } | null = null;

export async function evolutionBotIds(groupJid: string): Promise<string[]> {
  // Fora de grupo (ex.: "sexta status" no privado) não há lista de membros: usa o que já se sabe, sem mexer na memória.
  if (!groupJid.endsWith('@g.us')) {
    if (botIdsCache) return botIdsCache.ids;
    const self = await evolutionSelfJid().catch(() => null);
    return self ? [self] : [];
  }
  const age = botIdsCache ? Date.now() - botIdsCache.at : Infinity;
  if (botIdsCache && age < (botIdsCache.lid ? 6 * 3_600_000 : 600_000)) return botIdsCache.ids;
  const self = await evolutionSelfJid().catch(() => null);
  if (!self) return botIdsCache?.ids ?? [];
  const list = await participantsRaw(groupJid).catch(() => [] as unknown[]);
  const ids = botIdsFrom(self, list);
  botIdsCache = { at: Date.now(), ids, lid: ids.some((id) => id.endsWith('@lid')) };
  return ids;
}

/** Ids dos participantes, preferindo o número (@s.whatsapp.net) ao @lid. Exportado para teste. */
export function participantIds(list: unknown[]): string[] {
  const out: string[] = [];
  for (const p of list) {
    if (!p || typeof p !== 'object') continue;
    const fields = ['jid', 'phoneNumber', 'id', 'lid'].map((k) => (p as Record<string, unknown>)[k]).filter((v): v is string => typeof v === 'string' && v.includes('@'));
    const id = fields.find((v) => v.endsWith('@s.whatsapp.net')) ?? fields[0];
    if (id) out.push(id);
  }
  return [...new Set(out)];
}

/** Número do próprio bot (dono da instância), para não mandar aviso para si mesmo. */
export async function evolutionSelfJid(): Promise<string | null> {
  const { url, instance, headers } = evolutionConfig();
  const response = await fetch(`${url}/instance/fetchInstances?instanceName=${encodeURIComponent(instance)}`, { headers, signal: AbortSignal.timeout(10_000) });
  if (!response.ok) return null;
  const data = (await response.json().catch(() => null)) as Array<Record<string, unknown>> | null;
  const row = Array.isArray(data) ? data[0] : null;
  const inner = (row?.instance ?? {}) as Record<string, unknown>;
  const owner = [row?.ownerJid, row?.owner, inner.ownerJid, inner.owner].find((v): v is string => typeof v === 'string' && v.length > 0);
  return owner ?? null;
}

const RESTART_KEY = 'evolution-restart';
const RESTART_EVERY_MS = 15 * 60_000;
let lastRestartHere = 0;

async function evoReaction(groupJid: string, messageId: string, participant: string, emoji: string) {
  const { url, instance, headers } = evolutionConfig();
  // Em grupo, a chave da reação precisa do autor da mensagem (participant), igual ao
  // que veio no webhook; sem ele, o WhatsApp mostra uma mensagem vazia no grupo.
  await postJson(`${url}/message/sendReaction/${encodeURIComponent(instance)}`, headers, {
    key: { remoteJid: groupJid, fromMe: false, id: messageId, participant },
    reaction: emoji,
  });
}

async function evo(method: 'GET' | 'POST', path: string, body?: unknown): Promise<unknown> {
  const { url, instance, headers } = evolutionConfig();
  const response = await fetch(`${url}/${path}/${encodeURIComponent(instance)}`, {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Evolution ${path} ${response.status}: ${JSON.stringify(data).slice(0, 200)}`);
  return data;
}

/** Estado da conexão do número ("open", "connecting" ou "close"). */
export async function evolutionConnectionState(): Promise<string> {
  const data = (await evo('GET', 'instance/connectionState')) as { instance?: { state?: string } };
  return data?.instance?.state ?? 'desconhecido';
}

export async function evolutionWebhook(): Promise<{ url?: string; enabled?: boolean; events?: string[] } | null> {
  return (await evo('GET', 'webhook/find')) as { url?: string; enabled?: boolean; events?: string[] } | null;
}

/**
 * Aponta o webhook DA INSTÂNCIA configurada para o jogo e garante que ela
 * lê grupos. Mexe só nessa instância; as outras (ex.: bot pessoal) ficam intactas.
 */
export async function evolutionSetupInstance(webhookUrl: string): Promise<{ groupsIgnoreWasOn: boolean }> {
  await evo('POST', 'webhook/set', {
    webhook: { enabled: true, url: webhookUrl, byEvents: false, base64: false, events: ['MESSAGES_UPSERT'] },
  });
  const settings = (await evo('GET', 'settings/find')) as Record<string, unknown> | null;
  const groupsIgnoreWasOn = settings?.groupsIgnore === true;
  if (settings && groupsIgnoreWasOn) {
    const keep = (k: string, fallback: boolean) => (typeof settings[k] === 'boolean' ? settings[k] : fallback);
    await evo('POST', 'settings/set', {
      rejectCall: keep('rejectCall', false),
      msgCall: typeof settings.msgCall === 'string' ? settings.msgCall : '',
      groupsIgnore: false,
      alwaysOnline: keep('alwaysOnline', false),
      readMessages: keep('readMessages', false),
      readStatus: keep('readStatus', false),
      syncFullHistory: keep('syncFullHistory', false),
      ...(typeof settings.wavoipToken === 'string' ? { wavoipToken: settings.wavoipToken } : {}),
    });
  }
  return { groupsIgnoreWasOn };
}

