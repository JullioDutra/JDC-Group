import { getMode, metricValue, type GameMode } from '../game/modes';
import { CLUBS, LEAGUES, drawDistinct, getTeam, type LeagueId, type Team } from '../game/teams';
import { firstName, formatNumber, looksLikePlayerName, normalize } from '../game/text';
import type { GuerraParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import { PICK_TRIES, clubVerdict, playContext } from '../game/validate';
import { PARTY_CONFIG, PartyDeps, Save, activePlayers, award, finishByScore, pauseBeforeNext, react, schedule, shuffle, text } from './common';

/**
 * Guerra de Clubes (rodada 19): cada um recebe um clube sorteado, que é dele
 * até o fim. A cada rodada sai um tema da Escalação (Raiz, Artilheiros...):
 * cada um manda 1 jogador que passou pelo SEU clube. O melhor valor do tema
 * leva a rodada. Melhor de 5; acaba antes se o líder não puder ser alcançado.
 */

/** Temas com número confiável na base (os de região entram conforme a liga). */
export const GUERRA_THEMES = ['raiz', 'artilheiros', 'incansaveis', 'gigantes', 'baixinhos', 'joias', 'rodados', 'garcons', 'milionarios', 'papa-titulos'];
const REGION_THEMES: Record<LeagueId, string[]> = {
  br: ['brasileirao', 'libertadores'],
  arg: ['libertadores'],
  eng: ['champions'],
  esp: ['champions'],
  ita: ['champions'],
  ger: ['champions'],
  fra: ['champions'],
};

export const GUERRA_RULES = [
  'Cada um recebe um clube sorteado, que é seu até o fim da partida.',
  'A cada rodada sai um tema (Raiz, Artilheiros, Gigantes...). Mande 1 jogador que passou pelo SEU clube, de qualquer época.',
  `O melhor valor do tema leva a rodada (empate: os dois levam). ${PICK_TRIES} tentativas por rodada; o mesmo jogador não vale duas vezes para você.`,
  'Melhor de 5: vence quem levar mais rodadas. Com liga: *abrir guerra de clubes brasileirão*, *premier*, *la liga*...',
];

export function newGuerra(league: LeagueId | null = null): Pick<GuerraParty, 'game' | 'league' | 'clubs' | 'themes' | 'round' | 'totalRounds' | 'picks' | 'tries' | 'winners' | 'closed'> {
  return { game: 'guerra', league, clubs: {}, themes: [], round: -1, totalRounds: PARTY_CONFIG.guerra.rounds!, picks: {}, tries: {}, winners: [], closed: false };
}

/** Clubes do sorteio: os gigantes, ou os gigantes e médios da liga (os pequenos só se faltar clube). */
export function guerraClubPool(league: LeagueId | null, players: number): Team[] {
  if (!league) return CLUBS.filter((t) => t.tier === 1);
  const [big, mid, small] = LEAGUES[league].tiers;
  const ids = big.length + mid.length >= players ? [...big, ...mid] : [...big, ...mid, ...small];
  return ids.map((id) => getTeam(id)).filter((t): t is Team => Boolean(t));
}

export function guerraThemePool(league: LeagueId | null): string[] {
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

export function guerraRuleLine(mode: GameMode): string {
  const what = mode.tagline.split(' · ')[0];
  return `${what}: ${mode.direction === 'high' ? 'o MAIOR número' : 'o MENOR número'} leva a rodada.`;
}

export function startGuerra(state: GuerraParty, deps: PartyDeps): Outgoing[] {
  const clubs = drawDistinct(guerraClubPool(state.league, state.players.length), state.players.length, deps.rng);
  state.players = state.players.slice(0, clubs.length);
  state.players.forEach((p, i) => {
    state.clubs[p.jid] = clubs[i].id;
    state.picks[p.jid] = Array.from({ length: state.totalRounds }, () => null);
  });
  state.themes = shuffle(guerraThemePool(state.league), deps.rng).slice(0, state.totalRounds);
  state.totalRounds = state.themes.length;
  state.status = 'PLAYING';
  state.round = -1;
  const list = state.players.map((p) => `• *${firstName(p.name)}*: ${clubOf(state, p.jid)!.name}`).join('\n');
  return [
    {
      type: 'image',
      image: { kind: 'guerraBoard', phase: 'sorteio', state: structuredClone(state) },
      caption: `⚔️ *Guerra de Clubes* valendo! Os clubes foram sorteados:\n${list}\n\nMelhor de ${state.totalRounds}: quem levar mais rodadas vence.`,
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
        `⚔️ *Rodada ${state.round + 1}/${state.totalRounds}* · *${mode.name}*\n${guerraRuleLine(mode)}\n` +
        `Mande 1 jogador que passou pelo SEU clube. ${seconds}s.`,
    },
    schedule(state, seconds, deps.now.getTime(), 'gc'),
  ];
}

export async function guerraAnswer(state: GuerraParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> {
  if (state.closed || state.round < 0) return [];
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
    if (state.tries[k] < PICK_TRIES) return save([text(`❌ *${who}*: ${reason} Tentativa ${state.tries[k]}/${PICK_TRIES}. Manda outro do ${team.name}.`)]);
    picks[state.round] = { name: 'Sem acerto', key: `erros-${player.jid}-${state.round}`, value: null };
    player.missed = 0;
    const out: Outgoing[] = [text(`❌ *${who}*: ${reason}\n🚫 *${who}* errou ${PICK_TRIES} vezes e fica sem valor nesta rodada.`)];
    return save(allAnswered(state) ? [...out, ...closeGuerraRound(state, deps, 'Todos jogaram.')] : out);
  };

  let profile;
  try {
    profile = await deps.lookup(msg.text.trim(), playContext(null, { kind: 'club', teamId: team.id }, mode.metric));
  } catch (error) {
    console.error('lookup failed', error);
    return [text(`*${who}*, a consulta falhou. Manda o nome de novo.`)];
  }
  if (!profile) return wrong(`não achei "${msg.text.trim()}".`);
  const key = normalize(profile.name);
  if (picks.some((p, i) => i !== state.round && p?.key === key)) return wrong(`você já usou *${profile.name}* nesta partida.`);
  const club = clubVerdict(profile, team);
  if (club) {
    // Falta de dado não é culpa de quem jogou: não gasta tentativa.
    if (club.kind === 'data') return [text(`❌ *${who}*: ${club.reason} Manda outro.`)];
    return wrong(club.reason);
  }
  const value = metricValue(profile, mode.metric, deps.now);
  if (value === null) return [text(`❌ *${who}*: não tenho um dado confiável de ${mode.tagline.split(' · ')[0].toLowerCase()} para *${profile.name}*. Manda outro.`)];
  picks[state.round] = { name: profile.name, key, value };
  player.missed = 0;
  if (!allAnswered(state)) return save([react(msg, '✅')]);
  return save([react(msg, '✅'), ...closeGuerraRound(state, deps, 'Todos jogaram.')]);
}

function allAnswered(state: GuerraParty): boolean {
  return activePlayers(state).every((p) => state.picks[p.jid]?.[state.round] !== null);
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

export function closeGuerraRound(state: GuerraParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  for (const p of state.players) {
    const picks = state.picks[p.jid];
    if (picks && picks[state.round] === null) {
      picks[state.round] = { name: 'Sem resposta', key: `none-${p.jid}-${state.round}`, value: null };
      p.missed += 1;
    }
  }
  const mode = guerraMode(state);
  const winners = roundWinners(state);
  state.winners[state.round] = winners;
  for (const jid of winners) award(state.players.find((p) => p.jid === jid)!, 1, deps.now.getTime());
  const nameOf = (jid: string) => firstName(state.players.find((p) => p.jid === jid)!.name);
  const headline = winners.length
    ? `🏆 Rodada ${state.round + 1} (${mode.name}): ${winners
        .map((jid) => `*${nameOf(jid)}* (${clubOf(state, jid)!.name}) com *${state.picks[jid][state.round]!.name}*, ${guerraValue(mode, state.picks[jid][state.round]!.value)}`)
        .join(' e ')}`
    : `Rodada ${state.round + 1}: ninguém pontuou.`;
  const reveal: Outgoing = {
    type: 'image',
    image: { kind: 'guerraBoard', phase: 'revelacao', state: structuredClone(state) },
    caption: `${reason} ${headline}`,
  };
  const last = state.round >= state.totalRounds - 1;
  if (last || guerraDecided(state)) {
    const early = last ? '' : `Decidido antes do fim: ninguém alcança mais o líder.`;
    return [reveal, ...finishGuerra(state, early)];
  }
  return [reveal, ...pauseBeforeNext(state, deps)];
}

/** Fim: classificação por rodadas vencidas, na imagem da Guerra. */
export function finishGuerra(state: GuerraParty, reason: string): Outgoing[] {
  const out = finishByScore(state, reason, 'abrir guerra de clubes', 'rodadas');
  return out.map((o) => (o.type === 'image' ? { ...o, image: { kind: 'guerraBoard', phase: 'final', state: structuredClone(state) } } : o)) as Outgoing[];
}

export function guerraTimeout(state: GuerraParty, deps: PartyDeps): Outgoing[] {
  return closeGuerraRound(state, deps, '⏱️ Tempo esgotado.');
}

export function skipGuerra(state: GuerraParty, deps: PartyDeps): Outgoing[] {
  return closeGuerraRound(state, deps, 'Rodada encerrada pelo anfitrião.');
}
