import { firstName, normalize } from '../game/text';
import { POSITION_LABEL, SLOTS, type IncomingMessage, type MaletaParty, type Outgoing, type PartyPlayer } from '../game/types';
import { PARTY_CONFIG, PartyDeps, Save, award, freshFirst, pauseBeforeNext, pendingResults, schedule, shuffle, text } from './common';
import { MALETA_REACTIONS, MALETA_THEMES, PACK_LABEL, TIER_LABEL, getMaletaTheme, maletaMix, type MaletaPack, type MaletaPlayer } from './content/maletas';

/**
 * Jogo da Maleta (rodadas 19 e 20): time de 6 (1 GOL, 2 DEF, 2 MEI, 1 ATA), uma
 * rodada por vaga. Cada rodada tem um tema da posição ("Goleiros brasileiros")
 * e o dobro de maletas do número de jogadores (no mínimo 5), com lendas, bons e
 * frias. Na sua vez, a pessoa abre uma maleta e decide: *ok* (fica) ou *trocar*
 * (abre outra, só uma vez, e fica com ela). Vence a maior soma de notas do time.
 *
 * A faixa (lenda, bom, fria) não aparece durante a rodada: quem decide é o
 * conhecimento de cada um. Ela é revelada no fim da rodada, com as notas.
 */
export const MALETA_DECIDE_SECONDS = 30;
/** Mínimo de maletas por rodada (com 2 jogadores, o dobro seria só 4). */
export const MALETA_MIN_CASES = 5;
export const maletaCount = (players: number) => Math.max(MALETA_MIN_CASES, players * 2);

export const MALETA_RULES = [
  'Time de 6: 1 goleiro, 2 defensores, 2 meias e 1 atacante. Uma rodada por vaga, cada uma com um tema (ex.: goleiros brasileiros).',
  `Cada rodada tem o dobro de maletas do número de jogadores (no mínimo ${MALETA_MIN_CASES}), com LENDAS, BONS e FRIAS escondidos.`,
  'Na sua vez, mande o número de uma maleta. O bot mostra só o nome: mande *ok* para ficar ou *trocar* para abrir outra (só uma vez; a segunda é sua). Vale o seu conhecimento.',
  'A faixa e a nota de cada jogador só aparecem no fim da rodada.',
  'A ordem vira a cada rodada (quem foi por último começa). Vence a maior soma de notas do time; empate: quem tem mais lendas.',
  `Pacotes: *abrir maleta brasil* (só futebol brasileiro) ou *abrir maleta gringa* (só de fora). Sem pacote, tudo misturado (${MALETA_THEMES.length} temas).`,
];

export function newMaleta(
  pack: MaletaPack | null = null,
): Pick<MaletaParty, 'game' | 'round' | 'totalRounds' | 'themes' | 'cases' | 'order' | 'turn' | 'phase' | 'opened' | 'teams' | 'pack'> {
  return { game: 'maleta', round: -1, totalRounds: SLOTS.length, themes: [], cases: [], order: [], turn: 0, phase: 'choose', opened: null, teams: {}, pack };
}

/** Sorteia uma frase (as reações da revelação no fim da rodada). */
const pick = <T>(list: readonly T[], rng: () => number): T => list[Math.floor(rng() * list.length) % list.length];

const slotLabel = (round: number) => POSITION_LABEL[SLOTS[round]].toUpperCase();
const nameOf = (state: MaletaParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '');
export const currentJid = (state: MaletaParty): string | undefined => state.order[state.turn];
export const closedCases = (state: MaletaParty): number[] => state.cases.map((c, i) => (c.status === 'closed' && i !== state.opened ? i : -1)).filter((i) => i >= 0);

/**
 * Um tema por vaga: as 2 de defesa e as 2 de meio com temas diferentes; os que
 * o grupo não viu primeiro. Com pacote, só os temas dele.
 */
export function planMaletaThemes(rng: () => number, seen?: string[], pack?: MaletaPack | null): string[] {
  const used = new Set<string>();
  return SLOTS.map((pos) => {
    const ids = MALETA_THEMES.filter((t) => t.position === pos && !used.has(t.id) && (!pack || t.pack === pack)).map((t) => t.id);
    const id = freshFirst(ids, rng, seen)[0];
    used.add(id);
    return id;
  });
}

/** As maletas da rodada: o dobro de jogadores, na mistura de lendas, bons e frias. */
export function drawCases(players: MaletaPlayer[], total: number, rng: () => number): MaletaParty['cases'] {
  const mix = maletaMix(total);
  const tier = (t: 1 | 2 | 3) => shuffle(players.filter((p) => p.tier === t), rng);
  const picked = [...tier(3).slice(0, mix.lendas), ...tier(2).slice(0, mix.bons), ...tier(1).slice(0, mix.frias)];
  // Se faltar alguém numa faixa, completa com o resto do tema.
  for (const p of shuffle(players, rng)) if (picked.length < total && !picked.includes(p)) picked.push(p);
  return shuffle(picked, rng).map((p) => ({ name: p.name, tier: p.tier, rating: p.rating, status: 'closed' as const }));
}

export function startMaleta(state: MaletaParty, deps: PartyDeps): Outgoing[] {
  state.themes = planMaletaThemes(deps.rng, deps.seen, state.pack);
  for (const p of state.players) state.teams[p.jid] = SLOTS.map(() => null);
  state.status = 'PLAYING';
  state.round = -1;
  const pack = state.pack ? ` Pacote: ${PACK_LABEL[state.pack]}.` : '';
  return [text(`🧳 *Jogo da Maleta* valendo! ${state.players.length} jogadores, 6 rodadas: GOL, DEF, DEF, MEI, MEI e ATA.${pack}`), ...openMaletaRound(state, deps)];
}

function turnPrompt(state: MaletaParty): string {
  const open = closedCases(state).map((i) => i + 1);
  return `Vez de *${nameOf(state, currentJid(state)!)}*: escolha uma maleta (${open.join(', ')}). ${PARTY_CONFIG.maleta.seconds}s.`;
}

export function openMaletaRound(state: MaletaParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  const theme = getMaletaTheme(state.themes[state.round])!;
  const total = maletaCount(state.players.length);
  state.cases = drawCases(theme.players, total, deps.rng);
  // Serpente: quem foi por último numa rodada começa a seguinte.
  const ids = state.players.map((p) => p.jid);
  state.order = state.round % 2 === 0 ? ids : [...ids].reverse();
  state.turn = 0;
  state.phase = 'choose';
  state.opened = null;
  state.warned = [];
  const mix = maletaMix(total);
  return [
    {
      type: 'image',
      image: { kind: 'maletaBoard', state: structuredClone(state) },
      caption:
        `🧳 *Rodada ${state.round + 1}/${state.totalRounds}* · *${slotLabel(state.round)}* · ${theme.title}${theme.hint ? ` (${theme.hint})` : ''}\n` +
        `${total} maletas: ${mix.lendas} lenda${mix.lendas > 1 ? 's' : ''}, ${mix.bons} bo${mix.bons === 1 ? 'm' : 'ns'} e ${mix.frias} fria${mix.frias > 1 ? 's' : ''} escondidos.\n\n${turnPrompt(state)}`,
    },
    schedule(state, PARTY_CONFIG.maleta.seconds, deps.now.getTime(), 'ml'),
  ];
}

/** Durante a rodada, só o nome: a faixa fica para o fim (decide quem conhece). */
const label = (state: MaletaParty, i: number) => `*${state.cases[i].name}*`;
/** No fim da rodada: nome e faixa. */
const revealed = (c: { name: string; tier: 1 | 2 | 3 }) => `${c.name} (${TIER_LABEL[c.tier]})`;

/** A maleta vira do jogador (vaga da rodada) e soma a nota. */
function keep(state: MaletaParty, i: number, jid: string, deps: PartyDeps): void {
  const c = state.cases[i];
  c.status = 'kept';
  c.owner = jid;
  state.teams[jid][state.round] = { name: c.name, tier: c.tier, rating: c.rating, theme: getMaletaTheme(state.themes[state.round])!.title };
  award(state.players.find((p) => p.jid === jid)!, c.rating, deps.now.getTime());
}

/** Junta uma linha à última mensagem (legenda da imagem ou texto); sem mensagem, manda só a linha. */
function withLine(out: Outgoing[], line: string): Outgoing[] {
  const last = out[out.length - 1];
  if (last?.type === 'image') return [...out.slice(0, -1), { ...last, caption: `${last.caption ?? ''}\n\n${line}`.trim() }];
  if (last?.type === 'text') return [...out.slice(0, -1), { ...last, text: `${last.text}\n\n${line}` }];
  return [...out, text(line)];
}

const board = (state: MaletaParty, caption: string, focus?: number): Outgoing => ({
  type: 'image',
  image: { kind: 'maletaBoard', state: structuredClone(state), ...(focus !== undefined ? { focus } : {}) },
  caption,
});

/** Passa a vez; no fim da rodada, mostra o que ficou nas maletas e os times. */
function advance(state: MaletaParty, deps: PartyDeps, before: Outgoing[]): Outgoing[] {
  state.turn += 1;
  state.phase = 'choose';
  state.opened = null;
  if (state.turn < state.order.length) {
    // A vez do próximo vai na mesma mensagem (menos balões no grupo).
    return [...withLine(before, turnPrompt(state)), schedule(state, PARTY_CONFIG.maleta.seconds, deps.now.getTime(), 'ml')];
  }
  state.deadline = null;
  state.timerToken = null;
  // Revelação: a faixa de cada escolha, se a troca valeu e o que ficou nas maletas.
  const picks = state.order.map((jid) => {
    const got = state.cases.find((c) => c.status === 'kept' && c.owner === jid);
    const gave = state.cases.find((c) => c.status === 'discarded' && c.discardedBy === jid);
    if (!got) return `• *${nameOf(state, jid)}*: sem jogador`;
    const swap = gave
      ? ` Trocou ${revealed(gave)}: ${pick(got.rating > gave.rating ? MALETA_REACTIONS.better : got.rating < gave.rating ? MALETA_REACTIONS.worse : MALETA_REACTIONS.same, deps.rng).toLocaleLowerCase('pt-BR')}`
      : '';
    return `• *${nameOf(state, jid)}*: ${revealed(got)}.${swap}`;
  });
  const left = state.cases.filter((c) => c.status === 'closed').map(revealed);
  const lendaLeft = state.cases.find((c) => c.status === 'closed' && c.tier === 3);
  const note = left.length
    ? `Ficaram fechadas: ${left.join(', ')}.${lendaLeft ? ` ${pick(MALETA_REACTIONS.lendaLeft, deps.rng).replace('{n}', lendaLeft.name)}` : ''}`
    : 'Todas as maletas foram abertas.';
  const last = state.round >= state.totalRounds - 1;
  // "Fulano fica com X." (texto) entra no topo da revelação: um balão a menos.
  const lead = before[before.length - 1]?.type === 'text' ? (before.pop() as { text: string }).text : '';
  const teams: Outgoing = {
    type: 'image',
    image: { kind: 'maletaTeams', state: structuredClone(state), final: last },
    caption: `${lead ? `${lead}\n\n` : ''}Fim da rodada ${state.round + 1} (${slotLabel(state.round)}):\n${picks.join('\n')}\n${note}`,
  };
  if (last) return [...before, ...finishMaleta(state, '', teams)];
  return [...before, teams, ...pauseBeforeNext(state, deps)];
}

const isNumber = (norm: string) => norm.match(/^(?:maleta |a |numero |n )?(\d{1,2})$/)?.[1];
const OK_WORDS = ['ok', 'okay', 'fico', 'fica', 'fechado', 'aceito', 'mantenho', 'fico com ela', 'vou ficar', 'ficar', 'sim'];
const SWAP_WORDS = ['trocar', 'troco', 'troca', 'trocar maleta', 'quero trocar', 'outra'];

export function maletaAnswer(state: MaletaParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  if (state.round < 0 || player.jid !== currentJid(state)) return [];
  const norm = normalize(msg.text);
  const who = firstName(player.name);
  if (state.phase === 'decide') {
    const i = state.opened!;
    if (OK_WORDS.includes(norm)) {
      keep(state, i, player.jid, deps);
      return save(advance(state, deps, [text(`*${who}* fica com ${label(state, i)}.`)]));
    }
    if (SWAP_WORDS.includes(norm)) {
      state.cases[i].status = 'discarded';
      state.cases[i].discardedBy = player.jid;
      state.opened = null;
      state.phase = 'swap';
      const open = closedCases(state).map((x) => x + 1);
      return save([
        text(`*${who}* recusou ${label(state, i)}. Escolha outra maleta (${open.join(', ')}): essa é sua, sem volta. ${PARTY_CONFIG.maleta.seconds}s.`),
        schedule(state, PARTY_CONFIG.maleta.seconds, deps.now.getTime(), 'ml'),
      ]);
    }
    return [];
  }
  const n = isNumber(norm);
  if (!n) return [];
  const i = Number(n) - 1;
  if (i < 0 || i >= state.cases.length) return [text(`*${who}*, as maletas vão de 1 a ${state.cases.length}.`)];
  if (state.cases[i].status !== 'closed' || i === state.opened) {
    return [text(`*${who}*, a maleta ${i + 1} já foi aberta. Fechadas: ${closedCases(state).map((x) => x + 1).join(', ')}.`)];
  }
  if (state.phase === 'swap') {
    keep(state, i, player.jid, deps);
    return save(advance(state, deps, [board(state, `🧳 *${who}* trocou: ${label(state, i)}. Se a troca valeu, só no fim da rodada.`, i)]));
  }
  // Escolher: abre e espera o ok/trocar (sem outra maleta fechada, fica com ela).
  state.opened = i;
  if (!closedCases(state).length) {
    keep(state, i, player.jid, deps);
    return save(advance(state, deps, [board(state, `🧳 *${who}* abriu a última: ${label(state, i)}. Fica com ela.`, i)]));
  }
  state.phase = 'decide';
  return save([
    board(
      state,
      `🧳 *${who}* abriu: ${label(state, i)}.\n*ok* fica · *trocar* abre outra (só 1 vez). ${MALETA_DECIDE_SECONDS}s.`,
      i,
    ),
    schedule(state, MALETA_DECIDE_SECONDS, deps.now.getTime(), 'ml'),
  ]);
}

/** Prazo (ou "pular" do anfitrião): escolhe por quem está na vez. */
export function maletaTimeout(state: MaletaParty, deps: PartyDeps): Outgoing[] {
  const jid = currentJid(state);
  if (!jid || state.status !== 'PLAYING') return [];
  const who = nameOf(state, jid);
  if (state.phase === 'decide' && state.opened !== null) {
    const i = state.opened;
    keep(state, i, jid, deps);
    return advance(state, deps, [text(`⏱️ Tempo: *${who}* fica com ${label(state, i)}.`)]);
  }
  const open = closedCases(state);
  if (!open.length) return advance(state, deps, []);
  const i = open[Math.floor(deps.rng() * open.length)];
  keep(state, i, jid, deps);
  return advance(state, deps, [board(state, `⏱️ Tempo: o bot abriu por *${who}*: ${label(state, i)}.`, i)]);
}

/** Lendas no time (desempate). */
export const lendasOf = (state: MaletaParty, jid: string) => (state.teams[jid] ?? []).filter((x) => x?.tier === 3).length;

export function maletaRanking(state: MaletaParty): PartyPlayer[] {
  return [...state.players].sort((a, b) => b.score - a.score || lendasOf(state, b.jid) - lendasOf(state, a.jid));
}

/** Fim: maior soma de notas; empate: mais lendas; persistindo, empate. */
export function finishMaleta(state: MaletaParty, reason: string, teamsImage?: Outgoing): Outgoing[] {
  state.status = 'FINISHED';
  state.deadline = null;
  state.timerToken = null;
  const ranked = maletaRanking(state);
  const best = ranked[0];
  const tied = ranked.filter((p) => p.score === best.score && lendasOf(state, p.jid) === lendasOf(state, best.jid));
  const headline =
    best.score === 0
      ? 'Ninguém montou time.'
      : tied.length > 1
        ? `🏆 Empate: ${tied.map((p) => `*${p.name}*`).join(' e ')}, com ${best.score} pontos.`
        : `🏆 *${best.name}* montou o melhor time: ${best.score} pontos (${lendasOf(state, best.jid)} lenda${lendasOf(state, best.jid) === 1 ? '' : 's'}).`;
  pendingResults.set(
    state,
    ranked.map((p) => ({
      player: { jid: p.jid, name: p.name },
      result: best.score > 0 && tied.some((t) => t.jid === p.jid) ? (tied.length > 1 ? 'draw' : 'win') : 'loss',
    })),
  );
  const lines = ranked.map((p, i) => `${i + 1}º ${p.name} — ${p.score} pontos · ${lendasOf(state, p.jid)} lenda${lendasOf(state, p.jid) === 1 ? '' : 's'}`);
  const image = teamsImage && teamsImage.type === 'image' ? teamsImage : { type: 'image' as const, image: { kind: 'maletaTeams' as const, state: structuredClone(state), final: true } };
  return [
    {
      ...image,
      image: { kind: 'maletaTeams', state: structuredClone(state), final: true },
      caption: [teamsImage?.type === 'image' ? teamsImage.caption : '', reason, headline, lines.join('\n'), 'Mande *abrir maleta* para jogar de novo.'].filter(Boolean).join('\n\n'),
    },
  ];
}

export function skipMaleta(state: MaletaParty, deps: PartyDeps): Outgoing[] {
  return maletaTimeout(state, deps);
}
