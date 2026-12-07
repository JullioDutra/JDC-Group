import { createHash, randomUUID } from 'node:crypto';
import { canonicalNumber } from '../owners';
import { sameMember } from '../game/blocks';
import { normalize } from '../game/text';
import type { EleicaoChapaView, EleicaoImagePhase, ImageSpec } from '../game/types';
import type { Ballot } from '../votacao/types';

/**
 * Eleições ADM (plano, seção 47): o grupo escolhe quem ajuda a cuidar dele,
 * em 3 chapas com funções diferentes. Só o admin do bot abre, encerra as
 * candidaturas, inicia e encerra a votação. O voto é secreto, no privado.
 */

export type ChapaId = 'entretenimento' | 'cartola' | 'gestao';

export interface ChapaDef {
  id: ChapaId;
  name: string;
  /** Palavra do comando (candidatar chapa <cmd>). */
  cmd: string;
  color: string;
  /** Uma linha curta para a legenda. */
  summary: string;
  /** Funções, como aparecem na imagem de abertura. */
  duties: string[];
  aliases: string[];
}

export const CHAPAS: ChapaDef[] = [
  {
    id: 'entretenimento',
    name: 'Entretenimento',
    cmd: 'entretenimento',
    color: '#A66BFF',
    summary: 'jogos, quiz, bolão e eventos',
    duties: ['Jogos do bot e quiz', 'Bolão e palpites', 'Eventos e brincadeiras'],
    aliases: ['entretenimento', 'entreterimento', 'entretenimentos', 'entreternimento', 'entretenimeto', 'diversao', 'jogos', 'entretenimento e jogos', '1'],
  },
  {
    id: 'cartola',
    name: 'Cartola',
    cmd: 'cartola',
    color: '#FF8A1F',
    summary: 'a liga do Cartola do grupo',
    duties: ['A liga do Cartola do grupo', 'Avisos das rodadas', 'Regras e premiação'],
    aliases: ['cartola', 'cartola fc', 'cartoleiro', 'liga do cartola', 'liga cartola', '2'],
  },
  {
    id: 'gestao',
    name: 'Gestão do Grupo',
    cmd: 'gestão',
    color: '#25C9B6',
    summary: 'convidar, remover (ban) e organizar',
    duties: ['Convida gente nova', 'Remove (ban) quem passa do limite', 'Regras e organização'],
    aliases: [
      'gestao', 'gestao grupo', 'gestao do grupo', 'gestao de grupo', 'gestao membros', 'gestao de membros', 'gestao dos membros',
      'membros', 'adm', 'administracao', 'administracao do grupo', 'moderacao', '3',
    ],
  },
];

export const chapaOf = (id: ChapaId): ChapaDef => CHAPAS.find((c) => c.id === id)!;

/** Até 8 candidatos por chapa (a imagem fica legível). */
export const MAX_CANDIDATES = 8;

const CHAPA_PREFIX = /^(?:na |a |da |de |do |pela |para |pra )?(?:chapa )?(?:da |de |do )?/;

/** "chapa cartola", "a gestão do grupo", "2" → a chapa; null se não reconhecer. */
export function parseChapa(raw: string): ChapaDef | null {
  const t = normalize(raw).replace(CHAPA_PREFIX, '').trim();
  if (!t) return null;
  // O apelido mais longo primeiro ("gestao do grupo" antes de "gestao").
  const all = CHAPAS.flatMap((c) => c.aliases.map((a) => ({ c, a }))).sort((x, y) => y.a.length - x.a.length);
  return all.find(({ a }) => t === a || t.startsWith(`${a} `))?.c ?? null;
}

/**
 * "cartola João Silva" → Cartola e "João Silva" (o resto sai como foi digitado,
 * com acentos e maiúsculas). Pega o nome de chapa mais longo que casar inteiro.
 */
export function splitChapa(raw: string): { chapa: ChapaDef; rest: string } | null {
  const words = raw.trim().split(/\s+/).filter(Boolean);
  for (let k = Math.min(words.length, 6); k >= 1; k--) {
    const t = normalize(words.slice(0, k).join(' ')).replace(CHAPA_PREFIX, '').trim();
    const chapa = t ? CHAPAS.find((c) => c.aliases.includes(t)) : undefined;
    if (chapa) return { chapa, rest: words.slice(k).join(' ') };
  }
  return null;
}

export type EleicaoPhase = 'candidatura' | 'fechada' | 'votacao' | 'encerrada' | 'cancelada';

export interface Candidato {
  jid: string;
  /** Todos os ids do WhatsApp da pessoa (número e @lid), para reconhecer a mesma pessoa. */
  ids: string[];
  name: string;
  at: number;
}

export interface Eleicao {
  /** Versão (gravação só se ninguém gravou antes). */
  rev: number;
  /** Único por eleição: é a "edição" das cédulas. */
  id: string;
  groupJid: string;
  groupName?: string;
  phase: EleicaoPhase;
  candidates: Record<ChapaId, Candidato[]>;
  openedAt: number;
  openedBy: string;
  closedAt?: number;
  votingAt?: number;
  endedAt?: number;
}

export const eleicaoKey = (groupJid: string) => `eleicao:${groupJid}`;
export const ballotEdition = (e: Pick<Eleicao, 'id'>) => `eleicao:${e.id}`;

export function newEleicao(groupJid: string, groupName: string | undefined, by: string, nowMs: number, prev: Eleicao | null): Eleicao {
  return {
    rev: (prev?.rev ?? 0) + 1,
    id: `${nowMs.toString(36)}${randomUUID().slice(0, 6)}`,
    groupJid,
    ...(groupName ? { groupName } : {}),
    phase: 'candidatura',
    candidates: { entretenimento: [], cartola: [], gestao: [] },
    openedAt: nowMs,
    openedBy: by,
  };
}

/** Eleição em andamento (não encerrada nem cancelada). */
export const isLive = (e: Eleicao | null): e is Eleicao => Boolean(e && e.phase !== 'encerrada' && e.phase !== 'cancelada');

const samePerson = (c: Candidato, ids: string[]) => sameMember(ids, c.jid) || c.ids.some((id) => sameMember(ids, id));

/** Em que chapa a pessoa já está (e em que posição). */
export function candidacyOf(e: Eleicao, ids: string[]): { chapa: ChapaId; index: number } | null {
  for (const c of CHAPAS) {
    const index = e.candidates[c.id].findIndex((x) => samePerson(x, ids));
    if (index >= 0) return { chapa: c.id, index };
  }
  return null;
}

export type CandidatarResult = { kind: 'ok' } | { kind: 'trocou'; from: ChapaId } | { kind: 'ja' } | { kind: 'cheia' };

/** Entra na chapa; quem já está em outra troca de chapa (uma chapa por pessoa). */
export function candidatar(e: Eleicao, chapa: ChapaId, who: Candidato): CandidatarResult {
  const current = candidacyOf(e, who.ids);
  if (current?.chapa === chapa) return { kind: 'ja' };
  if (e.candidates[chapa].length >= MAX_CANDIDATES) return { kind: 'cheia' };
  if (current) e.candidates[current.chapa].splice(current.index, 1);
  e.candidates[chapa].push(who);
  return current ? { kind: 'trocou', from: current.chapa } : { kind: 'ok' };
}

export function desistir(e: Eleicao, ids: string[]): Candidato & { chapa: ChapaId } | null {
  const current = candidacyOf(e, ids);
  if (!current) return null;
  const [gone] = e.candidates[current.chapa].splice(current.index, 1);
  return { ...gone, chapa: current.chapa };
}

/** Chapas que vão para o voto (2 ou mais candidatos), na ordem da cédula. */
export const ballotChapas = (e: Eleicao): ChapaDef[] => CHAPAS.filter((c) => e.candidates[c.id].length >= 2);

export type VoteParse = { numbers: number[] } | { error: string } | null;

/**
 * Resposta do voto no privado: um número por chapa em disputa, na ordem da
 * cédula ("2 1 3", "2,1,3", "213" ou "votar 2 1 3"); 0 = branco.
 * null = não parece voto (a mensagem segue para os outros jogos).
 */
export function parseVote(raw: string, e: Eleicao): VoteParse {
  const chapas = ballotChapas(e);
  const t = normalize(raw).replace(/^(?:meu )?(?:voto|votar|votos|voto e)\s*/, '').trim();
  if (!t || !/^[\d ]+$/.test(t)) return null;
  let parts = t.split(' ');
  if (parts.length === 1 && chapas.length > 1 && parts[0].length === chapas.length) parts = parts[0].split('');
  const example = chapas.map((_, i) => String((i % 2) + 1)).join(' ');
  if (parts.length !== chapas.length) {
    return { error: `Mande ${chapas.length === 1 ? '1 número' : `${chapas.length} números`}, um por chapa, na ordem da cédula (${chapas.map((c) => c.name).join(', ')}). Ex.: *${example}*. 0 = branco.` };
  }
  const numbers = parts.map(Number);
  for (const [i, n] of numbers.entries()) {
    const max = e.candidates[chapas[i].id].length;
    if (!Number.isInteger(n) || n < 0 || n > max) return { error: `Na chapa *${chapas[i].name}* o número vai de 1 a ${max} (0 = branco).` };
  }
  return { numbers };
}

/** Escolhas do voto: chapa → id do candidato (null = branco). */
export function choicesOf(e: Eleicao, numbers: number[]): Record<string, string | null> {
  return Object.fromEntries(ballotChapas(e).map((c, i) => [c.id, numbers[i] > 0 ? e.candidates[c.id][numbers[i] - 1].jid : null]));
}

/** Quem vota: o número (forma canônica) quando houver; senão o id do WhatsApp. */
export function voterKey(ids: string[]): string {
  const phone = ids.find((id) => id.endsWith('@s.whatsapp.net') || id.endsWith('@c.us'));
  const base = phone ?? ids[0] ?? '';
  const digits = base.split('@')[0].split(':')[0].replace(/\D/g, '');
  // Sem dígitos (id fora do padrão), o id inteiro: nunca uma chave vazia, que juntaria todo mundo.
  if (!digits) return base;
  return phone ? canonicalNumber(digits) : digits;
}

/** Marca cifrada do eleitor: barra o 2º voto sem guardar quem é. */
export function voterHash(e: Pick<Eleicao, 'id'>, key: string): string {
  const salt = process.env.VOTE_SALT || process.env.ADMIN_KEY || 'duelo';
  return createHash('sha256').update(`${salt}:${e.id}:${key}`).digest('hex').slice(0, 40);
}

export interface ChapaResult {
  chapa: ChapaDef;
  status: 'disputa' | 'aclamacao' | 'vaga';
  rows: Array<{ cand: Candidato; n: number; votes: number; pct: number }>;
  brancos: number;
  /** Votos em candidatos (sem os brancos). */
  valid: number;
  winners: Candidato[];
  tie: boolean;
}

const pctOf = (v: number, total: number) => (total > 0 ? Math.round((v / total) * 1000) / 10 : 0);

export function apurar(e: Eleicao, ballots: Ballot[]): ChapaResult[] {
  const valid = ballots.filter((b) => !b.voided);
  return CHAPAS.map((chapa) => {
    const cands = e.candidates[chapa.id];
    if (cands.length === 0) return { chapa, status: 'vaga', rows: [], brancos: 0, valid: 0, winners: [], tie: false };
    if (cands.length === 1) {
      return { chapa, status: 'aclamacao', rows: [{ cand: cands[0], n: 1, votes: 0, pct: 100 }], brancos: 0, valid: 0, winners: [cands[0]], tie: false };
    }
    const count = new Map(cands.map((c) => [c.jid, 0]));
    let brancos = 0;
    for (const b of valid) {
      const pick = b.choices[chapa.id];
      if (pick === undefined) continue;
      if (pick === null || !count.has(pick)) brancos++;
      else count.set(pick, count.get(pick)! + 1);
    }
    const total = [...count.values()].reduce((a, b) => a + b, 0);
    const rows = cands
      .map((cand, i) => ({ cand, n: i + 1, votes: count.get(cand.jid)!, pct: pctOf(count.get(cand.jid)!, total) }))
      .sort((a, b) => b.votes - a.votes || a.n - b.n);
    const top = rows[0].votes;
    const winners = top > 0 ? rows.filter((r) => r.votes === top).map((r) => r.cand) : [];
    return { chapa, status: 'disputa', rows, brancos, valid: total, winners, tie: winners.length > 1 };
  });
}

// ----- Imagens -----

const statusOf = (e: Eleicao, id: ChapaId): EleicaoChapaView['status'] => {
  if (e.phase === 'candidatura') return 'aberta';
  const n = e.candidates[id].length;
  return n >= 2 ? 'disputa' : n === 1 ? 'aclamacao' : 'vaga';
};

/** A imagem da etapa (abertura, candidatos, cédula...). */
export function eleicaoSpec(
  e: Eleicao,
  phase: EleicaoImagePhase,
  extra: { highlight?: string; voters?: number; results?: ChapaResult[]; choices?: Record<string, string | null>; note?: string } = {},
): ImageSpec {
  const ballot = ballotChapas(e).map((c) => c.id);
  const chapas = CHAPAS.map((c): EleicaoChapaView => {
    const base: EleicaoChapaView = {
      id: c.id,
      name: c.name,
      color: c.color,
      duties: c.duties,
      status: statusOf(e, c.id),
      candidates: e.candidates[c.id].map((x, i) => ({ n: i + 1, name: x.name, ...(extra.highlight && x.jid === extra.highlight ? { isNew: true } : {}) })),
      ...(ballot.includes(c.id) ? { order: ballot.indexOf(c.id) + 1 } : {}),
    };
    if (phase === 'confirmado' && extra.choices) {
      const pick = extra.choices[c.id];
      if (pick !== undefined) base.choice = pick === null ? 'Branco' : e.candidates[c.id].find((x) => x.jid === pick)?.name ?? 'Branco';
    }
    const r = extra.results?.find((x) => x.chapa.id === c.id);
    if (phase === 'resultado' && r) {
      base.candidates = r.rows.map((row) => ({ n: row.n, name: row.cand.name, votes: row.votes, pct: row.pct, win: r.winners.some((w) => w.jid === row.cand.jid) }));
      base.brancos = r.brancos;
      base.tie = r.tie;
    }
    return base;
  });
  return {
    kind: 'eleicao',
    phase,
    ...(e.groupName ? { group: e.groupName } : {}),
    chapas,
    ...(extra.voters !== undefined ? { voters: extra.voters } : {}),
    ...(extra.note ? { note: extra.note } : {}),
  };
}
