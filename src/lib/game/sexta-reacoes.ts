import type { Store } from '../store/types';
import { firstName } from './text';
import type { MatchPlayer, Outgoing, SextaPose } from './types';

/**
 * Reações da Sexta-Feira (plano 51.6): depois de cada partida que entra no
 * ranking, ela confere a sequência de quem jogou e posta no máximo uma
 * imagem. Ordem quando acontece mais de uma: sequência de vitórias, jejum
 * quebrado, marco de vitórias e azarão. A sequência fica guardada por grupo
 * (desde esta versão); o empate quebra a sequência de vitórias e conta como
 * jogo sem vencer. O admin desliga com "sexta reações off".
 */

export type ResultRow = { player: MatchPlayer; result: 'win' | 'draw' | 'loss' };

interface PlayerRun {
  /** Vitórias seguidas. */
  w: number;
  /** Jogos seguidos sem vencer (derrota ou empate). */
  nw: number;
  name?: string;
}

interface ReactionState {
  off?: boolean;
  players: Record<string, PlayerRun>;
}

export type ReactionKind = 'sequencia' | 'jejum' | 'marco' | 'azarao';

export interface SextaReaction {
  kind: ReactionKind;
  jid: string;
  name: string;
  /** Vitórias seguidas, jogos de jejum, vitórias no ranking ou jogos sem vencer. */
  n: number;
}

const keyOf = (groupJid: string) => `sexta-reacoes:${groupJid}`;

/** Jogos sem vencer que fazem a vitória seguinte valer "jejum quebrado". */
export const JEJUM_MINIMO = 10;

const STREAKS = [3, 5, 7, 10, 15, 20];
const MILESTONES = [10, 25, 50, 75, 100, 150, 200];
const AZARAO = [10, 20, 30, 50, 75, 100];

/** 3, 5, 7, 10, 15, 20 e depois de 10 em 10. */
export const isStreakMark = (n: number) => STREAKS.includes(n) || (n > 20 && n % 10 === 0);
/** 10, 25, 50, 75, 100, 150, 200 e depois de 100 em 100. */
export const isMilestone = (n: number) => MILESTONES.includes(n) || (n > 200 && n % 100 === 0);
/** 10, 20, 30, 50, 75, 100 e depois de 50 em 50. */
export const isAzaraoMark = (n: number) => AZARAO.includes(n) || (n > 100 && n % 50 === 0);

const PRIORITY: ReactionKind[] = ['sequencia', 'jejum', 'marco', 'azarao'];

/** A reação da partida: a de maior prioridade e, no empate, o maior número. */
export function pickReaction(events: SextaReaction[]): SextaReaction | null {
  if (!events.length) return null;
  return [...events].sort((a, b) => PRIORITY.indexOf(a.kind) - PRIORITY.indexOf(b.kind) || b.n - a.n)[0];
}

/** Fala e pose da Sexta para a reação (até 280 letras, sem emoji: a imagem não desenha emoji). */
export function reactionLine(r: SextaReaction, rng: () => number = Math.random): { pose: SextaPose; text: string } {
  const name = firstName(r.name) || r.name || 'craque';
  const pick = (list: string[]) => list[Math.floor(rng() * list.length) % list.length];
  switch (r.kind) {
    case 'sequencia':
      return {
        pose: 'comemorando',
        text:
          r.n === 3
            ? pick([
                `Parabéns, ${name}! 3 vitórias seguidas. Pelos meus cálculos, isso já é fase boa.`,
                `${name} fez 3 vitórias seguidas! Anotei aqui, com caneta marca-texto.`,
              ])
            : r.n < 10
              ? pick([
                  `Parabéns, ${name}! ${r.n} vitórias seguidas. Alguém para essa pessoa?`,
                  `${r.n} vitórias seguidas, ${name}. Tô começando a achar que é hack.`,
                ])
              : pick([
                  `${name}: ${r.n} vitórias seguidas. Isso não é sequência, é dinastia.`,
                  `${r.n} vitórias seguidas, ${name}! Pelos meus cálculos, o grupo precisa de um plano.`,
                ]),
      };
    case 'jejum':
      return {
        pose: 'joinha',
        text: pick([
          `Acabou o jejum! ${name} venceu depois de ${r.n} jogos sem ganhar. Eu sempre acreditei. Quase sempre.`,
          `Voltou com tudo! ${name} quebrou um jejum de ${r.n} jogos. Pode comemorar, eu deixo.`,
        ]),
      };
    case 'marco':
      return {
        pose: 'numero1',
        text: pick([
          `${name} chegou a ${r.n} vitórias no ranking da temporada! Registrado nos meus arquivos, com destaque.`,
          `Marca histórica: ${r.n} vitórias para ${name} nesta temporada. Pelos meus cálculos, é craque.`,
        ]),
      };
    case 'azarao':
      return {
        pose: 'pensando',
        text: pick([
          `Azarão da vez: ${name}, com ${r.n} jogos sem vencer. Calma: pelos meus cálculos, a sorte muda. Uma hora muda.`,
          `${name} está há ${r.n} jogos sem vencer. Azarão também ganha, e quando ganha a festa é maior.`,
        ]),
      };
  }
}

async function loadState(store: Store, groupJid: string): Promise<ReactionState> {
  const raw = (await store.getImportState(keyOf(groupJid)).catch(() => null)) as ReactionState | null;
  return raw && typeof raw === 'object' && raw.players ? raw : { players: {} };
}

/** Liga ou desliga as reações no grupo (a contagem continua guardada). */
export async function setSextaReactions(store: Store, groupJid: string, on: boolean): Promise<void> {
  const state = await loadState(store, groupJid);
  state.off = !on;
  await store.setImportState(keyOf(groupJid), state);
}

export async function sextaReactionsOn(store: Store, groupJid: string): Promise<boolean> {
  return !(await loadState(store, groupJid)).off;
}

/**
 * Atualiza as sequências com o resultado da partida (já gravado no ranking)
 * e devolve no máximo uma imagem da Sexta. Nunca derruba a partida: um erro
 * aqui só deixa a reação de fora.
 */
export async function sextaAfterResults(
  store: Store,
  groupJid: string,
  rows: ResultRow[],
  rng: () => number = Math.random,
): Promise<Outgoing[]> {
  if (!rows.length || !groupJid.endsWith('@g.us')) return [];
  try {
    const state = await loadState(store, groupJid);
    const events: SextaReaction[] = [];
    const winners: ResultRow[] = [];
    for (const { player, result } of rows) {
      const run = state.players[player.jid] ?? { w: 0, nw: 0 };
      if (result === 'win') {
        const drought = run.nw;
        run.w += 1;
        run.nw = 0;
        if (isStreakMark(run.w)) events.push({ kind: 'sequencia', jid: player.jid, name: player.name, n: run.w });
        if (drought >= JEJUM_MINIMO) events.push({ kind: 'jejum', jid: player.jid, name: player.name, n: drought });
        winners.push({ player, result });
      } else {
        run.w = 0;
        run.nw += 1;
        if (isAzaraoMark(run.nw)) events.push({ kind: 'azarao', jid: player.jid, name: player.name, n: run.nw });
      }
      run.name = player.name;
      state.players[player.jid] = run;
    }
    await store.setImportState(keyOf(groupJid), state);
    if (state.off) return [];
    // Marco: vitórias da temporada, lidas do ranking (que já conta esta partida).
    if (winners.length) {
      const ranking = await store.getRanking(groupJid, 1000);
      for (const { player } of winners) {
        const wins = ranking.find((r) => r.jid === player.jid)?.wins ?? 0;
        if (isMilestone(wins)) events.push({ kind: 'marco', jid: player.jid, name: player.name, n: wins });
      }
    }
    const chosen = pickReaction(events);
    if (!chosen) return [];
    const line = reactionLine(chosen, rng);
    return [{ type: 'image', image: { kind: 'sexta', pose: line.pose, text: line.text } }];
  } catch (error) {
    console.error('reações da Sexta falharam', error);
    return [];
  }
}

/** Linhas de resultado de um duelo 1x1. */
export function duelRows(players: [MatchPlayer, MatchPlayer], winner: 0 | 1 | 'draw'): ResultRow[] {
  return players.map((player, side) => ({
    player,
    result: winner === 'draw' ? ('draw' as const) : winner === side ? ('win' as const) : ('loss' as const),
  }));
}
