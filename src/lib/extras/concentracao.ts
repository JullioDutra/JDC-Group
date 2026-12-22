import { firstName, normalize } from '../game/text';
import type { MatchPlayer, Outgoing } from '../game/types';
import { sameMember, targetsOf, digitsOf } from '../game/blocks';
import type { Store } from '../store/types';
import { react, text, type ExtrasCtx, type GroupMsg } from './contexto';
import { readState, updateState, type WithRev } from './estado';
import { openNight, type Night } from './noite';
import { idsOf, memberships } from './pessoas';
import type { PrivateCtx } from './treino';
import { addDays, dayKey, daysBetween, ddmm, parseDay, weekday } from './tempo';

/**
 * A Concentração (plano 64.4.D): o reality do grupo, em 3 semanas. O ciclo se
 * repete duas vezes por semana, sempre com uma mensagem por dia, às 21h:
 *   segunda e quinta: treino (3 jogos, aberto a todos). O melhor convocado vira Capitão.
 *   terça e sexta: fecha o voto secreto e sai a lista de corte.
 *   quarta e sábado: fecha a votação da torcida ("fica Nome") e sai o corte.
 *   domingo: folga (repescagem na 2ª semana, final na 3ª).
 * Voto contra alguém nunca aparece com número nem com o nome de quem votou.
 */
export const MIN_SQUAD = 8;
export const MAX_SQUAD = 14;
export const FINALISTS = 3;
export const CYCLES = 6;

export type Card = 'atestado' | 'dedoduro' | 'dobrado' | 'bracadeira';
export const CARDS: Record<Card, { name: string; what: string }> = {
  atestado: { name: 'Atestado', what: 'você fica fora da lista de corte deste ciclo' },
  dedoduro: { name: 'Dedo-duro', what: 'eu conto quem votou em você neste ciclo (pode perguntar de novo até fechar)' },
  dobrado: { name: 'Voto dobrado', what: 'o seu voto secreto deste ciclo vale 2' },
  bracadeira: { name: 'Braçadeira', what: 'você põe mais uma pessoa direto na lista (*usar carta Nome*)' },
};

export interface Convocado extends MatchPlayer {
  in: boolean;
  card: Card | null;
  /** Ciclos seguidos sem treinar nem votar. */
  missed: number;
  /** Quando saiu ("corte 2", "dispensa"). */
  left?: string;
}

interface Cycle {
  /** 1 a 6. */
  n: number;
  captain: string | null;
  captainPick: string | null;
  /** Voto secreto: quem votou → em quem. */
  votes: Record<string, string>;
  double: string[];
  immune: string[];
  extraPicks: string[];
  snitches: string[];
  trained: string[];
  /** Lista de corte, com o motivo que aparece para o grupo. */
  list: Array<{ jid: string; why: string }>;
  /** Votação da torcida: quem votou → quem fica. */
  stays: Record<string, string>;
}

export interface Reality {
  status: 'inscricao' | 'rolando' | 'copinha' | 'final' | 'fim';
  /** Segunda-feira em que começa. */
  start: string;
  people: Convocado[];
  phase: 'treino' | 'voto' | 'torcida' | 'folga';
  cycle: Cycle;
  /** Repescagem: quem votou → quem volta. */
  comeback: { open: boolean; votes: Record<string, string>; done: boolean };
  log: string[];
  champion?: { name: string; jid: string; day: string };
}

const keyOf = (groupJid: string) => `concentracao:${groupJid}`;
const newCycle = (n: number): Cycle => ({ n, captain: null, captainPick: null, votes: {}, double: [], immune: [], extraPicks: [], snitches: [], trained: [], list: [], stays: {} });
export const newReality = (start: string): Reality => ({
  status: 'inscricao', start, people: [], phase: 'folga', cycle: newCycle(0), comeback: { open: false, votes: {}, done: false }, log: [],
});
const empty = () => ({ ...newReality(''), status: 'fim' as const });
export const readReality = (store: Store, groupJid: string) => readState<Reality>(store, keyOf(groupJid));

export const inside = (r: Reality) => r.people.filter((p) => p.in);
const byJid = (r: Reality, jid: string) => r.people.find((p) => p.jid === jid);
const nameOf = (r: Reality, jid: string) => byJid(r, jid)?.name ?? '?';
const meIn = (r: Reality, ids: string[]) => r.people.find((p) => sameMember(ids, p.jid));

/** Quantos saem neste ciclo para chegar em 3 finalistas (a repescagem devolve 1 depois do 4º). */
export function cutsNow(alive: number, cycle: number, comebackDone: boolean): number {
  const need = alive - FINALISTS + (comebackDone ? 0 : 1);
  const left = CYCLES - cycle + 1;
  if (need <= 0) return 0;
  return Math.min(2, Math.ceil(need / left));
}

/** O que acontece às 21h (ou domingo, 20h) deste dia. */
export function agenda(start: string, day: string): { kind: 'treino' | 'lista' | 'corte'; cycle: number } | { kind: 'domingo'; week: number } | null {
  const d = daysBetween(start, day);
  if (d < 0 || d > 20) return null;
  const week = Math.floor(d / 7);
  const w = d % 7;
  if (w === 6) return { kind: 'domingo', week: week + 1 };
  return { kind: (['treino', 'lista', 'corte'] as const)[w % 3], cycle: week * 2 + (w < 3 ? 1 : 2) };
}

/** Acha a pessoa pelo número da lista ou pelo nome (o começo já vale, se for só um). */
export function pickPerson(list: MatchPlayer[], raw: string): MatchPlayer | null {
  const q = normalize(raw).replace(/^@/, '');
  if (/^\d{1,2}$/.test(q)) return list[Number(q) - 1] ?? null;
  if (!q) return null;
  const exact = list.filter((p) => normalize(p.name) === q);
  if (exact.length === 1) return exact[0];
  const first = list.filter((p) => normalize(firstName(p.name)) === q);
  if (first.length === 1) return first[0];
  const starts = list.filter((p) => normalize(p.name).startsWith(q));
  return q.length >= 3 && starts.length === 1 ? starts[0] : null;
}

const numbered = (list: MatchPlayer[]) => list.map((p, i) => `${i + 1}. ${p.name}`).join('\n');
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function shuffled<T>(list: T[], rng: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1)) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Fecha o voto secreto e monta a lista de corte. */
export function formList(r: Reality, rng: () => number): void {
  const c = r.cycle;
  const alive = inside(r);
  const cuts = cutsNow(alive.length, c.n, r.comeback.done);
  const size = Math.min(cuts === 2 ? 4 : 2, alive.length);
  const safe = new Set([...(c.captain ? [c.captain] : []), ...c.immune]);
  const list: Cycle['list'] = [];
  const add = (jid: string | null, why: string) => {
    if (!jid || safe.has(jid) || list.some((x) => x.jid === jid) || !byJid(r, jid)?.in) return;
    list.push({ jid, why });
  };
  add(c.captainPick, 'indicação do Capitão');
  for (const jid of c.extraPicks) add(jid, 'indicação da braçadeira');
  for (const p of alive) if (p.missed >= 2) add(p.jid, 'dois ciclos sem aparecer');
  const count = new Map<string, number>();
  for (const [from, to] of Object.entries(c.votes)) if (byJid(r, from)?.in) count.set(to, (count.get(to) ?? 0) + (c.double.includes(from) ? 2 : 1));
  // Empate no voto secreto: sorteio (e ninguém fica sabendo dos números).
  const voted = shuffled([...count.entries()], rng).sort((a, b) => b[1] - a[1]);
  for (const [jid] of voted) if (list.length < size || !list.some((x) => x.why === 'voto do elenco')) add(jid, 'voto do elenco');
  // Faltou voto: entra quem treinou menos; no empate, sorteio.
  for (const p of shuffled(alive, rng).sort((a, b) => Number(c.trained.includes(a.jid)) - Number(c.trained.includes(b.jid)))) if (list.length < size) add(p.jid, 'sorteio');
  c.list = list;
}

/** Fecha a torcida: sai quem teve menos "fica". Devolve quem saiu. */
export function applyCut(r: Reality, rng: () => number): Convocado[] {
  const c = r.cycle;
  const cuts = Math.min(cutsNow(inside(r).length, c.n, r.comeback.done), Math.max(0, c.list.length - 1));
  const count = new Map(c.list.map((x) => [x.jid, 0]));
  for (const [from, to] of Object.entries(c.stays)) {
    if (!count.has(to)) continue;
    // Comissão técnica (quem já saiu) pesa 2.
    const staff = r.people.some((p) => !p.in && p.jid === from);
    count.set(to, count.get(to)! + (staff ? 2 : 1));
  }
  const order = shuffled([...count.entries()], rng).sort((a, b) => a[1] - b[1]);
  const out = order.slice(0, cuts).map(([jid]) => byJid(r, jid)!);
  for (const p of out) {
    p.in = false;
    p.left = `corte ${c.n}`;
  }
  return out;
}

/** Presença do ciclo: quem não treinou nem votou soma falta. */
function closeAttendance(r: Reality): void {
  for (const p of inside(r)) p.missed = r.cycle.trained.includes(p.jid) || r.cycle.votes[p.jid] ? 0 : p.missed + 1;
}

const status = (r: Reality, day: string): string => {
  const a = agenda(r.start, day);
  if (r.status === 'inscricao') return `inscrições abertas · começa ${ddmm(r.start)}`;
  if (r.status === 'fim') return r.champion ? `campeão: ${r.champion.name}` : 'encerrada';
  if (r.status === 'copinha') return 'copinha de uma noite';
  if (r.status === 'final') return 'os 3 finalistas';
  return `semana ${Math.floor(daysBetween(r.start, day) / 7) + 1} de 3${a && 'cycle' in a ? ` · ciclo ${a.cycle} de ${CYCLES}` : ''}`;
};

function boardImage(r: Reality, day: string): Outgoing {
  const list = new Set(r.phase === 'torcida' ? r.cycle.list.map((x) => x.jid) : []);
  const alive = inside(r);
  const gone = r.people.filter((p) => !p.in);
  const next: Record<Reality['phase'], string> = {
    treino: 'Hoje tem treino, às 21h', voto: 'Voto secreto aberto: responda no privado, voto Nome', torcida: 'Vote no grupo: fica Nome', folga: 'Dia de folga',
  };
  return {
    type: 'image',
    image: {
      kind: 'cartaz', tag: 'Concentração', title: r.status === 'inscricao' ? 'Convocação aberta' : 'A Concentração', subtitle: status(r, day), accent: 'orange',
      rows: [...alive, ...gone].slice(0, 14).map((p, i) => ({
        mark: p.in ? String(i + 1) : '–', head: p.name, highlight: list.has(p.jid),
        note: !p.in ? `comissão técnica (${p.left ?? 'fora'})` : p.jid === r.cycle.captain && r.status === 'rolando' ? 'Capitão' : list.has(p.jid) ? 'na lista de corte' : r.status === 'inscricao' ? 'inscrito' : 'na concentração',
      })),
      footer: r.status === 'inscricao' ? `Para entrar: quero ser convocado (${alive.length}/${MAX_SQUAD})` : r.status === 'rolando' ? next[r.phase] : r.status === 'final' ? 'Final no domingo, às 21h' : 'Até a próxima',
    },
  };
}

// ---------- Comandos no grupo ----------

const SHOW = /^(a )?concentracao$/;
const JOIN = /^(quero ser convocado|quero ser convocada|me convoca|entrar na concentracao|quero concentracao)$/;
const LEAVE = /^(pedir dispensa|quero dispensa|sair da concentracao)$/;
const RULES = /^(regras da concentracao|concentracao regras|como funciona a concentracao)$/;
const OPEN = /^abrir (?:a )?concentracao(?: (.+))?$/;
const CLOSE = /^(encerrar|cancelar) (a )?concentracao$/;

export const REALITY_RULES = [
  '🏕️ *A Concentração*: 3 semanas, de 8 a 14 convocados, 1 campeão.',
  '',
  '*Segunda e quinta, 21h: treino.* 3 jogos, abertos a todo o grupo. O melhor convocado vira *Capitão*: fica imune e põe uma pessoa na lista de corte (*indico Nome*).',
  '*Até terça e sexta, 21h: voto secreto.* Cada convocado manda *voto Nome* no meu privado. O mais votado entra na lista. Os números nunca aparecem.',
  '*Até quarta e sábado, 21h: a torcida decide.* No grupo, qualquer pessoa fora da lista manda *fica Nome*. Quem tiver menos votos sai.',
  '*Domingo: folga.* No fim da 2ª semana, a torcida traz uma pessoa de volta (*volta Nome*).',
  '',
  'Quem sai vira *comissão técnica*: o seu *fica* passa a valer 2.',
  'Cada convocado tem *1 carta secreta*. No privado: *minha carta* e *usar carta*.',
  'Dois ciclos sem treinar nem votar: vai direto para a lista. Precisou sair? *pedir dispensa*.',
  'Final no último domingo: os 3 que sobraram, em 5 jogos.',
].join('\n');

/** Próxima segunda-feira (ou a segunda da data pedida). */
export function startDay(raw: string | undefined, nowMs: number): string | null {
  const today = dayKey(nowMs);
  const asked = raw ? parseDay(raw.trim(), nowMs) : null;
  if (raw && !asked) return null;
  const from = asked ?? addDays(today, 1);
  let d = from;
  while (weekday(d) !== 1) d = addDays(d, 1);
  return d;
}

export async function handleReality(ctx: GroupMsg): Promise<Outgoing[] | null> {
  const { norm, msg, store, groupJid, admin, nowMs } = ctx;
  const today = dayKey(nowMs);
  if (RULES.test(norm)) return [text(REALITY_RULES)];
  const open = msg.text.trim() && norm.startsWith('abrir') ? norm.match(OPEN) : null;
  if (open && admin) {
    const rawDate = msg.text.match(/(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/)?.[1];
    if (open[1] && !rawDate) return null;
    const start = startDay(rawDate, nowMs);
    if (!start) return [text('Não entendi a data. Use *abrir concentração 11/01*.')];
    const done = await updateState<Reality, boolean>(store, keyOf(groupJid), empty, (r) => {
      if (r.status !== 'fim') return false;
      const rev = (r as WithRev<Reality>).rev;
      Object.assign(r, newReality(start), { rev });
      delete r.champion;
      return true;
    });
    if (!done) return [text('Já existe uma Concentração neste grupo. Para começar outra: *encerrar concentração*.')];
    return [
      {
        type: 'image',
        image: {
          kind: 'cartaz', tag: 'Concentração', title: 'Convocação aberta', subtitle: `começa segunda, ${ddmm(start)}, e termina ${ddmm(addDays(start, 20))}`, accent: 'orange',
          rows: [
            { mark: '1', head: 'Treino', note: 'segunda e quinta: o melhor vira Capitão' },
            { mark: '2', head: 'Voto secreto', note: 'terça e sexta: quem vai para a lista?' },
            { mark: '3', head: 'A torcida decide', note: 'quarta e sábado: fica Nome' },
            { mark: '4', head: 'Final', note: `${ddmm(addDays(start, 20))}: 3 finalistas, 5 jogos` },
          ],
          footer: 'Para entrar: quero ser convocado',
        },
        caption: `🏕️ *A Concentração* vai começar! São de ${MIN_SQUAD} a ${MAX_SQUAD} convocados, 3 semanas e 1 campeão.\nPara entrar, mande *quero ser convocado*. Dúvidas: *regras da concentração*.`,
      },
    ];
  }
  if (CLOSE.test(norm) && admin) {
    const was = await updateState<Reality, boolean>(store, keyOf(groupJid), empty, (r) => {
      if (r.status === 'fim') return false;
      r.status = 'fim';
      return true;
    });
    return [text(was ? 'Concentração encerrada.' : 'Não há Concentração aberta.')];
  }
  const known = SHOW.test(norm) || JOIN.test(norm) || LEAVE.test(norm) || /^(fica|volta|indico|convocar) /.test(norm);
  if (!known) return null;
  const r0 = await readReality(store, groupJid);
  if (!r0 || (r0.status === 'fim' && !SHOW.test(norm))) return SHOW.test(norm) || JOIN.test(norm) ? [text(`Não há Concentração aberta agora.${admin ? ' Para abrir: *abrir concentração* (começa na próxima segunda) ou *abrir concentração 11/01*.' : ''}`)] : null;
  if (SHOW.test(norm)) return [boardImage(r0, today)];
  const ids = idsOf(msg);

  return updateState<Reality, Outgoing[] | null>(store, keyOf(groupJid), empty, (r) => {
    const me = meIn(r, ids);
    if (JOIN.test(norm) || (admin && /^convocar /.test(norm))) {
      if (r.status !== 'inscricao') return JOIN.test(norm) ? [text('As inscrições já fecharam. Você ainda decide: a torcida vota com *fica Nome*.')] : null;
      const who: MatchPlayer = { jid: msg.senderJid, name: msg.senderName };
      if (!JOIN.test(norm)) return [text('Peça para a pessoa mandar *quero ser convocado*: ninguém entra sem querer.')];
      if (me) return [react(msg, '✅')];
      if (r.people.length >= MAX_SQUAD) return [text(`Fechou: já são ${MAX_SQUAD} convocados.`)];
      r.people.push({ ...who, in: true, card: null, missed: 0 });
      const n = r.people.length;
      return [react(msg, '🏕️'), ...(n === MIN_SQUAD || n === MAX_SQUAD ? [text(n === MIN_SQUAD ? `🏕️ Fechou o mínimo: *${n} convocados*. A Concentração está confirmada para ${ddmm(r.start)}. Ainda cabem ${MAX_SQUAD - n}.` : `🏕️ *${n} convocados*: elenco completo!`)] : [])];
    }
    if (LEAVE.test(norm)) {
      if (!me || !me.in) return null;
      if (r.status === 'inscricao') {
        r.people = r.people.filter((p) => p !== me);
        return [text(`*${firstName(me.name)}* saiu da lista de convocação.`)];
      }
      if (r.status !== 'rolando') return null;
      me.in = false;
      me.left = 'dispensa';
      r.cycle.list = r.cycle.list.filter((x) => x.jid !== me.jid);
      if (r.cycle.captain === me.jid) r.cycle.captain = null;
      return [text(`🧳 *${firstName(me.name)}* pediu dispensa e vira comissão técnica.`)];
    }
    if (/^indico /.test(norm)) return me ? indicate(r, me, norm.slice(7)) : null;
    if (/^fica /.test(norm)) {
      if (r.status !== 'rolando' || r.phase !== 'torcida') return null;
      const list = r.cycle.list.map((x) => byJid(r, x.jid)!).filter(Boolean);
      const marked = targetsOf(msg);
      const target = pickPerson(list, norm.slice(5)) ?? list.find((p) => marked.includes(digitsOf(p.jid)));
      if (!target) return null;
      if (me && r.cycle.list.some((x) => x.jid === me.jid)) return [text(`*${firstName(me.name)}*, quem está na lista não vota. Convença a torcida.`)];
      r.cycle.stays[me?.jid ?? msg.senderJid] = target.jid;
      return [react(msg, '🧣')];
    }
    if (/^volta /.test(norm)) {
      if (!r.comeback.open) return null;
      const list = r.people.filter((p) => !p.in && p.left !== 'dispensa');
      const target = pickPerson(list, norm.slice(6));
      if (!target) return null;
      r.comeback.votes[me?.jid ?? msg.senderJid] = target.jid;
      return [react(msg, '🎒')];
    }
    return null;
  });
}

function indicate(r: Reality, me: Convocado, raw: string): Outgoing[] | null {
  if (r.status !== 'rolando' || r.phase !== 'voto' || r.cycle.captain !== me.jid) return null;
  const target = pickPerson(inside(r), raw);
  if (!target || target.jid === me.jid) return [text('Não achei essa pessoa entre os convocados. Mande *indico Nome*.')];
  r.cycle.captainPick = target.jid;
  return [text(`©️ O Capitão *${firstName(me.name)}* põe *${target.name}* na lista de corte.`)];
}

// ---------- Privado: voto secreto e cartas ----------

const CARD_ASK = /^(minha carta|concentracao|carta da concentracao)$/;
const CARD_USE = /^usar (?:a )?carta(?: (.+))?$/;
const VOTE = /^(?:meu )?voto (?:em |no |na |contra )?(.+)$/;

/** Voto secreto, carta e indicação no privado. null = não é com a Concentração. */
export async function realityPrivate(ctx: PrivateCtx): Promise<Outgoing[] | null> {
  const { norm, msg, store } = ctx;
  if (!CARD_ASK.test(norm) && !CARD_USE.test(norm) && !VOTE.test(norm) && !/^indico /.test(norm)) return null;
  const members = await memberships(store, idsOf(msg), 'concentracao', msg.senderName);
  for (const m of members) {
    const r0 = await readReality(store, m.group.jid);
    if (!r0 || r0.status !== 'rolando') continue;
    const ids = [...idsOf(msg), m.id];
    const me0 = meIn(r0, ids);
    if (!me0?.in) continue;
    return updateState<Reality, Outgoing[] | null>(store, keyOf(m.group.jid), empty, (r) => {
      const me = meIn(r, ids)!;
      const others = inside(r).filter((p) => p.jid !== me.jid);
      const c = r.cycle;
      if (/^indico /.test(norm)) {
        const target = pickPerson(others, norm.slice(7)) ?? pickPerson(inside(r), norm.slice(7));
        if (c.captain !== me.jid) return [text('Só o Capitão indica.')];
        const out = indicate(r, me, target ? target.name : norm.slice(7));
        return out && r.cycle.captainPick ? [text(`Anotado: *${nameOf(r, r.cycle.captainPick)}* na lista. O grupo fica sabendo às 21h.`)] : out ?? [text('O voto não está aberto agora.')];
      }
      const cardLine = me.card ? `🃏 Sua carta: *${CARDS[me.card].name}*, ${CARDS[me.card].what}. Para usar: *usar carta*${me.card === 'bracadeira' ? ' Nome' : ''}.` : '🃏 Você já usou a sua carta.';
      if (CARD_ASK.test(norm)) {
        const mine = c.votes[me.jid];
        const tail = r.phase === 'voto'
          ? `\n\nVoto secreto aberto. Quem vai para a lista de corte?\n${numbered(others)}\n\nMande *voto Nome* ou *voto 3*.${mine ? `\nSeu voto agora: *${nameOf(r, mine)}*.` : ''}${c.captain === me.jid ? '\n©️ Você é o Capitão: mande também *indico Nome*.' : ''}`
          : '\n\nO voto secreto abre no treino, segunda e quinta, às 21h.';
        return [text(`🏕️ *A Concentração* · ${m.group.name}\n${cardLine}${snitch(r, me)}${tail}`)];
      }
      if (r.phase !== 'voto') return [text('O voto secreto não está aberto agora. Ele abre no treino (segunda e quinta, 21h) e fecha no dia seguinte, às 21h.')];
      const use = norm.match(CARD_USE);
      if (use) {
        if (c.snitches.includes(me.jid)) return [text(snitch(r, me).trim())];
        if (!me.card) return [text('Você já usou a sua carta.')];
        const card = me.card;
        if (card === 'bracadeira') {
          const target = use[1] ? pickPerson(others, use[1]) : null;
          if (!target) return [text(`Quem vai para a lista? Mande *usar carta Nome*.\n${numbered(others)}`)];
          c.extraPicks.push(target.jid);
          me.card = null;
          return [text(`🃏 *Braçadeira* usada: *${target.name}* vai direto para a lista. O grupo vê a indicação, mas não quem fez.`)];
        }
        me.card = null;
        if (card === 'atestado') c.immune.push(me.jid);
        if (card === 'dobrado') c.double.push(me.jid);
        if (card === 'dedoduro') c.snitches.push(me.jid);
        return [text(`🃏 *${CARDS[card].name}* usada: ${CARDS[card].what}.${snitch(r, me)}`)];
      }
      const target = pickPerson(others, norm.match(VOTE)![1]);
      if (!target) return [text(`Não achei essa pessoa. Mande *voto Nome* ou o número:\n${numbered(others)}`)];
      c.votes[me.jid] = target.jid;
      return [text(`🤫 Voto anotado: *${target.name}*. Dá para trocar até as 21h do dia seguinte ao treino. Ninguém vai saber.`)];
    });
  }
  return null;
}

function snitch(r: Reality, me: Convocado): string {
  if (!r.cycle.snitches.includes(me.jid)) return '';
  const who = Object.entries(r.cycle.votes).filter(([, to]) => to === me.jid).map(([from]) => nameOf(r, from));
  return `\n🐀 Dedo-duro: ${who.length ? `até agora votaram em você: *${who.join(', ')}*` : 'até agora ninguém votou em você'}.`;
}

// ---------- Relógio ----------

/** 21h de segunda a sábado (e a final, domingo, 21h). */
/** Fecha o ciclo: a repescagem abre no 4º (sábado da 2ª semana) e a final, no último. */
function closeCycle(r: Reality): void {
  r.phase = 'folga';
  const gone = r.people.some((p) => !p.in && p.left !== 'dispensa');
  if (r.cycle.n === 4 && !r.comeback.done) r.comeback = { open: gone, votes: {}, done: !gone };
  if (r.cycle.n === CYCLES) r.status = 'final';
}

const comebackLine = (r: Reality): string =>
  r.comeback.open ? `\n🎒 *Repescagem*: quem deve voltar? Mande *volta Nome* até domingo, 20h: ${r.people.filter((p) => !p.in && p.left !== 'dispensa').map((p) => firstName(p.name)).join(', ')}.` : '';

export async function reality21(ctx: ExtrasCtx, day: string): Promise<Outgoing[]> {
  const { store, groupJid, rng } = ctx;
  const r0 = await readReality(store, groupJid);
  if (!r0 || r0.status === 'fim' || r0.status === 'inscricao') {
    if (r0?.status !== 'inscricao' || day !== r0.start) return [];
  }
  const a = agenda(r0.start, day);
  if (!a) return [];

  if (a.kind === 'domingo') {
    if (r0.status !== 'final') return [];
    const finalists = inside(r0).map((p) => ({ jid: p.jid, name: p.name }));
    return openNight(ctx, { title: 'A Grande Final', games: 5, people: finalists, note: 'A torcida pode entrar nos jogos, mas só os finalistas valem.' });
  }
  if (r0.status === 'copinha') return a.kind === 'treino' && day === r0.start ? openNight(ctx, { title: 'Copinha da Concentração', games: 5 }) : [];

  if (a.kind === 'treino') {
    const go = await updateState<Reality, Reality | false>(store, keyOf(groupJid), empty, (r) => {
      if (r.status === 'inscricao') {
        r.status = 'rolando';
        const deck: Card[] = ['atestado', 'dedoduro', 'dobrado', 'bracadeira'];
        shuffled(r.people, rng).forEach((p, i) => (p.card = deck[i % deck.length]));
      }
      if (r.status !== 'rolando') return false;
      if (r.cycle.n >= a.cycle) return false;
      r.cycle = newCycle(a.cycle);
      r.phase = 'voto';
      return r;
    });
    if (!go) return [];
    const cuts = cutsNow(inside(go).length, a.cycle, go.comeback.done);
    const note = cuts
      ? `🏕️ *Treino ${a.cycle} da Concentração*: aberto a todos; o melhor convocado vira *Capitão*.\n🤫 O voto secreto já está aberto: convocados, mandem *voto Nome* no meu privado até amanhã, 21h.${cuts === 2 ? '\n⚠️ Este ciclo tem *corte duplo*.' : ''}`
      : '🏕️ Já são 3 finalistas: treino de aquecimento, sem corte.';
    const out = await openNight(ctx, { title: `Treino ${a.cycle}`, note });
    return out.length ? out : [text(note)];
  }

  if (a.kind === 'lista') {
    const r = await updateState<Reality, Reality | false>(store, keyOf(groupJid), empty, (s) => {
      if (s.status !== 'rolando' || s.phase !== 'voto') return false;
      closeAttendance(s);
      if (!cutsNow(inside(s).length, s.cycle.n, s.comeback.done)) {
        closeCycle(s);
        return s;
      }
      formList(s, rng);
      s.phase = 'torcida';
      return s;
    });
    if (!r) return [];
    if (r.phase === 'folga') {
      const final = r.status === 'final' ? ` 🏆 *Final definida*: ${inside(r).map((p) => p.name).join(' x ')}. É no domingo, às 21h, em 5 jogos.` : '';
      return [text(`🏕️ *Ciclo ${r.cycle.n} sem corte*: já são só ${inside(r).length} na Concentração.${final}${comebackLine(r)}`)];
    }
    const cuts = cutsNow(inside(r).length, r.cycle.n, r.comeback.done);
    return [
      {
        type: 'image',
        image: {
          kind: 'cartaz', tag: 'Concentração', title: 'A lista de corte', subtitle: `ciclo ${r.cycle.n} de ${CYCLES} · ${cuts === 2 ? 'saem 2' : 'sai 1'} amanhã, às 21h`, accent: 'orange',
          rows: r.cycle.list.map((x, i) => ({ mark: String(i + 1), head: nameOf(r, x.jid), note: x.why })),
          footer: 'A torcida decide: fica Nome',
        },
        caption: `🚨 *Lista de corte*: ${r.cycle.list.map((x) => `*${nameOf(r, x.jid)}*`).join(', ')}.\nQuem você quer que continue? Mande *fica Nome* aqui no grupo, até amanhã, 21h. Quem está na lista não vota.`,
      },
    ];
  }

  // Corte (quarta e sábado).
  type Cut = { r: Reality; out: Convocado[]; votes: number };
  const cut = await updateState<Reality, Cut | false>(store, keyOf(groupJid), empty, (r) => {
    if (r.status !== 'rolando' || r.phase !== 'torcida') return false;
    const votes = Object.keys(r.cycle.stays).length;
    const out = applyCut(r, rng);
    r.log.push(`Ciclo ${r.cycle.n}: ${out.map((p) => p.name).join(' e ') || 'ninguém saiu'}`);
    closeCycle(r);
    return { r: structuredClone(r), out, votes };
  });
  if (!cut) return [];
  const stay = cut.r.cycle.list.filter((x) => !cut.out.some((p) => p.jid === x.jid)).map((x) => nameOf(cut.r, x.jid));
  const left = inside(cut.r).length;
  const lines = [
    cut.out.length ? `🧳 ${cut.out.map((p) => `*${p.name}*`).join(' e ')} ${cut.out.length > 1 ? 'deixam' : 'deixa'} a Concentração e ${cut.out.length > 1 ? 'viram' : 'vira'} comissão técnica (o *fica* vale 2).` : 'Ninguém saiu hoje.',
    stay.length ? `Fica${stay.length > 1 ? 'm' : ''}: ${stay.map((n) => `*${n}*`).join(', ')}.` : '',
    comebackLine(cut.r),
    cut.r.status === 'final' ? `\n🏆 *Final definida*: ${inside(cut.r).map((p) => p.name).join(' x ')}. Amanhã, 21h, em 5 jogos.` : '',
  ].filter(Boolean);
  return [
    {
      type: 'image',
      image: {
        kind: 'cartaz', tag: 'Concentração', title: cut.r.status === 'final' ? 'Os finalistas' : cut.out.length > 1 ? 'Corte duplo' : 'O corte', subtitle: `${plural(cut.votes, 'voto', 'votos')} da torcida · ${cut.r.status === 'final' ? 'final amanhã, às 21h' : `seguem ${left}`}`, accent: 'orange',
        rows: [
          ...cut.out.map((p) => ({ mark: '–', head: p.name, note: 'vai para a comissão técnica' })),
          ...inside(cut.r).map((p) => ({ mark: '✓', head: p.name, highlight: cut.r.status === 'final', note: stay.includes(p.name) ? 'salvo pela torcida' : p.jid === cut.r.cycle.captain ? 'Capitão' : 'segue na concentração' })),
        ].slice(0, 14),
      },
      caption: lines.join('\n'),
    },
  ];
}

/** Domingo, 20h: a véspera (confirma ou vira copinha), a repescagem e o resumo. */
export async function realitySunday(ctx: ExtrasCtx, day: string): Promise<Outgoing[]> {
  const r0 = await readReality(ctx.store, ctx.groupJid);
  if (!r0 || r0.status === 'fim') return [];
  if (r0.status === 'inscricao') {
    if (addDays(day, 1) !== r0.start) return [];
    const n = r0.people.length;
    if (n >= MIN_SQUAD) return [text(`🏕️ *A Concentração começa amanhã*, com ${n} convocados: ${r0.people.map((p) => firstName(p.name)).join(', ')}.\nO primeiro treino é às *21h*. A sua carta secreta já vai estar no meu privado: mande *minha carta* depois do treino.`)];
    await updateState<Reality, void>(ctx.store, keyOf(ctx.groupJid), empty, (r) => void (r.status = 'copinha'));
    return [text(`🏕️ Foram ${plural(n, 'inscrição', 'inscrições')}, e o mínimo é ${MIN_SQUAD}. Então a Concentração vira *Copinha de uma noite*: amanhã, 21h, 5 jogos, aberta a todo mundo.`)];
  }
  const a = agenda(r0.start, day);
  if (r0.status !== 'rolando' || a?.kind !== 'domingo' || a.week !== 2 || !r0.comeback.open) return [];
  const back = await updateState<Reality, Convocado | null>(ctx.store, keyOf(ctx.groupJid), empty, (r) => {
    const list = r.people.filter((p) => !p.in && p.left !== 'dispensa');
    r.comeback.open = false;
    r.comeback.done = true;
    if (!list.length) return null;
    const n = (jid: string) => Object.values(r.comeback.votes).filter((v) => v === jid).length;
    const p = shuffled(list, ctx.rng).sort((x, y) => n(y.jid) - n(x.jid))[0];
    p.in = true;
    p.missed = 0;
    delete p.left;
    return p;
  });
  if (!back) return [];
  return [text(`🎒 *${back.name}* venceu a repescagem e volta para a Concentração!\nAmanhã começa a última semana. O treino é às *21h*.`)];
}

/** A noite de treino terminou: define o Capitão, ou o campeão se era a final. */
export async function realityNightDone(ctx: ExtrasCtx, night: Night): Promise<{ out: Outgoing[]; champion: MatchPlayer | null }> {
  const none = { out: [], champion: null };
  const r0 = await readReality(ctx.store, ctx.groupJid);
  if (!r0 || r0.status === 'fim' || r0.status === 'inscricao') return none;
  const rank = Object.entries(night.points).map(([jid, p]) => ({ jid, ...p })).sort((a, b) => b.points - a.points);
  return updateState<Reality, { out: Outgoing[]; champion: MatchPlayer | null }>(ctx.store, keyOf(ctx.groupJid), empty, (r) => {
    if (r.status === 'copinha' || r.status === 'final') {
      const pool = r.status === 'final' ? rank.filter((x) => byJid(r, x.jid)?.in) : rank;
      const top = pool[0];
      if (!top) return none;
      r.champion = { jid: top.jid, name: top.name, day: night.day };
      r.status = 'fim';
      return {
        champion: { jid: top.jid, name: top.name },
        out: [
          {
            type: 'image',
            image: { kind: 'cartaz', tag: 'Concentração', title: 'Campeão', subtitle: `A Concentração · ${ddmm(night.day)}`, accent: 'gold', rows: pool.slice(0, 5).map((x, i) => ({ mark: String(i + 1), head: x.name, value: String(x.points), highlight: i === 0 })), footer: `${firstName(top.name)} é o nome da Concentração` },
            caption: `🏆 *${top.name}* é campeão da Concentração! 👏`,
          },
        ],
      };
    }
    if (r.phase !== 'voto') return none;
    r.cycle.trained = night.people.map((p) => p.jid).filter((j) => byJid(r, j)?.in);
    const best = rank.find((x) => byJid(r, x.jid)?.in);
    if (!best || !cutsNow(inside(r).length, r.cycle.n, r.comeback.done)) return none;
    r.cycle.captain = best.jid;
    return {
      champion: null,
      out: [{ type: 'text', text: `©️ *${best.name}* é o Capitão do ciclo: está imune e põe uma pessoa na lista de corte.\n@${digitsOf(best.jid)}, mande *indico Nome* (aqui ou no meu privado) até amanhã, 21h.\n🤫 Convocados: *voto Nome* no meu privado.`, mentions: [best.jid] }],
    };
  });
}

