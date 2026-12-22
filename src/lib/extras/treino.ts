import { firstName, isChatter, normalize } from '../game/text';
import type { ImageSpec, IncomingMessage, Outgoing } from '../game/types';
import { anagramaHit } from '../party/anagrama';
import { careerPath } from '../party/basegames';
import { careerClues } from '../party/carreira';
import { parseNumber } from '../party/chute';
import { answerMatches, normalizeAnswer, shuffle } from '../party/common';
import { parseFour } from '../party/conexoes';
import { newConexoes } from '../party/conexoes';
import { ANAGRAMS, getAnagram, plainUpper, scramble } from '../party/content/anagramas';
import { CHUTE_QUESTIONS, getChute } from '../party/content/chute';
import { CONEXOES, getConexoes } from '../party/content/conexoes';
import { LINEUPS, getLineup } from '../party/content/lineups';
import { ROSTOS, getRosto, rostoCredit } from '../party/content/rostos';
import { WHOIS, getWhoIs } from '../party/content/whois';
import { newQuiz, parseTeamGuess } from '../party/quiz';
import { coherenceScore } from '../players/keys';
import type { Store } from '../store/types';
import { react, text, type ExtrasCtx, type GroupMsg } from './contexto';
import { readState, updateState } from './estado';
import { idsOf, memberships, rememberPerson, type Member } from './pessoas';
import { addDays, dayKey, ddmm, weekStart, weekday } from './tempo';

/**
 * Treino do Dia (plano 64.4.C): um desafio por dia, igual para todo mundo, no
 * privado. São 6 tentativas; cada erro solta uma ajuda. O grupo só vê os
 * quadradinhos (sem a resposta) às 21h30.
 */
export type TrainKind = 'rosto' | 'anagrama' | 'quemeh' | 'chute' | 'carreira' | 'quetime' | 'conexoes';
/** Domingo a sábado. */
export const TRAIN_WEEK: TrainKind[] = ['rosto', 'anagrama', 'quemeh', 'chute', 'carreira', 'quetime', 'conexoes'];
export const TRAIN_TRIES = 6;
export const CONEXOES_TRAIN_ERRORS = 4;
/** Corrente do grupo: pelo menos este número de pessoas treinando no dia. */
export const CHAIN_MIN = 5;

export const TRAIN_NAME: Record<TrainKind, string> = {
  rosto: 'Rosto Borrado', anagrama: 'Anagrama', quemeh: 'Quem é?', chute: 'Chute Certo', carreira: 'Carreira', quetime: 'Que time é esse?', conexoes: 'Conexões',
};

export interface Challenge {
  kind: TrainKind;
  id: string;
  /** Anagrama embaralhado; peças das Conexões. */
  letters?: string;
  tiles?: string[];
  /** Carreira: o jogador sorteado da base. */
  card?: { name: string; names: string[]; path: string[]; clues: string[] };
}

export interface Progress {
  day: string;
  /** g = certo, y = quase, r = errado; nas Conexões, 0 a 3 = grupo achado. */
  marks: string[];
  tried: string[];
  done: boolean;
  won: boolean;
  score: number;
}

export interface Trainee extends Progress {
  streak: number;
  best: number;
  /** Último dia treinado até o fim. */
  last: string;
  /** Semana (segunda-feira) em que o atestado foi usado. */
  shield: string;
}

interface Days {
  days: Record<string, Challenge>;
  used: Record<string, string[]>;
}

interface Board {
  /** dia → id da pessoa → resultado. */
  days: Record<string, Record<string, { name: string; marks: string[]; score: number; won: boolean; streak: number; at: number }>>;
  chain: { n: number; best: number; last: string };
}

const DAYS_KEY = 'treino-dias';
const meKey = (id: string) => `treino-pessoa:${id}`;
const boardKey = (groupJid: string) => `treino-placar:${groupJid}`;
const newDays = (): Days => ({ days: {}, used: {} });
const newBoard = (): Board => ({ days: {}, chain: { n: 0, best: 0, last: '' } });
const newTrainee = (): Trainee => ({ day: '', marks: [], tried: [], done: false, won: false, score: 0, streak: 0, best: 0, last: '', shield: '' });

/** Do que ainda não saiu; quando tudo já saiu, recomeça. */
function fresh(ids: string[], used: string[], rng: () => number): string {
  const left = ids.filter((id) => !used.includes(id));
  const pool = left.length ? left : ids;
  return pool[Math.floor(rng() * pool.length) % pool.length];
}

/** Número grande não se crava: a partir de 2.500 vale chegar a 2% (anos precisam ser exatos). */
export const chuteOk = (answer: number, guess: number) => (Math.abs(answer) >= 2500 ? Math.abs(answer - guess) <= Math.abs(answer) * 0.02 : answer === guess);
const chuteNear = (answer: number, guess: number) => {
  const d = Math.abs(answer - guess);
  return answer >= 1000 && answer <= 2100 ? d <= 5 : d <= Math.max(2, Math.abs(answer) * 0.1);
};

async function buildChallenge(kind: TrainKind, used: string[], store: Store, rng: () => number): Promise<Challenge | null> {
  const plain = <T extends { category?: string }>(list: T[]) => list.filter((x) => x.category !== 'politica');
  switch (kind) {
    case 'anagrama': {
      const id = fresh(plain(ANAGRAMS).filter((a) => a.answer.replace(/\s/g, '').length >= 6).map((a) => a.id), used, rng);
      return { kind, id, letters: scramble(getAnagram(id)!.answer, rng) };
    }
    case 'quemeh':
      return { kind, id: fresh(plain(WHOIS).map((c) => c.id), used, rng) };
    case 'chute':
      return { kind, id: fresh(plain(CHUTE_QUESTIONS).map((c) => c.id), used, rng) };
    case 'quetime':
      return { kind, id: fresh(LINEUPS.map((l) => l.id), used, rng) };
    case 'conexoes': {
      const id = fresh(plain(CONEXOES).map((c) => c.id), used, rng);
      return { kind, id, tiles: shuffle(getConexoes(id)!.groups.flatMap((g) => g.items), rng) };
    }
    case 'rosto':
      return { kind, id: fresh(ROSTOS.map((r) => r.id), used, rng) };
    case 'carreira': {
      const sample = await store.samplePlayers({ minSitelinks: 45, minClubs: 3, limit: 200 });
      const ok = sample.map((r) => ({ r, path: careerPath(r) })).filter((x) => x.path.length >= 3 && x.path.length <= 10 && !used.includes(x.r.id));
      const pick = ok[Math.floor(rng() * ok.length)];
      if (!pick) return null;
      return { kind, id: pick.r.id, card: { name: pick.r.name, names: [pick.r.name, ...pick.r.aliases].slice(0, 8), path: pick.path, clues: careerClues(pick.r) } };
    }
  }
}

/** O desafio do dia: sorteado no primeiro pedido e guardado (o mesmo para todos os grupos). */
export async function challengeOf(store: Store, day: string, rng: () => number): Promise<Challenge> {
  const saved = (await readState<Days>(store, DAYS_KEY))?.days[day];
  if (saved) return saved;
  return updateState<Days, Challenge>(store, DAYS_KEY, newDays, async (s) => {
    if (s.days[day]) return s.days[day];
    let kind = TRAIN_WEEK[weekday(day)];
    let ch = await buildChallenge(kind, s.used[kind] ?? [], store, rng);
    // Base ainda vazia: a Carreira vira Quem é?.
    if (!ch) {
      kind = 'quemeh';
      ch = (await buildChallenge(kind, s.used[kind] ?? [], store, rng))!;
    }
    s.days[day] = ch;
    s.used[kind] = [...(s.used[kind] ?? []), ch.id].slice(-400);
    for (const old of Object.keys(s.days).sort().slice(0, -20)) delete s.days[old];
    return ch;
  });
}

export function answerOf(ch: Challenge): string {
  switch (ch.kind) {
    case 'anagrama': return getAnagram(ch.id)?.answer ?? '?';
    case 'quemeh': return getWhoIs(ch.id)?.answer ?? '?';
    case 'chute': {
      const q = getChute(ch.id);
      return q ? `${q.answer >= 1000 && q.answer <= 2100 && !q.unit ? q.answer : q.answer.toLocaleString('pt-BR')}${q.unit ? (q.unit.startsWith('ª') ? q.unit : ` ${q.unit}`) : ''}` : '?';
    }
    case 'carreira': return ch.card?.name ?? '?';
    case 'quetime': {
      const l = getLineup(ch.id);
      return l ? `${l.team} ${l.year} (${l.match})` : '?';
    }
    case 'conexoes': return getConexoes(ch.id)?.groups.map((g) => g.label).join(' · ') ?? '?';
    case 'rosto': return getRosto(ch.id)?.name ?? '?';
  }
}

const initials = (s: string) => s.split(/\s+/).filter(Boolean).map((w) => `${w[0].toUpperCase()}${'·'.repeat(Math.max(0, w.length - 1))}`).join(' ');

/** Quantas letras do anagrama já apareceram no lugar certo. */
function revealed(answer: string, misses: number): string {
  const up = plainUpper(answer);
  const total = up.replace(/[^A-Z0-9]/g, '').length;
  let open = Math.min(total - 1, Math.round((misses / TRAIN_TRIES) * total * 0.85));
  return [...up].map((c) => (/[A-Z0-9]/.test(c) ? (open-- > 0 ? c : '_') : c === ' ' ? '  ' : c)).join(' ');
}

/** O enunciado de agora: cresce conforme a pessoa erra. */
export function promptOf(ch: Challenge, p: Progress): { text: string; image?: ImageSpec } {
  const misses = p.marks.filter((m) => m === 'r' || m === 'y').length;
  switch (ch.kind) {
    case 'anagrama': {
      const a = getAnagram(ch.id)!;
      return { text: `🔤 Desembaralhe (*${a.theme}*):\n\n*${ch.letters}*${misses ? `\n\nLetras no lugar: ${revealed(a.answer, misses)}` : ''}` };
    }
    case 'quemeh': {
      const c = getWhoIs(ch.id)!;
      const n = Math.min(c.clues.length, misses + 1);
      const extra = misses >= c.clues.length ? `\n${n + 1}. Começa assim: ${initials(c.answer)}` : '';
      return { text: `🕵️ *Quem é?* Cada erro solta mais uma dica.\n\n${c.clues.slice(0, n).map((x, i) => `${i + 1}. ${x}`).join('\n')}${extra}` };
    }
    case 'chute': {
      const q = getChute(ch.id)!;
      const history = p.tried.map((t, i) => `${t} ${p.marks[i] === 'g' ? '✅' : Number(t) < q.answer ? '⬆️ é mais' : '⬇️ é menos'}`);
      return { text: `🎯 ${q.prompt}\n\nMande um número${q.answer >= 2500 ? ' (vale chegar a 2%)' : ''}.${history.length ? `\n\n${history.join('\n')}` : ''}` };
    }
    case 'carreira': {
      const c = ch.card!;
      const clues = c.clues.slice(0, misses);
      return { text: `🧳 De quem é esta carreira?\n\n${c.path.join(' → ')}${clues.length ? `\n\n${clues.map((x) => `💡 ${x}`).join('\n')}` : ''}` };
    }
    case 'quetime': {
      const l = getLineup(ch.id)!;
      const teamFound = p.marks.includes('y');
      const hints = [
        misses >= 2 && !teamFound ? `💡 O time começa com ${l.team[0].toUpperCase()}` : '',
        misses >= 3 ? `💡 Década de ${String(l.year).slice(0, 3)}0` : '',
        misses >= 4 ? `💡 Era a ${l.match}` : '',
      ].filter(Boolean);
      const state = { ...newQuiz('quetime'), id: '', round: 0, totalRounds: 0 } as unknown as Extract<ImageSpec, { kind: 'lineupQuiz' }>['state'];
      return {
        text: `🧩 *Que time é esse?* Mande time e ano (ex.: *Brasil 94*).${teamFound ? '\nO time você já achou. Falta o ano.' : ''}${hints.length ? `\n\n${hints.join('\n')}` : ''}`,
        ...(misses === 0 ? { image: { kind: 'lineupQuiz' as const, state, lines: l.lines } } : {}),
      };
    }
    case 'conexoes': {
      const found = p.marks.filter((m) => /^[0-3]$/.test(m)).map(Number);
      const state = {
        ...newConexoes(null), round: 0, totalRounds: 0, order: [ch.id], tiles: ch.tiles!, solved: found.map((g) => ({ group: g, jid: 'eu', name: 'Você' })), errors: {}, tried: [],
      } as unknown as Extract<ImageSpec, { kind: 'conexoesBoard' }>['state'];
      return { text: `🟨🟩🟦🟪 *Conexões*: 16 nomes, 4 grupos de 4. Mande 4 números: *1 5 9 13*. Você pode errar ${CONEXOES_TRAIN_ERRORS - 1} vezes; a ${CONEXOES_TRAIN_ERRORS}ª encerra.`, image: { kind: 'conexoesBoard', state, reveal: false } };
    }
    case 'rosto': {
      const r = getRosto(ch.id)!;
      const level = Math.min(2, Math.floor(misses / 2));
      const first = misses === 0 || misses === 2 || misses === 4;
      return {
        text: `📸 *Quem é o craque?* O borrão diminui a cada 2 erros.${misses >= 5 ? `\n💡 ${initials(r.name)}` : ''}\n_${rostoCredit(r)}_`,
        ...(first ? { image: { kind: 'faceQuiz' as const, photoId: r.id, level, round: 1, total: 0, faces: r.faces, credit: rostoCredit(r, true) } } : {}),
      };
    }
  }
}

export interface GuessResult {
  mark: string;
  /** Terminou certo. */
  won: boolean;
  /** Terminou errado (acabaram as tentativas). */
  lost: boolean;
  note?: string;
}

/** Confere o palpite. null = não parece palpite (conversa não gasta tentativa). */
export function judge(ch: Challenge, p: Progress, raw: string): GuessResult | null {
  const t = raw.trim();
  if (!t || t.length > 60 || t.includes('\n') || t.includes('?')) return null;
  const used = p.marks.length + 1;
  const end = (hit: boolean, mark: string, note?: string): GuessResult => ({ mark, won: hit, lost: !hit && used >= TRAIN_TRIES, ...(note ? { note } : {}) });
  if (ch.kind === 'chute') {
    const n = parseNumber(t);
    if (n === null) return null;
    const a = getChute(ch.id)!.answer;
    if (chuteOk(a, n)) return end(true, 'g');
    return end(false, chuteNear(a, n) ? 'y' : 'r', n < a ? '⬆️ É mais' : '⬇️ É menos');
  }
  if (ch.kind === 'conexoes') {
    const nums = parseFour(t);
    if (!nums) return null;
    const puzzle = getConexoes(ch.id)!;
    const found = p.marks.filter((m) => /^[0-3]$/.test(m)).map(Number);
    const groups = nums.map((n) => puzzle.groups.findIndex((g) => g.items.includes(ch.tiles![n - 1])));
    if (groups.some((g) => found.includes(g))) return null;
    if (groups.every((g) => g === groups[0])) {
      return { mark: String(groups[0]), won: found.length >= 2, lost: false, note: `${puzzle.groups[groups[0]].label}: ${puzzle.groups[groups[0]].items.join(', ')}` };
    }
    const max = Math.max(...[0, 1, 2, 3].map((g) => groups.filter((x) => x === g).length));
    const errors = p.marks.filter((m) => m === 'r' || m === 'y').length + 1;
    return { mark: max === 3 ? 'y' : 'r', won: false, lost: errors >= CONEXOES_TRAIN_ERRORS, note: max === 3 ? 'Quase: 3 dos 4 são do mesmo grupo.' : 'Não é um grupo.' };
  }
  if (isChatter(t) || !/[a-zA-ZÀ-ÿ0-9]/.test(t)) return null;
  if (ch.kind === 'anagrama') {
    const a = getAnagram(ch.id)!;
    return end([a.answer, ...(a.aliases ?? [])].some((x) => anagramaHit(x, t)), [a.answer, ...(a.aliases ?? [])].some((x) => anagramaHit(x, t)) ? 'g' : 'r');
  }
  if (ch.kind === 'quetime') {
    const l = getLineup(ch.id)!;
    const g = parseTeamGuess(t);
    const teamFound = p.marks.includes('y');
    const team = g.team ? answerMatches([l.team, ...l.aliases], g.team) : teamFound;
    if (team && g.year === l.year) return end(true, 'g');
    if (team) return end(false, 'y', g.year === null ? 'O time é esse. Falta o ano.' : g.year < l.year ? 'O time é esse. O ano é depois ⬆️' : 'O time é esse. O ano é antes ⬇️');
    return end(false, 'r');
  }
  if (ch.kind === 'carreira') {
    const hit = coherenceScore(t, ch.card!.names) > 0;
    return end(hit, hit ? 'g' : 'r');
  }
  const forms = ch.kind === 'quemeh' ? [getWhoIs(ch.id)!.answer, ...getWhoIs(ch.id)!.aliases] : [getRosto(ch.id)!.name, ...getRosto(ch.id)!.aliases];
  const hit = answerMatches(forms, normalizeAnswer(t));
  return end(hit, hit ? 'g' : 'r');
}

const SQUARE: Record<string, string> = { g: '🟩', y: '🟨', r: '🟥', '0': '🟨', '1': '🟩', '2': '🟦', '3': '🟪' };
/** Os quadradinhos: contam como foi sem entregar a resposta. */
export function squares(kind: TrainKind, marks: string[]): string {
  if (kind === 'conexoes') return marks.map((m) => (m === 'r' || m === 'y' ? '⬛' : SQUARE[m])).join('');
  return marks.map((m) => SQUARE[m]).join('');
}

const scoreOf = (ch: Challenge, marks: string[], won: boolean) => {
  if (!won) return 0;
  const misses = marks.filter((m) => m === 'r' || m === 'y').length;
  return ch.kind === 'conexoes' ? [6, 4, 3, 1][Math.min(3, misses)] : Math.max(1, TRAIN_TRIES - misses);
};

/** Corrente pessoal: um dia perdido por semana é perdoado (atestado). */
export function nextStreak(t: Trainee, day: string): { streak: number; usedShield: boolean } {
  if (t.last === addDays(day, -1)) return { streak: t.streak + 1, usedShield: false };
  if (t.streak > 0 && t.last === addDays(day, -2) && t.shield !== weekStart(day)) return { streak: t.streak + 1, usedShield: true };
  return { streak: 1, usedShield: false };
}

const dayTitle = (day: string, kind: TrainKind) => `*Treino do Dia* · ${ddmm(day)} · ${TRAIN_NAME[kind]}`;
const triesText = (ch: Challenge, p: Progress) =>
  ch.kind === 'conexoes' ? `Erros: ${p.marks.filter((m) => m === 'r' || m === 'y').length}/${CONEXOES_TRAIN_ERRORS}` : `Tentativa ${p.marks.length + 1} de ${TRAIN_TRIES}`;

export const TRAIN_COMMAND = /^(treino|treino do dia|meu treino|treinar|quero treinar)$/;
export const TRAIN_BOARD = /^(placar do treino|treino placar|treinos)$/;

const today = (ctx: { nowMs: number }) => dayKey(ctx.nowMs);

/** Texto (ou imagem) do desafio para quem pediu. */
async function open(store: Store, member: Member, day: string, rng: () => number): Promise<{ text: string; image?: ImageSpec }> {
  const ch = await challengeOf(store, day, rng);
  const t = await updateState<Trainee, Trainee>(store, meKey(member.id), newTrainee, (s) => {
    if (s.day !== day) Object.assign(s, { day, marks: [], tried: [], done: false, won: false, score: 0 });
    return { ...s };
  });
  if (t.done) return { text: `${dayTitle(day, ch.kind)}\nVocê já treinou hoje: ${squares(ch.kind, t.marks)}\nA resposta: *${answerOf(ch)}*.\nCorrente: *${t.streak} ${t.streak === 1 ? 'dia' : 'dias'}*. Amanhã tem outro.` };
  const p = promptOf(ch, { ...t, marks: ch.kind === 'rosto' ? t.marks.slice(0, Math.floor(t.marks.length / 2) * 2) : t.marks });
  const image = p.image ?? (ch.kind === 'quetime' ? promptOf(ch, { ...t, marks: [] }).image : undefined);
  return { text: `${dayTitle(day, ch.kind)}\n${p.text}\n\n${triesText(ch, t)}. Responda aqui mesmo.`, ...(image ? { image } : {}) };
}

/** *treino* no grupo: o desafio vai no privado de quem pediu. */
export async function handleTrainGroup(ctx: GroupMsg): Promise<Outgoing[] | null> {
  const { norm, msg, store, groupJid } = ctx;
  if (TRAIN_BOARD.test(norm)) {
    const board = await trainBoard(ctx, today(ctx), false);
    return board.length ? board : [text('Ninguém treinou hoje ainda. Mande *treino*: o desafio vai no seu privado.')];
  }
  if (!TRAIN_COMMAND.test(norm)) return null;
  const person = await rememberPerson(store, groupJid, idsOf(msg), msg.senderName);
  const o = await open(store, { id: person.id, name: person.name, group: { jid: groupJid, name: ctx.groupName } }, today(ctx), ctx.rng);
  return [
    react(msg, '🏋️'),
    {
      type: 'dm', to: msg.senderJid, name: msg.senderName, text: o.text, ...(o.image ? { image: o.image } : {}),
      failNote: `*${firstName(msg.senderName)}*, não consegui te chamar no privado. Mande *treino* direto para o meu número.`,
    },
  ];
}

export interface PrivateCtx {
  store: Store;
  msg: IncomingMessage;
  norm: string;
  nowMs: number;
  rng: () => number;
}

/** *treino* no privado. */
export async function handleTrainPrivate(ctx: PrivateCtx): Promise<Outgoing[] | null> {
  if (!TRAIN_COMMAND.test(ctx.norm)) return null;
  const members = await memberships(ctx.store, idsOf(ctx.msg), 'treino', ctx.msg.senderName);
  if (!members.length) return null;
  const o = await open(ctx.store, members[0], today(ctx), ctx.rng);
  return [o.image ? { type: 'image', image: o.image, caption: o.text } : text(o.text)];
}

/** Resposta ao treino aberto de hoje; null = a pessoa não tem treino aberto ou não é palpite. */
export async function trainGuess(ctx: PrivateCtx): Promise<Outgoing[] | null> {
  const members = await memberships(ctx.store, idsOf(ctx.msg), 'treino', ctx.msg.senderName);
  if (!members.length) return null;
  const me = members[0];
  const day = today(ctx);
  const peek = await readState<Trainee>(ctx.store, meKey(me.id));
  if (!peek || peek.day !== day || peek.done) return null;
  const ch = await challengeOf(ctx.store, day, ctx.rng);
  const key = normalize(ctx.msg.text);
  type Turn = { t: Trainee; r: GuessResult; shield: boolean } | { again: true } | null;
  const turn = await updateState<Trainee, Turn | false>(ctx.store, meKey(me.id), newTrainee, (t) => {
    if (t.day !== day || t.done) return false;
    const r = judge(ch, t, ctx.msg.text);
    if (!r) return false;
    const typed = ch.kind === 'chute' ? String(parseNumber(ctx.msg.text)) : ch.kind === 'conexoes' ? [...parseFour(ctx.msg.text)!].sort((a, b) => a - b).join(' ') : key;
    if (t.tried.includes(typed)) return { again: true } as const;
    t.tried.push(typed);
    t.marks.push(r.mark);
    let shield = false;
    if (r.won || r.lost) {
      t.done = true;
      t.won = r.won;
      t.score = scoreOf(ch, t.marks, r.won);
      const next = nextStreak(t, day);
      if (next.usedShield) t.shield = weekStart(day);
      shield = next.usedShield;
      t.streak = next.streak;
      t.best = Math.max(t.best, t.streak);
      t.last = day;
    }
    return { t: { ...t, marks: [...t.marks] }, r, shield };
  });
  if (!turn) return null;
  if ('again' in turn) return [text('Esse você já tentou. Não gastei a sua tentativa.')];
  const { t, r, shield } = turn;
  if (!t.done) {
    const p = promptOf(ch, t);
    const head = r.mark === 'r' ? '🟥 Não é.' : r.mark === 'y' ? '🟨 Quase.' : '🟩 Boa!';
    const body = `${head}${r.note ? ` ${r.note}` : ''}\n\n${p.text}\n\n${triesText(ch, t)}.`;
    return [p.image ? { type: 'image', image: p.image, caption: body } : text(body)];
  }
  // Terminou: o resultado vale em todos os grupos da pessoa com o treino ligado.
  const lines: string[] = [];
  for (const m of members) {
    const place = await updateState<Board, { n: number; place: number }>(ctx.store, boardKey(m.group.jid), newBoard, (b) => {
      const list = (b.days[day] ??= {});
      list[m.id] = { name: me.name, marks: t.marks, score: t.score, won: t.won, streak: t.streak, at: ctx.nowMs };
      for (const old of Object.keys(b.days).sort().slice(0, -14)) delete b.days[old];
      const n = Object.keys(list).length;
      if (n >= CHAIN_MIN && b.chain.last !== day) {
        b.chain.n = b.chain.last === addDays(day, -1) ? b.chain.n + 1 : 1;
        b.chain.last = day;
        b.chain.best = Math.max(b.chain.best, b.chain.n);
      }
      return { n, place: 1 + Object.values(list).filter((x) => x.score > t.score).length };
    });
    lines.push(`${m.group.name}: ${place.place}º de ${place.n} até agora`);
  }
  const head = t.won ? `✅ *Acertou!* É *${answerOf(ch)}*.` : `😮‍💨 Acabou. Era *${answerOf(ch)}*.`;
  return [
    text(
      [
        head,
        `\n${squares(ch.kind, t.marks)} · *${t.score} ${t.score === 1 ? 'ponto' : 'pontos'}*`,
        `Corrente: *${t.streak} ${t.streak === 1 ? 'dia' : 'dias'}*${shield ? ' (usei o seu atestado da semana)' : ''}`,
        ...lines,
        '\nO placar sai no grupo às 21h30, sem a resposta.',
      ].join('\n'),
    ),
  ];
}

/** O placar do dia no grupo (21h30 ou *placar do treino*). [] = ninguém treinou. */
export async function trainBoard(ctx: Pick<ExtrasCtx, 'store' | 'groupJid' | 'rng'>, day: string, auto: boolean): Promise<Outgoing[]> {
  const b = await readState<Board>(ctx.store, boardKey(ctx.groupJid));
  const rows = Object.values(b?.days[day] ?? {}).sort((a, c) => c.score - a.score || a.marks.length - c.marks.length || a.at - c.at);
  if (!b || !rows.length) return [];
  const ch = await challengeOf(ctx.store, day, ctx.rng);
  const yesterday = (await readState<Days>(ctx.store, DAYS_KEY))?.days[addDays(day, -1)];
  const chainOn = b.chain.last === day || b.chain.last === addDays(day, -1);
  const missing = CHAIN_MIN - rows.length;
  const chain = b.chain.last === day
    ? `Corrente do grupo: ${b.chain.n} ${b.chain.n === 1 ? 'dia' : 'dias'}`
    : missing > 0 ? `${missing === 1 ? 'Falta 1 pessoa' : `Faltam ${missing} pessoas`} para ${chainOn && b.chain.n ? `manter a corrente de ${b.chain.n}` : 'começar a corrente'}` : '';
  return [
    {
      type: 'image',
      image: {
        kind: 'cartaz', tag: 'Treino do Dia', title: TRAIN_NAME[ch.kind], subtitle: `${ddmm(day)} · ${rows.length} ${rows.length === 1 ? 'pessoa treinou' : 'pessoas treinaram'}`, accent: 'blue',
        rows: rows.slice(0, 14).map((r, i) => ({
          mark: String(1 + rows.filter((x) => x.score > r.score).length), head: r.name, value: `${r.score}`, highlight: i === 0 && r.won,
          note: r.streak > 1 ? `${r.streak} dias seguidos` : r.won ? 'treino em dia' : 'não foi dessa vez',
        })),
        ...(chain ? { footer: chain } : {}),
      },
      caption: [
        `🏋️ *Treino do Dia* · ${TRAIN_NAME[ch.kind]}`,
        ...rows.slice(0, 20).map((r) => `${squares(ch.kind, r.marks)} ${firstName(r.name)}`),
        ...(auto && yesterday ? [`\nResposta de ontem: *${answerOf(yesterday)}*`] : []),
        '\nAté meia-noite ainda vale: mande *treino*.',
      ].join('\n'),
    },
  ];
}

/** Resumo para a Sexta e para o domingo: o grupo treinou quantos dias nesta semana? */
export async function trainWeek(store: Store, groupJid: string, day: string): Promise<{ days: number; top: { name: string; score: number } | null; chain: number }> {
  const b = await readState<Board>(store, boardKey(groupJid));
  const from = weekStart(day);
  const days = Object.entries(b?.days ?? {}).filter(([d]) => d >= from && d <= day);
  const sum = new Map<string, { name: string; score: number }>();
  for (const [, list] of days) for (const [id, r] of Object.entries(list)) sum.set(id, { name: r.name, score: (sum.get(id)?.score ?? 0) + r.score });
  const top = [...sum.values()].sort((a, c) => c.score - a.score)[0] ?? null;
  return { days: days.length, top, chain: b && b.chain.last >= addDays(day, -1) ? b.chain.n : 0 };
}
