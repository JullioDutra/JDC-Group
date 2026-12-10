import { CLUBS, LEAGUES, getTeam, playedForClub, type LeagueId, type Team } from '../game/teams';
import { normalize } from '../game/text';
import type { PlayerRecord } from '../players/types';
import { freshFirst, shuffle } from './common';
import { CLASSICOS } from './content/guerra';
import type { IntrusoSet } from './content/intruso';

/**
 * Intruso do Clube (rodada 26): um clube e 5 craques; 4 jogaram lá e 1 nunca
 * jogou. As rodadas saem da base de jogadores (Wikidata, Wikipédia e
 * correções do admin), não de uma lista escrita à mão.
 *
 * Para a rodada não ficar óbvia, o intruso passou por um rival do clube ou
 * por outro clube da mesma liga. E, para o "nunca jogou" ser confiável, o
 * intruso é sempre um craque famoso (carreira bem documentada) com a lista de
 * clubes conferida (fichas só da IA ficam de fora).
 */

/** Fama mínima (Wikipédias com artigo) de quem jogou no clube. */
export const INTRUSO_CLUBE_MEMBER_FAME = 40;
/** Fama mínima do intruso: carreira bem documentada. */
export const INTRUSO_CLUBE_INTRUDER_FAME = 70;
export const INTRUSO_CLUBE_ROUNDS = 5;
/** Tamanho do sorteio na base (craques conhecidos com 2+ clubes). */
export const INTRUSO_CLUBE_SAMPLE = 1500;

export const clubSetId = (teamId: string) => `clube:${teamId}`;

/** Clubes de uma ficha: os do Wikidata e os confirmados pelo admin. */
export function recordClubs(r: PlayerRecord): string[] {
  const manual = (r.manual?.clubs ?? []).map((c) => c.name);
  return [...new Set([...r.clubs, ...manual])];
}

const leagueOf = (id: string): LeagueId | undefined =>
  (Object.keys(LEAGUES) as LeagueId[]).find((lg) => LEAGUES[lg].tiers.some((tier) => tier.includes(id)));

const rivalsOf = (id: string): string[] =>
  CLASSICOS.filter((c) => c.clubs.includes(id)).map((c) => c.clubs.find((x) => x !== id)!);

/** Nome do clube como o grupo conhece ("Inter de Milão" em vez do nome oficial), quando ele está na base de clubes. */
export function clubLabel(raw: string): string {
  return CLUBS.find((t) => playedForClub(t, [raw]))?.name ?? raw;
}

/** Clubes por onde a pessoa passou, sem repetir e com o nome conhecido. */
export function careerLine(clubs: string[], max = 8): string {
  const names = [...new Set(clubs.map(clubLabel))];
  const shown = names.slice(0, max);
  return names.length > max ? `${shown.join(', ')} e mais ${names.length - max}` : shown.join(', ');
}

interface Candidate {
  r: PlayerRecord;
  clubs: string[];
  key: string;
}

/**
 * Monta até `count` rodadas com clubes diferentes (os que o grupo não viu
 * primeiro). `league`: só clubes daquela liga.
 */
export function buildClubSets(
  records: PlayerRecord[],
  count: number,
  rng: () => number,
  seen: string[] = [],
  league: LeagueId | null = null,
): IntrusoSet[] {
  const pool: Candidate[] = [];
  const names = new Set<string>();
  for (const r of records) {
    if (r.source === 'ai') continue; // clube da IA não prova a passagem
    const key = normalize(r.name);
    if (!key || names.has(key)) continue;
    names.add(key);
    pool.push({ r, clubs: recordClubs(r), key });
  }
  const teams = CLUBS.filter((t) => (league ? leagueOf(t.id) === league : t.tier <= 2));
  // Quem jogou em cada clube (só craques conhecidos), do mais famoso para o menos.
  const membersOf = new Map<string, Candidate[]>();
  for (const t of teams) {
    const list = pool
      .filter((x) => x.r.sitelinks >= INTRUSO_CLUBE_MEMBER_FAME && playedForClub(t, x.clubs))
      .sort((a, b) => b.r.sitelinks - a.r.sitelinks);
    if (list.length >= 4) membersOf.set(t.id, list);
  }
  const order = freshFirst([...membersOf.keys()].map(clubSetId), rng, seen).map((id) => id.slice('clube:'.length));
  const out: IntrusoSet[] = [];
  const used = new Set<string>(); // ninguém aparece em duas rodadas da mesma partida
  for (const id of order) {
    if (out.length >= count) break;
    const team = getTeam(id)!;
    const set = buildOne(team, membersOf.get(id)!, pool, used, rng);
    if (set) out.push(set);
  }
  return out;
}

function buildOne(team: Team, members: Candidate[], pool: Candidate[], used: Set<string>, rng: () => number): IntrusoSet | null {
  // 4 entre os 10 mais famosos que passaram pelo clube.
  const top = shuffle(members.filter((m) => !used.has(m.key)).slice(0, 10), rng).slice(0, 4);
  if (top.length < 4) return null;
  const rivals = rivalsOf(team.id);
  const league = leagueOf(team.id);
  const sameLeague = league ? LEAGUES[league].tiers.flat().filter((x) => x !== team.id) : [];
  const plays = (c: Candidate, ids: string[]) => ids.some((id) => {
    const t = getTeam(id);
    return t ? playedForClub(t, c.clubs) : false;
  });
  // Intruso: famoso, com 3+ clubes conferidos, que nunca passou pelo clube.
  const intruders = pool
    .filter((c) => !used.has(c.key) && c.r.sitelinks >= INTRUSO_CLUBE_INTRUDER_FAME && c.clubs.length >= 3 && !playedForClub(team, c.clubs))
    .map((c) => ({ c, score: plays(c, rivals) ? 2 : plays(c, sameLeague) ? 1 : 0 }));
  if (!intruders.length) return null;
  const best = Math.max(...intruders.map((x) => x.score));
  const finalists = intruders
    .filter((x) => x.score === best)
    .sort((a, b) => b.c.r.sitelinks - a.c.r.sitelinks)
    .slice(0, 8);
  const intruder = finalists[Math.floor(rng() * finalists.length) % finalists.length].c;
  [...top, intruder].forEach((c) => used.add(c.key));
  const name = intruder.r.name;
  const head =
    best === 2 ? `${name} jogou no rival, mas nunca no clube ${team.name}.`
      : best === 1 ? `${name} jogou na mesma liga, mas nunca no clube ${team.name}.`
        : `${name} nunca jogou no clube ${team.name}.`;
  return {
    id: clubSetId(team.id),
    members: top.map((m) => m.r.name),
    intruder: name,
    club: team.name,
    reason: `${head} Passou por: ${careerLine(intruder.clubs)}. Os outros 4 jogaram lá.`,
  };
}
