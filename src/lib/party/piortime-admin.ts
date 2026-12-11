import { normalize } from '../game/text';
import type { IncomingMessage, Outgoing } from '../game/types';
import type { Store } from '../store/types';
import { react, text } from './common';
import { PIOR_CLUBS, type PiorPos } from './content/piortime';
import { dayKey } from './content/top100';
import { PIOR_ADJUST_KEY, PIOR_SWAP_KEY, addDays, asAdjust, asSwaps, buildPool, dayLabel, findPiorClub, piorClubOfDay, pruneSwaps, splitClub, swapPiorDay, unswapPiorDay, type PiorSwaps } from './piortime';

/**
 * Pior Time do Século: o que fica fora da partida.
 * - Prévia do admin: o clube do dia vai no privado de cada admin, uma vez por
 *   dia, na primeira mensagem de um grupo ativo (dá tempo de marcar os torcedores).
 * - "pior time agenda | lista | sugestões | incluir | tirar": só o admin.
 * - "faltou Fulano": no dia em que o grupo montou um pior time, qualquer um sugere.
 */

export const PIOR_DAY_KEY = (groupJid: string) => `piortime:dia:${groupJid}`;
const PREVIEW_KEY = (day: string) => `piortime:aviso:${day}`;
const SUGGEST_KEY = 'piortime:sugestoes';
const SUGGEST_MAX = 60;

export interface PiorSuggestion {
  club: string;
  name: string;
  count: number;
  by: string[];
  day: string;
}

const POS_WORDS: Array<[RegExp, PiorPos]> = [
  [/^(gol|goleiro|goleira|gk)$/, 'GOL'],
  [/^(zag|zagueiro|zaga|beque)$/, 'ZAG'],
  [/^(ld|lateral direito|lateral-direito)$/, 'LD'],
  [/^(le|lateral esquerdo|lateral-esquerdo)$/, 'LE'],
  [/^(mei|meia|meio|meio campo|volante|vol)$/, 'MEI'],
  [/^(ata|atacante|centroavante|ponta|ca)$/, 'ATA'],
];

export const POS_LABEL: Record<PiorPos, string> = { GOL: 'Goleiros', ZAG: 'Zagueiros', LD: 'Laterais-direitos', LE: 'Laterais-esquerdos', MEI: 'Meio-campo', ATA: 'Atacantes' };

/** "goleiro Fulano de Tal" → posição e nome (aceita "lateral direito" em duas palavras). */
export function splitPos(raw: string): { pos: PiorPos; name: string } | null {
  const words = raw.trim().split(/\s+/);
  for (const k of [2, 1]) {
    const head = normalize(words.slice(0, k).join(' ')).trim();
    const hit = POS_WORDS.find(([re]) => re.test(head));
    if (hit && words.length > k) return { pos: hit[1], name: words.slice(k).join(' ').trim() };
  }
  return null;
}

const dayName = (day: string, today: string) => (day === today ? 'Hoje' : day === addDays(today, 1) ? 'Amanhã' : dayLabel(day));

export function agendaText(today: string, swaps: PiorSwaps = {}): string {
  const lines = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i);
    return `${dayName(day, today)}: *${piorClubOfDay(day, swaps).name}*${swaps[day] ? ' (trocado)' : ''}`;
  });
  return [
    '🗑️ *Pior Time do Século: agenda*',
    lines.join('\n'),
    'No grupo, abra marcando os torcedores do clube: *abrir pior time @fulano @ciclano*.',
    'Trocar o clube do dia: *pior time trocar vasco* (ou *trocar amanhã vasco*, *trocar 15/12 vasco*). Desfazer: *pior time voltar*.',
    'Outro clube só nesta partida: *abrir pior time vasco @fulano*. Os candidatos: *pior time lista* (ou *pior time lista vasco*).',
  ].join('\n\n');
}

export function previewText(today: string, swaps: PiorSwaps = {}): string {
  const club = piorClubOfDay(today, swaps);
  return [
    `🗑️ *Pior Time do Século: prévia do admin*`,
    `Hoje (${dayLabel(today)}) é o pior *${club.name}*. Amanhã: ${piorClubOfDay(addDays(today, 1), swaps).name}.`,
    `Marque os torcedores ao abrir no grupo: *abrir pior time @fulano @ciclano* (o voto deles vale 2).`,
    `Quer outro clube hoje? *pior time trocar* + clube (ex.: *pior time trocar vasco*).`,
    `*pior time lista* mostra os candidatos; *pior time agenda*, os próximos dias.`,
  ].join('\n\n');
}

/** "hoje", "amanhã", "15/12", "15/12/2026" no começo do texto → dia e o resto. */
export function splitDay(raw: string, today: string): { day: string; rest: string } {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  const head = normalize(words[0] ?? '').trim();
  if (head === 'hoje') return { day: today, rest: words.slice(1).join(' ') };
  if (head === 'amanha') return { day: addDays(today, 1), rest: words.slice(1).join(' ') };
  const m = (words[0] ?? '').match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
  if (m) {
    const dd = m[1].padStart(2, '0');
    const mm = m[2].padStart(2, '0');
    let year = m[3] ? Number(m[3].length === 2 ? `20${m[3]}` : m[3]) : Number(today.slice(0, 4));
    let day = `${year}-${mm}-${dd}`;
    if (!m[3] && day < today) day = `${++year}-${mm}-${dd}`;
    if (!Number.isNaN(Date.parse(`${day}T00:00:00Z`)) && new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10) === day) return { day, rest: words.slice(1).join(' ') };
  }
  return { day: today, rest: words.join(' ') };
}

/**
 * Prévia do dia no privado dos admins: uma vez por dia (guardada no banco),
 * disparada pela primeira mensagem de um grupo ativo. O cache em memória poupa
 * a consulta nas mensagens seguintes.
 */
let previewSentDay = '';
export async function piorDailyPreview(store: Store, now: Date, admins: string[], eligible: () => Promise<boolean> = async () => true): Promise<Outgoing[]> {
  const today = dayKey(now);
  if (previewSentDay === today) return [];
  const numbers = admins.map((a) => a.replace(/\D/g, '')).filter((d) => d.length >= 10 && d.length <= 13);
  if (!numbers.length || !(await eligible())) return [];
  const sent = await store.getImportState(PREVIEW_KEY(today)).catch(() => null);
  previewSentDay = today;
  if (sent) return [];
  await store.setImportState(PREVIEW_KEY(today), { sentAt: now.toISOString() });
  const body = previewText(today, asSwaps(await store.getImportState(PIOR_SWAP_KEY).catch(() => null)));
  // failNote vazio: se o privado não sair, o grupo não fica sabendo (a prévia é só do admin).
  return numbers.map((n): Outgoing => ({ type: 'dm', to: `${n}@s.whatsapp.net`, name: 'admin', text: body, failNote: '' }));
}

/** Só para os testes: esquece que a prévia de hoje já saiu. */
export function resetPiorPreviewCache(): void {
  previewSentDay = '';
}

function listText(clubRaw: string, today: string, adjustRaw: unknown, swaps: PiorSwaps): string {
  const club = clubRaw ? findPiorClub(clubRaw) : piorClubOfDay(today, swaps);
  if (!club) return `Não conheço o clube "${clubRaw}". Clubes: ${PIOR_CLUBS.map((c) => c.name).join(', ')}.`;
  const pool = buildPool(club, asAdjust(adjustRaw));
  const groups = (['GOL', 'ZAG', 'LD', 'LE', 'MEI', 'ATA'] as PiorPos[]).map((pos) => {
    const names = pool.filter((c) => c.pos === pos).map((c) => `${c.name}${c.source === 'admin' ? ' (incluído)' : ''}`);
    return `*${POS_LABEL[pos]}* (${names.length}): ${names.join(', ') || '—'}`;
  });
  return [`🗑️ *Pior ${club.name}: candidatos*`, groups.join('\n'), 'Mudar: *pior time incluir* clube posição nome · *pior time tirar* clube nome.'].join('\n\n');
}

function suggestionsText(raw: unknown): string {
  const list = (Array.isArray(raw) ? raw : []) as PiorSuggestion[];
  if (!list.length) return '🗑️ Nenhuma sugestão ainda. No fim do Pior Time, o grupo manda *faltou* + nome.';
  const rows = [...list]
    .sort((a, b) => b.day.localeCompare(a.day) || b.count - a.count)
    .slice(0, 25)
    .map((s) => `• *${s.name}* (${findPiorClub(s.club)?.name ?? s.club})${s.count > 1 ? ` · ${s.count} pedidos` : ''} · ${dayLabel(s.day)}`);
  return ['🗑️ *Faltou quem? (sugestões do grupo)*', rows.join('\n'), 'Para entrar na lista: *pior time incluir* clube posição nome.'].join('\n\n');
}

/**
 * Comandos do admin. Devolve null se a mensagem não é um deles.
 * No grupo a resposta vai no privado (a agenda não estraga a surpresa).
 */
export async function handlePiorAdmin(msg: IncomingMessage, store: Store, admin: boolean, now: Date): Promise<Outgoing[] | null> {
  const raw = msg.text.trim().replace(/\s+/g, ' ');
  const norm = normalize(raw).trim();
  const m = norm.match(/^pior time (agenda|do dia|hoje|amanha|lista|candidatos|sugestoes|faltou|incluir|adicionar|tirar|remover|trocar|mudar|alterar|voltar|desfazer)( .*)?$/);
  if (!m) return null;
  if (!admin) return [text('Os comandos do *Pior Time* são do admin do bot.')];
  const today = dayKey(now);
  const reply = async (): Promise<string> => {
    const verb = m[1];
    // O que vem depois do verbo, com acento e maiúscula (o nome fica como o admin escreveu).
    const tail = raw.split(' ').slice(verb === 'do dia' ? 4 : 3).join(' ').trim();
    const swaps = asSwaps(await store.getImportState(PIOR_SWAP_KEY).catch(() => null));
    // "pior time hoje vasco" / "pior time amanhã vasco" também trocam.
    if ((verb === 'hoje' || verb === 'amanha') && tail) return swapText(store, swaps, `${verb} ${tail}`, today);
    if (['agenda', 'do dia', 'hoje', 'amanha'].includes(verb)) return agendaText(today, swaps);
    if (['trocar', 'mudar', 'alterar'].includes(verb)) return swapText(store, swaps, tail, today);
    if (['voltar', 'desfazer'].includes(verb)) return unswapText(store, swaps, tail, today);
    if (['lista', 'candidatos'].includes(verb)) return listText(tail, today, await store.getImportState(PIOR_ADJUST_KEY), swaps);
    if (['sugestoes', 'faltou'].includes(verb)) return suggestionsText(await store.getImportState(SUGGEST_KEY));
    const split = splitClub(tail);
    if (!split) return `Diga o clube primeiro. Ex.: *pior time ${verb} fluminense ${['incluir', 'adicionar'].includes(verb) ? 'zagueiro ' : ''}Fulano*.`;
    const adjust = asAdjust(await store.getImportState(PIOR_ADJUST_KEY));
    if (['incluir', 'adicionar'].includes(verb)) {
      const pp = splitPos(split.rest);
      if (!pp || pp.name.length < 2 || pp.name.length > 40) return 'Formato: *pior time incluir* clube posição nome. Posições: goleiro, zagueiro, ld, le, meia, atacante.';
      const key = normalize(pp.name);
      if (buildPool(split.club, adjust).some((c) => normalize(c.name) === key)) return `*${pp.name}* já está na lista do ${split.club.name}.`;
      adjust.removed = adjust.removed.filter((r) => !(r.club === split.club.id && normalize(r.name) === key));
      if (!buildPool(split.club, adjust).some((c) => normalize(c.name) === key)) adjust.extras.push({ club: split.club.id, name: pp.name, pos: pp.pos });
      await store.setImportState(PIOR_ADJUST_KEY, adjust);
      return `✅ *${pp.name}* entrou na lista do pior ${split.club.name} (${POS_LABEL[pp.pos].toLowerCase()}). Vale a partir da próxima partida.`;
    }
    const key = normalize(split.rest);
    const hit = buildPool(split.club, adjust).find((c) => normalize(c.name) === key);
    if (!hit) return `Não achei "${split.rest}" na lista do ${split.club.name}. Veja os nomes com *pior time lista ${normalize(split.club.short)}*.`;
    adjust.extras = adjust.extras.filter((e) => !(e.club === split.club.id && normalize(e.name) === key));
    if (split.club.candidates.some((c) => normalize(c.name) === key)) adjust.removed.push({ club: split.club.id, name: hit.name });
    await store.setImportState(PIOR_ADJUST_KEY, adjust);
    return `✅ *${hit.name}* saiu da lista do pior ${split.club.name}.`;
  };
  const body = await reply();
  if (msg.private) return [text(body)];
  return [{ type: 'dm', to: msg.senderJid, name: msg.senderName, text: body }, react(msg, '📩')];
}

/** "pior time trocar [hoje|amanhã|15/12] vasco": troca o clube do dia com o dia do outro clube. */
async function swapText(store: Store, swaps: PiorSwaps, tail: string, today: string): Promise<string> {
  const { day, rest } = splitDay(tail, today);
  const club = rest ? findPiorClub(rest) : undefined;
  if (!club) {
    return rest
      ? `Não conheço o clube "${rest}". Clubes: ${PIOR_CLUBS.map((c) => c.name).join(', ')}.`
      : 'Diga o clube. Ex.: *pior time trocar vasco* (hoje), *pior time trocar amanhã vasco* ou *pior time trocar 15/12 vasco*.';
  }
  if (day < today) return 'Esse dia já passou.';
  const before = piorClubOfDay(day, swaps);
  const r = swapPiorDay(swaps, day, club.id, today);
  if (r.same) return `${dayName(day, today)} já é o pior *${club.name}*.`;
  await store.setImportState(PIOR_SWAP_KEY, r.swaps);
  return [
    `✅ ${dayName(day, today)} (${dayLabel(day)}) agora é o pior *${club.name}* (era o ${before.name}).`,
    r.movedTo ? `O ${before.name} foi para ${r.movedTo === addDays(today, 1) ? 'amanhã' : dayLabel(r.movedTo)}, o dia que era do ${club.name}.` : '',
    day === today ? `No grupo: *abrir pior time @fulano @ciclano* já abre o ${club.name}.` : '',
    'Desfazer: *pior time voltar*' + (day === today ? '' : ` ${dayLabel(day)}`) + '. Agenda: *pior time agenda*.',
  ]
    .filter(Boolean)
    .join('\n');
}

async function unswapText(store: Store, swaps: PiorSwaps, tail: string, today: string): Promise<string> {
  const { day } = splitDay(tail, today);
  const r = unswapPiorDay(swaps, day, today);
  if (!r.had) return `${dayName(day, today)} (${dayLabel(day)}) não tem troca: é o pior *${piorClubOfDay(day, pruneSwaps(swaps, today)).name}*, do rodízio.`;
  await store.setImportState(PIOR_SWAP_KEY, r.swaps);
  return [
    `↩️ ${dayName(day, today)} (${dayLabel(day)}) voltou a ser o pior *${piorClubOfDay(day, r.swaps).name}*.`,
    r.partner ? `${dayLabel(r.partner)} também voltou: pior *${piorClubOfDay(r.partner, r.swaps).name}*.` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

/** "faltou Fulano": vale no dia em que o grupo montou um pior time. Devolve null se não é o caso. */
export async function handlePiorSuggestion(msg: IncomingMessage, store: Store, now: Date): Promise<Outgoing[] | null> {
  const raw = msg.text.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
  const m = raw.match(/^faltou\s+(?:o\s+|a\s+)?(.{2,40})$/i);
  if (!m || /^(nada|ninguem|ninguém|pouco|tempo)$/i.test(m[1])) return null;
  const played = (await store.getImportState(PIOR_DAY_KEY(msg.groupJid)).catch(() => null)) as { day?: string; clubId?: string } | null;
  if (!played?.clubId || played.day !== dayKey(now)) return null;
  const name = m[1].trim();
  const list = ((await store.getImportState(SUGGEST_KEY).catch(() => null)) ?? []) as PiorSuggestion[];
  const same = list.find((s) => s.club === played.clubId && normalize(s.name) === normalize(name));
  const who = msg.senderName || 'alguém';
  if (same) {
    same.count += 1;
    if (!same.by.includes(who)) same.by.push(who);
    same.day = played.day;
  } else {
    list.push({ club: played.clubId, name, count: 1, by: [who], day: played.day });
  }
  await store.setImportState(SUGGEST_KEY, list.slice(-SUGGEST_MAX));
  return [react(msg, '📝')];
}
