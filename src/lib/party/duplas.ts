import { firstName, normalize } from '../game/text';
import type { DuplasParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import { PARTY_CONFIG, PartyDeps, Save, answerMatches, award, freshFirst, normalizeAnswer, pauseBeforeNext, pendingResults, react, schedule, shuffle, text, warnOnce } from './common';
import { IMPOSTOR_FUTEBOL, getImpostorSecret, impostorPool, impostorThemeLabel } from './content/impostor';
import { givesAway } from './impostor';

/**
 * Duplas (rodada 21). O bot sorteia as duplas. Em cada rodada sai um segredo
 * de futebol (craque, clube, seleção, técnico, estádio...): em cada dupla, um
 * recebe o segredo no privado e dá as dicas; o outro adivinha. Os papéis
 * trocam a cada rodada.
 *
 * Na vez da dupla: 1 dica no grupo (até 3 palavras) e 1 palpite do parceiro.
 * Errou, passa para a próxima dupla (que já viu todas as dicas). A dupla que
 * acertar primeiro leva a rodada. Dica com o nome (ou pedaço dele) dá a
 * rodada às outras duplas; fora da vez, as mensagens são ignoradas (a
 * pessoa pode estar falando de outra coisa). Até 4 dicas por dupla; 5 rodadas.
 */
export const DUPLAS_GUESS_SECONDS = 30;
export const DUPLAS_MAX_CLUES = 4;
export const DUPLAS_MAX_WORDS = 3;
/** Cores das duplas (imagem e legenda). */
export const DUPLAS_COLORS = ['#38BDF8', '#FB923C', '#C084FC', '#F472B6'];

export const DUPLAS_RULES = [
  'O bot sorteia as duplas (4, 6 ou 8 pessoas). Em cada rodada sai um segredo de futebol: craque, clube, seleção, técnico, estádio...',
  'Em cada dupla, um recebe o segredo no privado e dá as dicas; o outro adivinha. Os papéis trocam a cada rodada.',
  `Na vez da dupla: 1 dica no grupo (até ${DUPLAS_MAX_WORDS} palavras, ${PARTY_CONFIG.duplas.seconds}s) e 1 palpite do parceiro (${DUPLAS_GUESS_SECONDS}s). Errou: passa para a próxima dupla.`,
  'A dupla que acertar primeiro leva a rodada. Dica com o nome do segredo (ou pedaço dele)? A rodada vai para as outras duplas. Fora da vez, as mensagens são ignoradas.',
  `Até ${DUPLAS_MAX_CLUES} dicas por dupla. ${PARTY_CONFIG.duplas.rounds} rodadas: vence a dupla que levar mais.`,
  'Tema: *abrir duplas geral* (filmes, lugares, artistas...), *abrir duplas tudo* ou qualquer tema do Impostor (*abrir duplas filmes*, *capitais*, *craque brasileiro*...). Sem tema: futebol.',
];

export function newDuplas(
  pack: string | null = null,
): Pick<DuplasParty, 'game' | 'teams' | 'round' | 'totalRounds' | 'secrets' | 'turn' | 'phase' | 'clues' | 'winners' | 'penalty' | 'closed' | 'pack'> {
  return { game: 'duplas', teams: [], round: -1, totalRounds: PARTY_CONFIG.duplas.rounds!, secrets: [], turn: 0, phase: 'clue', clues: [], winners: [], penalty: [], closed: false, pack };
}

/** Tema da partida para mostrar ("futebol (misturado)", "filme"...). */
export const duplasPackLabel = (state: Pick<DuplasParty, 'pack'>) => impostorThemeLabel(state.pack ?? IMPOSTOR_FUTEBOL) ?? 'futebol';

const nameOf = (state: DuplasParty, jid: string | undefined) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
/** Quem dá a dica (recebe o segredo) e quem adivinha, na rodada atual. */
export const giverOf = (state: DuplasParty, team: number, round = state.round) => state.teams[team][round % 2];
export const guesserOf = (state: DuplasParty, team: number, round = state.round) => state.teams[team][(round + 1) % 2];
export const secretOf = (state: DuplasParty, round = state.round) => getImpostorSecret(state.secrets[round])!;
export const teamLabel = (state: DuplasParty, team: number) => `${nameOf(state, state.teams[team][0])} e ${nameOf(state, state.teams[team][1])}`;
/** Rodadas que cada dupla levou. */
export const teamScores = (state: DuplasParty) => state.teams.map((_, t) => state.winners.filter((w) => w.includes(t)).length);

/** Mensagem no privado de quem dá a dica. */
export function duplasCard(state: DuplasParty, jid: string): string | null {
  const team = state.teams.findIndex((t) => t.includes(jid));
  if (team < 0 || state.round < 0 || giverOf(state, team) !== jid) return null;
  const secret = secretOf(state);
  return (
    `🤫 *Duplas* · rodada ${state.round + 1}/${state.totalRounds}: o segredo é *${secret.name}* (tema: ${secret.theme}).\n\n` +
    `Você dá as dicas para *${nameOf(state, guesserOf(state, team))}*. Na vez da sua dupla, mande no grupo 1 dica de até ${DUPLAS_MAX_WORDS} palavras. ` +
    'Não fale o nome nem pedaço dele: a rodada vai para as outras duplas.'
  );
}

const board = (state: DuplasParty, phase: 'sorteio' | 'rodada' | 'resultado' | 'final', caption: string): Outgoing => ({
  type: 'image',
  image: { kind: 'duplasBoard', phase, state: structuredClone(state) },
  caption,
});

export function startDuplas(state: DuplasParty, deps: PartyDeps): Outgoing[] {
  const n = state.players.length;
  if (n % 2 !== 0) {
    return [text(`Duplas precisa de número par: são ${n} na sala. Mais 1 pessoa manda *entrar*, ou alguém manda *sair*, e o anfitrião manda *começar* de novo.`)];
  }
  const order = shuffle(state.players.map((p) => p.jid), deps.rng);
  state.teams = Array.from({ length: n / 2 }, (_, i) => [order[2 * i], order[2 * i + 1]]);
  state.secrets = freshFirst(impostorPool(state.pack ?? IMPOSTOR_FUTEBOL).map((s) => s.id), deps.rng, deps.seen).slice(0, state.totalRounds);
  state.totalRounds = state.secrets.length;
  state.winners = [];
  state.penalty = [];
  state.status = 'PLAYING';
  state.round = -1;
  const list = state.teams.map((_, t) => `• *Dupla ${t + 1}*: ${teamLabel(state, t)}`).join('\n');
  return [
    board(state, 'sorteio', `👥 *Duplas* valendo! Tema: *${duplasPackLabel(state)}*. As duplas sorteadas:\n${list}\n\n${state.totalRounds} rodadas: em cada uma, um da dupla dá a dica e o outro adivinha.`),
    ...openDuplasRound(state, deps),
  ];
}

/** Prompt da vez: dica (de quem sabe o segredo) ou palpite (do parceiro). */
function turnLine(state: DuplasParty): string {
  const t = state.turn;
  return state.phase === 'clue'
    ? `Vez da *dupla ${t + 1}*: *${nameOf(state, giverOf(state, t))}*, mande a dica (até ${DUPLAS_MAX_WORDS} palavras). ${PARTY_CONFIG.duplas.seconds}s.`
    : `*${nameOf(state, guesserOf(state, t))}*, seu palpite (1 chance). ${DUPLAS_GUESS_SECONDS}s.`;
}

export function openDuplasRound(state: DuplasParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.turn = state.round % state.teams.length;
  state.phase = 'clue';
  state.clues = [];
  state.closed = false;
  state.warned = [];
  const secret = secretOf(state);
  const givers = state.teams.map((_, t) => `${nameOf(state, giverOf(state, t))} (dupla ${t + 1})`).join(', ');
  return [
    board(state, 'rodada', `🎯 *Rodada ${state.round + 1}/${state.totalRounds}* · tema: *${secret.theme}*\nO segredo foi no privado de: ${givers}.\n\n${turnLine(state)}`),
    ...state.teams.map((_, t) => ({ type: 'dm' as const, to: giverOf(state, t), name: nameOf(state, giverOf(state, t)), text: duplasCard(state, giverOf(state, t))! })),
    schedule(state, PARTY_CONFIG.duplas.seconds, deps.now.getTime(), 'dp'),
  ];
}

/** O texto cita o segredo (o nome inteiro, uma palavra dele ou um apelido)? */
export function mentionsSecret(secretId: string, raw: string): boolean {
  const words = normalize(raw).split(' ').filter(Boolean);
  return givesAway(secretId, raw) || words.some((w) => givesAway(secretId, w));
}

const wordCount = (raw: string) => normalize(raw).split(' ').filter(Boolean).length;

export function duplasAnswer(state: DuplasParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  if (state.closed || state.round < 0) return [];
  const raw = msg.text.trim();
  if (!normalize(raw)) return [];
  const team = state.teams.findIndex((t) => t.includes(player.jid));
  if (team < 0) return [];
  const isGiver = giverOf(state, team) === player.jid;
  // "carta"/"segredo": quem dá a dica recebe o segredo de novo no privado.
  if (['carta', 'segredo', 'meu segredo', 'minha carta'].includes(normalize(raw))) {
    return isGiver ? save([react(msg, '📩'), { type: 'dm', to: player.jid, name: nameOf(state, player.jid), text: duplasCard(state, player.jid)! }]) : [];
  }
  // Fora da vez (conversa, palpite de outra dupla, o nome dito por quem não está jogando agora): ignora.
  // Só vale a dica de quem está na vez e o palpite do parceiro dele.
  if (team !== state.turn) return [];
  if (state.phase === 'clue') {
    if (!isGiver) return [];
    if (wordCount(raw) > DUPLAS_MAX_WORDS) return warnOnce(state, player.jid, `*${nameOf(state, player.jid)}*, a dica tem até ${DUPLAS_MAX_WORDS} palavras. Mande de novo.`, save);
    // A dica com o nome (ou pedaço dele): a rodada vai para as outras duplas.
    if (mentionsSecret(state.secrets[state.round], raw)) {
      return save(closeDuplasRound(state, deps, state.teams.map((_, t) => t).filter((t) => t !== team), team, `🚫 A dica de *${nameOf(state, player.jid)}* tinha o segredo!`));
    }
    state.clues.push({ team, text: raw.slice(0, 40), guess: null });
    state.phase = 'guess';
    player.missed = 0;
    return save([react(msg, '✅'), text(`💬 Dica da dupla ${team + 1}: *${raw.slice(0, 40)}*\n${turnLine(state)}`), schedule(state, DUPLAS_GUESS_SECONDS, deps.now.getTime(), 'dp')]);
  }
  // Palpite: só o parceiro de quem deu a dica, 1 chance.
  if (isGiver || /[\n]/.test(raw)) return [];
  const secret = secretOf(state);
  const last = state.clues[state.clues.length - 1];
  if (last) last.guess = raw.slice(0, 40);
  player.missed = 0;
  if (answerMatches([secret.name, ...secret.aliases], normalizeAnswer(raw))) {
    return save([react(msg, '✅'), ...closeDuplasRound(state, deps, [team], null, `✅ *${nameOf(state, player.jid)}* acertou!`)]);
  }
  return save([react(msg, '❌'), ...nextTurn(state, deps)]);
}

/** Passa a vez para a próxima dupla; acabou o limite de dicas, a rodada fica sem ponto. */
function nextTurn(state: DuplasParty, deps: PartyDeps, lead: Outgoing[] = []): Outgoing[] {
  if (state.clues.length >= DUPLAS_MAX_CLUES * state.teams.length) return [...lead, ...closeDuplasRound(state, deps, [], null, 'Acabaram as dicas e ninguém acertou.')];
  state.turn = (state.turn + 1) % state.teams.length;
  state.phase = 'clue';
  state.warned = [];
  return [...lead, text(turnLine(state)), schedule(state, PARTY_CONFIG.duplas.seconds, deps.now.getTime(), 'dp')];
}

/** A liderança não pode mais ser alcançada? */
export function duplasDecided(state: DuplasParty): boolean {
  const left = state.totalRounds - (state.round + 1);
  const scores = teamScores(state).sort((a, b) => b - a);
  return scores.length > 1 && scores[0] - scores[1] > left;
}

export function closeDuplasRound(state: DuplasParty, deps: PartyDeps, winners: number[], penalty: number | null, lead: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  state.winners[state.round] = winners;
  state.penalty[state.round] = penalty;
  for (const t of winners) for (const jid of state.teams[t]) award(state.players.find((p) => p.jid === jid)!, 1, deps.now.getTime());
  const secret = secretOf(state);
  const who = winners.length ? `Ponto para ${winners.map((t) => `a *dupla ${t + 1}* (${teamLabel(state, t)})`).join(' e ')}.` : 'Ninguém pontuou.';
  const caption = `${lead} Era *${secret.name}*. ${who}`;
  const last = state.round >= state.totalRounds - 1;
  if (last || duplasDecided(state)) return [board(state, 'resultado', caption), ...finishDuplas(state, last ? '' : 'Decidido antes do fim: ninguém alcança mais a dupla líder.')];
  return [board(state, 'resultado', caption), ...pauseBeforeNext(state, deps)];
}

export function duplasTimeout(state: DuplasParty, deps: PartyDeps): Outgoing[] {
  if (state.closed) return [];
  const t = state.turn;
  if (state.phase === 'clue') {
    state.clues.push({ team: t, text: null, guess: null });
    const p = state.players.find((x) => x.jid === giverOf(state, t));
    if (p) p.missed += 1;
    return nextTurn(state, deps, [text(`⏱️ *${nameOf(state, giverOf(state, t))}* não deu dica: passa a vez.`)]);
  }
  return nextTurn(state, deps, [text(`⏱️ *${nameOf(state, guesserOf(state, t))}* não palpitou.`)]);
}

export function skipDuplas(state: DuplasParty, deps: PartyDeps): Outgoing[] {
  return closeDuplasRound(state, deps, [], null, 'Rodada encerrada pelo anfitrião.');
}

/** Fim: ranking das duplas por rodadas vencidas. */
export function finishDuplas(state: DuplasParty, reason: string): Outgoing[] {
  state.status = 'FINISHED';
  state.deadline = null;
  state.timerToken = null;
  const scores = teamScores(state);
  const best = Math.max(0, ...scores);
  const top = best > 0 ? scores.map((s, t) => (s === best ? t : -1)).filter((t) => t >= 0) : [];
  pendingResults.set(
    state,
    state.players.map((p) => {
      const t = state.teams.findIndex((x) => x.includes(p.jid));
      return { player: { jid: p.jid, name: p.name }, result: top.includes(t) ? (top.length > 1 ? 'draw' : 'win') : 'loss' };
    }),
  );
  const headline = !top.length
    ? 'Ninguém pontuou.'
    : top.length > 1
      ? `🤝 Empate: ${top.map((t) => `dupla ${t + 1} (${teamLabel(state, t)})`).join(' e ')}, com ${best} rodada${best === 1 ? '' : 's'}.`
      : `🏆 A *dupla ${top[0] + 1}* (${teamLabel(state, top[0])}) venceu com ${best} rodada${best === 1 ? '' : 's'}.`;
  const lines = state.teams
    .map((_, t) => ({ t, s: scores[t] }))
    .sort((a, b) => b.s - a.s)
    .map(({ t, s }) => `Dupla ${t + 1} (${teamLabel(state, t)}) — ${s}`);
  return [board(state, 'final', [reason, headline, lines.join('\n'), 'Mande *abrir duplas* para jogar de novo.'].filter(Boolean).join('\n\n'))];
}
