import { digitsOf } from '../game/blocks';
import { normalize } from '../game/text';
import type { IncomingMessage, Outgoing, PartyPlayer, PiorCandidateRef, PiorPick, PiorTimeParty } from '../game/types';
import { PARTY_CONFIG, type PartyDeps, type Save, pauseBeforeNext, react, schedule, shuffle, text } from './common';
import { PIOR_CLUBS, getPiorClub, type PiorClub, type PiorPos } from './content/piortime';

/**
 * Pior Time do Século (rodada 30, plano 55): uma vez por dia o admin abre o
 * pior time de um clube (o do dia ou outro) e marca os torcedores. São 11
 * votações, uma por posição do 4-3-3, com 5 nomes cada. Qualquer pessoa
 * vota; o voto de torcedor convocado vale 2. Não vale ponto no ranking.
 */

export const PIOR_SECONDS = PARTY_CONFIG.piortime.seconds;

export const PIOR_SLOTS: Array<{ id: string; pos: PiorPos; label: string; short: string }> = [
  { id: 'GOL', pos: 'GOL', label: 'Goleiro', short: 'GOL' },
  { id: 'ZAG1', pos: 'ZAG', label: 'Zagueiro', short: 'ZAG' },
  { id: 'ZAG2', pos: 'ZAG', label: 'Zagueiro', short: 'ZAG' },
  { id: 'LD', pos: 'LD', label: 'Lateral-direito', short: 'LD' },
  { id: 'LE', pos: 'LE', label: 'Lateral-esquerdo', short: 'LE' },
  { id: 'VOL', pos: 'MEI', label: 'Volante', short: 'VOL' },
  { id: 'MEI1', pos: 'MEI', label: 'Meio-campo', short: 'MEI' },
  { id: 'MEI2', pos: 'MEI', label: 'Meio-campo', short: 'MEI' },
  { id: 'ATA1', pos: 'ATA', label: 'Atacante', short: 'ATA' },
  { id: 'ATA2', pos: 'ATA', label: 'Atacante', short: 'ATA' },
  { id: 'ATA3', pos: 'ATA', label: 'Atacante', short: 'ATA' },
];

export const PIOR_RULES = [
  'Uma vez por dia o admin abre o *Pior Time do Século* de um clube e marca os torcedores dele.',
  'São 11 votações, uma por posição do 4-3-3, com 5 nomes cada. Vote no PIOR pelo número (ou o nome).',
  'Qualquer pessoa do grupo vota, e vale o último voto. O voto de torcedor convocado vale 2.',
  'Empate: ganha quem teve mais votos de torcedor; se continuar, sorteio. Sem voto nenhum, o bot sorteia.',
  'Faltou nome na posição? Entra alguém improvisado de outra, até no gol (o bot avisa). Não vale ponto no ranking: é resenha.',
  'No fim sai o time na imagem. Faltou quem? Mande *faltou* + nome, e o admin pode incluir para a próxima vez.',
];

// ---------- Clube do dia ----------

/** Ordem dos clubes, um por dia (rivais longe um do outro). Dia 11/12/2026 = Fluminense. */
export const PIOR_ROTATION = ['fluminense', 'corinthians', 'gremio', 'flamengo', 'palmeiras', 'atletico-mg', 'vasco', 'sao-paulo', 'inter', 'botafogo', 'santos', 'cruzeiro'];
const ROTATION_START = '2026-12-11';

export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

/** Clube do rodízio no dia, sem contar as trocas do admin. */
export function rotationClub(day: string): PiorClub {
  const n = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${ROTATION_START}T00:00:00Z`)) / 86_400_000);
  const len = PIOR_ROTATION.length;
  return getPiorClub(PIOR_ROTATION[((n % len) + len) % len])!;
}

/** Trocas do admin: dia (AAAA-MM-DD) → clube. Guardadas no banco. */
export type PiorSwaps = Record<string, string>;
export const PIOR_SWAP_KEY = 'piortime:trocas';

export function asSwaps(raw: unknown): PiorSwaps {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: PiorSwaps = {};
  for (const [day, id] of Object.entries(raw as Record<string, unknown>)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && typeof id === 'string' && getPiorClub(id)) out[day] = id;
  }
  return out;
}

/** Clube do dia: a troca do admin, se houver; senão, o rodízio. */
export function piorClubOfDay(day: string, swaps: PiorSwaps = {}): PiorClub {
  const swapped = swaps[day] ? getPiorClub(swaps[day]) : undefined;
  return swapped ?? rotationClub(day);
}

/**
 * O admin troca o clube de um dia. É uma troca de verdade: o clube que saiu
 * vai para o próximo dia do clube que entrou (assim nenhum clube some do
 * rodízio nem aparece duas vezes). Devolve as trocas novas e o dia que recebeu
 * o clube que saiu (se houver).
 */
export function swapPiorDay(current: PiorSwaps, day: string, clubId: string, today: string): { swaps: PiorSwaps; movedTo: string | null; same: boolean } {
  const swaps = pruneSwaps(current, today);
  const before = piorClubOfDay(day, swaps);
  if (before.id === clubId) return { swaps, movedTo: null, same: true };
  let movedTo: string | null = null;
  for (let i = 1; i <= 2 * PIOR_ROTATION.length; i++) {
    const d = addDays(day, i);
    if (piorClubOfDay(d, swaps).id === clubId) {
      movedTo = d;
      break;
    }
  }
  const set = (d: string, id: string) => {
    if (rotationClub(d).id === id) delete swaps[d];
    else swaps[d] = id;
  };
  set(day, clubId);
  if (movedTo) set(movedTo, before.id);
  return { swaps, movedTo, same: false };
}

/** Desfaz a troca de um dia (e do dia que recebeu o clube na troca). */
export function unswapPiorDay(current: PiorSwaps, day: string, today: string): { swaps: PiorSwaps; partner: string | null; had: boolean } {
  const swaps = pruneSwaps(current, today);
  if (!swaps[day]) return { swaps, partner: null, had: false };
  const now = swaps[day];
  const original = rotationClub(day).id;
  let partner: string | null = null;
  for (let i = -2 * PIOR_ROTATION.length; i <= 2 * PIOR_ROTATION.length; i++) {
    const d = addDays(day, i);
    if (i !== 0 && swaps[d] === original && rotationClub(d).id === now) {
      partner = d;
      break;
    }
  }
  delete swaps[day];
  if (partner) delete swaps[partner];
  return { swaps, partner, had: true };
}

/** Tira as trocas de dias que já passaram. */
export function pruneSwaps(swaps: PiorSwaps, today: string): PiorSwaps {
  const out: PiorSwaps = {};
  for (const [d, id] of Object.entries(swaps)) if (d >= today) out[d] = id;
  return out;
}

/** "fluminense", "flu", "tricolor carioca", "galo"... */
export function findPiorClub(raw: string): PiorClub | undefined {
  const n = normalize(raw).trim();
  if (!n) return undefined;
  return PIOR_CLUBS.find((c) => [c.id.replace(/-/g, ' '), c.name, c.short, ...c.aliases].some((a) => normalize(a).trim() === n));
}

/** Clube no começo do texto (o nome mais longo que casar) e o resto. */
export function splitClub(raw: string): { club: PiorClub; rest: string } | null {
  const words = raw.trim().split(/\s+/);
  for (let k = Math.min(4, words.length); k >= 1; k--) {
    const club = findPiorClub(words.slice(0, k).join(' '));
    if (club) return { club, rest: words.slice(k).join(' ') };
  }
  return null;
}

export const dayLabel = (day: string) => `${day.slice(8, 10)}/${day.slice(5, 7)}`;

// ---------- Ajustes do admin (incluir e tirar nomes) ----------

export const PIOR_ADJUST_KEY = 'piortime:ajustes';

export interface PiorAdjust {
  extras: Array<{ club: string; name: string; pos: PiorPos }>;
  removed: Array<{ club: string; name: string }>;
}

export function asAdjust(raw: unknown): PiorAdjust {
  const v = (raw ?? {}) as Partial<PiorAdjust>;
  return { extras: Array.isArray(v.extras) ? v.extras : [], removed: Array.isArray(v.removed) ? v.removed : [] };
}

/** Candidatos da partida: a lista do clube + o que o admin incluiu − o que ele tirou. */
export function buildPool(club: PiorClub, adjust?: PiorAdjust): PiorCandidateRef[] {
  const removed = new Set((adjust?.removed ?? []).filter((r) => r.club === club.id).map((r) => normalize(r.name)));
  const base: PiorCandidateRef[] = club.candidates
    .filter((c) => !removed.has(normalize(c.name)))
    .map((c) => ({ name: c.name, pos: c.pos, ...(c.years ? { years: c.years } : {}), ...(c.note ? { note: c.note } : {}), source: c.source }));
  const extras: PiorCandidateRef[] = [];
  for (const e of adjust?.extras ?? []) {
    if (e.club !== club.id || removed.has(normalize(e.name))) continue;
    if ([...base, ...extras].some((b) => normalize(b.name) === normalize(e.name))) continue;
    extras.push({ name: e.name, pos: e.pos, note: 'Lembrado pelo grupo', source: 'admin' });
  }
  return [...base, ...extras];
}

// ---------- Partida ----------

export function newPiorTime(club: PiorClub, day: string, pool: PiorCandidateRef[], fans: string[], fanNames: string[]): Pick<PiorTimeParty, 'game' | 'clubId' | 'day' | 'round' | 'pool' | 'offer' | 'improvised' | 'back' | 'shown' | 'picks' | 'votes' | 'fans' | 'fanNames' | 'closed'> {
  return { game: 'piortime', clubId: club.id, day, round: -1, pool, offer: [], improvised: [], back: [], shown: [], picks: [], votes: {}, fans, fanNames, closed: false };
}

export const piorClub = (state: PiorTimeParty) => getPiorClub(state.clubId)!;

export function startPiorTime(state: PiorTimeParty, deps: PartyDeps): Outgoing[] {
  state.status = 'PLAYING';
  state.round = -1;
  const club = piorClub(state);
  const fans = state.fans.length
    ? `\n\n📣 Torcedores convocados: ${state.fans.map((d) => `@${d}`).join(' ')}. O voto de vocês vale *2*.`
    : '';
  const intro: Outgoing = {
    type: 'text',
    text:
      `🗑️ *O PIOR ${club.name.toLocaleUpperCase('pt-BR')} DO SÉCULO XXI*\n\n` +
      `Hoje o grupo escala o pior ${club.name} dos anos 2000 pra cá: 11 votações, uma por posição, num 4-3-3. ` +
      `Vote no PIOR com ${voteNumbers(piorOptions(club))} (ou o nome). ${PIOR_SECONDS}s por posição. Não vale ponto no ranking.${fans}`,
    ...(state.fans.length ? { mentions: state.fans.map((d) => `${d}@s.whatsapp.net`) } : {}),
  };
  return [intro, ...openPiorRound(state, deps)];
}

/** Nomes em cada votação (quando a lista do clube deixa). */
export const PIOR_OPTIONS = 5;

/** Em quantas votações o mesmo nome pode aparecer, para a lista curta não repetir sempre os mesmos. */
export const PIOR_MAX_SHOWS = 3;

/** Menos nomes que isso numa votação, o limite de repetição deixa de valer. */
export const PIOR_MIN_OPTIONS = 3;

/** Nomes por votação no clube: o padrão, ou mais quando a lista dele deixa. */
export function piorOptions(club: PiorClub | undefined): number {
  return Math.max(2, Math.min(5, club?.options ?? PIOR_OPTIONS));
}

/** "*1*, *2*, *3* ou *4*" */
export function voteNumbers(n: number): string {
  return Array.from({ length: n }, (_, k) => `*${k + 1}*`).join(', ').replace(/, (\*\d\*)$/, ' ou $1');
}

/** Posições de onde sai um improvisado, na ordem de preferência. Goleiro só vai para a linha em último caso. */
const IMPROVISE_FROM: Record<PiorPos, PiorPos[]> = {
  GOL: ['ZAG', 'MEI', 'ATA', 'LD', 'LE'],
  ZAG: ['MEI', 'LD', 'LE', 'ATA', 'GOL'],
  LD: ['LE', 'ZAG', 'MEI', 'ATA', 'GOL'],
  LE: ['LD', 'ZAG', 'MEI', 'ATA', 'GOL'],
  MEI: ['ATA', 'ZAG', 'LD', 'LE', 'GOL'],
  ATA: ['MEI', 'LD', 'LE', 'ZAG', 'GOL'],
};

/**
 * Candidatos da rodada, 5 quando a lista deixa (ninguém aparece em mais de
 * PIOR_MAX_SHOWS votações, a não ser para a votação ter pelo menos 3 nomes):
 * 0. os nomes fixos da vaga, se o clube tiver roteiro (o vídeo do Fluminense);
 * 1. nomes inéditos da posição (guardando 2 para cada vaga igual que ainda vem);
 * 2. quem escapou numa votação da mesma posição ("de volta");
 * 3. improvisados de outra posição: primeiro inéditos de onde sobra nome
 *    (guardando 2 por vaga dela que ainda vem), depois quem já escapou e, em
 *    último caso, qualquer inédito. Vale também para o gol.
 */
export function planOffer(state: PiorTimeParty, round: number, rng: () => number): { offer: number[]; improvised: number[]; back: number[] } {
  const club = getPiorClub(state.clubId);
  const N = piorOptions(club);
  const pos = PIOR_SLOTS[round].pos;
  const picked = new Set(state.picks.map((p) => p.cand));
  // Roteiro do clube: os nomes fixos de cada vaga (os que o admin não tirou da lista).
  const script = club?.script ?? {};
  const scripted = (r: number) =>
    (script[PIOR_SLOTS[r].id] ?? []).map((n) => state.pool.findIndex((c) => normalize(c.name) === normalize(n))).filter((i) => i >= 0);
  const reserved = new Set(PIOR_SLOTS.flatMap((_, r) => (r >= round ? scripted(r) : [])));
  const fresh = (p: PiorPos) => state.pool.map((c, i) => ({ c, i })).filter(({ c, i }) => c.pos === p && !state.shown.includes(i) && !reserved.has(i)).map(({ i }) => i);
  // Quem já apareceu PIOR_MAX_SHOWS vezes descansa (estado antigo, sem contagem: conta 1).
  const tired = (i: number) => (state.seen?.[i] ?? 1) >= PIOR_MAX_SHOWS;
  let capped = true;
  const escaped = (p: PiorPos) => state.shown.filter((i) => state.pool[i].pos === p && !picked.has(i) && !(capped && tired(i)));
  const offer = scripted(round).filter((i) => !picked.has(i) && !state.shown.includes(i)).slice(0, N);
  // Guarda 2 inéditos para cada vaga igual que ainda vem (menos, se ela tem roteiro).
  const keep = PIOR_SLOTS.reduce((a, s, r) => a + (r > round && s.pos === pos ? Math.min(2, Math.max(0, N - scripted(r).length)) : 0), 0);
  const own = shuffle(fresh(pos), rng);
  const take = Math.min(N - offer.length, Math.max(own.length - keep, Math.min(2, own.length)));
  offer.push(...own.slice(0, Math.max(0, take)));
  const back: number[] = [];
  for (const i of shuffle(escaped(pos), rng)) {
    if (offer.length >= N) break;
    offer.push(i);
    back.push(i);
  }
  const improvised: number[] = [];
  const add = (ids: number[], returning = false) => {
    for (const i of ids) {
      if (offer.length >= N) return;
      if (offer.includes(i)) continue;
      offer.push(i);
      improvised.push(i);
      if (returning) back.push(i);
    }
  };
  // Goleiro na linha só no fim de tudo.
  const field = IMPROVISE_FROM[pos].filter((p) => p !== 'GOL');
  // 1º: inéditos de outra posição, guardando 2 para cada vaga dela que ainda vem.
  for (const other of field) {
    const spare = fresh(other);
    const surplus = spare.length - 2 * PIOR_SLOTS.slice(round).filter((s) => s.pos === other).length;
    add(shuffle(spare, rng).slice(0, Math.max(0, surplus)));
  }
  // 2º: quem escapou numa votação de outra posição volta improvisado.
  for (const other of field) add(shuffle(escaped(other), rng), true);
  // 3º: qualquer inédito de outra posição.
  for (const other of field) add(shuffle(fresh(other), rng));
  // 4º: último caso, goleiro na linha.
  if (pos !== 'GOL') {
    add(shuffle(escaped('GOL'), rng), true);
    add(shuffle(fresh('GOL'), rng));
  }
  // Lista curta demais: para não ficar com menos de 3 nomes, quem já cansou volta.
  if (offer.length < PIOR_MIN_OPTIONS) {
    capped = false;
    for (const i of shuffle(escaped(pos), rng)) {
      if (offer.length >= PIOR_MIN_OPTIONS) break;
      if (offer.includes(i)) continue;
      // Quem é da posição entra antes dos improvisados.
      const at = offer.findIndex((j) => improvised.includes(j));
      if (at < 0) offer.push(i);
      else offer.splice(at, 0, i);
      back.push(i);
    }
    for (const other of [...field, ...(pos !== 'GOL' ? (['GOL'] as PiorPos[]) : [])]) {
      for (const i of shuffle(escaped(other), rng)) {
        if (offer.length >= PIOR_MIN_OPTIONS) break;
        if (offer.includes(i)) continue;
        offer.push(i);
        improvised.push(i);
        back.push(i);
      }
    }
  }
  return { offer, improvised, back };
}

export function openPiorRound(state: PiorTimeParty, deps: PartyDeps): Outgoing[] {
  const out: Outgoing[] = [];
  // Vaga sem disputa (um nome só, ou nenhum) passa direto para a próxima.
  for (;;) {
    state.round += 1;
    if (state.round >= PIOR_SLOTS.length) return [...out, ...finishPior(state, '')];
    state.closed = false;
    state.votes = {};
    state.warned = [];
    const slot = PIOR_SLOTS[state.round];
    const plan = planOffer(state, state.round, deps.rng);
    state.offer = plan.offer;
    state.improvised = plan.improvised;
    state.back = plan.back;
    for (const i of plan.offer) if (!state.shown.includes(i)) state.shown.push(i);
    state.seen = { ...(state.seen ?? {}) };
    for (const i of plan.offer) state.seen[i] = (state.seen[i] ?? 0) + 1;
    if (plan.offer.length >= 2) break;
    state.closed = true;
    if (plan.offer.length === 1) {
      const cand = plan.offer[0];
      state.picks.push({ slot: slot.id, label: slot.label, cand, votes: 0, direct: true });
      const c = state.pool[cand];
      out.push(text(`🗑️ *${slot.label}:* *${c.name}* entra direto, sem concorrência (é o único da posição na lista do ${piorClub(state).name}).`));
    } else {
      state.picks.push({ slot: slot.id, label: slot.label, cand: -1, votes: 0, direct: true });
      out.push(text(`🗑️ *${slot.label}:* ninguém na lista. A vaga fica em branco (o admin pode incluir nomes).`));
    }
  }
  const slot = PIOR_SLOTS[state.round];
  const notes: string[] = [];
  const names = (ids: number[]) => ids.map((i) => `*${state.pool[i].name}*`).join(', ').replace(/, ([^,]+)$/, ' e $1');
  const many = (ids: number[], one: string, more: string) => (ids.length > 1 ? more : one);
  if (state.improvised.length) {
    const where = slot.pos === 'GOL' ? ' no gol (faltou goleiro na lista)' : ' (faltou nome na posição)';
    notes.push(`${names(state.improvised)} ${many(state.improvised, 'joga improvisado', 'jogam improvisados')}${where}.`);
  }
  const back = state.back.filter((i) => !state.improvised.includes(i));
  if (back.length) notes.push(`${names(back)} ${many(back, 'escapou antes e voltou', 'escaparam antes e voltaram')}.`);
  const nums = voteNumbers(state.offer.length);
  return [
    ...out,
    {
      type: 'image',
      image: { kind: 'piorRound', state: structuredClone(state) },
      caption: [`🗑️ *${slot.label}* · posição ${state.round + 1}/${PIOR_SLOTS.length}`, `Quem é o PIOR? Vote ${nums} (ou o nome). ${PIOR_SECONDS}s.`, ...notes].join('\n'),
    },
    schedule(state, PIOR_SECONDS, deps.now.getTime(), 'pt'),
  ];
}

/** O texto é um voto? Devolve a posição na oferta (0 a 4). */
export function piorVote(state: PiorTimeParty, raw: string): number | null {
  if (state.status !== 'PLAYING' || state.closed || state.intermission || state.round < 0 || state.offer.length < 2) return null;
  const n = normalize(raw).trim().replace(/^(voto|voto no|voto na|vou no|vou na) /, '');
  const num = n.match(/^([1-5])$/);
  if (num) {
    const k = Number(num[1]) - 1;
    return k < state.offer.length ? k : null;
  }
  if (n.length < 3) return null;
  const hits = state.offer
    .map((i, k) => ({ k, name: normalize(state.pool[i].name).trim() }))
    .filter(({ name }) => name === n || (n.length >= 4 && name.split(' ').includes(n)));
  return hits.length === 1 ? hits[0].k : null;
}

const isFan = (state: PiorTimeParty, jid: string) => state.fans.includes(digitsOf(jid));

export function piorAnswer(state: PiorTimeParty, player: PartyPlayer, msg: IncomingMessage, _deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  const k = piorVote(state, msg.text);
  if (k === null) return [];
  // Torcedor marcado por um id (número ou @lid) e votando pelo outro: guarda os dois.
  if (!isFan(state, player.jid) && (msg.senderAliases ?? []).some((a) => state.fans.includes(digitsOf(a)))) state.fans.push(digitsOf(player.jid));
  player.missed = 0;
  const prev = state.votes[player.jid];
  if (prev === k) return [];
  state.votes[player.jid] = k;
  return save([react(msg, prev === undefined ? '🗳️' : '🔁')]);
}

/** Apuração da rodada: votos (torcedor vale 2), desempate pelos torcedores e, por fim, sorteio. */
export function tallyPior(state: PiorTimeParty): Array<{ k: number; cand: number; weight: number; people: number; fans: number }> {
  const tally = state.offer.map((cand, k) => ({ k, cand, weight: 0, people: 0, fans: 0 }));
  for (const [jid, k] of Object.entries(state.votes)) {
    const t = tally[k];
    if (!t) continue;
    const fan = isFan(state, jid);
    t.weight += fan ? 2 : 1;
    t.people += 1;
    if (fan) t.fans += 1;
  }
  return tally;
}

export function closePiorRound(state: PiorTimeParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed || state.round < 0 || state.status !== 'PLAYING') return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  const slot = PIOR_SLOTS[state.round];
  const tally = tallyPior(state);
  const top = Math.max(...tally.map((t) => t.weight));
  let tied = tally.filter((t) => t.weight === top);
  if (tied.length > 1) {
    const most = Math.max(...tied.map((t) => t.fans));
    tied = tied.filter((t) => t.fans === most);
  }
  const drawn = tied.length > 1;
  const win = drawn ? tied[Math.floor(deps.rng() * tied.length)] : tied[0];
  const pick: PiorPick = { slot: slot.id, label: slot.label, cand: win.cand, votes: win.weight };
  if (drawn) pick.drawn = true;
  if (state.improvised.includes(win.cand)) pick.improvised = true;
  state.picks.push(pick);
  const c = state.pool[win.cand];
  const club = piorClub(state);
  const votes = (n: number) => `${n} voto${n === 1 ? '' : 's'}`;
  const lines = [...tally].sort((a, b) => b.weight - a.weight).map((t) => `${t.k + 1}. ${state.pool[t.cand].name}: ${votes(t.weight)}`);
  const why = top === 0 ? 'Ninguém votou: o bot sorteou.' : drawn ? 'Empate: decidiu no sorteio.' : tied.length === 1 && tally.filter((t) => t.weight === top).length > 1 ? 'Empate: desempatou o voto dos torcedores.' : '';
  const body = [reason, `🗑️ *${slot.label}* do pior ${club.name}: *${c.name}*${c.years ? ` (${c.years})` : ''}${pick.improvised ? ', improvisado' : ''}.`, lines.join('\n'), why].filter(Boolean).join('\n');
  if (state.round >= PIOR_SLOTS.length - 1) return [text(body), ...finishPior(state, '')];
  return [text(body), ...pauseBeforeNext(state, deps)];
}

export function piorBoard(state: PiorTimeParty): Outgoing {
  return { type: 'image', image: { kind: 'piorFinal', state: structuredClone(state) } };
}

/** O time por linha, como no fim do vídeo: "GOL Agenor", "ZAG Fabrício, Milton do Ó"... */
export function piorLineup(state: PiorTimeParty): string[] {
  const rows: Array<[string, string[]]> = [['GOL', ['GOL']], ['ZAG', ['ZAG1', 'ZAG2']], ['LAT', ['LD', 'LE']], ['MEI', ['VOL', 'MEI1', 'MEI2']], ['ATA', ['ATA1', 'ATA2', 'ATA3']]];
  return rows
    .map(([label, slots]) => {
      const names = slots.map((id) => state.picks.find((p) => p.slot === id)).filter((p): p is PiorPick => Boolean(p)).map((p) => (p.cand >= 0 ? state.pool[p.cand].name : '(vaga)'));
      return names.length ? `${label} ${names.join(', ')}` : '';
    })
    .filter(Boolean);
}

export function finishPior(state: PiorTimeParty, reason: string): Outgoing[] {
  state.status = 'FINISHED';
  state.deadline = null;
  state.timerToken = null;
  state.closed = true;
  const club = piorClub(state);
  if (!state.picks.length) return [text([reason, 'Pior Time encerrado antes da primeira votação.'].filter(Boolean).join('\n'))];
  const full = state.picks.length >= PIOR_SLOTS.length;
  const next = (state.nextClubId && getPiorClub(state.nextClubId)) || piorClubOfDay(addDays(state.day, 1));
  const caption = [
    reason,
    `🗑️ *O pior ${club.name} do século XXI*, ${full ? 'segundo o grupo' : `até a ${state.picks.length}ª posição`}:`,
    piorLineup(state).join('\n'),
    'Faltou quem? Mande *faltou* + nome (ex.: *faltou Fulano*).',
    next.id !== club.id ? `Amanhã tem o pior *${next.name}*.` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
  return [{ ...piorBoard(state), caption } as Outgoing];
}
