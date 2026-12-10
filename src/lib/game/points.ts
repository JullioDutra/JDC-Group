import type { RankingRow } from './types';

/**
 * Pontos do ranking: vitória 3, empate 1, menos a punição do admin (plano 52).
 * Um lugar só para a conta, para a tabela, a imagem, a virada de temporada e
 * a ordem do banco não discordarem.
 */
export const rankingPoints = (r: RankingRow): number => r.wins * 3 + r.draws - (r.penalty ?? 0);

/** Pontos ganhos jogando (sem a punição): base do aproveitamento. */
export const playedPoints = (r: RankingRow): number => r.wins * 3 + r.draws;
