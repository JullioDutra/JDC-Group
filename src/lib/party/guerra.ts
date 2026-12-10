import { getMode, metricValue, type GameMode } from '../game/modes';
import { CLUBS, G12, LEAGUES, NATIONS, drawDistinct, getTeam, isFromNation, type LeagueId, type Team } from '../game/teams';
import { firstName, formatNumber, looksLikePlayerName, normalize } from '../game/text';
import type { GuerraParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import { PICK_TRIES, clubVerdict, playContext } from '../game/validate';
import { PARTY_CONFIG, PartyDeps, Save, activePlayers, award, finishByScore, pauseBeforeNext, react, schedule, shuffle, text } from './common';
import { CLASSICOS, RESULT_LINES, THEME_CALLS, type Classico } from './content/guerra';

/**
 * Guerra de Clubes (rodadas 19 e 20): cada um recebe um clube sorteado, que é
 * dele até o fim. A cada rodada sai um tema da Escalação (Raiz, Artilheiros...):
 * cada um manda 1 jogador que passou pelo SEU clube. O melhor valor do tema
 * leva a rodada. Melhor de 5; acaba antes se o líder não puder ser alcançado.
 *
 * Variantes (rodada 20):
 * - Guerra de Seleções: cada um recebe uma seleção; vale jogador daquele país.
 * - Clássicos: os clubes saem em pares de rivais (Fla-Flu, Gre-Nal...).
 */

/** Temas gerais: os de clube da Escalação com número da base (Vitrine Atual fica de fora: depende do valor de 2026). */
export const GUERRA_THEMES = [
  'raiz', 'artilheiros', 'incansaveis', 'gigantes', 'baixinhos', 'joias', 'rodados', 'garcons', 'milionarios', 'papa-titulos',
  'convocados', 'matadores', 'mundialistas', 'copa', 'casca-grossa', 'rei-da-falta', 'decisivo', 'dono-da-marca',
];
const REGION_THEMES: Record<LeagueId, string[]> = {
  br: ['brasileirao', 'libertadores'],
  arg: ['libertadores'],
  eng: ['champions'],
  esp: ['champions'],
  ita: ['champions'],
  ger: ['champions'],
  fra: ['champions'],
};
/** Guerra de Seleções: os gerais e a Champions (vale para qualquer país). */
const NATION_THEMES = [...GUERRA_THEMES, 'champions'];

export const GUERRA_RULES = [
  'Cada um recebe um clube sorteado, que é seu até o fim da partida.',
  'A cada rodada sai um tema (Raiz, Artilheiros, Gigantes...). Mande 1 jogador que passou pelo SEU clube, de qualquer época.',
  `O melhor valor do tema leva a rodada (empate: os dois levam). ${PICK_TRIES} tentativas por rodada; o mesmo jogador não vale duas vezes para você.`,
  'Melhor de 5: vence quem levar mais rodadas. Com liga: *abrir guerra de clubes brasileirão*, *premier*, *la liga*...',
  'Variantes: *abrir guerra de seleções* (uma seleção para cada um) e *abrir guerra de clubes clássicos* (os clubes saem em pares de rivais).',
];

/** Mata-Mata: rodadas no máximo (sai 1 por rodada: com 8 pessoas, 7 rodadas bastam; sobra folga). */
export const MATA_MAX_ROUNDS = 12;
export const MATA_MIN_PLAYERS = 3;

export function newGuerra(
  league: LeagueId | null = null,
  scope: 'club' | 'nation' = 'club',
  classico = false,
  mata = false,
): Pick<GuerraParty, 'game' | 'league' | 'clubs' | 'themes' | 'round' | 'totalRounds' | 'picks' | 'tries' | 'winners' | 'closed' | 'scope' | 'classico' | 'mata' | 'fora'> {
  return {
    game: 'guerra', league: scope === 'nation' ? null : league, clubs: {}, themes: [], round: -1, totalRounds: mata ? MATA_MAX_ROUNDS : PARTY_CONFIG.guerra.rounds!,
    picks: {}, tries: {}, winners: [], closed: false, scope, classico: scope === 'club' && classico && !mata,
    ...(mata ? { mata: true, fora: [] } : {}),
  };
}

export const isNationWar = (state: Pick<GuerraParty, 'scope'>) => state.scope === 'nation';
export const isMata = (state: Pick<GuerraParty, 'mata'>) => Boolean(state.mata);

/** Rodada em que a pessoa saiu do Mata-Mata (-1: ainda está viva). */
export function outRound(state: Pick<GuerraParty, 'fora'>, jid: string): number {
  return (state.fora ?? []).findIndex((r) => r?.includes(jid));
}

export function alivePlayers(state: GuerraParty): PartyPlayer[] {
  return state.players.filter((p) => outRound(state, p.jid) < 0);
}

/** Nome da variante (legendas, imagem e "jogar de novo"). */
export function guerraTitle(state: Pick<GuerraParty, 'scope' | 'classico' | 'mata'>): string {
  if (isMata(state)) return isNationWar(state) ? 'Mata-Mata de Seleções' : 'Mata-Mata de Clubes';
  return isNationWar(state) ? 'Guerra de Seleções' : state.classico ? 'Guerra de Clássicos' : 'Guerra de Clubes';
}

export function guerraAgain(state: Pick<GuerraParty, 'scope' | 'classico' | 'league' | 'mata'>): string {
  const words: Record<LeagueId, string> = { br: 'brasileirão', eng: 'premier', esp: 'la liga', ita: 'italiano', ger: 'alemão', fra: 'francês', arg: 'argentino' };
  const league = state.league ? ` ${words[state.league]}` : '';
  if (isMata(state)) return isNationWar(state) ? 'abrir mata-mata de seleções' : `abrir mata-mata${league}`;
  if (isNationWar(state)) return 'abrir guerra de seleções';
  return `abrir guerra de clubes${state.classico ? ' clássicos' : ''}${league}`;
}

export const MATA_RULES = [
  'Cada um recebe um clube sorteado, que é seu até o fim da partida.',
  'A cada rodada sai um tema (Casca-Grossa, Artilheiros, Gigantes...). Mande 1 jogador que passou pelo SEU clube, de qualquer época.',
  `Sai UM por rodada: o PIOR valor. Empate no pior: sai quem mandou por último. ${PICK_TRIES} tentativas por rodada; quem errou todas ou não mandou é o pior (se forem vários, sai um sorteado).`,
  'Vence o último de pé. Com liga: *abrir mata-mata brasileirão*, *premier*... Seleções: *abrir mata-mata de seleções*.',
];

/** "do Flamengo" / "da seleção do Brasil": o que cada um defende. */
const sideOf = (state: GuerraParty, team: Team) => (isNationWar(state) ? `da seleção ${team.name}` : `do ${team.name}`);

/**
 * Clubes do sorteio: os gigantes, ou os gigantes e médios da liga (os pequenos
 * só se faltar clube). No Brasileirão, só o G12, para ninguém pegar clube
 * muito mais fraco que o do outro (as partidas vão até 8 pessoas).
 */
export function guerraClubPool(league: LeagueId | null, players: number): Team[] {
  if (!league) return CLUBS.filter((t) => t.tier === 1);
  const [big, mid, small] = LEAGUES[league].tiers;
  const ids =
    league === 'br' && G12.length >= players ? G12 : big.length + mid.length >= players ? [...big, ...mid] : [...big, ...mid, ...small];
  return ids.map((id) => getTeam(id)).filter((t): t is Team => Boolean(t));
}

/** Seleções da Guerra de Seleções: as 13 grandes (quase todos os temas têm jogador conhecido). */
export function guerraNationPool(): Team[] {
  return NATIONS.filter((t) => t.tier === 1);
}

const leagueOf = (id: string): LeagueId | undefined =>
  (Object.keys(LEAGUES) as LeagueId[]).find((lg) => LEAGUES[lg].tiers.some((tier) => tier.includes(id)));

/** Clássicos do sorteio: com liga, todos os da liga (no Brasileirão, só os do G12); sem liga, os de clubes grandes e médios. */
export function guerraClassicoPool(league: LeagueId | null): Classico[] {
  return CLASSICOS.filter((c) => {
    const teams = c.clubs.map((id) => getTeam(id));
    if (teams.some((t) => !t)) return false;
    if (league === 'br') return c.clubs.every((id) => G12.includes(id));
    if (league) return c.clubs.every((id) => leagueOf(id) === league);
    return teams.every((t) => t!.tier <= 2);
  });
}

export function guerraThemePool(league: LeagueId | null, scope: 'club' | 'nation' = 'club'): string[] {
  if (scope === 'nation') return [...NATION_THEMES];
  return [...GUERRA_THEMES, ...(league ? REGION_THEMES[league] : [])];
}

export const guerraMode = (state: GuerraParty, round = state.round): GameMode => getMode(state.themes[round])!;
export const clubOf = (state: GuerraParty, jid: string): Team | undefined => getTeam(state.clubs[jid]);

/** "1971" vira "estreia em 1971"; o resto, número e unidade ("312 gols"). */
export function guerraValue(mode: GameMode, value: number | null): string {
  if (value === null) return 'sem valor';
  if (mode.metric === 'debutYear') return `estreia em ${value}`;
  return `${formatNumber(value)} ${mode.unit}`;
}

export function guerraRuleLine(mode: GameMode, mata = false): string {
  const what = mode.tagline.split(' · ')[0];
  if (mata) return `${what}: ${mode.direction === 'high' ? 'o MENOR número' : 'o MAIOR número'} é eliminado.`;
  return `${what}: ${mode.direction === 'high' ? 'o MAIOR número' : 'o MENOR número'} leva a rodada.`;
}

/** Sorteia uma frase da narração. */
const pick = <T>(list: readonly T[], rng: () => number): T => list[Math.floor(rng() * list.length) % list.length];

/** Clássicos: pares de rivais, um par para cada 2 pessoas (com número ímpar, o último fica sem o rival). */
function drawClassicos(state: GuerraParty, rng: () => number): Team[] {
  const pairs = shuffle(guerraClassicoPool(state.league), rng);
  const used = new Set<string>();
  const order = shuffle(state.players.map((p) => p.jid), rng);
  const teams: Team[] = [];
  state.classicos = [];
  for (const c of pairs) {
    if (teams.length >= order.length) break;
    if (c.clubs.some((id) => used.has(id))) continue;
    c.clubs.forEach((id) => used.add(id));
    const sides = shuffle([...c.clubs], rng).map((id) => getTeam(id)!);
    const jids = order.slice(teams.length, teams.length + 2);
    state.classicos.push({ name: c.name, jids });
    teams.push(...sides.slice(0, jids.length));
  }
  // Liga com poucos clássicos: quem sobrar recebe um clube da liga, sem rival.
  const spare = shuffle(guerraClubPool(state.league, order.length), rng).filter((t) => !used.has(t.id));
  while (teams.length < order.length && spare.length) {
    const team = spare.shift()!;
    used.add(team.id);
    state.classicos.push({ name: '', jids: [order[teams.length]] });
    teams.push(team);
  }
  // A ordem dos jogadores segue a dos clássicos (cada par lado a lado).
  state.players = order.slice(0, teams.length).map((jid) => state.players.find((p) => p.jid === jid)!);
  return teams;
}

export function startGuerra(state: GuerraParty, deps: PartyDeps): Outgoing[] {
  const teams = isNationWar(state)
    ? drawDistinct(guerraNationPool(), state.players.length, deps.rng)
    : state.classico
      ? drawClassicos(state, deps.rng)
      : drawDistinct(guerraClubPool(state.league, state.players.length), state.players.length, deps.rng);
  state.players = state.players.slice(0, teams.length);
  state.players.forEach((p, i) => {
    state.clubs[p.jid] = teams[i].id;
    state.picks[p.jid] = Array.from({ length: state.totalRounds }, () => null);
  });
  state.themes = shuffle(guerraThemePool(state.league, state.scope ?? 'club'), deps.rng).slice(0, isMata(state) ? MATA_MAX_ROUNDS : state.totalRounds);
  if (isMata(state)) state.fora = [];
  state.totalRounds = state.themes.length;
  state.status = 'PLAYING';
  state.round = -1;
  const line = (jid: string) => `*${firstName(state.players.find((p) => p.jid === jid)!.name)}* (${clubOf(state, jid)!.name})`;
  const list = state.classico
    ? (state.classicos ?? []).map((c) => (c.jids.length > 1 ? `• *${c.name}*: ${c.jids.map(line).join(' x ')}` : `• ${line(c.jids[0])}, sem o rival desta vez`)).join('\n')
    : state.players.map((p) => `• *${firstName(p.name)}*: ${clubOf(state, p.jid)!.name}`).join('\n');
  const what = isNationWar(state) ? 'As seleções foram sorteadas' : state.classico ? 'Os clássicos foram sorteados' : 'Os clubes foram sorteados';
  return [
    {
      type: 'image',
      image: { kind: 'guerraBoard', phase: 'sorteio', state: structuredClone(state) },
      caption: isMata(state)
        ? `💀 *${guerraTitle(state)}* valendo! ${what}:\n${list}\n\nA cada rodada, o PIOR valor sai. Vence o último de pé.`
        : `⚔️ *${guerraTitle(state)}* valendo! ${what}:\n${list}\n\nMelhor de ${state.totalRounds}: quem levar mais rodadas vence.`,
    },
    ...openGuerraRound(state, deps),
  ];
}

export function openGuerraRound(state: GuerraParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.closed = false;
  state.warned = [];
  const mode = guerraMode(state);
  const seconds = PARTY_CONFIG.guerra.seconds;
  return [
    {
      type: 'image',
      image: { kind: 'guerraBoard', phase: 'rodada', state: structuredClone(state) },
      caption:
        (isMata(state)
          ? `💀 *Rodada ${state.round + 1}* · *${mode.name}* · ${alivePlayers(state).length} de pé\n${guerraRuleLine(mode, true)}\n`
          : `⚔️ *Rodada ${state.round + 1}/${state.totalRounds}* · *${mode.name}*\n${guerraRuleLine(mode)}\n`) +
        `${THEME_CALLS[mode.id] ? `${THEME_CALLS[mode.id]}\n` : ''}` +
        `${isNationWar(state) ? 'Mande 1 jogador da SUA seleção.' : 'Mande 1 jogador que passou pelo SEU clube.'} ${seconds}s.`,
    },
    schedule(state, seconds, deps.now.getTime(), 'gc'),
  ];
}

export async function guerraAnswer(state: GuerraParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> {
  if (state.closed || state.round < 0) return [];
  if (isMata(state) && outRound(state, player.jid) >= 0) return []; // eliminado só assiste
  const picks = state.picks[player.jid];
  if (!picks || picks[state.round] !== null) return [];
  if (!looksLikePlayerName(msg.text)) return [];
  const mode = guerraMode(state);
  const team = clubOf(state, player.jid)!;
  const who = firstName(player.name);

  /** Escolha errada gasta 1 das 3 tentativas; na 3ª, fica sem valor na rodada. */
  const wrong = async (reason: string): Promise<Outgoing[]> => {
    const k = `${state.round}:${player.jid}`;
    state.tries[k] = (state.tries[k] ?? 0) + 1;
    if (state.tries[k] < PICK_TRIES) return save([text(`❌ *${who}*: ${reason} Tentativa ${state.tries[k]}/${PICK_TRIES}. Manda outro ${sideOf(state, team)}.`)]);
    picks[state.round] = { name: 'Sem acerto', key: `erros-${player.jid}-${state.round}`, value: null, at: deps.now.getTime() };
    player.missed = 0;
    const out: Outgoing[] = [text(`❌ *${who}*: ${reason}\n🚫 *${who}* errou ${PICK_TRIES} vezes e fica sem valor nesta rodada.`)];
    return save(allAnswered(state) ? [...out, ...closeGuerraRound(state, deps, 'Todos jogaram.')] : out);
  };

  let profile;
  try {
    profile = await deps.lookup(msg.text.trim(), playContext(null, { kind: isNationWar(state) ? 'country' : 'club', teamId: team.id }, mode.metric));
  } catch (error) {
    console.error('lookup failed', error);
    return [text(`*${who}*, a consulta falhou. Manda o nome de novo.`)];
  }
  if (!profile) return wrong(`não achei "${msg.text.trim()}".`);
  const key = normalize(profile.name);
  if (picks.some((p, i) => i !== state.round && p?.key === key)) return wrong(`você já usou *${profile.name}* nesta partida.`);
  if (isNationWar(state)) {
    // Seleção: vale a nacionalidade da ficha. Sem nacionalidade, não é culpa de quem jogou.
    if (!profile.nationality) return [text(`❌ *${who}*: não achei a nacionalidade de *${profile.name}*. Manda outro (não gasta tentativa).`)];
    if (!isFromNation(team, profile.nationality)) return wrong(`*${profile.name}* não é da seleção *${team.name}* (é de ${profile.nationality}).`);
  } else {
    const club = clubVerdict(profile, team);
    if (club) {
      // Falta de dado não é culpa de quem jogou: não gasta tentativa.
      if (club.kind === 'data') return [text(`❌ *${who}*: ${club.reason} Manda outro.`)];
      return wrong(club.reason);
    }
  }
  const value = metricValue(profile, mode.metric, deps.now);
  if (value === null) return [text(`❌ *${who}*: não tenho um dado confiável de ${mode.tagline.split(' · ')[0].toLowerCase()} para *${profile.name}*. Manda outro.`)];
  picks[state.round] = { name: profile.name, key, value, at: deps.now.getTime() };
  player.missed = 0;
  if (!allAnswered(state)) return save([react(msg, '✅')]);
  return save([react(msg, '✅'), ...closeGuerraRound(state, deps, 'Todos jogaram.')]);
}

function allAnswered(state: GuerraParty): boolean {
  const inRound = isMata(state) ? alivePlayers(state) : activePlayers(state);
  return inRound.every((p) => state.picks[p.jid]?.[state.round] !== null);
}

/** Quem levou a rodada: o melhor valor do tema (empate: todos os empatados). */
export function roundWinners(state: GuerraParty, round = state.round): string[] {
  const mode = guerraMode(state, round);
  const valid = state.players
    .map((p) => ({ jid: p.jid, value: state.picks[p.jid]?.[round]?.value ?? null }))
    .filter((x): x is { jid: string; value: number } => x.value !== null);
  if (!valid.length) return [];
  const best = mode.direction === 'high' ? Math.max(...valid.map((v) => v.value)) : Math.min(...valid.map((v) => v.value));
  return valid.filter((v) => v.value === best).map((v) => v.jid);
}

/** O líder não pode mais ser alcançado nas rodadas que faltam? */
export function guerraDecided(state: GuerraParty): boolean {
  const left = state.totalRounds - (state.round + 1);
  const scores = [...state.players].map((p) => p.score).sort((a, b) => b - a);
  return scores.length > 1 && scores[0] - scores[1] > left;
}

/** Diferença do melhor para o segundo: atropelo, por um triz ou normal. */
export function marginOf(metric: string, best: number, second: number): 'atropelo' | 'triz' | 'normal' {
  const diff = Math.abs(best - second);
  const fixed: Record<string, [number, number]> = { debutYear: [15, 1], age: [6, 1], heightCm: [15, 2], clubsCount: [6, 1], worldCupsPlayed: [3, 0] };
  if (fixed[metric]) {
    const [big, close] = fixed[metric];
    return diff >= big ? 'atropelo' : diff <= close ? 'triz' : 'normal';
  }
  if (diff >= 3 && diff >= Math.max(1, Math.abs(second)) * 0.5) return 'atropelo';
  return diff <= Math.max(1, Math.round(Math.abs(best) * 0.03)) ? 'triz' : 'normal';
}

/** Frase da revelação: atropelo, por um triz, empate, só um acertou ou rodada em branco. */
export function narrate(state: GuerraParty, winners: string[], rng: () => number): string {
  const mode = guerraMode(state);
  const values = state.players
    .map((p) => state.picks[p.jid]?.[state.round]?.value ?? null)
    .filter((v): v is number => v !== null)
    .sort((a, b) => (mode.direction === 'high' ? b - a : a - b));
  const w = winners.map((jid) => firstName(state.players.find((p) => p.jid === jid)!.name)).join(' e ');
  const list: readonly string[] = !winners.length
    ? RESULT_LINES.ninguem
    : winners.length > 1
      ? RESULT_LINES.empate
      : values.length < 2
        ? RESULT_LINES.solo
        : RESULT_LINES[marginOf(mode.metric, values[0], values[1])];
  return list.length ? pick(list, rng).replaceAll('{w}', w) : '';
}

/** Match point (o líder fecha a guerra se levar a próxima) ou aviso de última rodada. */
export function matchPoint(state: GuerraParty, rng: () => number): string | null {
  const left = state.totalRounds - (state.round + 1);
  if (left < 1) return null;
  const ranked = [...state.players].sort((a, b) => b.score - a.score);
  const [first, second] = ranked;
  if (first && second && first.score > second.score && first.score - second.score >= left - 1) {
    return pick(RESULT_LINES.matchPoint, rng).replaceAll('{w}', firstName(first.name));
  }
  return left === 1 ? pick(RESULT_LINES.ultima, rng) : null;
}

export function closeGuerraRound(state: GuerraParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  for (const p of state.players) {
    if (isMata(state) && outRound(state, p.jid) >= 0) continue;
    const picks = state.picks[p.jid];
    if (picks && picks[state.round] === null) {
      picks[state.round] = { name: 'Sem resposta', key: `none-${p.jid}-${state.round}`, value: null };
      p.missed += 1;
    }
  }
  if (isMata(state)) return closeMataRound(state, deps, reason);
  const mode = guerraMode(state);
  const winners = roundWinners(state);
  state.winners[state.round] = winners;
  for (const jid of winners) award(state.players.find((p) => p.jid === jid)!, 1, deps.now.getTime());
  const nameOf = (jid: string) => firstName(state.players.find((p) => p.jid === jid)!.name);
  const headline = winners.length
    ? `Rodada ${state.round + 1} (${mode.name}): ${winners
        .map((jid) => `*${nameOf(jid)}* (${clubOf(state, jid)!.name}) com *${state.picks[jid][state.round]!.name}*, ${guerraValue(mode, state.picks[jid][state.round]!.value)}`)
        .join(' e ')}`
    : `Rodada ${state.round + 1}: ninguém pontuou.`;
  const last = state.round >= state.totalRounds - 1;
  const decided = last || guerraDecided(state);
  // Uma mensagem só: resultado, frase curta e (se houver) o match point.
  const flavor = narrate(state, winners, deps.rng);
  const tension = decided ? null : matchPoint(state, deps.rng);
  const reveal: Outgoing = {
    type: 'image',
    image: { kind: 'guerraBoard', phase: 'revelacao', state: structuredClone(state) },
    caption: `${reason} ${headline}${headline.endsWith('.') ? '' : '.'}${flavor ? ` ${flavor}` : ''}${tension ? `\n${tension}` : ''}`,
  };
  if (decided) {
    const early = last ? '' : `Decidido antes do fim: ninguém alcança mais o líder.`;
    return [reveal, ...finishGuerra(state, early)];
  }
  return [reveal, ...pauseBeforeNext(state, deps)];
}

/** Por que a pessoa saiu: pior valor, empate no pior (mandou por último) ou sem resposta (sorteio). */
export type MataWhy = 'pior' | 'ultimo' | 'sorteio' | 'sem-valor';

/**
 * Quem sai na rodada do Mata-Mata: sempre UM (com 2 ou mais vivos).
 * Sem valor é pior que qualquer valor; entre vários sem valor, sorteio.
 * Empate no pior valor: sai quem mandou por último (sem hora: sorteio).
 */
export function mataCut(state: GuerraParty, round = state.round, rng: () => number = Math.random): { jid: string; why: MataWhy } | null {
  const mode = guerraMode(state, round);
  const alive = state.players.filter((p) => {
    const out = outRound(state, p.jid);
    return out < 0 || out >= round;
  });
  if (alive.length < 2) return null;
  const pickOf = (jid: string) => state.picks[jid]?.[round] ?? null;
  const val = (jid: string) => pickOf(jid)?.value ?? null;
  const draw = (jids: string[]) => jids[Math.min(jids.length - 1, Math.floor(rng() * jids.length))];
  const blanks = alive.filter((p) => val(p.jid) === null).map((p) => p.jid);
  if (blanks.length) return blanks.length === 1 ? { jid: blanks[0], why: 'sem-valor' } : { jid: draw(blanks), why: 'sorteio' };
  const values = alive.map((p) => val(p.jid)!);
  const worst = mode.direction === 'high' ? Math.min(...values) : Math.max(...values);
  const tied = alive.filter((p) => val(p.jid) === worst).map((p) => p.jid);
  if (tied.length === 1) return { jid: tied[0], why: 'pior' };
  const times = tied.map((jid) => pickOf(jid)?.at);
  if (times.every((t): t is number => typeof t === 'number')) {
    const latest = Math.max(...times);
    const last = tied.filter((_, i) => times[i] === latest);
    if (last.length === 1) return { jid: last[0], why: 'ultimo' };
    return { jid: draw(last), why: 'sorteio' };
  }
  return { jid: draw(tied), why: 'sorteio' };
}

/** Quem sai na rodada (lista de 0 ou 1 jid; mantém o formato antigo de "fora"). */
export function mataLosers(state: GuerraParty, round = state.round, rng?: () => number): string[] {
  const cut = mataCut(state, round, rng);
  return cut ? [cut.jid] : [];
}

function closeMataRound(state: GuerraParty, deps: PartyDeps, reason: string): Outgoing[] {
  const mode = guerraMode(state);
  const alive = alivePlayers(state);
  const cut = mataCut(state, state.round, deps.rng);
  const losers = cut ? [cut.jid] : [];
  state.fora = state.fora ?? [];
  state.fora[state.round] = losers;
  const survivors = alive.filter((p) => !losers.includes(p.jid));
  state.winners[state.round] = survivors.map((p) => p.jid);
  // Pontos = rodadas sobrevividas: quem sai depois fica na frente no placar final.
  for (const p of survivors) award(p, 1, deps.now.getTime());
  const nameOf = (jid: string) => firstName(state.players.find((p) => p.jid === jid)!.name);
  const pickOf = (jid: string) => state.picks[jid]?.[state.round] ?? null;
  const shown = (jid: string) => {
    const pick = pickOf(jid);
    return pick?.value === null || !pick ? 'sem valor' : `com *${pick.name}*, ${guerraValue(mode, pick.value)}`;
  };
  const lines: string[] = [];
  if (cut) {
    const tied = alive.filter((p) => p.jid !== cut.jid && (pickOf(p.jid)?.value ?? null) === (pickOf(cut.jid)?.value ?? null)).map((p) => nameOf(p.jid));
    const why =
      cut.why === 'ultimo'
        ? ` Empatou no pior com ${tied.join(' e ')} e mandou por último.`
        : cut.why === 'sorteio'
          ? (pickOf(cut.jid)?.value ?? null) === null
            ? ` Mais gente ficou sem valor (${tied.join(', ')}); o sorteio tirou ${nameOf(cut.jid)}.`
            : ` Empate no pior com ${tied.join(' e ')}; o sorteio tirou ${nameOf(cut.jid)}.`
          : '';
    lines.push(`💀 Rodada ${state.round + 1} (${mode.name}): sai *${nameOf(cut.jid)}* (${clubOf(state, cut.jid)!.name}), ${shown(cut.jid)}.${why}`);
  }
  const best = roundWinners(state).filter((jid) => !losers.includes(jid));
  if (best.length && losers.length) lines.push(`Melhor da rodada: ${best.map((jid) => `*${nameOf(jid)}* ${shown(jid)}`).join(' e ')}.`);
  const last = state.round >= Math.min(state.totalRounds, state.themes.length) - 1;
  const decided = survivors.length <= 1 || last;
  if (!decided) lines.push(`De pé: ${survivors.map((p) => firstName(p.name)).join(', ')}.`);
  const reveal: Outgoing = {
    type: 'image',
    image: { kind: 'guerraBoard', phase: 'revelacao', state: structuredClone(state) },
    caption: `${reason} ${lines.join('\n')}`,
  };
  if (decided) {
    const end =
      survivors.length === 1
        ? `🏆 *${firstName(survivors[0].name)}* (${clubOf(state, survivors[0].jid)!.name}) é o último de pé!`
        : `Acabaram os temas com ${survivors.length} de pé: ${survivors.map((p) => firstName(p.name)).join(' e ')} dividem a vitória.`;
    return [reveal, ...finishGuerra(state, end)];
  }
  return [reveal, ...pauseBeforeNext(state, deps)];
}

/** Fim: classificação por rodadas vencidas, na imagem da Guerra. */
export function finishGuerra(state: GuerraParty, reason: string): Outgoing[] {
  const out = finishByScore(state, reason, guerraAgain(state), isMata(state) ? 'rodadas de pé' : 'rodadas');
  return out.map((o) => (o.type === 'image' ? { ...o, image: { kind: 'guerraBoard', phase: 'final', state: structuredClone(state) } } : o)) as Outgoing[];
}

export function guerraTimeout(state: GuerraParty, deps: PartyDeps): Outgoing[] {
  return closeGuerraRound(state, deps, '⏱️ Tempo esgotado.');
}

export function skipGuerra(state: GuerraParty, deps: PartyDeps): Outgoing[] {
  return closeGuerraRound(state, deps, 'Rodada encerrada pelo anfitrião.');
}
