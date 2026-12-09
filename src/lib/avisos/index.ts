import { randomUUID } from 'node:crypto';
import { eleicaoKey, isLive, type Eleicao } from '../eleicao/logic';
import { normalize } from '../game/text';
import type { IncomingMessage, Outgoing } from '../game/types';
import type { Store } from '../store/types';

/**
 * Avisos no privado (plano 48): o admin marca um horário e o bot avisa todos
 * os membros do grupo no privado agora, 5 minutos antes e na hora. Quem não
 * quer manda "parar avisos" no privado do bot.
 */

const text = (t: string): Outgoing => ({ type: 'text', text: t });

export type AvisoWave = 'pre' | 'start';

export interface Aviso {
  rev: number;
  id: string;
  groupJid: string;
  groupName?: string;
  text: string;
  /** Horário do evento (ms). */
  at: number;
  by: string;
  /** Envios agendados que ainda não saíram. */
  pending: AvisoWave[];
  createdAt: number;
}

export const avisoKey = (groupJid: string) => `aviso:${groupJid}`;
/** Quem pediu "parar avisos" (dígitos do id), numa lista só para todos os grupos. */
const OPTOUT_GROUP = 'avisos@global';
const OPTOUT_KIND = 'avisos:sair';
const PRE_MS = 5 * 60_000;

// "avisar todos", "avisar a galera", "aviso no privado", "avisar geral"...
const COMMAND = /^(?:avisar|avise|aviso)(?: (?:a|o|pra|para|no|em|de))*(?: (?:todos|todo mundo|geral|galera|pessoal|grupo|todo o grupo|privado|pv))+(?: |$)/;
const CANCEL = /^(?:cancelar|apagar|desmarcar) (?:o )?(?:aviso|avisos)(?: (?:do privado|no privado|privado|de todos|marcado))?$/;
const STOP = /^(?:parar (?:os )?avisos?|pare (?:os |de mandar )?avisos?|sair dos avisos|nao quero (?:mais )?(?:os )?avisos?|desligar (?:os )?avisos?)$/;
const BACK = /^(?:voltar (?:a receber )?(?:os )?avisos?|quero (?:os )?avisos?|ligar (?:os )?avisos?)$/;
const TIME = /(?:^|\s)(?:(hoje|amanh[ãa])\s+)?(?:(?:às|as|a)\s+)?(\d{1,2})(?:\s*[:hH]\s*(\d{2})|\s*(?:horas|hs|h)(?![a-zà-ú\d]))/i;

// Horário de Brasília (UTC-3, sem horário de verão desde 2019).
const BR_OFFSET = -3 * 3600_000;
const brDate = (ms: number) => new Date(ms + BR_OFFSET);
const brToMs = (y: number, m: number, d: number, h: number, min: number) => Date.UTC(y, m, d, h, min) - BR_OFFSET;
export const hhmm = (ms: number) => {
  const d = brDate(ms);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
};
const ddmm = (ms: number) => {
  const d = brDate(ms);
  return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};
const sameBrDay = (a: number, b: number) => ddmm(a) === ddmm(b);
const dayLabel = (at: number, now: number) => (sameBrDay(at, now) ? 'hoje' : `amanhã (${ddmm(at)})`);

export type AvisoParse = { at: number; text: string } | { error: string } | null;

/** "avisar todos 21:30 Texto" → horário e texto. null = não é o comando. */
export function parseAviso(raw: string, nowMs: number): AvisoParse {
  if (!COMMAND.test(normalize(raw))) return null;
  const m = raw.match(TIME);
  if (!m || m.index === undefined) return { error: 'Faltou o horário. Ex.: *avisar todos 21:30 Votação no grupo*.' };
  const h = Number(m[2]);
  const min = Number(m[3] ?? 0);
  if (h > 23 || min > 59) return { error: `Horário inválido (${m[2]}:${m[3] ?? '00'}). Ex.: *avisar todos 21:30 Votação no grupo*.` };
  const before = raw.slice(0, m.index);
  const tomorrow = Boolean(m[1] && /^amanh/i.test(m[1])) || /\bamanh[ãa]\b/i.test(before);
  const today = brDate(nowMs);
  let at = brToMs(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), h, min);
  // Amanhã pedido, ou horário que já passou hoje: vale para amanhã (a confirmação diz).
  if (tomorrow || at <= nowMs + 60_000) at += 24 * 3600_000;
  const rest = raw.slice(m.index + m[0].length).replace(/^[\s\-–—:,.;]+/, '').trim().slice(0, 500);
  return { at, text: rest };
}

async function load(store: Store, groupJid: string): Promise<Aviso | null> {
  return ((await store.getImportState(avisoKey(groupJid)).catch(() => null)) as Aviso | null) ?? null;
}

const optedOut = (store: Store) => store.getSeen(OPTOUT_GROUP, OPTOUT_KIND).catch(() => [] as string[]);
const digitsOf = (jid: string) => jid.split('@')[0].split(':')[0].replace(/\D/g, '');

function groupLabel(a: Pick<Aviso, 'groupName'>): string {
  return a.groupName ? `*${a.groupName}*` : 'do bot';
}

export function avisoText(a: Aviso, wave: 'now' | AvisoWave, nowMs: number): string {
  const when = hhmm(a.at);
  if (wave === 'pre') return `⏰ *Faltam 5 minutos!*\n\n${a.text}\n\nÀs *${when}*, no grupo ${groupLabel(a)}.`;
  if (wave === 'start') return `🟢 *Começou!* (${when})\n\n${a.text}\n\nCorre lá no grupo ${groupLabel(a)}.`;
  const later = a.pending.includes('pre') ? 'Te lembro 5 minutos antes e na hora.' : 'Te lembro na hora.';
  return `📣 *Aviso do grupo ${a.groupName ?? 'do bot'}*\n\n${a.text}\n\n🕤 ${dayLabel(a.at, nowMs)[0].toUpperCase()}${dayLabel(a.at, nowMs).slice(1)}, às *${when}*. ${later}\n\n_Não quer receber estes avisos? Responda *parar avisos*._`;
}

const WAVE_LABEL: Record<'now' | AvisoWave, string> = { now: 'agora', pre: '5 minutos antes', start: 'na hora' };

/** Comandos do admin no grupo. null = não é comando de aviso (ou quem mandou não é admin). */
export async function handleAviso(msg: IncomingMessage, store: Store, admin: boolean, now: Date): Promise<Outgoing[] | null> {
  const norm = normalize(msg.text);
  const nowMs = now.getTime();

  if (CANCEL.test(norm)) {
    if (!admin) return null;
    const cur = await load(store, msg.groupJid);
    if (!cur || !cur.pending.length || cur.at < nowMs) return [text('Não há aviso marcado neste grupo.')];
    const cancelled: Aviso = { ...cur, rev: cur.rev + 1, pending: [] };
    const ok = await store.saveImportStateIfRev(avisoKey(msg.groupJid), cancelled, cur.rev);
    if (!ok) return [text('Não consegui cancelar agora. Manda de novo.')];
    return [text(`🛑 Aviso das *${hhmm(cur.at)}* cancelado: os próximos envios no privado não saem mais.`)];
  }

  const parsed = parseAviso(msg.text, nowMs);
  if (!parsed || !admin) return null;
  if ('error' in parsed) return [text(parsed.error)];

  let body = parsed.text;
  if (!body) {
    // Sem texto, com Eleições ADM em andamento: o aviso é a votação.
    const e = (await store.getImportState(eleicaoKey(msg.groupJid)).catch(() => null)) as Eleicao | null;
    if (!isLive(e)) return [text('Faltou o texto do aviso. Ex.: *avisar todos 21:30 Votação no grupo*.')];
    body = '🗳️ Votação das *Eleições ADM*. Na hora, mande *votar* no grupo para receber a cédula.';
  }

  const prev = await load(store, msg.groupJid);
  const pending: AvisoWave[] = parsed.at - PRE_MS - nowMs > 30_000 ? ['pre', 'start'] : ['start'];
  const aviso: Aviso = {
    rev: (prev?.rev ?? 0) + 1,
    id: `${nowMs.toString(36)}${randomUUID().slice(0, 4)}`,
    groupJid: msg.groupJid,
    ...(msg.groupName ? { groupName: msg.groupName } : {}),
    text: body,
    at: parsed.at,
    by: msg.senderJid,
    pending,
    createdAt: nowMs,
  };
  if (!(await store.saveImportStateIfRev(avisoKey(msg.groupJid), aviso, prev ? prev.rev : null))) return [text('Não consegui marcar agora. Manda de novo.')];

  const replaced = prev && prev.pending.length && prev.at > nowMs ? ` (no lugar do aviso das ${hhmm(prev.at)})` : '';
  const when = hhmm(aviso.at);
  const schedule = pending.map((w): Outgoing => ({ type: 'schedule', delaySeconds: Math.round(((w === 'pre' ? aviso.at - PRE_MS : aviso.at) - nowMs) / 1000), token: `aviso:${aviso.id}:${w}` }));
  return [
    text(
      [
        `📣 *Aviso no privado marcado${replaced}*`,
        `🕤 ${dayLabel(aviso.at, nowMs)[0].toUpperCase()}${dayLabel(aviso.at, nowMs).slice(1)}, às *${when}*`,
        '',
        body,
        '',
        `Mando no privado de todo mundo agora${pending.includes('pre') ? `, às *${hhmm(aviso.at - PRE_MS)}* (faltam 5 minutos)` : ''} e às *${when}*.`,
        'Para cancelar: *cancelar aviso*.',
      ].join('\n'),
    ),
    { type: 'broadcast', groupJid: msg.groupJid, text: avisoText(aviso, 'now', nowMs), skip: await optedOut(store), label: WAVE_LABEL.now, reportTo: msg.senderJid },
    ...schedule,
  ];
}

/** Hora agendada (QStash): manda o envio de 5 minutos antes ou o da hora, uma vez só. */
export async function handleAvisoTick(groupJid: string, token: string, store: Store, now: Date): Promise<Outgoing[]> {
  const [, id, wave] = token.split(':') as [string, string, AvisoWave];
  if (wave !== 'pre' && wave !== 'start') return [];
  const nowMs = now.getTime();
  for (let attempt = 0; attempt < 3; attempt++) {
    const cur = await load(store, groupJid);
    if (!cur || cur.id !== id || !cur.pending.includes(wave)) return [];
    const next: Aviso = { ...cur, rev: cur.rev + 1, pending: cur.pending.filter((w) => w !== wave) };
    if (!(await store.saveImportStateIfRev(avisoKey(groupJid), next, cur.rev))) continue;
    // Chegou atrasado demais (o evento já começou, ou passou de 30 minutos): não manda aviso velho.
    if ((wave === 'pre' && nowMs >= cur.at) || nowMs > cur.at + 30 * 60_000) return [];
    return [{ type: 'broadcast', groupJid, text: avisoText(cur, wave, nowMs), skip: await optedOut(store), label: WAVE_LABEL[wave], reportTo: cur.by }];
  }
  return [];
}

/** Privado: "parar avisos" / "voltar avisos". null = não é sobre avisos. */
export async function handleAvisoPrivate(msg: IncomingMessage, store: Store): Promise<Outgoing[] | null> {
  const norm = normalize(msg.text);
  const stop = STOP.test(norm);
  if (!stop && !BACK.test(norm)) return null;
  const ids = [msg.senderJid, ...(msg.senderAliases ?? [])].map(digitsOf).filter((d) => d.length >= 6);
  if (!ids.length) return [text('Não consegui identificar o seu número.')];
  if (stop) {
    await store.markSeen(OPTOUT_GROUP, OPTOUT_KIND, ids);
    return [text('🔕 Pronto: você não recebe mais os avisos no privado. Para voltar: *voltar avisos*.')];
  }
  await store.unmarkSeen(OPTOUT_GROUP, OPTOUT_KIND, ids);
  return [text('🔔 Pronto: você volta a receber os avisos no privado.')];
}
