import type { Outgoing, PartyGame, PartyState } from '../game/types';

/**
 * "Temperos" dos jogos de pergunta (plano 65): *turbo* (metade do tempo),
 * *virada* (as duas últimas rodadas valem o dobro) e *placar secreto*
 * (ninguém vê a pontuação até o fim). Dá para juntar.
 */
export type Spice = 'turbo' | 'virada' | 'secreto';

/** Jogos de pergunta em rodadas, com pontos: onde os temperos valem. */
export const SPICY_GAMES: PartyGame[] = [
  'quetime', 'quemeh', 'intruso', 'emoji', 'relampago', 'bandeira', 'chute', 'linha', 'fato', 'carreira', 'rosto', 'cravada', 'anagrama', 'ponte', 'alfabeto',
];

const SPICE_WORDS: Array<[Spice, RegExp]> = [
  ['secreto', /(^| )(placar secreto|placar cego|as cegas)$/],
  ['turbo', /(^| )turbo$/],
  ['virada', /(^| )(da )?virada$/],
];

/** Tira os temperos do fim: "abrir quem e turbo virada" → { rest: "abrir quem e", spices: [...] }. */
export function splitSpices(norm: string): { rest: string; spices: Spice[] } {
  let rest = norm;
  const spices: Spice[] = [];
  for (let again = true; again; ) {
    again = false;
    for (const [spice, re] of SPICE_WORDS) {
      if (!spices.includes(spice) && re.test(rest)) {
        rest = rest.replace(re, '').trim();
        spices.push(spice);
        again = true;
      }
    }
  }
  return { rest, spices };
}

export const SPICE_TEXT: Record<Spice, string> = {
  turbo: '⚡ *Turbo*: metade do tempo em tudo.',
  virada: '🔥 *Virada*: as 2 últimas rodadas valem o dobro.',
  secreto: '🙈 *Placar secreto*: a pontuação só aparece no fim.',
};

export const spicesOf = (state: PartyState): Spice[] => state.spices ?? [];

const total = (state: PartyState) => ('totalRounds' in state && typeof state.totalRounds === 'number' ? state.totalRounds : 0);
const roundOf = (state: PartyState) => ('round' in state && typeof state.round === 'number' ? state.round : -1);

/** A rodada vale o dobro? (as duas últimas; com menos de 4 rodadas, só a última) */
export function isDouble(state: PartyState, round = roundOf(state)): boolean {
  const n = total(state);
  return spicesOf(state).includes('virada') && n > 1 && round >= n - (n >= 4 ? 2 : 1) && round < n;
}

interface SpiceSnapshot {
  round: number;
  scores: Record<string, number>;
  double: boolean;
  gains: string[];
}

/** Como a partida estava quando a mensagem chegou (só enquanto ela é tratada). */
const live = new WeakMap<PartyState, SpiceSnapshot>();

export function watchSpices(state: PartyState): void {
  if (!spicesOf(state).length) return;
  live.set(state, { round: roundOf(state), scores: Object.fromEntries(state.players.map((p) => [p.jid, p.score])), double: isDouble(state), gains: [] });
}

/**
 * Dobra o que foi ganho nesta mensagem, se a rodada é da virada. É chamado
 * antes de todo placar e do fim do jogo (senão o campeão sairia sem o dobro);
 * chamar de novo não dobra duas vezes.
 */
export function settleDouble(state: PartyState): void {
  const before = live.get(state);
  if (!before?.double) return;
  for (const p of state.players) {
    const gain = p.score - (before.scores[p.jid] ?? 0);
    if (gain > 0) {
      p.score += gain;
      before.gains.push(`${p.name.split(' ')[0]} +${gain}`);
    }
    before.scores[p.jid] = p.score;
  }
}

/**
 * O jogo não sabe que está temperado: o tempo cai no `schedule`, o dobro vem da
 * diferença dos pontos, e aqui só se ajusta o que o grupo lê.
 */
export function applySpices(state: PartyState, out: Outgoing[], seconds: number[]): Outgoing[] {
  const spices = spicesOf(state);
  const before = live.get(state);
  if (!spices.length || !before) return out;
  settleDouble(state);
  live.delete(state);
  let result = [...out];
  if (before.gains.length) {
    const at = result.findIndex((o) => o.type === 'image' && o.image.kind === 'partyScore');
    result.splice(at < 0 ? result.length : at, 0, say(`🔥 *Rodada em dobro*: mais ${before.gains.join(', ')}.`));
  }
  if (spices.includes('secreto') && state.status === 'PLAYING') {
    result = result.filter((o) => !(o.type === 'image' && o.image.kind === 'partyScore' && !o.image.final));
  }
  if (spices.includes('turbo')) {
    const half = (s: string) => s.replace(/\b(\d+) ?s\b/g, (whole, n) => (seconds.includes(Number(n)) ? `${turboSeconds(Number(n))}s` : whole));
    result = result.map((o) => (o.type === 'text' ? { ...o, text: half(o.text) } : o.type === 'image' && o.caption ? { ...o, caption: half(o.caption) } : o));
  }
  const now = roundOf(state);
  if (state.status === 'PLAYING' && now !== before.round && isDouble(state, now)) {
    // Antes do pedido da rodada nova, que é o último texto ou imagem.
    const last = result.map((o) => o.type === 'text' || o.type === 'image').lastIndexOf(true);
    result.splice(Math.max(0, last), 0, say('🔥 *Rodada da virada*: tudo vale o DOBRO.'));
  }
  return result;
}

const say = (t: string): Outgoing => ({ type: 'text', text: t });

/** Metade do tempo, sem ficar impossível de digitar. */
export const turboSeconds = (seconds: number) => Math.max(7, Math.ceil(seconds / 2));
