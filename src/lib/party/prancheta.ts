import { firstName, normalize } from '../game/text';
import type { IncomingMessage, Lineup, Outgoing, PartyPlayer, PranchetaLine, PranchetaParty } from '../game/types';
import { PARTY_CONFIG, PartyDeps, Save, activePlayers, pauseBeforeNext, pendingResults, react, schedule, text, warnOnce } from './common';

/**
 * Prancheta (rodada 28, plano 53.5): jogo de estratégia pura, sem pergunta.
 *
 * Cada pessoa é técnico de um time com 10 jogadores de linha. A cada rodada,
 * manda no PRIVADO do bot quantos põe na esquerda, no centro e na direita
 * (ex.: 4 3 3). Todos jogam contra todos: em cada confronto, quem tem mais
 * jogadores numa faixa ganha a faixa e faz 1 gol (empate na faixa: sem gol).
 *
 * Base: o Coronel Blotto (dividir forças entre frentes). Com 3 faixas de peso
 * igual, nenhuma escalação vence todas: quem divide igual perde para quem
 * concentra, e quem concentra perde para quem reforça as outras faixas. Ganha
 * quem lê o grupo. Para concentrar não virar fórmula, há o cansaço: faixa com
 * 6 ou mais fica com no máximo 3 na rodada seguinte. A última rodada vale o dobro.
 */

export const PRANCHETA_PLAYERS = 10;
/** Faixa com isto ou mais cansa: na rodada seguinte, no máximo FATIGUE_CAP nela. */
export const FATIGUE_FROM = 6;
export const FATIGUE_CAP = 3;
/** Escalação de quem não manda na 1ª rodada. */
export const DEFAULT_LINEUP: Lineup = [3, 4, 3];
export const LANES = ['esquerda', 'centro', 'direita'] as const;
const LANE_SHORT = ['E', 'C', 'D'];

export const PRANCHETA_RULES = [
  `Cada um é técnico de um time com ${PRANCHETA_PLAYERS} jogadores. A cada rodada, mande no *privado do bot* 3 números: esquerda, centro e direita (ex.: *4 3 3*, *2 6 2*, *0 5 5*), somando ${PRANCHETA_PLAYERS}.`,
  'Todos jogam contra todos. Em cada confronto, quem tem mais jogadores numa faixa faz 1 gol nela (empate na faixa: sem gol). Vitória 3 pontos, empate 1.',
  `Cansaço: faixa com ${FATIGUE_FROM} ou mais fica com no máximo ${FATIGUE_CAP} na rodada seguinte.`,
  `${PARTY_CONFIG.prancheta.rounds} rodadas; a última (decisão) vale pontos em dobro. Depois de cada rodada, todo mundo vê a escalação de todo mundo.`,
  `Não mandou: repete a anterior (na 1ª, ${DEFAULT_LINEUP.join(' ')}). Empate na tabela: saldo de gols, depois gols marcados.`,
  'Dúvida? Mande *me explique sexta*: a Sexta explica tudo, com exemplo.',
];

export function newPrancheta(): Pick<PranchetaParty, 'game' | 'round' | 'totalRounds' | 'lineups' | 'autos' | 'log' | 'table' | 'closed'> {
  return { game: 'prancheta', round: -1, totalRounds: PARTY_CONFIG.prancheta.rounds ?? 5, lineups: {}, autos: [], log: [], table: {}, closed: false };
}

const nameOf = (state: PranchetaParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
export const showLineup = (l: Lineup) => l.join('-');
const emptyLine = (): PranchetaLine => ({ pts: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 });
export const isDecision = (state: Pick<PranchetaParty, 'round' | 'totalRounds'>, round = state.round) => round === state.totalRounds - 1;

// ------------------------------------------------------------------ regras puras

/** "4 3 3", "4-3-3", "433", "0 5 5", "10 0 0" → escalação; texto que não é escalação: null. */
export function parseLineup(raw: string): Lineup | 'repetir' | { error: string } | null {
  const norm = normalize(raw).replace(/[!.]+$/, '');
  if (/^(repetir|repete|repito|mesma|a mesma|igual|mesma escalacao|mesma coisa)$/.test(norm)) return 'repetir';
  let nums: number[] | null = null;
  if (/^\d{3}$/.test(norm)) nums = norm.split('').map(Number);
  else if (/^(e\s*)?\d{1,2}\s*[\s,;/x-]\s*(c\s*)?\d{1,2}\s*[\s,;/x-]\s*(d\s*)?\d{1,2}$/.test(norm)) nums = (norm.match(/\d{1,2}/g) ?? []).map(Number);
  if (!nums || nums.length !== 3) return null;
  if (nums.some((n) => n > PRANCHETA_PLAYERS)) return { error: `Cada faixa vai de 0 a ${PRANCHETA_PLAYERS}.` };
  const sum = nums[0] + nums[1] + nums[2];
  if (sum !== PRANCHETA_PLAYERS) return { error: `A soma deu ${sum}; tem que dar ${PRANCHETA_PLAYERS}.` };
  return nums as Lineup;
}

/** Limite de cada faixa nesta rodada (cansaço da rodada anterior). */
export function capsFor(previous: Lineup | null | undefined): Lineup {
  return (previous ?? [0, 0, 0]).map((n) => (n >= FATIGUE_FROM ? FATIGUE_CAP : PRANCHETA_PLAYERS)) as Lineup;
}

/** Ajusta uma escalação ao cansaço: o excesso da faixa cansada vai para as outras, uma a uma. */
export function fitToCaps(lineup: Lineup, caps: Lineup): Lineup {
  const out = [...lineup] as Lineup;
  let extra = 0;
  for (let i = 0; i < 3; i++) {
    if (out[i] > caps[i]) {
      extra += out[i] - caps[i];
      out[i] = caps[i];
    }
  }
  // Distribui o que sobrou, sempre na faixa livre com menos gente.
  while (extra > 0) {
    const free = [0, 1, 2].filter((i) => out[i] < caps[i]).sort((a, b) => out[a] - out[b] || a - b);
    if (!free.length) break;
    out[free[0]] += 1;
    extra -= 1;
  }
  return out;
}

/** Um confronto: gols de cada lado (1 por faixa ganha). */
export function duel(a: Lineup, b: Lineup): [number, number] {
  let ga = 0;
  let gb = 0;
  for (let i = 0; i < 3; i++) {
    if (a[i] > b[i]) ga += 1;
    else if (b[i] > a[i]) gb += 1;
  }
  return [ga, gb];
}

/** Rodada completa: todos contra todos. */
export function playRound(lineups: Record<string, Lineup>, multiplier = 1): Record<string, PranchetaLine> {
  const jids = Object.keys(lineups);
  const out: Record<string, PranchetaLine> = Object.fromEntries(jids.map((j) => [j, emptyLine()]));
  for (let i = 0; i < jids.length; i++) {
    for (let k = i + 1; k < jids.length; k++) {
      const [a, b] = [jids[i], jids[k]];
      const [ga, gb] = duel(lineups[a], lineups[b]);
      out[a].gf += ga;
      out[a].ga += gb;
      out[b].gf += gb;
      out[b].ga += ga;
      if (ga > gb) {
        out[a].w += 1;
        out[b].l += 1;
        out[a].pts += 3 * multiplier;
      } else if (gb > ga) {
        out[b].w += 1;
        out[a].l += 1;
        out[b].pts += 3 * multiplier;
      } else {
        out[a].d += 1;
        out[b].d += 1;
        out[a].pts += multiplier;
        out[b].pts += multiplier;
      }
    }
  }
  return out;
}

/** Classificação: pontos, saldo de gols, gols marcados. */
export function pranchetaStandings(state: Pick<PranchetaParty, 'players' | 'table'>): Array<{ jid: string; line: PranchetaLine }> {
  return state.players
    .map((p) => ({ jid: p.jid, line: state.table[p.jid] ?? emptyLine() }))
    .sort((a, b) => b.line.pts - a.line.pts || b.line.gf - b.line.ga - (a.line.gf - a.line.ga) || b.line.gf - a.line.gf);
}

const sameSpot = (a: PranchetaLine, b: PranchetaLine) => a.pts === b.pts && a.gf - a.ga === b.gf - b.ga && a.gf === b.gf;

// ------------------------------------------------------------------ partida

export function startPrancheta(state: PranchetaParty, deps: PartyDeps): Outgoing[] {
  state.status = 'PLAYING';
  state.round = -1;
  state.lineups = Object.fromEntries(state.players.map((p) => [p.jid, Array.from({ length: state.totalRounds }, () => null)]));
  state.table = Object.fromEntries(state.players.map((p) => [p.jid, emptyLine()]));
  state.autos = [];
  state.log = [];
  return [
    text(
      `📋 *Prancheta* valendo! ${state.players.length} técnicos, ${state.totalRounds} rodadas, todos contra todos.\n` +
        `A cada rodada, mande no *privado do bot* como divide seus ${PRANCHETA_PLAYERS} jogadores: *esquerda centro direita* (ex.: *4 3 3*).\n` +
        `Mais jogadores numa faixa = 1 gol nela. Vitória 3, empate 1. Faixa com ${FATIGUE_FROM}+ cansa (máximo ${FATIGUE_CAP} na rodada seguinte). A última rodada vale o dobro.\n` +
        'Dúvida? *me explique sexta*.',
    ),
    ...openPranchetaRound(state, deps),
  ];
}

/** Limites desta rodada para o técnico (cansaço). */
const capsOf = (state: PranchetaParty, jid: string) => capsFor(state.round > 0 ? state.lineups[jid]?.[state.round - 1] : null);

function fatigueNote(caps: Lineup): string {
  const tired = [0, 1, 2].filter((i) => caps[i] < PRANCHETA_PLAYERS).map((i) => LANES[i]);
  return tired.length ? `Cansaço: no máximo ${FATIGUE_CAP} na ${tired.join(' e na ')}.` : '';
}

/** O que a pessoa recebe no privado. */
export function pranchetaCard(state: PranchetaParty, jid: string): string | null {
  if (state.status !== 'PLAYING' || state.round < 0 || !(jid in state.lineups)) return null;
  const head = `📋 *Prancheta* · rodada ${state.round + 1}/${state.totalRounds}${isDecision(state) ? ' · *DECISÃO (vale o dobro)*' : ''}`;
  const mine = state.lineups[jid][state.round];
  const last = state.round > 0 ? state.lineups[jid][state.round - 1] : null;
  const caps = capsOf(state, jid);
  const lines = [
    head,
    '',
    mine
      ? `Sua escalação: *${showLineup(mine)}* (esquerda ${mine[0]}, centro ${mine[1]}, direita ${mine[2]}). Pode trocar mandando outra até o fim do prazo.`
      : `Mande aqui 3 números: *esquerda centro direita*, somando ${PRANCHETA_PLAYERS}. Ex.: *4 3 3*, *2 6 2*, *5 0 5*. ${PARTY_CONFIG.prancheta.seconds}s.`,
    fatigueNote(caps),
    last && !mine ? `Na rodada passada você foi de *${showLineup(last)}*. Mande *repetir* para ir de novo${caps.some((c) => c < PRANCHETA_PLAYERS) ? ' (ajustada ao cansaço)' : ''}.` : '',
  ];
  return lines.filter((l, i) => l || i === 1).join('\n');
}

export function openPranchetaRound(state: PranchetaParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.closed = false;
  state.warned = [];
  const tired = state.players
    .map((p) => ({ p, caps: capsOf(state, p.jid) }))
    .filter((x) => x.caps.some((c) => c < PRANCHETA_PLAYERS))
    .map((x) => `${nameOf(state, x.p.jid)} (${[0, 1, 2].filter((i) => x.caps[i] < PRANCHETA_PLAYERS).map((i) => LANES[i]).join(' e ')})`);
  const caption = [
    `📋 *Rodada ${state.round + 1}/${state.totalRounds}*${isDecision(state) ? ' · *DECISÃO: pontos em dobro!*' : ''}`,
    `Mande a escalação no *privado do bot*: *esquerda centro direita* (soma ${PRANCHETA_PLAYERS}). ${PARTY_CONFIG.prancheta.seconds}s.`,
    tired.length ? `😮‍💨 Cansados (máximo ${FATIGUE_CAP} na faixa): ${tired.join(', ')}.` : '',
  ].filter(Boolean);
  return [
    { type: 'image', image: { kind: 'pranchetaBoard', phase: 'rodada', state: structuredClone(state) }, caption: caption.join('\n') },
    ...state.players.map((p): Outgoing => ({ type: 'dm', to: p.jid, name: p.name, text: pranchetaCard(state, p.jid)! })),
    schedule(state, PARTY_CONFIG.prancheta.seconds, deps.now.getTime(), 'pr'),
  ];
}

const CARD_WORDS = ['oi', 'ola', 'oi bot', 'carta', 'prancheta', 'escalacao', 'minha escalacao', 'ajuda', 'como funciona'];

/**
 * Mensagem no privado de quem está numa partida. `changed`: salvar; `all`:
 * todos já mandaram (o grupo avança já).
 */
export function pranchetaPrivate(state: PranchetaParty, jid: string, raw: string): { reply: string; changed: boolean; all: boolean } {
  const card = pranchetaCard(state, jid) ?? 'Você não está nesta partida.';
  const same = { reply: card, changed: false, all: false };
  const norm = normalize(raw);
  if (!norm || CARD_WORDS.includes(norm) || state.closed || state.intermission || state.status !== 'PLAYING' || !(jid in state.lineups)) return same;
  const parsed = parseLineup(raw);
  if (!parsed) return { reply: `Não entendi. ${card}`, changed: false, all: false };
  if (typeof parsed === 'object' && 'error' in parsed) return { reply: `❌ ${parsed.error} Ex.: *4 3 3*.`, changed: false, all: false };
  const caps = capsOf(state, jid);
  let lineup: Lineup;
  if (parsed === 'repetir') {
    const last = state.round > 0 ? state.lineups[jid][state.round - 1] : null;
    if (!last) return { reply: `Ainda não tem escalação para repetir. Mande 3 números: ex.: *${DEFAULT_LINEUP.join(' ')}*.`, changed: false, all: false };
    lineup = fitToCaps(last, caps);
  } else {
    const over = [0, 1, 2].filter((i) => parsed[i] > caps[i]);
    if (over.length) {
      return { reply: `😮‍💨 Cansaço: na rodada passada você pôs ${FATIGUE_FROM}+ na ${over.map((i) => LANES[i]).join(' e na ')}. Agora vai no máximo ${FATIGUE_CAP} lá. Mande outra.`, changed: false, all: false };
    }
    lineup = parsed;
  }
  const before = state.lineups[jid][state.round];
  state.lineups[jid][state.round] = lineup;
  const player = state.players.find((p) => p.jid === jid);
  if (player) player.missed = 0;
  const all = activePlayers(state).every((p) => state.lineups[p.jid]?.[state.round]);
  const tag = before ? `🔁 Trocou: *${showLineup(lineup)}*` : `✅ Escalação anotada: *${showLineup(lineup)}*`;
  return { reply: `${tag} (esquerda ${lineup[0]}, centro ${lineup[1]}, direita ${lineup[2]}). O resultado sai no grupo.`, changed: true, all };
}

/** No grupo: escalação aqui todo mundo vê. Avisa uma vez; "prancheta"/"carta" manda o cartão no privado. */
export function pranchetaAnswer(state: PranchetaParty, player: PartyPlayer, msg: IncomingMessage, _deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  if (state.closed || state.round < 0 || state.intermission) return [];
  const norm = normalize(msg.text);
  if (['carta', 'prancheta', 'minha escalacao'].includes(norm)) {
    return save([react(msg, '📩'), { type: 'dm', to: player.jid, name: player.name, text: pranchetaCard(state, player.jid)! }]);
  }
  const parsed = parseLineup(msg.text);
  if (parsed && parsed !== 'repetir' && !('error' in (parsed as object))) {
    return warnOnce(state, player.jid, `*${firstName(player.name)}*, a escalação é no *privado do bot* (aqui o grupo inteiro vê!). Lá ela vale.`, save);
  }
  return [];
}

export function pranchetaTimeout(state: PranchetaParty, deps: PartyDeps): Outgoing[] {
  return closePranchetaRound(state, deps, '⏱️ Apito!');
}

export function skipPrancheta(state: PranchetaParty, deps: PartyDeps): Outgoing[] {
  return closePranchetaRound(state, deps, 'Rodada encerrada pelo anfitrião.');
}

export function closePranchetaRound(state: PranchetaParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed || state.round < 0) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  const r = state.round;
  // Quem não mandou repete a anterior (ou a padrão), ajustada ao cansaço.
  const autos: string[] = [];
  for (const p of state.players) {
    if (state.lineups[p.jid][r]) continue;
    autos.push(p.jid);
    if (p.missed < 99) p.missed += 1;
    const prev = r > 0 ? state.lineups[p.jid][r - 1] : null;
    state.lineups[p.jid][r] = fitToCaps(prev ?? DEFAULT_LINEUP, capsOf(state, p.jid));
  }
  state.autos[r] = autos;
  const lineups = Object.fromEntries(state.players.map((p) => [p.jid, state.lineups[p.jid][r]!]));
  const result = playRound(lineups, isDecision(state) ? 2 : 1);
  state.log[r] = result;
  for (const p of state.players) {
    const t = (state.table[p.jid] ??= emptyLine());
    const x = result[p.jid];
    t.pts += x.pts;
    t.w += x.w;
    t.d += x.d;
    t.l += x.l;
    t.gf += x.gf;
    t.ga += x.ga;
    p.score = t.pts;
    if (x.pts > 0) p.lastHitAt = deps.now.getTime();
  }
  const reveal: Outgoing = { type: 'image', image: { kind: 'pranchetaBoard', phase: 'revelacao', state: structuredClone(state) }, caption: `${reason} ${roundStory(state, r)}` };
  if (r >= state.totalRounds - 1) return [reveal, ...finishPrancheta(state, '')];
  return [reveal, ...pauseBeforeNext(state, deps)];
}

/** Narração da rodada: escalações, quem foi melhor e o que o grupo jogou. */
export function roundStory(state: PranchetaParty, r: number): string {
  const res = state.log[r];
  const lineupOf = (jid: string) => state.lineups[jid][r]!;
  const order = [...state.players].sort((a, b) => res[b.jid].pts - res[a.jid].pts || res[b.jid].gf - res[b.jid].ga - (res[a.jid].gf - res[a.jid].ga));
  const lines = order.map((p) => {
    const x = res[p.jid];
    const auto = state.autos[r]?.includes(p.jid) ? ' (não mandou: repetiu)' : '';
    return `• *${nameOf(state, p.jid)}* ${showLineup(lineupOf(p.jid))}${auto}: ${x.w}V ${x.d}E ${x.l}D, gols ${x.gf}:${x.ga}, +${x.pts}`;
  });
  const extras: string[] = [];
  const n = state.players.length;
  const perfect = state.players.filter((p) => n >= 3 && res[p.jid].w === n - 1);
  if (perfect.length) extras.push(`🎯 Leitura perfeita: ${perfect.map((p) => `*${nameOf(state, p.jid)}*`).join(' e ')} venceu todos os confrontos.`);
  const shapes = new Map<string, string[]>();
  for (const p of state.players) {
    const key = showLineup(lineupOf(p.jid));
    shapes.set(key, [...(shapes.get(key) ?? []), nameOf(state, p.jid)]);
  }
  const popular = [...shapes.entries()].filter(([, who]) => who.length >= 2).sort((a, b) => b[1].length - a[1].length)[0];
  if (popular) extras.push(`📊 Escalação da moda: *${popular[0]}* (${popular[1].join(', ')}).`);
  const stack = state.players.filter((p) => Math.max(...lineupOf(p.jid)) >= FATIGUE_FROM);
  if (stack.length && r < state.totalRounds - 1) {
    extras.push(`😮‍💨 Cansam na próxima: ${stack.map((p) => `${nameOf(state, p.jid)} (${LANES[lineupOf(p.jid).indexOf(Math.max(...lineupOf(p.jid)))]})`).join(', ')}.`);
  }
  const head = isDecision(state, r) ? 'Rodada decisiva (pontos em dobro):' : `Rodada ${r + 1}:`;
  return [head, ...lines, ...extras].join('\n');
}

export function finishPrancheta(state: PranchetaParty, reason: string): Outgoing[] {
  state.status = 'FINISHED';
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  state.intermission = false;
  const table = pranchetaStandings(state);
  const top = table[0];
  const played = state.log.length > 0;
  const winners = played && top && top.line.pts > 0 ? table.filter((x) => sameSpot(x.line, top.line)).map((x) => x.jid) : [];
  state.winners = winners;
  for (const p of state.players) p.score = state.table[p.jid]?.pts ?? 0;
  pendingResults.set(
    state,
    state.players.map((p) => ({ player: { jid: p.jid, name: p.name }, result: winners.includes(p.jid) ? (winners.length > 1 ? 'draw' : 'win') : 'loss' })),
  );
  const headline = !winners.length
    ? 'Ninguém pontuou desta vez.'
    : winners.length > 1
      ? `🏆 Empate no topo: ${winners.map((j) => `*${nameOf(state, j)}*`).join(' e ')}.`
      : `🏆 *${nameOf(state, winners[0])}* venceu a Prancheta!`;
  const lines = table.map((x, i) => `${i + 1}º ${nameOf(state, x.jid)} — ${x.line.pts} pts (${x.line.w}V ${x.line.d}E ${x.line.l}D, saldo ${signed(x.line.gf - x.line.ga)})`);
  return [
    {
      type: 'image',
      image: { kind: 'pranchetaBoard', phase: 'final', state: structuredClone(state) },
      caption: [reason, headline, lines.join('\n'), 'Mande *abrir prancheta* para jogar de novo.'].filter(Boolean).join('\n\n'),
    },
  ];
}

export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
export { LANE_SHORT };
