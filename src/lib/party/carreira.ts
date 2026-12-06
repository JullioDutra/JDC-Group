import { firstName, looksLikePlayerName, normalize } from '../game/text';
import type { CarreiraParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import { POSITION_LABEL } from '../game/types';
import { coherenceScore } from '../players/keys';
import type { PlayerRecord } from '../players/types';
import { BASE_LOADING, cardOf, careerPath, pickFresh, playedInBrazil, rivalPath } from './basegames';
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

/**
 * Trajetória (rodada 23): os clubes aparecem um por vez ("Santos → ?").
 * 1 palpite por pessoa a cada clube; o próximo sai quando todos palpitaram ou
 * em 25 s. Quanto antes acertar, mais vale. Sem acerto até o último clube:
 * 2 dicas extras (posição e seleção; iniciais) antes da revelação.
 */
export const TRAIL_POINTS = [100, 80, 60, 40, 30, 20];
export const TRAIL_CLUE_POINTS = [15, 10];
export const TRAIL_MIN_CLUBS = 4;
export const TRAIL_MAX_CLUBS = 10;
export type TrailKind = NonNullable<CarreiraParty['trail']>['kind'];

export const TRAJETORIA_RULES = [
  'Trajetória: a carreira de um jogador aparece *um clube por vez* ("Santos → ?"). Quem é?',
  `1 palpite por pessoa a cada clube. O próximo clube aparece quando todos palpitaram ou em ${PARTY_CONFIG.carreira.seconds}s.`,
  `Quanto antes acertar, mais vale: ${TRAIL_POINTS.join(', ')} (do 1º clube em diante). Só o primeiro que acertar leva.`,
  `Chegou ao último clube sem acerto? Saem 2 dicas (posição e seleção; iniciais), valendo ${TRAIL_CLUE_POINTS.join(' e ')}.`,
  'Variações: *abrir trajetória brasileirão* (quem passou por clube brasileiro) e *abrir trajetória difícil* (menos famosos).',
];

export function newCarreira(
  inverted = false,
  trail?: TrailKind,
): Pick<CarreiraParty, 'game' | 'round' | 'totalRounds' | 'cards' | 'clue' | 'attempts' | 'guesses' | 'solved' | 'inverted' | 'trail'> {
  return {
    game: 'carreira', round: -1, totalRounds: PARTY_CONFIG.carreira.rounds!, cards: [], clue: 0, attempts: [], guesses: [], solved: false, inverted,
    ...(trail ? { trail: { kind: trail, step: 0 } } : {}),
  };
}

const TRAIL_TITLE: Record<TrailKind, string> = { normal: 'Trajetória', brasileirao: 'Trajetória Brasileirão', dificil: 'Trajetória Difícil' };
const TRAIL_COMMAND: Record<TrailKind, string> = { normal: 'abrir trajetória', brasileirao: 'abrir trajetória brasileirão', dificil: 'abrir trajetória difícil' };

/** Nome da variante (sala, legendas e "jogar de novo"). */
export const carreiraTitle = (state: Pick<CarreiraParty, 'inverted' | 'trail'>) =>
  state.trail ? TRAIL_TITLE[state.trail.kind] : state.inverted ? 'Carreira Invertida' : 'Carreira';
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

/** Jogadores da Trajetória: 4 a 10 clubes; brasileirão = passou por clube do Brasil; difícil = menos famosos. */
async function trailCards(state: CarreiraParty, deps: PartyDeps): Promise<CarreiraParty['cards']> {
  const kind = state.trail!.kind;
  const hard = kind === 'dificil';
  const sample = await deps.store.samplePlayers({ minSitelinks: hard ? 18 : 35, minClubs: TRAIL_MIN_CLUBS, limit: hard ? 900 : 400 });
  const usable = sample
    .map((record) => ({ record, path: careerPath(record) }))
    .filter((x) => x.path.length >= TRAIL_MIN_CLUBS && x.path.length <= TRAIL_MAX_CLUBS)
    .filter((x) => kind !== 'brasileirao' || playedInBrazil(x.record));
  // Difícil: fica com os menos famosos da amostra (se sobrar pouco, vale a amostra toda).
  const hardOnes = usable.filter((x) => x.record.sitelinks < 35);
  const pool = hard && hardOnes.length >= state.totalRounds ? hardOnes : usable;
  return pickFresh(pool, state.totalRounds, deps).map(({ record, path }) => {
    const clues = careerClues(record);
    return { ...cardOf(record), path, clues: [clues[0], clues.at(-1)!].filter((c, i, all) => c && all.indexOf(c) === i) };
  });
}

export async function startCarreira(state: CarreiraParty, deps: PartyDeps): Promise<Outgoing[]> {
  if (state.trail) {
    const cards = await trailCards(state, deps);
    if (cards.length < 3) {
      state.status = 'CANCELLED';
      return [text(BASE_LOADING)];
    }
    state.cards = cards;
    state.totalRounds = cards.length;
    state.status = 'PLAYING';
    state.round = -1;
    return [
      text(`*${carreiraTitle(state)}* valendo! ${state.players.length} jogadores, ${state.totalRounds} trajetórias. Os clubes aparecem um por vez: quanto antes acertar, mais vale.`),
      ...openCarreiraRound(state, deps),
    ];
  }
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

/** Trajetória: o caminho até o clube da vez ("Santos → Barcelona → ?"). */
const trailText = (state: CarreiraParty) => {
  const card = state.cards[state.round];
  const step = state.trail!.step;
  return `${card.path.slice(0, step).join(' → ')}${step < card.path.length ? ' → ?' : ' (fim)'}`;
};

/** Pontos de agora na Trajetória: pelo clube da vez; nas dicas extras, menos. */
const trailPoints = (state: CarreiraParty) =>
  state.clue > 0 ? TRAIL_CLUE_POINTS[Math.min(state.clue - 1, TRAIL_CLUE_POINTS.length - 1)] : TRAIL_POINTS[Math.min(state.trail!.step - 1, TRAIL_POINTS.length - 1)];

export function openCarreiraRound(state: CarreiraParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.clue = 0;
  state.attempts = [];
  state.guesses = [];
  state.solved = false;
  state.warned = [];
  const card = state.cards[state.round];
  if (state.trail) {
    state.trail.step = 1;
    return [
      text(
        `*Rodada ${state.round + 1}/${state.totalRounds}* · De quem é esta trajetória?\n\n` +
          `${trailText(state)}\n\n` +
          `1 palpite por pessoa. Agora vale ${trailPoints(state)}; o próximo clube sai em ${PARTY_CONFIG.carreira.seconds}s (ou quando todos palpitarem).`,
      ),
      schedule(state, PARTY_CONFIG.carreira.seconds, deps.now.getTime(), 'cr'),
    ];
  }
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
  if (coherenceScore(raw, card.names) === 0) {
    // Trajetória: todos já palpitaram neste clube? Sai o próximo na hora.
    if (state.trail && state.players.filter((p) => p.missed < 99).every((p) => state.attempts.includes(p.jid))) {
      return save([react(msg, '❌'), ...carreiraTimeout(state, deps)]);
    }
    return save([react(msg, '❌')]);
  }
  const points = state.trail ? trailPoints(state) : CARREIRA_POINTS[Math.min(state.clue, CARREIRA_POINTS.length - 1)];
  award(player, points, deps.now.getTime());
  state.solved = true;
  const hit = { who: firstName(player.name), points, step: state.clue > 0 ? null : state.trail?.step ?? null };
  return save([react(msg, '✅'), ...reveal(state, deps, `✅ *${firstName(player.name)}* acertou (+${points}): era *${card.name}*.${truth(card)}`, hit)]);
}

/** Trajetória: próximo clube, depois as 2 dicas, depois a revelação. */
function trailTimeout(state: CarreiraParty, deps: PartyDeps): Outgoing[] {
  const card = state.cards[state.round];
  const trail = state.trail!;
  state.attempts = [];
  if (trail.step < card.path.length) {
    trail.step += 1;
    const last = trail.step === card.path.length;
    return [
      text(`➡️ *Clube ${trail.step} de ${card.path.length}*\n${trailText(state)}\nVale ${trailPoints(state)}.${last ? ' É o último clube!' : ''} Todos podem palpitar de novo.`),
      schedule(state, PARTY_CONFIG.carreira.seconds, deps.now.getTime(), 'cr'),
    ];
  }
  if (state.clue < card.clues.length) {
    state.clue += 1;
    const last = state.clue === card.clues.length;
    return [
      text(`💡 *Dica ${state.clue}:* ${card.clues[state.clue - 1]}\n${trailText(state)}\nVale ${trailPoints(state)}.${last ? ' Última chance!' : ''}`),
      schedule(state, PARTY_CONFIG.carreira.seconds, deps.now.getTime(), 'cr'),
    ];
  }
  return reveal(state, deps, `⏱️ Ninguém acertou. Era *${card.name}*.`, { who: null, points: 0, step: null });
}

/** Prazo da dica: solta a próxima ou revela. */
export function carreiraTimeout(state: CarreiraParty, deps: PartyDeps): Outgoing[] {
  if (state.trail) return trailTimeout(state, deps);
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

type Hit = { who: string | null; points: number; step: number | null };

function reveal(state: CarreiraParty, deps: PartyDeps, headline: string, hit?: Hit): Outgoing[] {
  state.solved = true;
  state.deadline = null;
  state.timerToken = null;
  // Trajetória: a imagem da carreira inteira, com o clube do acerto em destaque.
  const board = state.trail ? [trailImage(state, headline, hit)] : [text(headline)];
  if (state.round >= state.totalRounds - 1) return [...(state.trail ? board : []), ...finishCarreira(state, state.trail ? '' : headline)];
  return [...board, scoreImage(state, false), ...pauseBeforeNext(state, deps)];
}

function trailImage(state: CarreiraParty, caption: string, hit?: Hit): Outgoing {
  const card = state.cards[state.round];
  return {
    type: 'image',
    image: {
      kind: 'trailBoard', title: carreiraTitle(state), name: card.name, path: card.path, hitStep: hit?.step ?? null,
      ...(hit?.who ? { who: hit.who, points: hit.points } : {}), round: state.round + 1, total: state.totalRounds,
    },
    caption,
  };
}

export function finishCarreira(state: CarreiraParty, reason: string): Outgoing[] {
  return finishByScore(state, reason, state.trail ? TRAIL_COMMAND[state.trail.kind] : state.inverted ? 'abrir carreira invertida' : 'abrir carreira');
}

export function skipCarreira(state: CarreiraParty, deps: PartyDeps): Outgoing[] {
  return reveal(state, deps, `Rodada encerrada pelo anfitrião. Era *${state.cards[state.round].name}*.${truth(state.cards[state.round])}`, { who: null, points: 0, step: null });
}
