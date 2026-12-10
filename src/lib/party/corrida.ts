import { firstName, normalize } from '../game/text';
import type { CorridaChoice, CorridaParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import type { PlayerRecord } from '../players/types';
import { BASE_LOADING, careerPath } from './basegames';
import { PARTY_CONFIG, PartyDeps, Save, activePlayers, freshFirst, pauseBeforeNext, pendingResults, react, schedule, shuffle, text, warnOnce } from './common';
import { leilaoThemeValue } from './leilao';

/**
 * Corrida de Craques (plano 50): cada piloto recebe um craque, que é o "carro"
 * dele até o fim. Cada rodada abre uma categoria (gols, altura, clubes...) e
 * cada um decide no grupo: *acelera* (arrisca), *segura* (vai devagar) ou
 * *nitro* (1 por corrida, dobra a aceleração). O ranking da categoria entre os
 * craques da corrida move os carros. Quem cruzar a chegada primeiro vence.
 */

/** Casas até a chegada (a pista tem 6 casas e a bandeira na 7ª). */
export const CORRIDA_FINISH = 7;
/** Fama mínima (Wikipédias com artigo) dos craques sorteados: só nome conhecido. */
export const CORRIDA_MIN_FAME = 80;
/** Categorias mínimas para a corrida sair (abaixo disso, a base ainda está carregando). */
const MIN_CATS = 5;

export interface CorridaCat {
  id: string;
  name: string;
  /** Frase curta da rodada. */
  line: string;
  /** high: o maior vence; low: o menor vence. */
  direction: 'high' | 'low';
  read: (r: PlayerRecord) => number | null;
  show: (v: number) => string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const stat = (key: Parameters<typeof leilaoThemeValue>[1]) => (r: PlayerRecord) => leilaoThemeValue(r, key);
const height = (r: PlayerRecord) => (r.heightCm && r.heightCm >= 150 && r.heightCm <= 215 ? r.heightCm : null);
/** Nascimento como número (AAAAMMDD): o menor é o mais velho. */
const born = (r: PlayerRecord) => {
  const m = r.birthDate?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? Number(`${m[1]}${m[2]}${m[3]}`) : null;
};
const year = (v: number) => `nasceu em ${String(v).slice(0, 4)}`;

export const CORRIDA_CATS: CorridaCat[] = [
  { id: 'gols', name: 'Gols na carreira', line: 'Quem fez mais gols na carreira (clubes + seleção)?', direction: 'high', read: stat('careerGoals'), show: (v) => plural(v, 'gol', 'gols') },
  { id: 'jogos', name: 'Jogos na carreira', line: 'Quem jogou mais partidas na carreira?', direction: 'high', read: stat('careerApps'), show: (v) => plural(v, 'jogo', 'jogos') },
  { id: 'selecao', name: 'Jogos pela seleção', line: 'Quem vestiu mais vezes a camisa da seleção?', direction: 'high', read: stat('intlCaps'), show: (v) => plural(v, 'jogo pela seleção', 'jogos pela seleção') },
  { id: 'gols-selecao', name: 'Gols pela seleção', line: 'Quem fez mais gols pela seleção?', direction: 'high', read: stat('intlGoals'), show: (v) => plural(v, 'gol pela seleção', 'gols pela seleção') },
  { id: 'gigantes', name: 'Gigantes', line: 'O mais alto vence.', direction: 'high', read: height, show: (v) => `${v} cm` },
  { id: 'baixinhos', name: 'Baixinhos', line: 'O mais baixo vence.', direction: 'low', read: height, show: (v) => `${v} cm` },
  { id: 'rodados', name: 'Rodados', line: 'Quem passou por mais clubes na carreira?', direction: 'high', read: (r) => careerPath(r).length || null, show: (v) => plural(v, 'clube', 'clubes') },
  { id: 'veterano', name: 'Veterano', line: 'O mais velho vence.', direction: 'low', read: born, show: year },
  { id: 'garotada', name: 'Garotada', line: 'O mais novo vence.', direction: 'high', read: born, show: year },
  { id: 'fama', name: 'Fama mundial', line: 'Quem tem artigo em mais Wikipédias pelo mundo?', direction: 'high', read: (r) => (r.sitelinks > 0 ? r.sitelinks : null), show: (v) => plural(v, 'Wikipédia', 'Wikipédias') },
  { id: 'copas', name: 'Copas do Mundo', line: 'Quem disputou mais Copas do Mundo?', direction: 'high', read: (r) => (typeof r.stats.worldCupsPlayed === 'number' ? r.stats.worldCupsPlayed : null), show: (v) => plural(v, 'Copa', 'Copas') },
  { id: 'garcons', name: 'Garçons', line: 'Quem deu mais assistências na carreira?', direction: 'high', read: (r) => (typeof r.stats.careerAssists === 'number' ? r.stats.careerAssists : null), show: (v) => plural(v, 'assistência', 'assistências') },
];

export const getCorridaCat = (id: string | undefined) => CORRIDA_CATS.find((c) => c.id === id);
/** Pares que não saem seguidos (seria a mesma pergunta ao contrário). */
const OPPOSITE: Record<string, string> = { gigantes: 'baixinhos', baixinhos: 'gigantes', veterano: 'garotada', garotada: 'veterano' };

export const CORRIDA_RULES = [
  `Cada piloto recebe um craque sorteado: é o seu carro até o fim. A pista tem ${CORRIDA_FINISH} casas até a bandeira.`,
  'A cada rodada sai uma categoria (gols, altura, clubes...). Mande *acelera*, *segura* ou *nitro* (1 por corrida).',
  'O seu craque em 1º na categoria: acelera anda 3, segura anda 1. Na metade de cima: acelera 2, segura 1.',
  'Na metade de baixo: acelera VOLTA 1, segura fica parado. Nitro é o acelera em dobro (+6, +4 ou -2).',
  'Quem cruzar a chegada primeiro vence. Quem não responder, segura.',
];

export function newCorrida(): Pick<CorridaParty, 'game' | 'round' | 'totalRounds' | 'cars' | 'cats' | 'pos' | 'choices' | 'nitroUsed' | 'log' | 'closed'> {
  return { game: 'corrida', round: -1, totalRounds: PARTY_CONFIG.corrida.rounds ?? 10, cars: {}, cats: [], pos: {}, choices: {}, nitroUsed: [], log: [], closed: false };
}

const nameOf = (state: CorridaParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
const carOf = (state: CorridaParty, jid: string) => state.cars[jid];
export const corridaCat = (state: CorridaParty, round = state.round) => getCorridaCat(state.cats[round])!;

/** Valores do craque em cada categoria (só as que ele tem). */
function valuesOf(r: PlayerRecord): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of CORRIDA_CATS) {
    const v = c.read(r);
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) out[c.id] = v;
  }
  return out;
}

/** Ordem das categorias: embaralhada, sem "gigantes" logo depois de "baixinhos" (e veterano/garotada). */
export function orderCats(ids: string[], rng: () => number): string[] {
  const left = shuffle(ids, rng);
  const out: string[] = [];
  while (left.length) {
    const i = left.findIndex((id) => OPPOSITE[id] !== out.at(-1));
    out.push(...left.splice(i < 0 ? 0 : i, 1));
  }
  return out;
}

export async function startCorrida(state: CorridaParty, deps: PartyDeps): Promise<Outgoing[]> {
  const sample = await deps.store.samplePlayers({ minSitelinks: CORRIDA_MIN_FAME, minClubs: 2, limit: 600 });
  // Só jogador de linha (goleiro perderia toda rodada de gols) e com os números das categorias principais.
  const core = ['gols', 'jogos', 'gigantes', 'rodados', 'veterano', 'fama'];
  const pool = sample
    .filter((r) => r.positions.length && r.positions[0] !== 'GOL')
    .map((r) => ({ r, values: valuesOf(r) }))
    .filter((x) => core.every((id) => id in x.values));
  const byId = new Map(pool.map((x) => [x.r.id, x]));
  const order = freshFirst([...byId.keys()], deps.rng, deps.seen).map((id) => byId.get(id)!);
  const picked: typeof pool = [];
  const names = new Set<string>();
  for (const x of order) {
    if (picked.length >= state.players.length) break;
    const key = normalize(x.r.name);
    if (names.has(key)) continue;
    names.add(key);
    picked.push(x);
  }
  const common = CORRIDA_CATS.map((c) => c.id).filter((id) => picked.every((x) => id in x.values));
  if (picked.length < state.players.length || common.length < MIN_CATS) {
    state.status = 'CANCELLED';
    return [text(BASE_LOADING)];
  }
  state.players.forEach((p, i) => {
    const { r, values } = picked[i];
    state.cars[p.jid] = { id: r.id, name: r.name, nationality: r.nationality, values: Object.fromEntries(common.map((id) => [id, values[id]])) };
    state.pos[p.jid] = 0;
  });
  state.cats = orderCats(common, deps.rng).slice(0, PARTY_CONFIG.corrida.rounds ?? 10);
  state.totalRounds = state.cats.length;
  state.status = 'PLAYING';
  state.round = -1;
  const list = state.players.map((p) => `• *${nameOf(state, p.jid)}*: ${carOf(state, p.jid).name}${carOf(state, p.jid).nationality ? ` (${carOf(state, p.jid).nationality})` : ''}`).join('\n');
  return [
    {
      type: 'image',
      image: { kind: 'corridaBoard', phase: 'largada', state: structuredClone(state) },
      caption:
        `🏁 *Corrida de Craques* valendo! Os carros foram sorteados:\n${list}\n\n` +
        `São ${CORRIDA_FINISH} casas até a bandeira. A cada rodada, uma categoria: mande *acelera*, *segura* ou *nitro* (1 por corrida).`,
    },
    ...openCorridaRound(state, deps),
  ];
}

export function openCorridaRound(state: CorridaParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.closed = false;
  state.warned = [];
  state.choices = Object.fromEntries(state.players.map((p) => [p.jid, null]));
  const cat = corridaCat(state);
  const seconds = PARTY_CONFIG.corrida.seconds;
  const nitro = state.players.filter((p) => p.missed < 99 && !state.nitroUsed.includes(p.jid)).map((p) => nameOf(state, p.jid));
  return [
    {
      type: 'image',
      image: { kind: 'corridaBoard', phase: 'rodada', state: structuredClone(state) },
      caption:
        `🏎️ *Rodada ${state.round + 1}/${state.totalRounds}* · *${cat.name}*\n${cat.line}\n\n` +
        `Mande *acelera*, *segura* ou *nitro*. ${seconds}s.${nitro.length ? `\nNitro disponível: ${nitro.join(', ')}.` : ''}`,
    },
    schedule(state, seconds, deps.now.getTime(), 'cr'),
  ];
}

/** "acelera", "segura", "nitro" (e jeitos parecidos). */
export function parseCorridaChoice(raw: string): CorridaChoice | null {
  const n = normalize(raw).replace(/[!.]+$/, '');
  if (/^(acelera|acelerar|acelero|acelerando|pe embaixo|pe na tabua|vai|vamo|bora|a)$/.test(n)) return 'acelera';
  if (/^(segura|segurar|seguro|segurando|freia|freio|devagar|calma|s)$/.test(n)) return 'segura';
  if (/^(nitro|turbo|usar nitro|uso nitro|vai de nitro|n)$/.test(n)) return 'nitro';
  return null;
}

export function corridaAnswer(state: CorridaParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  if (state.closed || state.round < 0 || !(player.jid in state.choices)) return [];
  const choice = parseCorridaChoice(msg.text);
  if (!choice) return [];
  if (state.choices[player.jid]) return [];
  if (choice === 'nitro' && state.nitroUsed.includes(player.jid)) {
    return warnOnce(state, player.jid, `*${firstName(player.name)}*, o seu nitro já foi. Mande *acelera* ou *segura*.`, save);
  }
  state.choices[player.jid] = choice;
  if (choice === 'nitro') state.nitroUsed.push(player.jid);
  player.missed = 0;
  const icon = choice === 'acelera' ? '🏎️' : choice === 'nitro' ? '🔥' : '🛑';
  const all = activePlayers(state).every((p) => state.choices[p.jid]);
  return save(all ? [react(msg, icon), ...closeCorridaRound(state, deps, 'Todos escolheram.')] : [react(msg, icon)]);
}

/** Colocação de cada valor (empate fica com a melhor colocação). */
export function rankValues(values: number[], direction: 'high' | 'low'): number[] {
  return values.map((v) => 1 + values.filter((o) => (direction === 'high' ? o > v : o < v)).length);
}

/** Quanto o carro anda: pela colocação na categoria e pela escolha. */
export function corridaMove(choice: CorridaChoice, rank: number, racers: number): number {
  const top = rank <= Math.ceil(racers / 2);
  if (choice === 'segura') return top ? 1 : 0;
  const base = rank === 1 ? 3 : top ? 2 : -1;
  return choice === 'nitro' ? base * 2 : base;
}

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `${n}` : '0');
export const CHOICE_LABEL: Record<CorridaChoice, string> = { acelera: 'acelerou', segura: 'segurou', nitro: 'NITRO' };

export function closeCorridaRound(state: CorridaParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  const cat = corridaCat(state);
  const racers = state.players.filter((p) => p.jid in state.cars);
  const values = racers.map((p) => carOf(state, p.jid).values[cat.id]);
  const ranks = rankValues(values, cat.direction);
  const entry: CorridaParty['log'][number] = {};
  racers.forEach((p, i) => {
    const picked = state.choices[p.jid];
    if (!picked && p.missed < 99) p.missed += 1;
    const choice = picked ?? 'segura';
    const move = corridaMove(choice, ranks[i], racers.length);
    const before = state.pos[p.jid] ?? 0;
    state.pos[p.jid] = Math.max(0, before + move);
    entry[p.jid] = { choice, rank: ranks[i], value: values[i], move: state.pos[p.jid] - before, ...(picked ? {} : { auto: true }) };
  });
  state.log[state.round] = entry;
  const order = racers.map((p, i) => ({ p, i })).sort((a, b) => ranks[a.i] - ranks[b.i]);
  const lines = order.map(({ p, i }) => {
    const e = entry[p.jid];
    return `${ranks[i]}º ${carOf(state, p.jid).name} (${nameOf(state, p.jid)}): ${cat.show(values[i])} · ${e.auto ? 'não respondeu, segurou' : CHOICE_LABEL[e.choice]} ${signed(e.move)}`;
  });
  const finished = racers.filter((p) => state.pos[p.jid] >= CORRIDA_FINISH);
  const last = state.round >= state.totalRounds - 1;
  const reveal: Outgoing = {
    type: 'image',
    image: { kind: 'corridaBoard', phase: 'revelacao', state: structuredClone(state) },
    caption: `${reason} *${cat.name}*:\n${lines.join('\n')}`,
  };
  if (finished.length || last) return [reveal, ...finishCorrida(state, finished.length ? '🏁 Bandeirada!' : 'Acabaram as rodadas.')];
  return [reveal, ...pauseBeforeNext(state, deps)];
}

/** Vencedores: mais longe na pista; empate: melhor colocação na última categoria; persistindo, divide. */
export function corridaWinners(state: CorridaParty): string[] {
  const racers = state.players.filter((p) => p.jid in state.cars).map((p) => p.jid);
  if (!racers.length) return [];
  const best = Math.max(...racers.map((j) => state.pos[j] ?? 0));
  if (best <= 0) return [];
  let top = racers.filter((j) => (state.pos[j] ?? 0) === best);
  const lastLog = state.log.at(-1);
  if (top.length > 1 && lastLog) {
    const bestRank = Math.min(...top.map((j) => lastLog[j]?.rank ?? 99));
    top = top.filter((j) => (lastLog[j]?.rank ?? 99) === bestRank);
  }
  return top;
}

export function finishCorrida(state: CorridaParty, reason: string): Outgoing[] {
  state.status = 'FINISHED';
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  state.intermission = false;
  const winners = corridaWinners(state);
  state.winners = winners;
  // No ranking do grupo, a casa onde terminou (a chegada conta como 7).
  for (const p of state.players) p.score = Math.min(CORRIDA_FINISH, state.pos[p.jid] ?? 0);
  pendingResults.set(
    state,
    state.players.map((p) => ({ player: { jid: p.jid, name: p.name }, result: winners.includes(p.jid) ? (winners.length > 1 ? 'draw' : 'win') : 'loss' })),
  );
  const ranked = [...state.players].sort((a, b) => (state.pos[b.jid] ?? 0) - (state.pos[a.jid] ?? 0));
  const headline = !winners.length
    ? 'Ninguém saiu da largada.'
    : winners.length > 1
      ? `🏆 Empate na frente: ${winners.map((j) => `*${nameOf(state, j)}* (${carOf(state, j).name})`).join(' e ')}.`
      : `🏆 *${nameOf(state, winners[0])}* venceu com *${carOf(state, winners[0]).name}*!`;
  const lines = ranked.map((p, i) => `${i + 1}º ${nameOf(state, p.jid)} (${carOf(state, p.jid)?.name ?? '?'}) — ${(state.pos[p.jid] ?? 0) >= CORRIDA_FINISH ? 'chegada' : `casa ${state.pos[p.jid] ?? 0}`}`);
  return [
    {
      type: 'image',
      image: { kind: 'corridaBoard', phase: 'final', state: structuredClone(state) },
      caption: [reason, headline, lines.join('\n'), 'Mande *abrir corrida* para correr de novo.'].filter(Boolean).join('\n\n'),
    },
  ];
}

export function corridaTimeout(state: CorridaParty, deps: PartyDeps): Outgoing[] {
  return closeCorridaRound(state, deps, '⏱️ Tempo esgotado.');
}

export function skipCorrida(state: CorridaParty, deps: PartyDeps): Outgoing[] {
  return closeCorridaRound(state, deps, 'Rodada encerrada pelo anfitrião.');
}
