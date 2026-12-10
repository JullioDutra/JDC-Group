import type { Store } from '../store/types';
import { digitsOf } from './blocks';
import { rankingPoints } from './points';
import { shortDay } from './season';
import { normalize } from './text';
import type { IncomingMessage, Outgoing, RankingRow } from './types';

/**
 * Punição de pontos pelo admin (plano 52): quando uma trapaça é comprovada,
 * o admin tira pontos de quem está no ranking da temporada.
 *
 *   punir @pessoa 6 combinou a resposta no Impostor
 *   punir 6 motivo            (respondendo a uma mensagem da pessoa)
 *   punir João 6 motivo       (pelo nome do ranking)
 *   perdoar @pessoa           (devolve tudo)  ·  perdoar @pessoa 3 (devolve 3)
 *   punições                  (lista da temporada, para todos)
 *
 * A punição fica na linha do ranking (some na virada de temporada) e o
 * histórico, com motivo e data, fica guardado por grupo e temporada.
 */
export const PUNIR_MAX = 30;
const MAX_LOG = 200;

export interface PunicaoItem {
  jid: string;
  name: string;
  /** Positivo: pontos tirados. Negativo: pontos devolvidos (perdão). */
  pts: number;
  motivo: string;
  /** ISO. */
  at: string;
}

interface PunicaoLog {
  season: number;
  items: PunicaoItem[];
}

const text = (t: string): Outgoing => ({ type: 'text', text: t });
const logKey = (groupJid: string) => `punicoes:${groupJid}`;
const pts = (n: number) => `${n} ponto${n === 1 ? '' : 's'}`;

const PUNIR = /^punir\s+\S/;
const PERDOAR = /^(perdoar|despunir)\s+\S|^(tirar|cancelar|retirar) (a )?punicao (de |do |da )?\S/;
const LISTA = /^(punicoes|punidos|ver punicoes|lista de punicoes|punicoes da temporada)$/;

export const PUNIR_HOWTO = 'Ex.: *punir @fulano 6 combinou a resposta* (ou responda uma mensagem dele com *punir 6 motivo*, ou use o nome do ranking: *punir João 6 motivo*).';
const PERDOAR_HOWTO = 'Ex.: *perdoar @fulano* (devolve tudo) ou *perdoar @fulano 3* (devolve 3 pontos).';

async function readLog(store: Store, groupJid: string, season: number): Promise<PunicaoItem[]> {
  const raw = (await store.getImportState(logKey(groupJid)).catch(() => null)) as PunicaoLog | null;
  // Histórico de outra temporada não vale mais (a virada zera as punições junto com o placar).
  return raw && raw.season === season && Array.isArray(raw.items) ? raw.items : [];
}

async function appendLog(store: Store, groupJid: string, season: number, item: PunicaoItem): Promise<void> {
  const items = [...(await readLog(store, groupJid, season)), item].slice(-MAX_LOG);
  await store.setImportState(logKey(groupJid), { season, items } satisfies PunicaoLog);
}

/** O que vem depois do comando: alvo (nome), pontos e motivo. */
function parseBody(body: string): { name: string; amount: number | null; motivo: string } {
  const clean = body.replace(/@\S+/g, ' ').replace(/\+?\d[\d\s-]{7,}\d/g, ' ').replace(/\s+/g, ' ').trim();
  const tokens = clean ? clean.split(' ') : [];
  const idx = tokens.findIndex((t) => /^-?\d{1,3}$/.test(t));
  const name = (idx >= 0 ? tokens.slice(0, idx) : tokens).join(' ').trim();
  const amount = idx >= 0 ? Math.abs(Number.parseInt(tokens[idx], 10)) : null;
  const rest = idx >= 0 ? tokens.slice(idx + 1) : [];
  if (rest[0] && /^(pontos?|pts?)$/i.test(rest[0])) rest.shift();
  if (rest[0] && /^(por|motivo:?|[-:–])$/i.test(rest[0])) rest.shift();
  return { name, amount, motivo: rest.join(' ').replace(/^[-:–]\s*/, '').trim() };
}

type Target = { row: RankingRow } | { error: string };

/** A pessoa no ranking: o @ (só um), a mensagem respondida, o número digitado ou o nome. */
function findTarget(msg: IncomingMessage, body: string, name: string, ranking: RankingRow[], season: number, howto: string): Target {
  const mentioned = [...new Set(msg.mentions ?? [])];
  const typed = mentioned.length || msg.quotedParticipant ? [] : (body.match(/\d[\d\s-]{7,}\d/g) ?? []).map((n) => n.replace(/\D/g, ''));
  if (mentioned.length > 1 || typed.length > 1) return { error: `Uma pessoa por vez. ${howto}` };
  const id = mentioned[0] ?? msg.quotedParticipant ?? (typed[0] ? `${typed[0]}@s.whatsapp.net` : null);
  if (id) {
    const d = digitsOf(id);
    const row = ranking.find((r) => r.jid === id || (d.length >= 6 && digitsOf(r.jid) === d));
    if (row) return { row };
    return {
      error: `Essa pessoa não está no ranking da *Temporada ${season}*, e só dá para punir quem já tem pontos nela. Se ela joga com outro número, use o nome do ranking: *punir João 6 motivo*.`,
    };
  }
  if (!name) return { error: `Quem? ${howto}` };
  const q = normalize(name);
  const exact = ranking.filter((r) => normalize(r.name) === q);
  const loose = exact.length ? exact : ranking.filter((r) => normalize(r.name).startsWith(q) || normalize(r.name).split(' ').includes(q));
  if (loose.length === 1) return { row: loose[0] };
  if (loose.length > 1) return { error: `Tem mais de uma pessoa com "${name}" no ranking: ${loose.map((r) => `*${r.name}*`).join(', ')}. Marque a pessoa com @.` };
  return { error: `Não achei "${name}" no ranking da *Temporada ${season}*. Marque a pessoa com @ ou use o nome como aparece no *ranking*.` };
}

/** Pontos e posição de alguém no ranking atual. */
async function standing(store: Store, groupJid: string, jid: string): Promise<{ points: number; place: number } | null> {
  const rows = await store.getRanking(groupJid, 1000);
  const i = rows.findIndex((r) => r.jid === jid);
  return i < 0 ? null : { points: rankingPoints(rows[i]), place: i + 1 };
}

async function punir(msg: IncomingMessage, store: Store, now: Date): Promise<Outgoing[]> {
  const body = msg.text.trim().replace(/^\S+\s*/, '');
  const { name, amount, motivo: rawMotivo } = parseBody(body);
  const season = await store.getSeason(msg.groupJid);
  const ranking = await store.getRanking(msg.groupJid, 1000);
  const target = findTarget(msg, body, name, ranking, season.season, PUNIR_HOWTO);
  if ('error' in target) return [text(target.error)];
  // "punir @fulano trapaça 6": com o @, o que veio antes do número é o motivo.
  const hasId = Boolean(msg.mentions?.length || msg.quotedParticipant || /\d[\d\s-]{7,}\d/.test(body));
  const motivo = rawMotivo || (hasId ? name : '');
  if (amount === null) return [text(`Quantos pontos? De 1 a ${PUNIR_MAX}. ${PUNIR_HOWTO}`)];
  if (amount < 1 || amount > PUNIR_MAX) return [text(`A punição vai de 1 a ${PUNIR_MAX} pontos.`)];
  if ((motivo.match(/\p{L}/gu) ?? []).length < 3) return [text(`Qual foi a trapaça? O motivo é obrigatório e aparece para o grupo. ${PUNIR_HOWTO}`)];

  const { row } = target;
  const before = rankingPoints(row);
  const total = await store.addPenalty(msg.groupJid, row.jid, amount);
  if (total === null) return [text(`*${row.name}* não está mais no ranking da *Temporada ${season.season}*.`)];
  await appendLog(store, msg.groupJid, season.season, { jid: row.jid, name: row.name, pts: amount, motivo: motivo.slice(0, 160), at: now.toISOString() });
  const after = await standing(store, msg.groupJid, row.jid);
  return [
    text(
      [
        `🟥 *Punição no ranking*`,
        `*${row.name}* perde *${pts(amount)}* por trapaça comprovada.`,
        `📝 Motivo: ${motivo.slice(0, 160)}`,
        after ? `📊 Agora: *${after.points} pts* (era ${before}) · ${after.place}º lugar` : '',
        total > amount ? `Punições dele(a) na temporada: −${total} pts.` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    ),
  ];
}

async function perdoar(msg: IncomingMessage, store: Store, now: Date, norm: string): Promise<Outgoing[]> {
  // Tira "perdoar" ou "tirar a punição de".
  const body = /^(perdoar|despunir)\b/.test(norm)
    ? msg.text.trim().replace(/^\S+\s*/, '')
    : msg.text.trim().replace(/^\S+\s+(?:a\s+)?puni\S*\s*(?:d[eoa]\s+)?/i, '');
  const { name, amount } = parseBody(body);
  const season = await store.getSeason(msg.groupJid);
  const ranking = await store.getRanking(msg.groupJid, 1000);
  const target = findTarget(msg, body, name, ranking, season.season, PERDOAR_HOWTO);
  if ('error' in target) return [text(target.error)];
  const { row } = target;
  const current = row.penalty ?? 0;
  if (!current) return [text(`*${row.name}* não tem punição na *Temporada ${season.season}*.`)];
  const back = Math.min(current, amount ?? current);
  if (back < 1) return [text(PERDOAR_HOWTO)];
  const total = await store.addPenalty(msg.groupJid, row.jid, -back);
  if (total === null) return [text(`*${row.name}* não está mais no ranking da *Temporada ${season.season}*.`)];
  await appendLog(store, msg.groupJid, season.season, { jid: row.jid, name: row.name, pts: -back, motivo: 'perdão do admin', at: now.toISOString() });
  const after = await standing(store, msg.groupJid, row.jid);
  return [
    text(
      [
        `🕊️ *${row.name}* foi perdoado(a): *${pts(back)}* de volta.`,
        after ? `📊 Agora: *${after.points} pts* · ${after.place}º lugar` : '',
        total ? `Ainda sobra punição de −${total} pts nesta temporada.` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    ),
  ];
}

/** "punições": quem foi punido na temporada, quanto está valendo e os motivos. */
export async function punicoesText(store: Store, groupJid: string): Promise<string> {
  const season = await store.getSeason(groupJid);
  const [items, ranking] = await Promise.all([readLog(store, groupJid, season.season), store.getRanking(groupJid, 1000)]);
  if (!items.length) return `😇 Ninguém foi punido na *Temporada ${season.season}*.`;
  const byJid = new Map<string, PunicaoItem[]>();
  for (const it of items) byJid.set(it.jid, [...(byJid.get(it.jid) ?? []), it]);
  const blocks = [...byJid.entries()]
    .map(([jid, list]) => {
      const row = ranking.find((r) => r.jid === jid);
      const now = row?.penalty ?? 0;
      return { now, text: [
        `*${row?.name ?? list[list.length - 1].name}* · ${now ? `−${now} pts no ranking` : 'perdoado(a)'}`,
        ...list.slice(-5).map((it) => `• ${shortDay(it.at)}: ${it.pts > 0 ? `−${it.pts}` : `+${-it.pts}`} · ${it.motivo}`),
      ].join('\n') };
    })
    .sort((a, b) => b.now - a.now);
  return [`🟥 *Punições · Temporada ${season.season}*`, ...blocks.map((b) => b.text), 'Só o admin pune, e só com trapaça comprovada.'].join('\n\n');
}

/**
 * Comandos da punição no grupo. Devolve null quando a mensagem não é deles
 * (inclusive "punir" e "perdoar" sozinhos, que podem ser resposta de jogo).
 */
export async function handlePunicao(msg: IncomingMessage, store: Store, admin: boolean, now: Date): Promise<Outgoing[] | null> {
  const norm = normalize(msg.text);
  if (LISTA.test(norm)) return [text(await punicoesText(store, msg.groupJid))];
  const isPunir = PUNIR.test(norm);
  const isPerdoar = !isPunir && PERDOAR.test(norm);
  if (!isPunir && !isPerdoar) return null;
  // Palavra solta de quem não é admin (resposta do Abecedário, Stop...) segue para o jogo.
  if (!admin) return msg.mentions?.length || /\d/.test(norm) ? [text('Só o admin do bot tira ou devolve pontos do ranking.')] : null;
  return isPunir ? punir(msg, store, now) : perdoar(msg, store, now, norm);
}
