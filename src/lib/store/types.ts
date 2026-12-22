import type { Nomination, NominationInput, NominationResult } from '../awards/types';
import type { Ballot, BallotInput, VoteEdition } from '../votacao/types';
import type { MatchPlayer, PlayerProfile, RankingRow, Session, SessionState, Side } from '../game/types';
import type { ManualClub, ManualEntry, ManualPosition, PlayerRecord, StatKey } from '../players/types';

/** Temporada do ranking de um grupo. */
export interface Season {
  season: number;
  /** ISO. */
  startedAt: string;
  endedAt?: string | null;
  /** Ranking final (só nas encerradas). */
  ranking?: RankingRow[];
}

export interface MatchStats {
  total: number;
  /** Terminaram com resultado. */
  terminadas: number;
  /** Canceladas, abandonadas ou salas que não começaram. */
  canceladas: number;
  emAndamento: number;
  ultimas24h: number;
  grupos: number;
  desde: string | null;
  /** Por jogo ("1x1" = duelo de escalação): total e terminadas. */
  porJogo: Record<string, { total: number; terminadas: number }>;
}

/** Partida terminada, só com o que a Retrospectiva precisa (plano 65). */
export interface FinishedMatch {
  /** "1x1", "emoji", "top10"... */
  game: string;
  /** ISO, quando a partida foi criada. */
  at: string;
  /** Pontos no placar da sala; null no 1x1 (vale o `winner`). */
  players: Array<{ jid: string; name: string; score: number | null }>;
  winner: 0 | 1 | 'draw' | null;
}

/** Raio-x (plano 64.2): uso por grupo e semana, sem nome de ninguém. */
export interface UsageWeek {
  group: string;
  /** Segunda-feira da semana (AAAA-MM-DD, Brasília). */
  week: string;
  finished: number;
  cancelled: number;
  people: number;
  days: number;
}

export interface Store {
  isAwardsActive(groupJid: string): Promise<boolean>;
  setAwardsActive(groupJid: string, active: boolean, by: string): Promise<void>;
  /** Insere atomicamente apenas com coleta aberta; deduplica prova e webhook. */
  addNomination(input: NominationInput): Promise<NominationResult>;
  listNominations(groupJid: string, limit: number, offset: number): Promise<Nomination[]>;
  classifyNomination(groupJid: string, id: string, category: number): Promise<boolean>;
  /** Todas as indicações de todos os grupos (sugestões de indicados na votação da web). */
  listAllNominations(limit: number): Promise<Nomination[]>;

  // ----- Melhores do Ano na web (votação) -----
  getVoteEdition(id: string): Promise<VoteEdition | null>;
  saveVoteEdition(edition: VoteEdition): Promise<void>;
  putVoteAsset(id: string, mime: string, data: Buffer): Promise<void>;
  getVoteAsset(id: string): Promise<{ mime: string; data: Buffer } | null>;
  deleteVoteAsset(id: string): Promise<void>;
  /** 'duplicate' = esse e-mail já votou nesta edição. */
  addBallot(input: BallotInput): Promise<'ok' | 'duplicate'>;
  listBallots(editionId: string): Promise<Ballot[]>;
  setBallotVoided(editionId: string, id: string, voided: boolean): Promise<boolean>;
  /** Cédulas da mesma rede desde a data (limite por hora). */
  countBallotsByIp(editionId: string, ipHash: string, sinceIso: string): Promise<number>;
  /** Apaga nome e e-mail (depois do resultado); os votos ficam. */
  wipeBallotPersonalData(editionId: string): Promise<number>;

  isGroupActive(groupJid: string): Promise<boolean>;
  setGroupActive(groupJid: string, name: string | undefined, active: boolean, by: string): Promise<void>;

  /** Partida em andamento no grupo (no máximo uma). */
  getActiveMatch(groupJid: string): Promise<Session | null>;
  /** Devolve null se já existir partida ativa no grupo. */
  createMatch(groupJid: string, state: SessionState): Promise<Session | null>;
  /** Trava otimista: false se outra mensagem alterou a partida antes. */
  saveMatch(match: Session): Promise<boolean>;

  /** true se a mensagem é nova; false se o webhook já a entregou antes. */
  markProcessed(messageId: string): Promise<boolean>;

  getCachedProfile(key: string): Promise<PlayerProfile | null | undefined>;
  putCachedProfile(key: string, profile: PlayerProfile | null): Promise<void>;

  // ----- Base de jogadores -----
  /** Jogadores com alguma das chaves de busca, dos mais famosos para os menos. */
  findPlayers(keys: string[], limit: number): Promise<PlayerRecord[]>;
  upsertPlayers(records: PlayerRecord[]): Promise<void>;
  setPlayerStat(id: string, stat: StatKey, value: number | null): Promise<void>;
  getPlayer(id: string): Promise<PlayerRecord | null>;
  /** Número corrigido pelo admin (null apaga a correção). A carga do Wikidata nunca mexe. */
  setManualStat(id: string, stat: StatKey, entry: ManualEntry | null): Promise<void>;
  /** Nome famoso aceito pelo admin: o jogador passa a ser achado por ele. */
  addManualAlias(id: string, alias: string): Promise<void>;
  /** Passagem por clube confirmada fora do Wikidata (admin ou Wikipédia): vale como clube da ficha. */
  addManualClub(id: string, club: ManualClub): Promise<void>;
  /** Posição confirmada fora do Wikidata: vale como posição da ficha. */
  addManualPosition(id: string, entry: ManualPosition): Promise<void>;
  /** Apaga fichas (usado ao juntar duplicadas). */
  deletePlayers(ids: string[]): Promise<void>;
  /** Jogadores conhecidos ao acaso (modos gerados da base). */
  samplePlayers(opts: { minSitelinks: number; minClubs: number; limit: number }): Promise<PlayerRecord[]>;

  // ----- Sem repetição por grupo -----
  /** Itens de um jogo que o grupo já viu (do mais antigo para o mais recente). */
  getSeen(groupJid: string, kind: string): Promise<string[]>;
  markSeen(groupJid: string, kind: string, items: string[]): Promise<void>;
  /** Salas abertas de um jogo em todos os grupos (o privado do Impostor acha a partida da pessoa). */
  openMatchesByGame(game: string): Promise<Session[]>;
  /** Tira itens do histórico (ex.: o admin libera o Top 100 de hoje). */
  unmarkSeen(groupJid: string, kind: string, items: string[]): Promise<void>;
  countPlayers(): Promise<number>;

  // ----- Rosto Borrado: fotos do admin -----
  /**
   * Fotos enviadas pelo admin (id "up:...") e ajustes das fotos fixas (id do
   * Wikidata, sem foto própria: só esconder ou trocar os rostos). Sem a foto.
   */
  listRostoPhotos(): Promise<RostoUpload[]>;
  /** A foto (JPEG) de um envio do admin. */
  getRostoJpg(id: string): Promise<Buffer | null>;
  /** Grava (ou atualiza) a ficha; jpg null mantém a foto que já está lá. */
  saveRostoPhoto(photo: RostoUpload, jpg: Buffer | null): Promise<void>;
  deleteRostoPhoto(id: string): Promise<void>;
  getImportState(id: string): Promise<unknown | null>;
  setImportState(id: string, state: unknown): Promise<void>;
  /**
   * Grava só se a versão guardada ainda for a esperada (campo "rev" do estado;
   * null = ainda não existe). false: alguém gravou antes; quem chamou relê e
   * tenta de novo (Eleições ADM: duas candidaturas no mesmo segundo).
   */
  saveImportStateIfRev(id: string, state: { rev: number }, expectedRev: number | null): Promise<boolean>;
  logLookup(row: { query: string; context?: string; outcome: string; playerId?: string | null; ms?: number }): Promise<void>;
  /** Contagem dos resultados de busca nas últimas horas (para o status). */
  lookupSummary(hours: number): Promise<Record<string, number>>;
  /** Nomes que mais terminaram com um resultado (ex.: "ia-nao-achou"), para diagnóstico. */
  topLookups(outcomePrefix: string, hours: number, limit: number): Promise<Array<{ query: string; context: string | null; n: number }>>;

  recordResult(groupJid: string, players: [MatchPlayer, MatchPlayer], winner: Side | 'draw'): Promise<void>;
  /** Resultado de uma sala: vitória para os vencedores, derrota para os demais. */
  recordResults(groupJid: string, rows: Array<{ player: MatchPlayer; result: 'win' | 'draw' | 'loss' }>): Promise<void>;
  getRanking(groupJid: string, limit: number): Promise<RankingRow[]>;
  /**
   * Soma `delta` à punição de quem já está no ranking da temporada (negativo perdoa; nunca fica
   * abaixo de zero). Devolve a punição nova, ou null se a pessoa não está no ranking.
   */
  addPenalty(groupJid: string, jid: string, delta: number): Promise<number | null>;

  // ----- Temporadas -----
  /** Temporada aberta do grupo (cria a 1ª, a partir da primeira partida, se não houver). */
  getSeason(groupJid: string): Promise<Season>;
  /** Fecha a temporada aberta com o ranking final, zera o placar e abre a próxima (que é devolvida). */
  closeSeason(groupJid: string, ranking: RankingRow[]): Promise<Season>;
  /** Temporadas encerradas, da mais antiga para a mais nova. */
  listSeasons(groupJid: string): Promise<Season[]>;
  /** Partidas terminadas do grupo desde a data, por jogo ("1x1", "top10"...). */
  groupGameCounts(groupJid: string, sinceIso: string): Promise<Record<string, number>>;
  /** Partidas terminadas do grupo entre as datas, da mais antiga para a mais nova (Retrospectiva). */
  listFinished(groupJid: string, sinceIso: string, untilIso: string): Promise<FinishedMatch[]>;
  /** Uso por grupo e semana desde a data (raio-x do admin). */
  usageByWeek(sinceIso: string): Promise<UsageWeek[]>;
  /** Só contagens (sem grupo nem pessoa): partidas por situação e por jogo. */
  matchStats(): Promise<MatchStats>;
}

/** Foto do Rosto Borrado guardada no banco (envio do admin ou ajuste de uma foto fixa). */
export interface RostoUpload {
  id: string;
  /** A resposta: nome pelo qual o grupo conhece o jogador. */
  name: string;
  aliases: string[];
  /** Rostos (x, y, largura, altura, de 0 a 1). Vazio numa foto fixa = mantém os dela. */
  faces: Array<[number, number, number, number]>;
  /** Crédito da foto (autor, de onde veio). */
  credit: string;
  /** Escondida: não entra no sorteio. */
  hidden: boolean;
  /** AAAA-MM-DD */
  createdAt: string;
}
