import { getMode, metricValue, type GameMode } from '../game/modes';
import { drawDistinct, getTeam, type Team } from '../game/teams';
import { firstName, looksLikePlayerName, normalize } from '../game/text';
import type { CampeonatoParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import { PICK_TRIES, clubVerdict, playContext } from '../game/validate';
import { safeName } from '../images/glyphs';
import { PARTY_CONFIG, PartyDeps, Save, activePlayers, pauseBeforeNext, pendingResults, react, schedule, shuffle, text } from './common';
import { CLASSICOS } from './content/guerra';
import { guerraClubPool, guerraRuleLine, guerraThemePool, guerraValue, marginOf } from './guerra';

/**
 * Brasileirão do Grupo (rodada 24, plano 45.5). Cada um recebe um clube
 * do G12 (os 12 grandes do Brasil, desde 07/12) e o grupo joga um campeonato de pontos
 * corridos, todos contra todos (turno único ou ida e volta). Com número
 * ímpar, um clube folga em cada rodada.
 *
 * Em cada rodada sai um tema da Guerra de Clubes, o mesmo para todos os
 * jogos. Cada um manda 1 jogador que passou pelo SEU clube (3 tentativas; o
 * mesmo jogador não vale duas vezes no campeonato). O confronto vira placar:
 * atropelo 3x0, normal 2x1, por um triz 1x0, valores iguais 1x1, ninguém
 * jogou 0x0, só um jogou 2x0 (W.O.). Vitória 3 pontos, empate 1; clássico
 * (Fla-Flu, Gre-Nal...) vale o dobro. Desempate: pontos, vitórias, saldo, gols pró.
 */
export const CAMPEONATO_WIN = 3;
export const CAMPEONATO_DRAW = 1;
export const CAMPEONATO_WO: [number, number] = [2, 0];

export const CAMPEONATO_RULES = [
  'Cada um recebe um clube do G12 (os 12 grandes do Brasil). Todos jogam contra todos (pontos corridos); com número ímpar, um folga por rodada.',
  `A cada rodada sai um tema (Raiz, Artilheiros...), o mesmo para todos os jogos. Mande 1 jogador que passou pelo SEU clube (${PICK_TRIES} tentativas; não repete jogador no campeonato).`,
  'O confronto vira placar: atropelo 3x0, normal 2x1, por um triz 1x0, empate 1x1. Só um jogou: W.O. 2x0.',
  `Vitória ${CAMPEONATO_WIN} pontos, empate ${CAMPEONATO_DRAW}. *Clássico* (Fla-Flu, Gre-Nal...) vale o dobro. Desempate: pontos, vitórias, saldo e gols pró.`,
  'Turno único; com *abrir brasileirão ida e volta*, dois turnos com o mando invertido. No fim: campeão, artilheiro e lanterna.',
];

export function newCampeonato(
  idaVolta = false,
): Pick<CampeonatoParty, 'game' | 'idaVolta' | 'clubs' | 'fixtures' | 'byes' | 'themes' | 'round' | 'totalRounds' | 'picks' | 'tries' | 'results' | 'closed'> {
  return { game: 'campeonato', idaVolta, clubs: {}, fixtures: [], byes: [], themes: [], round: -1, totalRounds: 0, picks: {}, tries: {}, results: [], closed: false };
}

const nameOf = (state: CampeonatoParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
export const clubOfC = (state: CampeonatoParty, jid: string): Team => getTeam(state.clubs[jid])!;
export const campeonatoMode = (state: CampeonatoParty, round = state.round): GameMode => getMode(state.themes[round])!;

/** Nome do clássico entre os dois clubes, se for um. */
export function classicoOf(a: string, b: string): string | null {
  return CLASSICOS.find((c) => c.clubs.includes(a) && c.clubs.includes(b) && a !== b)?.name ?? null;
}

/**
 * Tabela todos contra todos (método do círculo): n-1 rodadas (n par) ou n
 * rodadas com uma folga (n ímpar). O mando alterna; no returno, inverte.
 */
export function roundRobin(jids: string[], idaVolta: boolean): { fixtures: Array<Array<[string, string]>>; byes: Array<string | null> } {
  const list: Array<string | null> = [...jids];
  if (list.length % 2) list.push(null);
  const m = list.length;
  const fixtures: Array<Array<[string, string]>> = [];
  const byes: Array<string | null> = [];
  let arr = [...list];
  for (let r = 0; r < m - 1; r++) {
    const games: Array<[string, string]> = [];
    let bye: string | null = null;
    for (let i = 0; i < m / 2; i++) {
      const a = arr[i];
      const b = arr[m - 1 - i];
      if (a === null || b === null) {
        bye = a ?? b;
        continue;
      }
      // Mando alternado: o fixo troca a cada rodada; os outros pela posição.
      const homeFirst = i === 0 ? r % 2 === 0 : (i + r) % 2 === 0;
      games.push(homeFirst ? [a, b] : [b, a]);
    }
    fixtures.push(games);
    byes.push(bye);
    arr = [arr[0], arr[m - 1], ...arr.slice(1, m - 1)];
  }
  if (!idaVolta) return { fixtures, byes };
  return { fixtures: [...fixtures, ...fixtures.map((g) => g.map(([h, a]) => [a, h] as [string, string]))], byes: [...byes, ...byes] };
}

/** Placar do confronto pelos valores do tema. */
export function matchScore(mode: GameMode, home: number | null, away: number | null): [number, number] {
  if (home === null && away === null) return [0, 0];
  if (home === null) return [CAMPEONATO_WO[1], CAMPEONATO_WO[0]];
  if (away === null) return [...CAMPEONATO_WO];
  if (home === away) return [1, 1];
  const homeBetter = mode.direction === 'high' ? home > away : home < away;
  const margin = marginOf(mode.metric, homeBetter ? home : away, homeBetter ? away : home);
  const [w, l] = margin === 'atropelo' ? [3, 0] : margin === 'triz' ? [1, 0] : [2, 1];
  return homeBetter ? [w, l] : [l, w];
}

export interface TableRow {
  jid: string;
  pts: number;
  j: number;
  v: number;
  e: number;
  d: number;
  gp: number;
  gc: number;
}

/** Classificação: pontos, vitórias, saldo, gols pró (e o nome, para não depender da ordem). */
export function campeonatoTable(state: CampeonatoParty): TableRow[] {
  const rows = new Map(state.players.map((p) => [p.jid, { jid: p.jid, pts: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 }]));
  state.results.forEach((games, r) => {
    games.forEach(([gh, ga], i) => {
      const [h, a] = state.fixtures[r][i];
      const mult = classicoOf(state.clubs[h], state.clubs[a]) ? 2 : 1;
      const H = rows.get(h);
      const A = rows.get(a);
      if (!H || !A) return;
      H.j++;
      A.j++;
      H.gp += gh;
      H.gc += ga;
      A.gp += ga;
      A.gc += gh;
      if (gh > ga) {
        H.v++;
        A.d++;
        H.pts += CAMPEONATO_WIN * mult;
      } else if (gh < ga) {
        A.v++;
        H.d++;
        A.pts += CAMPEONATO_WIN * mult;
      } else {
        H.e++;
        A.e++;
        H.pts += CAMPEONATO_DRAW * mult;
        A.pts += CAMPEONATO_DRAW * mult;
      }
    });
  });
  return [...rows.values()].sort(
    (x, y) => y.pts - x.pts || y.v - x.v || y.gp - y.gc - (x.gp - x.gc) || y.gp - x.gp || clubName(state, x.jid).localeCompare(clubName(state, y.jid)),
  );
}

const clubName = (state: CampeonatoParty, jid: string) => clubOfC(state, jid).name;

/** Zonas da tabela: verde (título/Libertadores) e vermelha (rebaixamento). */
function zone(index: number, total: number): 'verde' | 'vermelha' | null {
  const size = total >= 6 ? 2 : 1;
  if (index < size) return 'verde';
  if (index >= total - size) return 'vermelha';
  return null;
}

const sg = (r: TableRow) => {
  const v = r.gp - r.gc;
  return v > 0 ? `+${v}` : `${v}`;
};

/** Classificação em texto (legenda do WhatsApp). */
export function tableText(state: CampeonatoParty): string {
  const table = campeonatoTable(state);
  return table
    .map((r, i) => {
      const z = zone(i, table.length);
      return `${z === 'verde' ? '🟢' : z === 'vermelha' ? '🔴' : '⚪'} ${i + 1}º ${clubName(state, r.jid)} (${nameOf(state, r.jid)}) · ${r.pts} pts · ${r.v}V ${r.e}E ${r.d}D · SG ${sg(r)}`;
    })
    .join('\n');
}

/** Imagem da classificação (comando "tabela" e fim do campeonato). */
export function campeonatoBoard(state: CampeonatoParty, final: boolean, caption = ''): Outgoing {
  const table = campeonatoTable(state);
  const played = state.results.filter(Boolean).length;
  const rows = table.map((r, i) => {
    const z = zone(i, table.length);
    return {
      head: `${i + 1}º ${safeName(clubName(state, r.jid))} · ${r.pts} pts`,
      lines: [`${safeName(nameOf(state, r.jid))} · ${r.j}J ${r.v}V ${r.e}E ${r.d}D`, `GP ${r.gp} · GC ${r.gc} · SG ${sg(r)}`],
      color: z === 'verde' ? '#34D399' : z === 'vermelha' ? '#F87171' : undefined,
      highlight: final && i === 0,
    };
  });
  return {
    type: 'image',
    image: {
      kind: 'textBoard',
      game: 'campeonato',
      title: final ? 'Classificação final' : 'Classificação',
      subtitle: `${played} de ${state.totalRounds} rodadas · ${state.idaVolta ? 'ida e volta' : 'turno único'}`,
      rows,
    },
    ...(caption ? { caption } : {}),
  };
}

const fixtureLine = (state: CampeonatoParty, [h, a]: [string, string]) => {
  const cl = classicoOf(state.clubs[h], state.clubs[a]);
  return `${clubName(state, h)} (${nameOf(state, h)}) x ${clubName(state, a)} (${nameOf(state, a)})${cl ? ` · 🔥 *${cl}* (vale o dobro)` : ''}`;
};

export function startCampeonato(state: CampeonatoParty, deps: PartyDeps): Outgoing[] {
  const n = state.players.length;
  const teams = drawDistinct(guerraClubPool('br', n), n, deps.rng);
  state.players = state.players.slice(0, teams.length);
  const order = shuffle(state.players.map((p) => p.jid), deps.rng);
  order.forEach((jid, i) => {
    state.clubs[jid] = teams[i].id;
  });
  const { fixtures, byes } = roundRobin(order, state.idaVolta);
  state.fixtures = fixtures;
  state.byes = byes;
  state.totalRounds = fixtures.length;
  // Temas sem repetir até acabar a lista; campeonato longo dá a volta.
  const pool = shuffle(guerraThemePool('br'), deps.rng);
  state.themes = Array.from({ length: state.totalRounds }, (_, i) => pool[i % pool.length]);
  for (const p of state.players) state.picks[p.jid] = Array.from({ length: state.totalRounds }, () => null);
  state.results = [];
  state.status = 'PLAYING';
  state.round = -1;
  const list = state.players.map((p) => `• *${firstName(p.name)}*: ${clubName(state, p.jid)}`).join('\n');
  return [
    campeonatoBoard(
      state,
      false,
      `🏆 *Brasileirão do Grupo* valendo! Os clubes sorteados:\n${list}\n\n` +
        `${state.totalRounds} rodadas, ${state.idaVolta ? 'ida e volta' : 'turno único'}. Em cada rodada, mande 1 jogador do SEU clube para o tema.`,
    ),
    ...openCampeonatoRound(state, deps),
  ];
}

export function openCampeonatoRound(state: CampeonatoParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.closed = false;
  state.warned = [];
  const mode = campeonatoMode(state);
  const games = state.fixtures[state.round].map((g) => `• ${fixtureLine(state, g)}`).join('\n');
  const bye = state.byes[state.round];
  const turno = state.idaVolta ? ` · ${state.round < state.totalRounds / 2 ? '1º' : '2º'} turno` : '';
  return [
    text(
      `🏟️ *Rodada ${state.round + 1}/${state.totalRounds}*${turno} · tema: *${mode.name}*\n${guerraRuleLine(mode)}\n\n${games}` +
        `${bye ? `\n• Folga: ${clubName(state, bye)} (${nameOf(state, bye)})` : ''}\n\n` +
        `Mande 1 jogador que passou pelo SEU clube. ${PARTY_CONFIG.campeonato.seconds}s.`,
    ),
    schedule(state, PARTY_CONFIG.campeonato.seconds, deps.now.getTime(), 'cp'),
  ];
}

const playsThisRound = (state: CampeonatoParty, jid: string) => state.byes[state.round] !== jid && state.fixtures[state.round].some((g) => g.includes(jid));

function allAnswered(state: CampeonatoParty): boolean {
  return activePlayers(state)
    .filter((p) => playsThisRound(state, p.jid))
    .every((p) => state.picks[p.jid]?.[state.round] !== null);
}

export async function campeonatoAnswer(state: CampeonatoParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> {
  if (state.closed || state.round < 0 || !playsThisRound(state, player.jid)) return [];
  const picks = state.picks[player.jid];
  if (!picks || picks[state.round] !== null) return [];
  if (!looksLikePlayerName(msg.text)) return [];
  const mode = campeonatoMode(state);
  const team = clubOfC(state, player.jid);
  const who = firstName(player.name);

  const wrong = async (reason: string): Promise<Outgoing[]> => {
    const k = `${state.round}:${player.jid}`;
    state.tries[k] = (state.tries[k] ?? 0) + 1;
    if (state.tries[k] < PICK_TRIES) return save([text(`❌ *${who}*: ${reason} Tentativa ${state.tries[k]}/${PICK_TRIES}. Manda outro do ${team.name}.`)]);
    picks[state.round] = { name: 'Sem acerto', key: `erros-${player.jid}-${state.round}`, value: null };
    player.missed = 0;
    const out: Outgoing[] = [text(`❌ *${who}*: ${reason}\n🚫 *${who}* errou ${PICK_TRIES} vezes e entra em campo sem ninguém nesta rodada.`)];
    return save(allAnswered(state) ? [...out, ...closeCampeonatoRound(state, deps, 'Todos jogaram.')] : out);
  };

  let profile;
  try {
    profile = await deps.lookup(msg.text.trim(), playContext(null, { kind: 'club', teamId: team.id }, mode.metric));
  } catch (error) {
    console.error('lookup failed', error);
    return [text(`*${who}*, a consulta falhou. Manda o nome de novo.`)];
  }
  // A IA pode demorar: a rodada pode ter fechado nesse meio-tempo.
  if (state.closed || picks[state.round] !== null) return [];
  if (!profile) return wrong(`não achei "${msg.text.trim()}".`);
  const key = normalize(profile.name);
  if (picks.some((p, i) => i !== state.round && p?.key === key)) return wrong(`você já usou *${profile.name}* neste campeonato.`);
  const club = clubVerdict(profile, team);
  if (club) {
    if (club.kind === 'data') return [text(`❌ *${who}*: ${club.reason} Manda outro.`)];
    return wrong(club.reason);
  }
  const value = metricValue(profile, mode.metric, deps.now);
  if (value === null) return [text(`❌ *${who}*: não tenho um dado confiável de ${mode.tagline.split(' · ')[0].toLowerCase()} para *${profile.name}*. Manda outro.`)];
  picks[state.round] = { name: profile.name, key, value };
  player.missed = 0;
  if (!allAnswered(state)) return save([react(msg, '✅')]);
  return save([react(msg, '✅'), ...closeCampeonatoRound(state, deps, 'Todos jogaram.')]);
}

export function closeCampeonatoRound(state: CampeonatoParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  const r = state.round;
  for (const p of state.players) {
    if (!playsThisRound(state, p.jid)) continue;
    const picks = state.picks[p.jid];
    if (picks && picks[r] === null) {
      picks[r] = { name: 'Sem resposta', key: `none-${p.jid}-${r}`, value: null };
      if (p.missed < 99) p.missed += 1;
    }
  }
  const mode = campeonatoMode(state);
  state.results[r] = state.fixtures[r].map(([h, a]) => matchScore(mode, state.picks[h][r]?.value ?? null, state.picks[a][r]?.value ?? null));
  // A pontuação da tabela vira o placar do jogo (ranking do grupo e "placar").
  const table = campeonatoTable(state);
  for (const row of table) {
    const p = state.players.find((x) => x.jid === row.jid)!;
    p.score = row.pts;
    p.hits = row.v;
  }
  const pickLine = (jid: string) => {
    const pk = state.picks[jid][r];
    return `${safeName(nameOf(state, jid))}: ${pk && pk.value !== null ? `${pk.name}, ${guerraValue(mode, pk.value)}` : pk?.name ?? '—'}`;
  };
  const rows = state.fixtures[r].map(([h, a], i) => {
    const [gh, ga] = state.results[r][i];
    const cl = classicoOf(state.clubs[h], state.clubs[a]);
    return {
      head: `${safeName(clubName(state, h))} ${gh} x ${ga} ${safeName(clubName(state, a))}`,
      lines: [...(cl ? [`Clássico: ${cl} (vale o dobro)`] : []), pickLine(h), pickLine(a)],
      highlight: Boolean(cl),
    };
  });
  const results = state.fixtures[r]
    .map(([h, a], i) => {
      const [gh, ga] = state.results[r][i];
      const tag = gh - ga >= 3 || ga - gh >= 3 ? ' (atropelo!)' : (gh === 1 && ga === 0) || (gh === 0 && ga === 1) ? ' (por um triz)' : '';
      return `${clubName(state, h)} ${gh} x ${ga} ${clubName(state, a)}${tag}`;
    })
    .join('\n');
  const last = r >= state.totalRounds - 1;
  const reveal: Outgoing = {
    type: 'image',
    image: { kind: 'textBoard', game: 'campeonato', title: `Rodada ${r + 1}`, subtitle: `${mode.name} · ${state.totalRounds - r - 1} rodada${state.totalRounds - r - 1 === 1 ? '' : 's'} para o fim`, rows },
    caption: `🏟️ ${reason} Resultados da rodada ${r + 1}:\n${results}\n\n*Classificação*\n${tableText(state)}`,
  };
  if (last) return [reveal, ...finishCampeonato(state, '')];
  return [reveal, ...pauseBeforeNext(state, deps)];
}

export function campeonatoTimeout(state: CampeonatoParty, deps: PartyDeps): Outgoing[] {
  return closeCampeonatoRound(state, deps, '⏱️ Tempo esgotado.');
}

export function skipCampeonato(state: CampeonatoParty, deps: PartyDeps): Outgoing[] {
  return closeCampeonatoRound(state, deps, 'Rodada encerrada pelo anfitrião.');
}

/** Fim: campeão, artilheiro (mais gols pró) e lanterna. */
export function finishCampeonato(state: CampeonatoParty, reason: string): Outgoing[] {
  state.status = 'FINISHED';
  state.deadline = null;
  state.timerToken = null;
  const table = campeonatoTable(state);
  const played = state.results.filter(Boolean).length;
  const champ = table[0];
  const tiedTop = played ? table.filter((r) => r.pts === champ.pts && r.v === champ.v && r.gp - r.gc === champ.gp - champ.gc && r.gp === champ.gp) : [];
  pendingResults.set(
    state,
    state.players.map((p) => ({
      player: { jid: p.jid, name: p.name },
      result: tiedTop.some((r) => r.jid === p.jid) ? (tiedTop.length > 1 ? 'draw' : 'win') : 'loss',
    })),
  );
  if (!played) return [campeonatoBoard(state, true, [reason, 'O campeonato acabou antes da primeira rodada.'].filter(Boolean).join('\n\n'))];
  const topGp = Math.max(...table.map((r) => r.gp));
  const scorers = table.filter((r) => r.gp === topGp);
  const lanterna = table[table.length - 1];
  const headline =
    tiedTop.length > 1
      ? `🤝 Empate no topo: ${tiedTop.map((r) => `*${clubName(state, r.jid)}* (${nameOf(state, r.jid)})`).join(' e ')}.`
      : `🏆 *${clubName(state, champ.jid)}* é o campeão do Brasileirão do Grupo! Parabéns, *${nameOf(state, champ.jid)}* (${champ.pts} pontos).`;
  const extras = [
    `⚽ Melhor ataque: ${scorers.map((r) => `${clubName(state, r.jid)} (${nameOf(state, r.jid)})`).join(' e ')}, ${topGp} gols.`,
    `🔦 Lanterna: ${clubName(state, lanterna.jid)} (${nameOf(state, lanterna.jid)}), ${lanterna.pts} ponto${lanterna.pts === 1 ? '' : 's'}.`,
  ];
  return [campeonatoBoard(state, true, [reason, headline, extras.join('\n'), `Mande *abrir brasileirão*${state.idaVolta ? ' ida e volta' : ''} para jogar de novo.`].filter(Boolean).join('\n\n'))];
}
