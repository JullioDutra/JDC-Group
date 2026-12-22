import { sameMember, targetsOf, digitsOf } from '../game/blocks';
import { firstName } from '../game/text';
import type { MatchPlayer, Outgoing } from '../game/types';
import { shuffle } from '../party/common';
import { text, type ExtrasCtx, type GroupMsg } from './contexto';
import { readState, updateState, type WithRev } from './estado';
import { idsOf } from './pessoas';
import { HOUR, MINUTE, addDays, dayKey, daysBetween, hhmm } from './tempo';

/**
 * O Cinturão (plano 64.4.B): um dono por grupo; quem vencer dele num 1x1 de
 * desafio leva. Empate mantém o dono. Partida comum entre os dois não vale.
 *
 * Etapas de um desafio: escolha do jogo → dono aceita → os dois mandam
 * *bora cinturão* com até 10 minutos de diferença → a partida começa sozinha.
 * Assim ninguém perde por aceitar um desafio de madrugada.
 */
export interface BeltGame {
  id: string;
  name: string;
  /** Comando que abre o jogo (já normalizado). */
  command: string;
}

export const BELT_GAMES: BeltGame[] = [
  { id: '1x1', name: 'Duelo 1x1 (tema surpresa)', command: 'iniciar aleatorio' },
  { id: 'grade', name: 'Grade 3x3', command: 'abrir grade' },
  { id: 'penaltis', name: 'Pênaltis', command: 'abrir penaltis' },
  { id: 'melhortime', name: 'Melhor Time', command: 'iniciar melhor time' },
  { id: 'melhortime', name: 'Melhor Time com regra surpresa', command: 'iniciar melhor time surpresa' },
];

export const ACCEPT_MS = 24 * HOUR;
const READY_MS = 10 * MINUTE;
export const FREE_CHOICE_AFTER = 5;
export const LOSER_WAIT_DAYS = 2;

interface Challenge {
  by: MatchPlayer;
  /** Índices em BELT_GAMES que o desafiante pode escolher. */
  options: number[];
  game: number | null;
  stage: 'escolha' | 'aceite' | 'pronto' | 'valendo';
  deadline: number;
  holderReady?: number;
  byReady?: number;
  matchId?: string;
}

export interface Belt {
  holder: (MatchPlayer & { since: string; defenses: number }) | null;
  record: { name: string; days: number } | null;
  history: Array<{ name: string; days: number; defenses: number; until: string }>;
  challenge: Challenge | null;
  queue: MatchPlayer[];
  /** Quem perdeu desafio: dia em que pode tentar de novo. */
  waits: Record<string, string>;
  lastDefense: string;
}

const keyOf = (groupJid: string) => `extras-cinturao:${groupJid}`;
const empty = (): Belt => ({ holder: null, record: null, history: [], challenge: null, queue: [], waits: {}, lastDefense: '' });
const who = (p: MatchPlayer) => firstName(p.name);
const until = (ms: number, nowMs: number) => `${dayKey(ms) === dayKey(nowMs) ? 'hoje' : 'amanhã'}, ${hhmm(ms)}`;

const STATUS = /^(cinturao|o cinturao|dono do cinturao|quem tem o cinturao)$/;
const CHALLENGE = /^(desafiar|desafio|quero) (o |pelo )?cinturao$/;
const ACCEPT = /^(aceitar|aceito) (o )?(desafio do )?cinturao$/;
const READY = /^(bora|valendo|pronto) (pelo |o )?cinturao$/;
const GIVE_UP = /^(desistir|sair) (do|da fila do) cinturao$/;
const ADMIN_GIVE = /^cinturao (para|pra)( |$)/;
const ADMIN_VOID = /^(anular|cancelar) (o )?desafio( do cinturao)?$|^(zerar|tirar) (o )?cinturao$/;

export const holderDays = (b: Belt, today: string) => (b.holder ? daysBetween(b.holder.since, today) : 0);

function beltSpec(b: Belt, group: string, nowMs: number, mode: 'dono' | 'troca' | 'defesa' | 'vago', headline?: string): Outgoing {
  const today = dayKey(nowMs);
  const c = b.challenge;
  const lines: string[] = [];
  if (!b.holder) lines.push('O primeiro dono é o líder do ranking.', 'Joguem uma partida que valha ranking e mandem: cinturão');
  else {
    if (c) {
      const stage = { escolha: 'está escolhendo o jogo', aceite: `espera o aceite (${until(c.deadline, nowMs)})`, pronto: 'os dois prontos: mandem bora cinturão', valendo: 'está valendo agora' }[c.stage];
      lines.push(`Desafio: ${who(c.by)}${c.game !== null ? `, ${BELT_GAMES[c.game].name}` : ''}`, stage[0].toUpperCase() + stage.slice(1));
    } else lines.push(b.lastDefense === today ? 'Já defendeu hoje. Amanhã abre de novo.' : 'Ninguém na disputa agora.');
    if (b.queue.length) lines.push(`Na fila: ${b.queue.slice(0, 4).map(who).join(', ')}`);
    lines.push(b.holder.defenses >= FREE_CHOICE_AFTER ? 'Com 5 defesas, o desafiante escolhe qualquer jogo.' : 'Para tentar: desafiar cinturão');
  }
  return {
    type: 'image',
    image: { kind: 'cinturao', mode, holder: b.holder?.name ?? '', group, days: holderDays(b, today), defenses: b.holder?.defenses ?? 0, record: b.record, lines, ...(headline ? { headline } : {}) },
  };
}

const tick = (groupJid: string, deadline: number, nowMs: number): Outgoing => ({
  type: 'schedule', groupJid, token: `extras:cinturao:${deadline}`, delaySeconds: Math.max(1, Math.round((deadline - nowMs) / 1000)) + 5,
});

/** Passa o cinturão adiante e guarda a história do dono anterior. */
export function passBelt(b: Belt, to: MatchPlayer, today: string): void {
  if (b.holder) {
    const days = holderDays(b, today);
    b.history = [...b.history, { name: b.holder.name, days, defenses: b.holder.defenses, until: today }].slice(-30);
    if (!b.record || days > b.record.days) b.record = { name: b.holder.name, days };
  }
  b.holder = { jid: to.jid, name: to.name, since: today, defenses: 0 };
  b.queue = b.queue.filter((q) => q.jid !== to.jid);
}

/** Dono vago: o líder do ranking recebe. */
async function crown(ctx: ExtrasCtx, b: Belt): Promise<boolean> {
  if (b.holder) return false;
  const leader = (await ctx.store.getRanking(ctx.groupJid, 1))[0];
  if (!leader || leader.wins < 1) return false;
  passBelt(b, { jid: leader.jid, name: leader.name }, dayKey(ctx.nowMs));
  return true;
}

function openChallenge(b: Belt, by: MatchPlayer, ctx: ExtrasCtx): Outgoing[] {
  const free = b.holder!.defenses >= FREE_CHOICE_AFTER;
  const all = BELT_GAMES.map((_, i) => i);
  const options = free ? all : shuffle(all, ctx.rng).slice(0, 3).sort((x, y) => x - y);
  const deadline = ctx.nowMs + ACCEPT_MS;
  b.challenge = { by, options, game: null, stage: 'escolha', deadline };
  b.queue = b.queue.filter((q) => q.jid !== by.jid);
  return [
    text(
      `🥇 *${by.name}* quer o cinturão de *${b.holder!.name}*!\n\n${who(by)}, escolha o jogo pelo número:\n` +
        options.map((o, i) => `${i + 1}. ${BELT_GAMES[o].name}`).join('\n') +
        `${free ? '\n\n(São 5 defesas ou mais: a escolha é livre.)' : ''}`,
    ),
    tick(ctx.groupJid, deadline, ctx.nowMs),
  ];
}

/** O próximo da fila, se der para defender hoje. */
function nextInLine(b: Belt, ctx: ExtrasCtx): Outgoing[] {
  if (b.challenge || !b.holder || b.lastDefense === dayKey(ctx.nowMs) || !b.queue.length) return [];
  return openChallenge(b, b.queue[0], ctx);
}

type Start = (a: MatchPlayer, b: MatchPlayer, command: string) => Promise<{ out: Outgoing[]; matchId: string | null }>;

/** Comandos do cinturão no grupo. null = não é com ele. */
export async function handleBelt(ctx: GroupMsg, start: Start): Promise<Outgoing[] | null> {
  const { msg, norm, store, groupJid, nowMs, admin } = ctx;
  const ids = idsOf(msg);
  const me: MatchPlayer = { jid: msg.senderJid, name: msg.senderName };
  const today = dayKey(nowMs);
  const choice = /^[1-5]$/.test(norm) ? Number(norm) : 0;
  const known = STATUS.test(norm) || CHALLENGE.test(norm) || ACCEPT.test(norm) || READY.test(norm) || GIVE_UP.test(norm) || (admin && (ADMIN_GIVE.test(norm) || ADMIN_VOID.test(norm)));
  if (!known) {
    // Número solto só é do cinturão quando o desafiante está escolhendo o jogo.
    if (!choice) return null;
    const peek = await readState<Belt>(store, keyOf(groupJid));
    if (peek?.challenge?.stage !== 'escolha' || !sameMember(ids, peek.challenge.by.jid) || choice > peek.challenge.options.length) return null;
    if (await store.getActiveMatch(groupJid)) return null;
  }

  let begin: { a: MatchPlayer; b: MatchPlayer; command: string } | null = null;
  const out = await updateState<Belt, Outgoing[]>(store, keyOf(groupJid), empty, async (b) => {
    begin = null;
    await settle(b, ctx);
    if (admin && ADMIN_VOID.test(norm)) {
      if (/cinturao$/.test(norm) && !norm.includes('desafio')) {
        if (!b.holder) return [text('O cinturão já está sem dono.')];
        const old = b.holder.name;
        b.history.push({ name: old, days: holderDays(b, today), defenses: b.holder.defenses, until: today });
        b.holder = null;
        b.challenge = null;
        return [text(`Cinturão recolhido (era de *${old}*). O próximo *cinturão* entrega ao líder do ranking.`)];
      }
      if (!b.challenge) return [text('Não há desafio aberto.')];
      b.challenge = null;
      return [text('Desafio do cinturão anulado pelo admin.'), ...nextInLine(b, ctx)];
    }
    if (admin && ADMIN_GIVE.test(norm)) {
      const targets = targetsOf(msg);
      const row = (await store.getRanking(groupJid, 1000)).find((r) => targets.includes(digitsOf(r.jid)));
      if (!row) return [text('Marque a pessoa: *cinturão para @fulano* (precisa estar no ranking).')];
      passBelt(b, { jid: row.jid, name: row.name }, today);
      b.challenge = null;
      return [beltSpec(b, ctx.groupName, nowMs, 'troca', 'Por decisão do admin')];
    }
    const crowned = await crown(ctx, b);
    if (STATUS.test(norm)) {
      if (!b.holder) return [beltSpec(b, ctx.groupName, nowMs, 'vago')];
      return [beltSpec(b, ctx.groupName, nowMs, crowned ? 'troca' : 'dono', crowned ? 'Líder do ranking, primeiro dono' : undefined)];
    }
    if (!b.holder) return [beltSpec(b, ctx.groupName, nowMs, 'vago')];
    const holder = b.holder;
    const isHolder = sameMember(ids, holder.jid);
    const c = b.challenge;

    if (GIVE_UP.test(norm)) {
      if (c && sameMember(ids, c.by.jid) && c.stage !== 'valendo') {
        b.challenge = null;
        b.waits[c.by.jid] = addDays(today, LOSER_WAIT_DAYS);
        return [text(`*${who(c.by)}* desistiu do desafio.`), ...nextInLine(b, ctx)];
      }
      const n = b.queue.length;
      b.queue = b.queue.filter((q) => !sameMember(ids, q.jid));
      return n === b.queue.length ? [] : [text(`*${who(me)}* saiu da fila do cinturão.`)];
    }

    if (CHALLENGE.test(norm)) {
      if (isHolder) return [text(`O cinturão já é seu, *${who(me)}*. Só falta alguém ter coragem.`)];
      if (c && sameMember(ids, c.by.jid)) return [text('O seu desafio já está aberto. Mande *cinturão* para ver.')];
      const wait = Object.entries(b.waits).find(([j]) => sameMember(ids, j))?.[1];
      if (wait && wait > today) return [text(`*${who(me)}*, quem perde espera 2 dias. Você volta em *${wait.slice(8, 10)}/${wait.slice(5, 7)}*.`)];
      if (c || b.lastDefense === today) {
        if (b.queue.some((q) => sameMember(ids, q.jid))) return [text('Você já está na fila do cinturão.')];
        b.queue.push(me);
        return [text(`📋 *${who(me)}* entrou na fila do cinturão (${b.queue.length}º). ${c ? 'Tem um desafio aberto na frente.' : 'Hoje o dono já defendeu.'}`)];
      }
      return [...(crowned ? [beltSpec(b, ctx.groupName, nowMs, 'troca', 'Líder do ranking, primeiro dono')] : []), ...openChallenge(b, me, ctx)];
    }

    if (choice && c?.stage === 'escolha') {
      if (!sameMember(ids, c.by.jid) || choice > c.options.length) return [];
      c.game = c.options[choice - 1];
      c.stage = 'aceite';
      c.deadline = nowMs + ACCEPT_MS;
      return [
        {
          type: 'text',
          text: `⚔️ *${who(c.by)}* x *${who(holder)}*, valendo o cinturão: *${BELT_GAMES[c.game].name}*.\n\n@${digitsOf(holder.jid)}, mande *aceitar cinturão* até *${until(c.deadline, nowMs)}*. Quem foge perde por W.O.`,
          mentions: [holder.jid],
        },
        tick(groupJid, c.deadline, nowMs),
      ];
    }

    if (ACCEPT.test(norm) || READY.test(norm)) {
      if (!c || (c.stage !== 'aceite' && c.stage !== 'pronto') || c.game === null) return [text('Não há desafio esperando agora. Mande *cinturão* para ver.')];
      const isBy = sameMember(ids, c.by.jid);
      if (!isHolder && !isBy) return [];
      if (isHolder) c.holderReady = nowMs;
      else {
        if (c.stage === 'aceite') return [text(`Calma, *${who(me)}*: falta *${who(holder)}* aceitar.`)];
        c.byReady = nowMs;
      }
      if (c.stage === 'aceite') {
        c.stage = 'pronto';
        c.deadline = nowMs + ACCEPT_MS;
      }
      const both = c.holderReady !== undefined && c.byReady !== undefined && Math.abs(c.holderReady - c.byReady) <= READY_MS;
      if (!both) {
        const other = isHolder ? c.by : holder;
        return [
          { type: 'text', text: `✅ *${who(me)}* está pronto. @${digitsOf(other.jid)}, mande *bora cinturão* em até 10 minutos para começar. Se não der agora, combinem um horário: vale até *${until(c.deadline, nowMs)}*.`, mentions: [other.jid] },
          tick(groupJid, c.deadline, nowMs),
        ];
      }
      const open = await store.getActiveMatch(groupJid);
      if (open) return [text('Tem uma partida aberta no grupo. Quando ela acabar, os dois mandam *bora cinturão* de novo.')];
      begin = { a: c.by, b: holder, command: BELT_GAMES[c.game].command };
      c.stage = 'valendo';
      delete c.matchId;
      return [text(`🥇 *VALE O CINTURÃO!* ${who(c.by)} x ${who(holder)}\nEmpate mantém o dono.`)];
    }
    return [];
  });

  const go = begin as { a: MatchPlayer; b: MatchPlayer; command: string } | null;
  if (!go) return out;
  const started = await start(go.a, go.b, go.command);
  await updateState<Belt, void>(store, keyOf(groupJid), empty, (b) => {
    if (!b.challenge) return;
    if (started.matchId) b.challenge.matchId = started.matchId;
    else {
      b.challenge.stage = 'pronto';
      delete b.challenge.byReady;
      delete b.challenge.holderReady;
    }
  });
  return started.matchId ? [...out, ...started.out] : [text('Não consegui abrir a partida agora. Mandem *bora cinturão* de novo.')];
}

/** Partida do desafio que foi cancelada no meio: volta para "prontos", sem perder a vez. */
async function settle(b: Belt, ctx: ExtrasCtx): Promise<void> {
  const c = b.challenge;
  if (!c || c.stage !== 'valendo' || !c.matchId) return;
  const open = await ctx.store.getActiveMatch(ctx.groupJid);
  if (open?.id === c.matchId) return;
  c.stage = 'pronto';
  c.deadline = Math.max(c.deadline, ctx.nowMs + HOUR);
  delete c.matchId;
  delete c.byReady;
  delete c.holderReady;
}

/** Fim da partida do desafio: troca de dono ou defesa. */
export async function beltAfterMatch(ctx: ExtrasCtx, matchId: string, rows: Array<{ player: MatchPlayer; result: 'win' | 'draw' | 'loss' }>): Promise<Outgoing[]> {
  const peek = await readState<Belt>(ctx.store, keyOf(ctx.groupJid));
  if (peek?.challenge?.stage !== 'valendo' || peek.challenge.matchId !== matchId) return [];
  const today = dayKey(ctx.nowMs);
  return updateState<Belt, Outgoing[]>(ctx.store, keyOf(ctx.groupJid), empty, (b) => {
    const c = b.challenge;
    if (!c || !b.holder || c.matchId !== matchId) return [];
    const winner = rows.find((r) => r.result === 'win')?.player;
    b.challenge = null;
    b.lastDefense = today;
    if (winner && winner.jid === c.by.jid) {
      const old = b.holder;
      const days = holderDays(b, today);
      passBelt(b, c.by, today);
      return [beltSpec(b, ctx.groupName, ctx.nowMs, 'troca', `Tomou de ${who(old)}, que ficou ${days} ${days === 1 ? 'dia' : 'dias'}`)];
    }
    b.holder.defenses += 1;
    b.waits[c.by.jid] = addDays(today, LOSER_WAIT_DAYS);
    return [beltSpec(b, ctx.groupName, ctx.nowMs, 'defesa', `${winner ? 'Venceu' : 'Empatou com'} ${who(c.by)}${winner ? '' : ' e segue dono'}`)];
  });
}

/** Prazo de 24 h: W.O., desafio esquecido ou nada (se já andou). */
export async function beltTick(ctx: ExtrasCtx, deadline: number): Promise<Outgoing[]> {
  const today = dayKey(ctx.nowMs);
  return updateState<Belt, Outgoing[]>(ctx.store, keyOf(ctx.groupJid), empty, async (b) => {
    await settle(b, ctx);
    const c = b.challenge;
    if (!c || !b.holder || c.stage === 'valendo' || c.deadline !== deadline || ctx.nowMs < deadline - MINUTE) return [];
    b.challenge = null;
    if (c.stage === 'aceite') {
      const old = b.holder;
      passBelt(b, c.by, today);
      b.lastDefense = today;
      return [beltSpec(b, ctx.groupName, ctx.nowMs, 'troca', `W.O.: ${who(old)} não aceitou em 24 h`)];
    }
    if (c.stage === 'pronto' && c.holderReady !== undefined && c.byReady === undefined) {
      b.holder.defenses += 1;
      b.lastDefense = today;
      b.waits[c.by.jid] = addDays(today, LOSER_WAIT_DAYS);
      return [text(`🥇 *${who(c.by)}* não apareceu. *${who(b.holder)}* defende o cinturão por W.O.`), ...nextInLine(b, ctx)];
    }
    // Escolha esquecida ou desencontro: ninguém perde nada e a fila anda, sem encher o grupo.
    return nextInLine(b, ctx);
  });
}

/** O campeão da Concentração leva o cinturão. */
export async function giveBelt(ctx: ExtrasCtx, to: MatchPlayer): Promise<void> {
  await updateState<Belt, void>(ctx.store, keyOf(ctx.groupJid), empty, (b) => {
    passBelt(b, to, dayKey(ctx.nowMs));
    b.challenge = null;
  });
}

export async function beltOf(ctx: Pick<ExtrasCtx, 'store' | 'groupJid'>): Promise<WithRev<Belt> | null> {
  return readState<Belt>(ctx.store, keyOf(ctx.groupJid));
}

