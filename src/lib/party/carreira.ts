import { firstName, looksLikePlayerName, normalize } from '../game/text';
import type { CarreiraParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import { POSITION_LABEL } from '../game/types';
import { coherenceScore } from '../players/keys';
import type { PlayerRecord } from '../players/types';
import { BASE_LOADING, cardOf, careerPath, pickFresh, rivalPath } from './basegames';
import { PARTY_CONFIG, PartyDeps, Save, award, finishByScore, pauseBeforeNext, react, schedule, scoreImage, text } from './common';

/**
 * Carreira: o bot mostra a trajetória de um jogador conhecido ("São Paulo →
 * Real Madrid → Milan"). A cada 25 s sai uma dica extra (posição e seleção,
 * década, iniciais). 1 palpite por pessoa a cada dica; o primeiro que acertar
 * leva, e quanto antes, mais pontos. Gerado da base: não acaba.
 */
export const CARREIRA_POINTS = [100, 70, 50, 30];

export const CARREIRA_RULES = [
  'O bot mostra a trajetória de clubes de um jogador. Quem é?',
  `A cada ${PARTY_CONFIG.carreira.seconds}s sai uma dica extra. 1 palpite por pessoa a cada dica.`,
  `O primeiro que acertar leva: ${CARREIRA_POINTS.join(', ')} pontos (da 1ª à última dica).`,
  'Vale o nome pelo qual ele é conhecido ou o nome completo (sem apelido nem erro de digitação).',
];

export const CARREIRA_INVERTIDA_RULES = [
  'Carreira Invertida: a trajetória aparece com cada clube trocado pelo RIVAL dele (Flamengo vira Fluminense, Real Madrid vira Barcelona).',
  'Clube sem rival conhecido aparece como "?". Quem é o jogador?',
  `A cada ${PARTY_CONFIG.carreira.seconds}s sai uma dica extra. 1 palpite por pessoa a cada dica.`,
  `O primeiro que acertar leva: ${CARREIRA_POINTS.join(', ')} pontos (da 1ª à última dica). Na revelação, a carreira de verdade.`,
];

export function newCarreira(
  inverted = false,
): Pick<CarreiraParty, 'game' | 'round' | 'totalRounds' | 'cards' | 'clue' | 'attempts' | 'guesses' | 'solved' | 'inverted'> {
  return { game: 'carreira', round: -1, totalRounds: PARTY_CONFIG.carreira.rounds!, cards: [], clue: 0, attempts: [], guesses: [], solved: false, inverted };
}

/** Nome da variante (sala, legendas e "jogar de novo"). */
export const carreiraTitle = (state: Pick<CarreiraParty, 'inverted'>) => (state.inverted ? 'Carreira Invertida' : 'Carreira');
/** Carreira com rival conhecido em pelo menos 3 clubes e em 60% da trajetória. */
export const invertible = (path: string[], known: number) => known >= 3 && known / path.length >= 0.6;

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => w.length > 2 || /^[A-ZÁÉÍÓÚ]/.test(w))
    .map((w) => `${w[0].toUpperCase()}.`)
    .join(' ');
}

/** Dicas extras, da mais vaga para a mais forte. */
export function careerClues(r: PlayerRecord): string[] {
  const clues: string[] = [];
  const pos = r.positions.map((p) => POSITION_LABEL[p]).join('/');
  const who = [pos ? `Posição: ${pos}` : '', r.nationality ? `Seleção: ${r.nationality}` : ''].filter(Boolean).join(' · ');
  if (who) clues.push(who);
  if (r.birthDate) clues.push(`Nasceu nos anos ${r.birthDate.slice(2, 3)}0 (${r.birthDate.slice(0, 4)})`);
  clues.push(`Iniciais: ${initials(r.name)} (${r.name.replace(/\s/g, '').length} letras)`);
  return clues.slice(0, 3);
}

export async function startCarreira(state: CarreiraParty, deps: PartyDeps): Promise<Outgoing[]> {
  // Na invertida, amostra maior: só serve quem passou por clubes com rival conhecido.
  const sample = await deps.store.samplePlayers({ minSitelinks: 35, minClubs: 3, limit: state.inverted ? 600 : 200 });
  const usable = sample
    .map((record) => {
      const truePath = careerPath(record);
      if (!state.inverted) return { record, path: truePath, truePath, ok: true };
      const inv = rivalPath(record);
      return { record, path: inv.path, truePath, ok: inv.path.length === truePath.length && invertible(inv.path, inv.known) };
    })
    .filter((x) => x.ok && x.path.length >= 3 && x.path.length <= 12);
  const picked = pickFresh(usable, state.totalRounds, deps);
  if (picked.length < 3) {
    state.status = 'CANCELLED';
    return [text(BASE_LOADING)];
  }
  state.cards = picked.map(({ record, path, truePath }) => ({ ...cardOf(record), path, clues: careerClues(record), ...(state.inverted ? { truePath } : {}) }));
  state.totalRounds = state.cards.length;
  state.status = 'PLAYING';
  state.round = -1;
  const how = state.inverted ? ' Cada clube da trajetória virou o *rival* dele.' : '';
  return [text(`*${carreiraTitle(state)}* valendo! ${state.players.length} jogadores, ${state.totalRounds} carreiras.${how}`), ...openCarreiraRound(state, deps)];
}

export function openCarreiraRound(state: CarreiraParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.clue = 0;
  state.attempts = [];
  state.guesses = [];
  state.solved = false;
  state.warned = [];
  const card = state.cards[state.round];
  return [
    text(
      `*Rodada ${state.round + 1}/${state.totalRounds}* · De quem é esta carreira?${state.inverted ? ' (os clubes viraram os *rivais*)' : ''}\n\n` +
        `${card.path.join(' → ')}\n\n` +
        `1 palpite por pessoa. Agora vale ${CARREIRA_POINTS[0]}; nova dica em ${PARTY_CONFIG.carreira.seconds}s.`,
    ),
    schedule(state, PARTY_CONFIG.carreira.seconds, deps.now.getTime(), 'cr'),
  ];
}

export function carreiraAnswer(state: CarreiraParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  if (state.solved || state.attempts.includes(player.jid)) return [];
  const raw = msg.text.trim();
  if (!looksLikePlayerName(raw)) return [];
  const guess = normalize(raw);
  if (state.guesses.includes(guess)) return [];
  state.attempts.push(player.jid);
  state.guesses.push(guess);
  player.missed = 0;
  const card = state.cards[state.round];
  if (coherenceScore(raw, card.names) === 0) return save([react(msg, '❌')]);
  const points = CARREIRA_POINTS[Math.min(state.clue, CARREIRA_POINTS.length - 1)];
  award(player, points, deps.now.getTime());
  state.solved = true;
  return save([react(msg, '✅'), ...reveal(state, deps, `✅ *${firstName(player.name)}* acertou (+${points}): era *${card.name}*.${truth(card)}`)]);
}

/** Prazo da dica: solta a próxima ou revela. */
export function carreiraTimeout(state: CarreiraParty, deps: PartyDeps): Outgoing[] {
  const card = state.cards[state.round];
  if (state.clue < card.clues.length) {
    state.clue += 1;
    state.attempts = [];
    const points = CARREIRA_POINTS[Math.min(state.clue, CARREIRA_POINTS.length - 1)];
    const last = state.clue === card.clues.length;
    return [
      text(`💡 *Dica ${state.clue}:* ${card.clues[state.clue - 1]}\n${card.path.join(' → ')}\nVale ${points}.${last ? ' Última dica!' : ''} Todos podem palpitar de novo.`),
      schedule(state, PARTY_CONFIG.carreira.seconds, deps.now.getTime(), 'cr'),
    ];
  }
  return reveal(state, deps, `⏱️ Ninguém acertou. Era *${card.name}*.${truth(card)}`);
}

/** Na invertida, a revelação mostra a carreira de verdade. */
const truth = (card: CarreiraParty['cards'][number]) => (card.truePath ? `\nA carreira de verdade: ${card.truePath.join(' → ')}.` : '');

function reveal(state: CarreiraParty, deps: PartyDeps, headline: string): Outgoing[] {
  state.solved = true;
  state.deadline = null;
  state.timerToken = null;
  if (state.round >= state.totalRounds - 1) return finishCarreira(state, headline);
  return [text(headline), scoreImage(state, false), ...pauseBeforeNext(state, deps)];
}

export function finishCarreira(state: CarreiraParty, reason: string): Outgoing[] {
  return finishByScore(state, reason, state.inverted ? 'abrir carreira invertida' : 'abrir carreira');
}

export function skipCarreira(state: CarreiraParty, deps: PartyDeps): Outgoing[] {
  return reveal(state, deps, `Rodada encerrada pelo anfitrião. Era *${state.cards[state.round].name}*.${truth(state.cards[state.round])}`);
}
