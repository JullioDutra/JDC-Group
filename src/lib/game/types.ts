export type Position = 'GOL' | 'DEF' | 'MEI' | 'ATA';

/** Formação 1-2-2-1: seis escolhas por jogador. */
export const SLOTS: Position[] = ['GOL', 'DEF', 'DEF', 'MEI', 'MEI', 'ATA'];

export const POSITION_LABEL: Record<Position, string> = {
  GOL: 'goleiro',
  DEF: 'defensor',
  MEI: 'meia',
  ATA: 'atacante',
};

export type MetricKey =
  | 'careerGoals'
  | 'careerAssists'
  | 'peakValueEurM'
  | 'age'
  | 'heightCm'
  | 'intlCaps'
  | 'intlGoals'
  | 'worldCupGoals'
  | 'uclGoals'
  | 'titles'
  | 'careerApps'
  | 'brasileiraoGoals'
  | 'libertadoresGoals'
  | 'worldCupsPlayed'
  | 'debutYear'
  | 'clubsCount'
  | 'marketValueEurM'
  | 'careerCards'
  | 'freeKickGoals'
  | 'finalGoals'
  | 'penaltyGoals';

/** Ficha de um jogador de futebol, devolvida pela IA e guardada em cache. */
export interface PlayerProfile {
  exists: boolean;
  name: string;
  /** Nome completo de registro (quando a fonte informa). Apelidos não entram. */
  fullName?: string;
  /** Outros nomes aceitos (rótulos em outras línguas, nome completo). */
  aliases?: string[];
  /** Id na base de jogadores (Wikidata "Q..." ou "ai:..."). */
  id?: string;
  positions: Position[];
  nationality: string | null;
  birthDate: string | null; // AAAA-MM-DD
  clubs: string[];
  heightCm: number | null;
  careerGoals: number | null;
  careerAssists: number | null;
  peakValueEurM: number | null;
  intlCaps: number | null;
  intlGoals: number | null;
  worldCupGoals: number | null;
  uclGoals: number | null;
  titles: number | null;
  careerApps: number | null;
  brasileiraoGoals: number | null;
  libertadoresGoals: number | null;
  worldCupsPlayed: number | null;
  debutYear: number | null;
  /** Valor de mercado atual (mi €); 0 para quem parou de jogar. */
  marketValueEurM?: number | null;
  /** Cartões na carreira (amarelos + vermelhos). Opcional: fichas antigas em cache não têm. */
  careerCards?: number | null;
  /** Gols de falta, gols em finais e gols de pênalti (temas 20 a 22). */
  freeKickGoals?: number | null;
  finalGoals?: number | null;
  penaltyGoals?: number | null;
  /** Data da conferência dos números corrigidos à mão (AAAA-MM-DD), se houver. */
  manualAt?: string;
  /**
   * Rodada de clube com ficha que só a IA tinha e que não deu para conferir
   * (nem Wikidata nem Wikipédia): o clube da IA não prova a passagem.
   */
  clubsUnverified?: boolean;
}

export type RestrictionKind = 'none' | 'club' | 'country';

export interface Restriction {
  kind: RestrictionKind;
  /** id do clube/seleção em teams.ts */
  teamId?: string;
  /** Regra extra da rodada (id em regras.ts): "só rodado", "sem conterrâneo"... */
  rule?: string;
}

export interface Pick {
  name: string;
  key: string; // nome normalizado, para detectar repetição
  value: number;
  /** Outras formas pelas quais o mesmo jogador foi pedido (ex.: o que foi digitado). */
  aliases?: string[];
  /** País (id da seleção), para a regra "volta ao mundo". */
  nation?: string;
}

export type Side = 0 | 1; // 0 = anfitrião, 1 = desafiante

export type MatchStatus = 'LOBBY' | 'MODE_SELECT' | 'PLAYING' | 'FINISHED' | 'CANCELLED';

export interface MatchPlayer {
  jid: string;
  name: string;
}

/** Variações que o anfitrião pode ligar junto com o tema. */
export interface MatchOptions {
  /** Números escondidos até o apito final. */
  blind?: boolean;
  /** Segundos por jogada (padrão 90; relâmpago 45). */
  turnSeconds?: number;
  /** "iniciar aleatório": o tema é sorteado assim que alguém aceita, sem menu. */
  autoRandom?: boolean;
  /** "difícil": sorteio com clubes/seleções de nível 2. */
  hard?: boolean;
  /** Só clubes de uma liga ("1 brasileirão"): br, eng, esp, ita, ger, fra, arg. */
  league?: 'br' | 'eng' | 'esp' | 'ita' | 'ger' | 'fra' | 'arg';
  /** Regra extra (id em regras.ts) ou 'surpresa' (uma por rodada). */
  rule?: string;
}

export interface MatchState {
  status: MatchStatus;
  /** Opcional para manter compatibilidade com partidas já gravadas. */
  options?: MatchOptions;
  players: [MatchPlayer, MatchPlayer | null];
  modeId: string | null;
  /** Uma restrição por rodada (índice = slot). */
  restrictions: Restriction[];
  /** picks[lado][slot] */
  picks: [Array<Pick | null>, Array<Pick | null>];
  round: number; // 0..5
  turn: Side;
  /** Momento (ms) em que a vez atual começou — usado pelo comando "tempo". */
  turnStartedAt: number;
  createdAt: number;
  updatedAt: number;
  winner: Side | 'draw' | null;
  /** turnStartedAt da vez em que já avisamos "não é sua vez" (1 aviso por vez). */
  nudgedAt?: number;
  /** Tentativas erradas na vez atual (key = "rodada:lado"; cada lado tem uma vez por rodada). */
  tries?: { key: string; n: number };
  /** Prazo automático da vez (QStash): fim da vez e o token do agendamento. */
  deadline?: number | null;
  timerToken?: string | null;
  seq?: number;
  /** Vezes seguidas que cada lado estourou o tempo (3 = derrota por W.O.). */
  misses?: [number, number];
}

export interface Match {
  id: string;
  groupJid: string;
  version: number;
  state: MatchState;
}

// ---------- Modo em Grupo (salas) ----------

export type PartyGame =
  | 'escalacao'
  | 'top10'
  | 'quetime'
  | 'quemeh'
  | 'intruso'
  | 'melhortime'
  | 'emoji'
  | 'relampago'
  | 'alfabeto'
  | 'chute'
  | 'bandeira'
  | 'sobrevivente'
  | 'conexoes'
  | 'stop'
  | 'draft'
  | 'linha'
  | 'fato'
  | 'carreira'
  | 'ponte'
  | 'grade'
  | 'penaltis'
  | 'leilao'
  | 'anagrama'
  | 'top100'
  | 'impostor'
  | 'rosto'
  | 'cravada'
  | 'guerra'
  | 'maleta'
  | 'duplas'
  | 'batata'
  | 'telefone'
  | 'campeonato'
  | 'corrida'
  | 'cao'
  | 'prancheta'
  | 'proibida'
  | 'maria'
  | 'abecedario'
  | 'piortime'
  | 'bingo'
  | 'rara'
  | 'corpomole'
  | 'desafiotimes';

export interface PartyPlayer {
  jid: string;
  name: string;
  score: number;
  /** Rodadas seguidas sem responder; 2 ou mais = ausente (sai da conta de "todos"). */
  missed: number;
  hits: number;
  lastHitAt: number;
}

export interface PartyBase {
  kind: 'party';
  game: PartyGame;
  status: 'LOBBY' | 'PLAYING' | 'FINISHED' | 'CANCELLED';
  host: MatchPlayer;
  players: PartyPlayer[];
  createdAt: number;
  updatedAt: number;
  /** Prazo da rodada atual e o token do agendamento (QStash) que vai fechá-la. */
  deadline: number | null;
  timerToken: string | null;
  seq: number;
  /** Jids que já foram avisados nesta rodada (evita repetir aviso). */
  warned: string[];
  /** Pausa entre rodadas: a resposta foi revelada e a próxima ainda não começou. */
  intermission?: boolean;
  /** Temperos (plano 65): turbo, virada e placar secreto. */
  spices?: Array<'turbo' | 'virada' | 'secreto'>;
}

export interface EscalacaoParty extends PartyBase {
  game: 'escalacao';
  modeId: string | null;
  randomMode: boolean;
  options: MatchOptions;
  restrictions: Restriction[];
  round: number;
  /** picks[jid][slot] */
  picks: Record<string, Array<Pick | null>>;
  /** Chaves normalizadas de tudo que já foi escalado na partida (respostas únicas). */
  used: string[];
  /** Tentativas erradas por pessoa em cada rodada ("rodada:jid"). */
  tries?: Record<string, number>;
}

export interface Top10Item {
  name: string;
  aliases?: string[];
  detail?: string;
  /** Posição oficial (empates repetem a posição). */
  rank: number;
}

export type ContentCategory = 'futebol' | 'geral' | 'politica' | 'historia' | 'anime';

export interface Top10List {
  id: string;
  category: ContentCategory;
  title: string;
  source: string;
  items: Top10Item[];
}

export interface Top10Party extends PartyBase {
  game: 'top10';
  category: Top10List['category'] | null;
  listId: string | null;
  /** Quem acertou cada item (índice = item da lista). */
  found: Array<{ jid: string; name: string } | null>;
  /** Palpites já usados (certos e errados), normalizados: não podem se repetir. */
  guesses: string[];
  /** Quem mandou o último palpite válido: não pode mandar dois seguidos. */
  lastJid: string | null;
}

/** Quiz em rodadas ("Que time é esse?" e "Quem é?"): corrida, 1 tentativa por rodada. */
export interface QuizParty extends PartyBase {
  game: 'quetime' | 'quemeh' | 'emoji' | 'relampago' | 'bandeira';
  /** Categoria do conteúdo; null = padrão do jogo (sem política). */
  category: ContentCategory | null;
  round: number; // -1 no lobby
  totalRounds: number;
  /** Ids do conteúdo sorteado para cada rodada. */
  order: string[];
  /** Quem é?: dica atual (0 a 4). */
  clue: number;
  /** Quem já gastou a tentativa nesta rodada. */
  attempts: string[];
  /** Palpites já usados nesta rodada (normalizados): não podem se repetir. */
  guesses: string[];
  /** Rodada resolvida (alguém acertou tudo). */
  solved: boolean;
  /** Pontos marcados na rodada atual, para a revelação. */
  roundHits: Array<{ jid: string; name: string; points: number; label: string }>;
}

/** Intruso: 5 nomes; os jogadores marcam X em quem pertence ao grupo; o que sobra é o palpite de intruso. */
export interface IntrusoParty extends PartyBase {
  game: 'intruso';
  /** Categoria escolhida; null = futebol e geral. */
  category: ContentCategory | null;
  round: number; // -1 no lobby
  totalRounds: number;
  order: string[];
  /** Nomes da rodada, na ordem exibida (A, B, C...). */
  options: string[];
  intruderIndex: number;
  /** X marcados nesta rodada (índice da opção e quem marcou). */
  marks: Array<{ index: number; jid: string; name: string }>;
  /** Quem marcou por último: não pode marcar duas vezes seguidas. */
  lastJid: string | null;
  /** Intruso do Clube (rodada 26): rodadas geradas da base (clube + 4 que jogaram lá + 1 que nunca jogou). */
  clube?: boolean;
  /** Intruso do Clube: só clubes desta liga (null = gigantes e médios de todas). */
  league?: 'br' | 'eng' | 'esp' | 'ita' | 'ger' | 'fra' | 'arg' | null;
  /** Intruso do Clube: as rodadas sorteadas no começo (não estão na lista fixa). */
  sets?: Array<{ id: string; members: string[]; intruder: string; reason: string; club?: string }>;
}

/** Escolha do Melhor Time: jogador, clube da rodada e "força" (pico de valor, para o desempate sem IA). */
export interface DraftPick {
  name: string;
  key: string;
  club: string;
  strength: number;
  aliases?: string[];
  nation?: string;
}

/**
 * Melhor Time (1 x 1): a cada rodada sorteia um clube; cada um escolhe um
 * jogador que passou por ele e a posição que quer preencher, em qualquer ordem.
 * No fim, a IA ou a votação do grupo decide o melhor time.
 */
export interface MelhorTimeParty extends PartyBase {
  game: 'melhortime';
  judge: 'ia' | 'votacao';
  /** "difícil": sorteia também clubes de nível 3. */
  hard?: boolean;
  /** Tema (plano 65): regra fixa (id em regras.ts) ou 'surpresa' (uma por rodada, em `rules`). */
  rule?: string;
  rules?: string[];
  /** De onde saem os times: todos os clubes, uma liga, seleções ou um clássico (cada um com o seu clube). */
  source?: 'selecoes' | 'classico' | 'br' | 'eng' | 'esp' | 'ita' | 'ger' | 'fra' | 'arg';
  /** Clássico: o clube de cada lado (índice em players). */
  rivals?: [string, string];
  phase: 'draft' | 'voting' | 'done';
  round: number; // -1 no lobby, 0..5
  clubs: string[];
  /** picks[jid][slot] (slot = índice em SLOTS) */
  picks: Record<string, Array<DraftPick | null>>;
  /** Quem está na vez (índice em players). */
  turn: number;
  used: string[];
  votes: Record<string, number>;
  verdict: { winner: number | 'draw'; reason: string } | null;
}

/** Alfabeto: categoria + letra por rodada; 1 nome por pessoa, ninguém repete. */
export interface AlfabetoParty extends PartyBase {
  game: 'alfabeto';
  round: number;
  totalRounds: number;
  rounds: Array<{ kind: 'pos' | 'nation' | 'club'; value: string; label: string; letter: string }>;
  /** Resposta aceita de cada um nesta rodada. */
  answers: Record<string, { name: string; key: string; order: number }>;
  used: string[];
}

/** Chute Certo: cada um manda um número diferente; vence o mais perto. */
export interface ChuteParty extends PartyBase {
  game: 'chute';
  category: ContentCategory | null;
  round: number;
  totalRounds: number;
  order: string[];
  /** Palpites desta rodada (jid → número) e ordem de chegada. */
  guesses: Record<string, number>;
  arrival: string[];
}

/**
 * Sobrevivente: categoria fechada ("capitais da América do Sul"); na ordem da
 * sala, cada um diz um item novo. Errou, repetiu ou estourou o tempo: perde vida.
 */
export interface SobreviventeParty extends PartyBase {
  game: 'sobrevivente';
  category: ContentCategory | null;
  /** Ids das categorias, da mais fácil para a mais difícil (uma por volta). */
  order: string[];
  /** Volta atual (índice em order). Também serve de "rodada" para a entrada tardia. */
  round: number;
  totalRounds: number;
  /** Índice (em players) de quem está na vez. */
  turn: number;
  lives: Record<string, number>;
  /** Itens já ditos na categoria atual (índices na lista). */
  used: number[];
  /** Quem já jogou nesta volta. */
  played: string[];
  /** Respostas certas de cada um (desempate). */
  answers: Record<string, number>;
  /** Ordem de eliminação (o último eliminado fica em 2º). */
  out: string[];
}

/** Conexões: 16 nomes, 4 grupos escondidos de 4. Cada um manda 4 números. */
export interface ConexoesParty extends PartyBase {
  game: 'conexoes';
  category: ContentCategory | null;
  round: number;
  totalRounds: number;
  order: string[];
  /** Os 16 nomes da rodada, embaralhados (o número exibido é índice + 1). */
  tiles: string[];
  /** Grupos achados (índice no puzzle) e por quem (null = revelado pelo bot). */
  solved: Array<{ group: number; jid: string | null; name: string }>;
  /** Erros de cada um nesta rodada (3 = sem palpites). */
  errors: Record<string, number>;
  /** Combinações erradas já tentadas (não contam de novo). */
  tried: string[];
  lastJid: string | null;
}

/** Stop coletivo (Adedonha): letra + categorias; resposta igual à de quem mandou antes não vale. */
export interface StopParty extends PartyBase {
  game: 'stop';
  round: number;
  totalRounds: number;
  letters: string[];
  /** Ids das categorias de cada rodada. */
  cats: string[][];
  /** Ficha de cada um nesta rodada (na ordem das categorias) e ordem de chegada. */
  sheets: Record<string, string[]>;
  arrival: string[];
  /** Alguém já mandou a ficha: o prazo encurtou. */
  stopped: boolean;
  /** "abrir stop futebol" / "abrir stop geral"; sem filtro: a mistura de sempre. */
  category?: 'futebol' | 'geral' | null;
}

/** Draft da Resenha: até 8 pessoas, ordem em serpente, a IA valida, o grupo vota. */
export interface DraftParty extends PartyBase {
  game: 'draft';
  phase: 'draft' | 'voting';
  round: number;
  totalRounds: number;
  /** Regra de cada rodada: posição + restrição (letra, clube ou seleção). */
  rules: Array<{ pos: Position; kind: 'letter' | 'club' | 'nation' | 'none'; value: string; label: string; rule?: string }>;
  /** Tema (plano 65): regra extra em todas as rodadas, ou 'surpresa'. */
  rule?: string;
  /** Ordem de quem escolhe nesta rodada (serpente) e quem está na vez. */
  sequence: string[];
  pick: number;
  picks: Record<string, Array<{ name: string; key: string; nation?: string; strength?: number } | null>>;
  used: string[];
  /** Votos: quem votou → índice do time (em players). */
  votes: Record<string, number>;
}

/** Jogos em que todos respondem a mesma pergunta (Linha do Tempo, Fato ou Fake). */
export interface RodadaParty extends PartyBase {
  game: 'linha' | 'fato';
  category: ContentCategory | null;
  round: number;
  totalRounds: number;
  /** Linha do Tempo: ids dos 4 eventos de cada rodada, separados por vírgula. Fato ou Fake: id da afirmação. */
  order: string[];
  answers: Record<string, string>;
  arrival: string[];
}

/** Ficha mínima de um jogador da base, guardada no estado (não precisa buscar de novo). */
export interface BaseCard {
  id: string;
  name: string;
  /** Nomes que valem como resposta (nome completo e nomes famosos aceitos). */
  names: string[];
}

/** Carreira: o bot mostra a trajetória; dicas extras saem com o tempo; o primeiro que acertar leva. */
export interface CarreiraParty extends PartyBase {
  game: 'carreira';
  round: number;
  totalRounds: number;
  /** path = o que aparece (na invertida, os rivais); truePath = a trajetória de verdade (só na invertida). */
  cards: Array<BaseCard & { path: string[]; clues: string[]; truePath?: string[] }>;
  /** Rodada 21: Carreira Invertida (cada clube vira o rival). */
  inverted?: boolean;
  /**
   * Rodada 23: Trajetória (os clubes aparecem um por vez). kind: 'normal',
   * 'brasileirao' (passou por clube brasileiro) ou 'dificil' (menos famosos).
   * step = quantos clubes já apareceram nesta rodada.
   */
  trail?: { kind: 'normal' | 'brasileirao' | 'dificil'; step: number };
  /** Dica atual (0 = só a trajetória). */
  clue: number;
  /** Quem já palpitou nesta dica e palpites já ditos (normalizados). */
  attempts: string[];
  guesses: string[];
  solved: boolean;
}

/** Ponte: 4 clubes; cite quem passou por eles. 1 palpite por pessoa por rodada (4 clubes = máximo). */
export interface PonteParty extends PartyBase {
  game: 'ponte';
  round: number;
  totalRounds: number;
  /** Clubes de cada rodada (ids de time) e um exemplo que passou pelos 4. */
  rounds: Array<{ clubs: string[]; example: string; exampleId: string }>;
  /** O palpite de cada um nesta rodada (1 por pessoa). */
  best: Record<string, { name: string; hits: number }>;
  /** Jogadores já citados nesta rodada (ninguém repete). */
  used: string[];
}

/** Grade 3x3 (1 x 1): linhas = clubes, colunas = seleções; 3 casas em linha vence. */
export interface GradeParty extends PartyBase {
  game: 'grade';
  rows: string[];
  cols: string[];
  /** 9 casas (linha * 3 + coluna): dono e jogador. */
  cells: Array<{ jid: string; name: string } | null>;
  /** Índice (em players) de quem joga. */
  turn: number;
  used: string[];
  /** Vezes seguidas que a vez passou sem casa marcada (4 = fim). */
  idle: number;
  round: number;
}

/** Pênaltis (1 x 1): 5 cobranças para cada; cada cobrança tem uma regra. */
export interface PenaltisParty extends PartyBase {
  game: 'penaltis';
  kicks: Array<{ jid: string; pos: Position; kind: 'club' | 'nation'; teamId: string; label: string; result: 'gol' | 'defendeu' | null; answer?: string }>;
  /** Cobrança atual (índice em kicks). */
  kick: number;
  used: string[];
  round: number;
}

/**
 * Impostor: todos recebem no privado o mesmo segredo, menos o
 * impostor (só o tema). Dicas de 1 palavra em 2 voltas, debate, votação
 * (2º turno no empate) e, se pegarem o impostor, o palpite final dele.
 */
export interface ImpostorParty extends PartyBase {
  game: 'impostor';
  /** Tema escolhido no comando ("craque brasileiro"); null = mistura. */
  theme: string | null;
  /** Segredo sorteado (id em content/impostor). */
  secretId: string;
  /** Jid do impostor. */
  impostor: string;
  /** Ordem da mesa (jids). */
  order: string[];
  /** Volta das dicas (0 ou 1) e posição na ordem. */
  lap: number;
  turn: number;
  /** 'answers' = Pergunta e Interrogatório: cada um responde no privado. */
  phase: 'cards' | 'clues' | 'answers' | 'debate' | 'voting' | 'runoff' | 'minerva' | 'guess';
  /**
   * Rodada 21: 'pergunta' = Impostor da Pergunta (secretId = id do par de perguntas).
   * Rodada 23: 'interrogatorio' = a IA faz perguntas sobre o segredo (lap = pergunta da vez).
   */
  variant?: 'pergunta' | 'interrogatorio';
  /** Interrogatório: as perguntas da partida (da IA ou do banco de reserva). */
  questions?: string[];
  /** Dicas dadas (word null = passou o tempo). */
  clues: Array<{ jid: string; lap: number; word: string | null }>;
  /** Votos da votação (quem votou -> em quem) e do 2º turno. */
  votes: Record<string, string>;
  runoffVotes: Record<string, string>;
  /** Empatados que vão para o 2º turno. */
  runoff: string[];
  /** Vezes que o debate ganhou tempo extra ("mais tempo"). */
  extended?: number;
  /** Cédula da votação (jids, na ordem dos números). */
  ballot: string[];
  /** "abrir impostor rápido": 25 s por dica. */
  fast: boolean;
  round: number;
  totalRounds: number;
  /** "2 impostores" (pedido do anfitrião; só vale com 7 ou mais na mesa). */
  twoImpostors?: boolean;
  /** Todos os impostores da partida (o 1º é o `impostor`). Partidas antigas: só o `impostor`. */
  impostors?: string[];
  /** Impostores já pegos (saem da votação seguinte). */
  caught?: string[];
  /** Impostor que está chutando o segredo agora. */
  guessing?: string;
  /** Quem votou num impostor numa votação apurada (ganha mais pontos se o grupo vencer). */
  rightVoters?: string[];
  /** Detetive (só com 2 impostores): inocente com 1 voto de minerva na partida. */
  detective?: string;
  /** O detetive já usou o voto de minerva (e se acertou um impostor). */
  minervaUsed?: boolean;
  minervaHit?: boolean;
  /** Resultado da votação esperando a janela do detetive: mais votados, votos e de que fase veio. */
  pending?: { top: string[]; max: number; from: 'voting' | 'runoff' };
}

/** Top 100 do dia: uma lista de 100 por dia; cada acerto vale a posição. */
export interface Top100Party extends PartyBase {
  game: 'top100';
  listId: string;
  /** Dia (horário de Brasília) em que a partida abriu (escolhe a lista do dia). */
  day: string;
  /** Listas que o grupo ainda não jogou, além desta (rodada 28). */
  fresh?: number;
  /** O grupo já tinha jogado todas: o ciclo recomeçou. */
  cycled?: boolean;
  /** Quem acertou cada posição (índice = item da lista). */
  found: Array<{ jid: string; name: string } | null>;
  /** Vidas (palpites errados que ainda pode dar). */
  lives: Record<string, number>;
  /** Palpites errados já ditos (não gastam vida de novo). */
  misses: string[];
  round: number;
}

/** Anagrama: letras embaralhadas + tema; o primeiro que acertar leva. */
export interface AnagramaParty extends PartyBase {
  game: 'anagrama';
  category: ContentCategory | null;
  /** Tema escolhido no comando ("capital", "clube do exterior"); null = mistura. */
  theme?: string | null;
  round: number;
  totalRounds: number;
  order: string[];
  /** Letras embaralhadas da rodada (como aparecem no grupo). */
  scrambled: string;
  /** A dica (primeira letra) já saiu. */
  hint: boolean;
  /** Tentativas de cada um nesta rodada. */
  tries: Record<string, number>;
  solved: boolean;
}

/**
 * Rosto Borrado: foto de um craque com SÓ o rosto borrado. O borrão diminui
 * em 3 etapas; o primeiro que acertar o nome leva mais pontos quanto mais cedo.
 */
export interface RostoParty extends PartyBase {
  game: 'rosto';
  round: number;
  totalRounds: number;
  /** Ids das fotos (Wikidata "Q...") na ordem das rodadas. */
  order: string[];
  /** Etapa do borrão nesta rodada: 0 = forte, 1 = médio, 2 = leve. */
  level: number;
  /** Tentativas de cada um nesta rodada. */
  tries: Record<string, number>;
  solved: boolean;
  /**
   * As fotos sorteadas, guardadas na partida (nome, apelidos, rostos,
   * crédito): a foto enviada pelo admin não está no código, e a partida não
   * muda se ele editar no meio.
   */
  photos?: Array<{ id: string; name: string; aliases: string[]; faces: Array<[number, number, number, number]>; credit: string; upload?: boolean }>;
}

/**
 * Cravada: o bot dá um ranking e uma posição ("quem é o 35º?"). Cada um manda
 * 1 nome; cravou a posição leva mais, perto leva menos, fora da lista zera.
 */
export interface CravadaParty extends PartyBase {
  game: 'cravada';
  /** Categoria pedida (null = mistura: futebol e 1 rodada geral). */
  category: ContentCategory | null;
  /** Tema escolhido ("artilheiros", "premier"...) e as listas dele. */
  theme: string | null;
  themeLists: string[];
  round: number;
  totalRounds: number;
  /** Lista e posição pedida de cada rodada. */
  rounds: Array<{ listId: string; rank: number }>;
  /** Palpites da rodada (jid → o que mandou e o item da lista; -1 = fora da lista). */
  guesses: Record<string, { text: string; index: number }>;
  /** Ordem em que os palpites chegaram (desempate). */
  arrival: string[];
  /** Rodada já revelada. */
  closed: boolean;
}

/**
 * Guerra de Clubes: cada um recebe um clube sorteado (dele até o fim). A cada
 * rodada, um tema (Raiz, Artilheiros...): cada um manda 1 jogador do SEU
 * clube; o melhor valor leva a rodada. Melhor de 5.
 */
export interface GuerraParty extends PartyBase {
  game: 'guerra';
  /** Liga escolhida (todos os clubes dela) ou null (os gigantes). */
  league: 'br' | 'eng' | 'esp' | 'ita' | 'ger' | 'fra' | 'arg' | null;
  /** Clube de cada jogador (jid → id do clube; na Guerra de Seleções, id da seleção). */
  clubs: Record<string, string>;
  /** Rodada 20: 'nation' = Guerra de Seleções (ausente: clubes). */
  scope?: 'club' | 'nation';
  /** Rodada 20: sorteio por clássicos (pares de rivais) e quem ficou em cada um. */
  classico?: boolean;
  classicos?: Array<{ name: string; jids: string[] }>;
  /** Tema de cada rodada (id do tema da Escalação). */
  themes: string[];
  round: number;
  totalRounds: number;
  /** Jogada de cada um por rodada (null = ainda não jogou; value null = sem valor; at = hora em ms, desempata o Mata-Mata). */
  picks: Record<string, Array<{ name: string; key: string; value: number | null; at?: number } | null>>;
  /** Tentativas erradas ("rodada:jid"). */
  tries: Record<string, number>;
  /** Quem levou cada rodada (jids; empate: todos os empatados). No Mata-Mata: quem passou de rodada. */
  winners: string[][];
  closed: boolean;
  /** Mata-Mata (rodada 26): o pior valor de cada rodada é eliminado (um por rodada, rodada 28); vence o último de pé. */
  mata?: boolean;
  /** Mata-Mata: quem saiu em cada rodada (jids). */
  fora?: string[][];
}

/** Jogo da Maleta: maleta com jogador (lenda, bom ou fria) para montar o time. */
export interface MaletaCase {
  name: string;
  /** 3 = lenda, 2 = bom, 1 = fria. */
  tier: 1 | 2 | 3;
  rating: number;
  /** fechada, aberta e recusada, ou aberta e de alguém. */
  status: 'closed' | 'discarded' | 'kept';
  owner?: string;
  /** Quem recusou (na troca): a faixa só é revelada no fim da rodada, com o "trocou e se deu bem/mal". */
  discardedBy?: string;
}

export interface MaletaParty extends PartyBase {
  game: 'maleta';
  round: number;
  totalRounds: number;
  /** Tema de cada rodada (id do tema da maleta; a posição vem da rodada). */
  themes: string[];
  /** Maletas da rodada atual. */
  cases: MaletaCase[];
  /** Ordem da rodada (serpente) e de quem é a vez. */
  order: string[];
  turn: number;
  /** choose: escolher maleta · decide: ok ou trocar · swap: escolher a segunda (fica com ela). */
  phase: 'choose' | 'decide' | 'swap';
  /** Maleta aberta esperando o ok/trocar. */
  opened: number | null;
  /** Pacote de temas (rodada 20): 'br', 'mundo' ou tudo misturado (null/ausente). */
  pack?: 'br' | 'mundo' | null;
  /** Time de cada um (6 vagas: GOL, DEF, DEF, MEI, MEI, ATA). */
  teams: Record<string, Array<{ name: string; tier: 1 | 2 | 3; rating: number; theme: string } | null>>;
}

/** Leilão de Craques: orçamento, lances no chat, overall escondido até o fim. */
export interface LeilaoParty extends PartyBase {
  game: 'leilao';
  /**
   * "overall" (soma do overall escondido), "votacao" (o grupo vota no melhor
   * time) ou um tema (rodada 21: soma de gols, jogos, jogos ou gols pela
   * seleção, escondidos até o fim). Partidas antigas: overall.
   */
  mode?: 'overall' | 'votacao' | 'gols' | 'jogos' | 'convocados' | 'gols-selecao' | 'gigantes' | 'rodados';
  /** Leilão rolando ou votação aberta (só no modo votação). */
  phase?: 'auction' | 'voting';
  /** Lote atual (índice em lots). */
  round: number;
  totalRounds: number;
  lots: Array<{ id: string; name: string; positions: Position[]; nationality: string | null; path: string[]; overall: number; value?: number }>;
  budget: Record<string, number>;
  /** Times: um craque por posição (slot = a posição que ele ocupa). */
  squads: Record<string, Array<{ name: string; positions: Position[]; slot?: Position; overall: number; price: number; value?: number }>>;
  /** Maior lance do lote atual. */
  bid: { jid: string; name: string; value: number } | null;
  /** Votos (quem votou -> índice do time), no modo votação. */
  votes?: Record<string, number>;
}

/**
 * Duplas (rodada 21): duplas sorteadas; em cada dupla um dá a dica (recebe o
 * segredo no privado) e o outro adivinha. Na vez da dupla: 1 dica (até 3
 * palavras) e 1 palpite. Quem acertar primeiro leva a rodada; quem falar o
 * nome dá a rodada às outras duplas. 5 rodadas, papéis trocando a cada uma.
 */
export interface DuplasParty extends PartyBase {
  game: 'duplas';
  /** jids de cada dupla. */
  teams: string[][];
  round: number;
  totalRounds: number;
  /** Segredo de cada rodada (id dos segredos de futebol do Impostor). */
  secrets: string[];
  /** Dupla da vez e o que ela faz agora. */
  turn: number;
  phase: 'clue' | 'guess';
  /** Dicas da rodada (e o palpite que veio depois de cada uma). */
  clues: Array<{ team: number; text: string | null; guess: string | null }>;
  /** Duplas que levaram cada rodada (vazio: ninguém). */
  winners: number[][];
  /** Dupla que entregou o nome em cada rodada (ponto para as outras), ou null. */
  penalty: Array<number | null>;
  closed: boolean;
  /** Rodada 22: tema dos segredos (um tema do Impostor ou futebol/geral/tudo). Ausente: futebol. */
  pack?: string | null;
}

/**
 * Batata Quente (rodada 24): cada batata é uma categoria do Stop e uma letra.
 * Quem está com ela manda uma resposta certa e a batata pula para outra
 * pessoa, sorteada. O pavio é secreto (25 a 70 s): estourou na mão, perde
 * uma vida. Sobra 1 de pé ou acabam as batatas.
 */
export interface BatataParty extends PartyBase {
  game: 'batata';
  /** "abrir batata quente futebol"/"geral"; sem filtro: a mistura do Stop. */
  category: 'futebol' | 'geral' | null;
  round: number;
  totalRounds: number;
  /** Categoria (id do Stop) e letra de cada batata. */
  cats: string[];
  letters: string[];
  /** Quem está com a batata e quem passou para ele (ela não volta direto). */
  holder: string | null;
  from: string | null;
  lives: Record<string, number>;
  /** Respostas certas da batata atual, na ordem (a corrente). */
  chain: Array<{ jid: string; word: string }>;
  /** Respostas já usadas nesta batata (normalizadas). */
  used: string[];
  /** Quem estourou em cada batata (null: o anfitrião jogou a batata fora). */
  booms: Array<string | null>;
  closed: boolean;
}

/** Corrida de Craques: a escolha de cada piloto na rodada. */
export type CorridaChoice = 'acelera' | 'segura' | 'nitro';

/**
 * Corrida de Craques (plano 50): cada piloto recebe um craque. Cada rodada abre
 * uma categoria (gols, altura...) e cada um decide: acelera, segura ou nitro.
 * O ranking da categoria entre os craques da corrida move os carros na pista.
 */
export interface CorridaParty extends PartyBase {
  game: 'corrida';
  round: number;
  totalRounds: number;
  /** Craque de cada piloto, com o número de cada categoria da corrida. */
  cars: Record<string, { id: string; name: string; nationality: string | null; values: Record<string, number> }>;
  /** Categorias das rodadas (ids de CORRIDA_CATS), na ordem. */
  cats: string[];
  /** Casa de cada piloto: 0 = largada; a chegada é CORRIDA_FINISH (passar dela conta no desempate). */
  pos: Record<string, number>;
  /** Escolha de cada piloto na rodada atual (null: ainda não escolheu). */
  choices: Record<string, CorridaChoice | null>;
  /** Quem já gastou o nitro. */
  nitroUsed: string[];
  /** Por rodada: escolha, colocação na categoria, número e quanto andou cada piloto. */
  log: Array<Record<string, { choice: CorridaChoice; rank: number; value: number; move: number; auto?: boolean; vacuo?: boolean }>>;
  closed: boolean;
  /** Vencedores (mais de um = empate), quando a corrida acaba. */
  winners?: string[];
}

/** Caô: uma opção da votação (mentira de um ou mais jogadores, da casa, ou a verdade). */
export interface CaoOption {
  text: string;
  authors: string[];
  truth?: boolean;
  house?: boolean;
}

/**
 * Caô (plano 50): o bot mostra um fato com uma lacuna; cada um inventa, no
 * privado, uma resposta falsa que pareça verdade. Depois todos votam (no
 * privado) na opção que acham que é a verdade.
 */
/** Escalação da Prancheta: jogadores na esquerda, no centro e na direita (soma 10). */
export type Lineup = [number, number, number];

/** Resultado de um técnico numa rodada da Prancheta (ou o acumulado da tabela). */
export interface PranchetaLine {
  pts: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
}

/**
 * Prancheta (rodada 28, plano 53.5): cada técnico divide 10 jogadores em 3
 * faixas (esquerda, centro, direita), em segredo, no privado do bot. Todos
 * jogam contra todos: quem tem mais jogadores numa faixa faz 1 gol.
 */
export interface PranchetaParty extends PartyBase {
  game: 'prancheta';
  round: number;
  totalRounds: number;
  /** Escalação de cada técnico por rodada (null = ainda não mandou). */
  lineups: Record<string, Array<Lineup | null>>;
  /** Por rodada: quem não mandou e jogou com a escalação repetida. */
  autos: string[][];
  /** Por rodada: resultado de cada técnico. */
  log: Array<Record<string, PranchetaLine>>;
  /** Tabela acumulada. */
  table: Record<string, PranchetaLine>;
  /** Vencedores (mais de um = empate), quando acaba. */
  winners?: string[];
  closed: boolean;
}

export interface CaoParty extends PartyBase {
  game: 'cao';
  round: number;
  totalRounds: number;
  /** Ids dos fatos (CAO_FACTS), um por rodada. */
  facts: string[];
  phase: 'lies' | 'votes';
  /** Mentira de cada jogador na rodada atual. */
  lies: Record<string, string | null>;
  /** Opções numeradas da votação (na ordem mostrada). */
  options: CaoOption[];
  /** Voto de cada jogador (índice em options). */
  votes: Record<string, number>;
  /** Pontos de cada jogador por rodada (para a imagem). */
  gains: Array<Record<string, number>>;
  closed: boolean;
}

/**
 * Palavra Proibida (rodada 26): em cada rodada um explicador recebe palavras
 * no privado e explica no grupo sem usar as proibidas; os outros chutam.
 */
export interface ProibidaParty extends PartyBase {
  game: 'proibida';
  round: number;
  totalRounds: number;
  /** Quem explica em cada rodada (jid). */
  turns: string[];
  /** Ordem das cartas da partida (ids); a próxima é deck[used]. */
  deck: string[];
  used: number;
  /** Carta da vez (id) ou null entre rodadas. */
  card: string | null;
  /** O que aconteceu com cada carta da rodada atual. */
  log: Array<{ card: string; result: 'hit' | 'pass' | 'banned' | 'time'; by?: string; word?: string }>;
  /** Pulos usados na rodada. */
  passes: number;
  closed: boolean;
}

/**
 * Abecedário (rodada 27): um tema e as letras de A a Z, em ordem. Cada um, na
 * sua vez, diz uma resposta com a letra; errou, repetiu ou estourou o tempo,
 * está fora. Sobra 1.
 */
export interface AbecedarioParty extends PartyBase {
  game: 'abecedario';
  /** Tema (id) escolhido na abertura; null = sorteado no começar. */
  theme: string | null;
  /** Filtro do sorteio do tema. */
  pack: 'futebol' | 'geral' | null;
  /** Ordem da vez (jids), sorteada no começar. */
  order: string[];
  /** Letras do tema, em ordem (as impossíveis ficam de fora). */
  letters: string[];
  /** Posição na lista de letras, volta (0 = 1ª) e quem está na vez (posição em order). */
  letter: number;
  lap: number;
  turn: number;
  /** Respostas certas, na ordem. */
  log: Array<{ letter: string; jid: string; word: string; lap: number }>;
  /** Respostas já ditas (forma normalizada da lista, para não repetir). */
  used: string[];
  /** Eliminados, na ordem em que caíram. */
  out: Array<{ jid: string; letter: string; why: 'erro' | 'repetida' | 'tempo'; word?: string }>;
  /** Última eliminação por resposta recusada que o "vale" ainda desfaz. */
  appeal: { jid: string; word: string; key: string; letter: string; lap: number; log: number; out: number } | null;
  /** Quantas respostas certas cada um deu. */
  hits: Record<string, number>;
}

/**
 * Maria vai com as Outras (rodada 26): uma pergunta aberta, resposta no
 * privado; quem acompanha a maioria pontua.
 */
/** Pior Time do Século (rodada 30, plano 55): um candidato do clube por posição. */
export interface PiorCandidateRef {
  name: string;
  pos: 'GOL' | 'LD' | 'LE' | 'ZAG' | 'MEI' | 'ATA';
  years?: string;
  note?: string;
  source: string;
}

/** Uma vaga do 4-3-3 já decidida. */
export interface PiorPick {
  slot: string;
  label: string;
  cand: number;
  votes: number;
  /** Entrou sem votação (era o único candidato). */
  direct?: boolean;
  /** Jogou fora da posição (o clube não tinha nomes que bastassem). */
  improvised?: boolean;
  /** Ganhou no empate pelo sorteio. */
  drawn?: boolean;
}

/** Bingo de Craques (plano 56): um craque do globo e os critérios em que ele cabe. */
export interface BingoBall {
  id: string;
  name: string;
  /** Critérios ("club:milan", "position:ATA"...) das cartelas que ele cumpre. */
  fits: string[];
}

export interface BingoParty extends PartyBase {
  game: 'bingo';
  pack: 'brasil' | 'gringa' | null;
  balls: BingoBall[];
  /** Índice da pedra atual (-1 antes da primeira). */
  call: number;
  /** 16 critérios de cada cartela (por jid), na ordem A1..D4. */
  cards: Record<string, string[]>;
  /** Pedra (índice em balls) marcada em cada casa, ou null. */
  marks: Record<string, Array<number | null>>;
  errors: Record<string, number>;
  /** Quem já usou o coringa. */
  joker: string[];
  /** Quem já marcou (ou passou) na pedra atual. */
  placed: string[];
  /** Casas marcadas e erros da pedra atual (para o resumo). */
  hits: number;
  misses: number;
  /** Ganhadores de cada prêmio e a pedra (1-based) em que saiu. */
  prizes: { linha?: { jids: string[]; call: number }; duas?: { jids: string[]; call: number }; cheia?: { jids: string[]; call: number } };
  closed: boolean;
}

/** Grade Rara (plano 56): a resposta de uma pessoa na casa da rodada. */
export interface RaraAnswer {
  /** Nome como está na base (ou como a pessoa escreveu, se não achou). */
  name: string;
  /** Id da ficha (agrupa respostas iguais com grafias diferentes). */
  key: string;
  ok: boolean;
  why?: string;
  /** Fama (quantas Wikipédias): lado B abaixo do corte. */
  fame: number;
  /** Tentativas nesta rodada. */
  tries: number;
}

export interface RaraParty extends PartyBase {
  game: 'rara';
  rows: string[];
  cols: string[];
  /** Casas (0..8) na ordem das rodadas. */
  order: number[];
  round: number;
  totalRounds: number;
  /** Resposta de cada pessoa na rodada atual (a última certa vale). */
  answers: Record<string, RaraAnswer>;
  /** Jogadores (key) que cada pessoa já usou na partida. */
  used: Record<string, string[]>;
  /** Quem é o "dono" de cada casa jogada (a resposta mais rara e certa). */
  owners: Array<{ jid: string; name: string; who: string } | null>;
  /** Exemplos da base para cada casa (para o "ninguém lembrou de"). */
  examples: Record<string, Array<{ key: string; name: string; fame: number }>>;
  /** Pontos de cada pessoa por rodada. */
  gains: Array<Record<string, number>>;
  closed: boolean;
}

export interface PiorTimeParty extends PartyBase {
  game: 'piortime';
  clubId: string;
  /** Dia da partida (AAAA-MM-DD, horário de Brasília). */
  day: string;
  round: number;
  /** Candidatos desta partida (lista do clube + o que o admin incluiu − o que tirou). */
  pool: PiorCandidateRef[];
  /** Índices (em pool) dos candidatos da rodada atual. */
  offer: number[];
  /** Os da oferta que jogam fora da posição. */
  improvised: number[];
  /** Quem já apareceu numa rodada. */
  shown: number[];
  /** Em quantas votações cada um já apareceu (índice em pool → vezes). */
  seen?: Record<string, number>;
  /** Os da oferta que já tinham escapado numa rodada anterior ("de volta"). */
  back: number[];
  picks: PiorPick[];
  /** Voto de cada pessoa na rodada atual: índice na oferta. */
  votes: Record<string, number>;
  /** Dígitos dos torcedores convocados pelo admin (voto vale 2). */
  fans: string[];
  /** Nomes dos convocados, para mostrar. */
  fanNames: string[];
  /** Clube de amanhã (com as trocas do admin), para o convite do fim. */
  nextClubId?: string;
  closed: boolean;
}

export interface MariaParty extends PartyBase {
  game: 'maria';
  round: number;
  totalRounds: number;
  /** Ids das perguntas (MARIA_PROMPTS), uma por rodada. */
  prompts: string[];
  /** Resposta de cada jogador na rodada atual (null: ainda não mandou). */
  answers: Record<string, string | null>;
  /** Respostas agrupadas da última rodada fechada (a maior primeiro). */
  groups: Array<{ text: string; jids: string[] }>;
  /** Quem está com a ovelha negra (o único "do contra" mais recente). */
  sheep: string | null;
  closed: boolean;
}

/** Telefone sem Fio: o que passou de mão em mão num trio, na rodada atual. */
export interface TelefoneChain {
  /** Até 3 palavras do emissor (null: não mandou). */
  emissor: string[] | null;
  /** Até 2 palavras novas da ponte (null: não mandou). */
  ponte: string[] | null;
  /** Palpite do receptor, quando chegou e se acertou. */
  guess: string | null;
  at: number | null;
  hit: boolean;
}

/**
 * Telefone sem Fio (rodada 24): trios sorteados. Em cada rodada o mesmo
 * segredo vai para os emissores, no privado. Emissor manda até 3 palavras;
 * a ponte só vê essas palavras e manda até 2 novas; o receptor só vê as da
 * ponte e chuta. Tudo no privado; a corrente de cada trio aparece no grupo.
 * Os papéis giram a cada rodada.
 */
export interface TelefoneParty extends PartyBase {
  game: 'telefone';
  /** Tema dos segredos (tema do Impostor ou futebol/geral/tudo). */
  pack: string | null;
  trios: string[][];
  round: number;
  totalRounds: number;
  /** Segredo de cada rodada (id dos segredos do Impostor). */
  secrets: string[];
  step: 'emissor' | 'ponte' | 'receptor';
  chains: TelefoneChain[];
  /** Pontos de cada trio em cada rodada. */
  points: number[][];
  closed: boolean;
}

/**
 * Brasileirão do Grupo (rodada 24): cada um recebe um clube brasileiro e o
 * grupo joga um campeonato de pontos corridos. Em cada rodada sai um tema da
 * Guerra; cada um manda 1 jogador do SEU clube e o confronto vira placar
 * (atropelo 3x0, normal 2x1, por um triz 1x0, empate 1x1). Clássico vale o dobro.
 */
export interface CampeonatoParty extends PartyBase {
  game: 'campeonato';
  /** Ida e volta (dois turnos, mando invertido) ou turno único. */
  idaVolta: boolean;
  /** Clube de cada jogador (jid → id do clube). */
  clubs: Record<string, string>;
  /** Jogos de cada rodada: [mandante, visitante] (jids). */
  fixtures: Array<Array<[string, string]>>;
  /** Quem folga em cada rodada (número ímpar de clubes). */
  byes: Array<string | null>;
  /** Tema de cada rodada (id do tema da Escalação, como na Guerra). */
  themes: string[];
  round: number;
  totalRounds: number;
  /** Jogada de cada um por rodada (null = ainda não jogou; value null = sem valor; at = hora em ms, desempata o Mata-Mata). */
  picks: Record<string, Array<{ name: string; key: string; value: number | null; at?: number } | null>>;
  /** Tentativas erradas ("rodada:jid"). */
  tries: Record<string, number>;
  /** Placar de cada jogo, na ordem de fixtures (gols do mandante, do visitante). */
  results: Array<Array<[number, number]>>;
  closed: boolean;
}

/** Um lance do Corpo Mole. */
export interface CorpoMolePlay {
  minute: number;
  kind: 'ataque' | 'defesa';
  name: string;
  captain: string;
  picked: string[];
  /** Escolha de cada escalado no privado (quem não manda, capricha). */
  choices: Record<string, 'capricha' | 'amarela'>;
  /** Saiu gol (nosso no ataque, deles na defesa)? null = ainda não aconteceu. */
  goal: boolean | null;
}

export type PenaltyCorner = 'esquerda' | 'meio' | 'direita' | 'isolar' | 'frango';

/**
 * Corpo Mole (planos 57 e 65): o grupo inteiro é um time na final; em segredo,
 * 1 ou 2 pegaram a mala e querem perder sem ser descobertos.
 */
export interface CorpoMoleParty extends PartyBase {
  game: 'corpomole';
  phase: 'escala' | 'decide' | 'var' | 'penescala' | 'pencobra' | 'final';
  /** Lance atual (0 a 5); 6 = pênaltis em diante. */
  round: number;
  totalRounds: number;
  /** Número da camisa de cada um. */
  shirts: Record<string, number>;
  moles: string[];
  rival: string;
  /** Ordem da braçadeira. */
  order: string[];
  plays: CorpoMolePlay[];
  /** [nós, eles] */
  goals: [number, number];
  expelled: string | null;
  /** Voto do intervalo e o VAR final: quem votou → em quem ('segue' = ninguém). */
  halfVotes: Record<string, string>;
  finalVotes: Record<string, string>;
  /** Pênaltis: cobradores, goleiro, cantos e o resultado. */
  kickers?: string[];
  keeper?: string;
  corners?: Record<string, PenaltyCorner>;
  shootout?: { us: number; them: number; lines: string[]; soft: string[] };
  /** Resultado do jogo: true = o time ganhou. */
  won: boolean | null;
}

export type TimeChallenge = 'elenco' | 'ponte' | 'gringo' | 'craque' | 'artilheiro' | 'escalacao';

/** Um confronto do Desafio dos Times. b = null: passou direto. */
export interface TimeTie {
  a: string;
  b: string | null;
  winner: string | null;
  /** Como passou ("completou em 21s", "Messi, a maior fama"). */
  how: string;
}

/** Desafio dos Times (planos 44.6 e 65): mata-mata, cada um com um clube sorteado. */
export interface DesafioTimesParty extends PartyBase {
  game: 'desafiotimes';
  /** Só clubes da Série A no sorteio (os 12 grandes e os médios). */
  onlyBig: boolean;
  clubs: Record<string, string>;
  /** Fase atual (0 = primeira) e quantas são. */
  round: number;
  totalRounds: number;
  ties: TimeTie[];
  history: Array<{ challenge: TimeChallenge; ties: TimeTie[] }>;
  challenge: TimeChallenge | null;
  /** Ordem dos desafios da partida. */
  deck: TimeChallenge[];
  /** Morte súbita: quem ficou empatado cita qualquer jogador do seu clube. */
  golden: boolean;
  openedAt: number;
  entries: Record<string, { names: Array<{ key: string; name: string; value: number; slot?: Position }> }>;
  /** Jogadores que cada um já usou na partida. */
  used: Record<string, string[]>;
}

export type PartyState =
  | CorpoMoleParty
  | DesafioTimesParty
  | EscalacaoParty
  | Top10Party
  | QuizParty
  | IntrusoParty
  | MelhorTimeParty
  | AbecedarioParty
  | AlfabetoParty
  | ChuteParty
  | SobreviventeParty
  | ConexoesParty
  | StopParty
  | DraftParty
  | RodadaParty
  | CarreiraParty
  | PonteParty
  | GradeParty
  | PenaltisParty
  | LeilaoParty
  | AnagramaParty
  | Top100Party
  | ImpostorParty
  | RostoParty
  | CravadaParty
  | GuerraParty
  | MaletaParty
  | DuplasParty
  | BatataParty
  | TelefoneParty
  | CampeonatoParty
  | CorridaParty
  | CaoParty
  | PranchetaParty
  | ProibidaParty
  | MariaParty
  | PiorTimeParty
  | BingoParty
  | RaraParty;

export type SessionState = MatchState | PartyState;

export interface Session {
  id: string;
  groupJid: string;
  version: number;
  state: SessionState;
}

export function isParty(state: SessionState): state is PartyState {
  return (state as PartyState).kind === 'party';
}

export interface RankingRow {
  jid: string;
  name: string;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  /** Pontos tirados pelo admin por trapaça comprovada (plano 52); some na virada de temporada. */
  penalty?: number;
}

/** Mensagem recebida do WhatsApp, já normalizada pelo adaptador. */
export interface IncomingMessage {
  /** Id da mensagem no WhatsApp (usado também para reagir a ela). */
  id: string;
  groupJid: string;
  groupName?: string;
  senderJid: string;
  /** Outros ids do mesmo remetente (número e @lid), quando a Evolution manda os dois. */
  senderAliases?: string[];
  /**
   * Id do remetente exatamente como veio na chave da mensagem (pode ser @lid).
   * Reações precisam dele: com outro id, o WhatsApp mostra uma bolha vazia.
   */
  keyParticipant?: string;
  senderName: string;
  text: string;
  /** Quem foi marcado com @ na mensagem (ids do WhatsApp). */
  mentions?: string[];
  /** Autor da mensagem respondida (quando a mensagem é uma resposta). */
  quotedParticipant?: string;
  quotedMessageId?: string;
  quotedText?: string;
  quotedAuthorName?: string;
  /** Mensagem no privado do bot (groupJid = a conversa com a pessoa). Só o Impostor usa. */
  private?: boolean;
}

/** O que o motor quer mandar de volta para o grupo. */
export type Outgoing =
  | { type: 'text'; text: string; /** Ids marcados com @ (o texto traz o @número de cada um). */ mentions?: string[] }
  | { type: 'image'; image: ImageSpec; caption?: string }
  /** Reação (ex.: ✅) na mensagem de um jogador: confirma sem poluir o grupo. */
  | { type: 'react'; messageId: string; senderJid: string; emoji: string; participant?: string }
  /** Agenda o fim da rodada (QStash). Não é enviado ao grupo. */
  | { type: 'schedule'; delaySeconds: number; token: string; /** Grupo do prazo quando a resposta sai no privado (Impostor da Pergunta). */ groupJid?: string }
  /**
   * Aviso no privado de todos os membros do grupo (plano 48). Sai em segundo
   * plano, devagar; quem está em `skip` (dígitos do id) fica de fora.
   */
  | { type: 'broadcast'; groupJid: string; text: string; skip: string[]; /** Rótulo do envio no retorno ao admin ("agora", "5 minutos antes"...). */ label: string; reportTo?: string }
  /** Mensagem no privado de uma pessoa (o segredo do Impostor). name = para avisar no grupo se falhar. */
  | { type: 'dm'; to: string; text: string; name: string; /** Aviso se o envio falhar (padrão: o da carta do Impostor). */ failNote?: string; /** Imagem com o texto de legenda (cédula das Eleições ADM). */ image?: ImageSpec };

/** Poses da Sexta-Feira, a mascote do bot (plano 49). */
export type SextaPose = 'numero1' | 'tchau' | 'joinha' | 'atencao' | 'pensando' | 'microfone' | 'comemorando' | 'celular' | 'bracos';

/** "Me explique, Sexta": um confronto de exemplo, faixa a faixa (usado pela Prancheta). */
export interface ExplainExample {
  title: string;
  a: { name: string; tag: string };
  b: { name: string; tag: string };
  rows: Array<{ label: string; a: number; b: number }>;
  result: string;
}

export interface ExplainSpec {
  pose: SextaPose;
  title: string;
  tag: string;
  text: string;
  steps: Array<{ head: string; line: string }>;
  example?: ExplainExample;
  tips: Array<{ head: string; line: string }>;
  footer: string;
}

export type ImageSpec =
  | { kind: 'challenge'; host: string }
  | { kind: 'modes' }
  | { kind: 'help' }
  | { kind: 'kickoff'; state: MatchState }
  | { kind: 'pitch'; state: MatchState }
  /** start: posição do primeiro da lista (11 no "ranking B"); more: há gente depois do 10º. */
  | { kind: 'ranking'; groupName: string; rows: RankingRow[]; season?: number; since?: string; start?: number; more?: boolean }
  | {
      kind: 'season';
      groupName: string;
      season: number;
      startedAt: string;
      endedAt: string;
      rows: RankingRow[];
      matches: number;
      highlights: Array<{ label: string; name: string; value: string }>;
      games?: Array<{ name: string; count: number }>;
    }
  | { kind: 'partyLobby'; state: PartyState }
  | { kind: 'partyTable'; state: EscalacaoParty }
  | { kind: 'top10Board'; state: Top10Party; list: Top10List; final: boolean }
  | { kind: 'lineupQuiz'; state: QuizParty; lines: string[][] }
  | { kind: 'partyScore'; state: PartyState; title: string; final: boolean }
  | { kind: 'intrusoBoard'; state: IntrusoParty; reason: string; reveal: boolean }
  | { kind: 'draftBoard'; state: MelhorTimeParty }
  | { kind: 'flagQuiz'; state: QuizParty; flag: FlagSpec }
  | { kind: 'conexoesBoard'; state: ConexoesParty; reveal: boolean }
  | { kind: 'gradeBoard'; state: GradeParty; final: boolean }
  | { kind: 'top100Board'; state: Top100Party; final: boolean }
  | { kind: 'trailBoard'; title: string; name: string; path: string[]; hitStep: number | null; who?: string; points?: number; round: number; total: number }
  /**
   * Sexta-Feira (plano 49). Sem rows: ela fala o texto num balão (menção ao bot,
   * comando do admin). Com rows: imagem das novidades (title, tag e os itens).
   */
  | { kind: 'sexta'; pose: SextaPose; text: string; title?: string; tag?: string; rows?: Array<{ head: string; lines: string[] }>; footer?: string }
  /** Folha com todas as poses da Sexta-Feira (para o admin). */
  | { kind: 'sextaPoses' }
  | { kind: 'sextaExplica'; explain: ExplainSpec }
  /** Pior Time do Século: a votação de uma vaga, e o time final (campinho). */
  | { kind: 'piorRound'; state: PiorTimeParty }
  | { kind: 'piorFinal'; state: PiorTimeParty }
  /** Bingo de Craques: a cartela de uma pessoa e a pedra cantada no grupo. */
  | { kind: 'bingoCard'; title: string; subtitle: string; cells: Array<{ name: string; sub: string; mark: string | null }>; footer: string; win?: boolean }
  | { kind: 'bingoBall'; number: number; total: number; name: string; footer: string; leaders: Array<{ name: string; marks: number; near: boolean }>; recent?: string[] }
  /** Grade Rara: a grade com a casa da rodada, e a revelação das respostas. */
  | { kind: 'raraBoard'; state: RaraParty; final: boolean }
  | { kind: 'raraReveal'; cell: string; title: string; groups: Array<{ name: string; count: number; who: string[]; ok: boolean; tag: string; pts: number }>; missed: string | null; round: number; total: number }
  /** Retrospectiva do ano: da pessoa ou do grupo (plano 65). */
  | { kind: 'retro'; year: number; scope: 'pessoa' | 'grupo'; name: string; group: string; title: string; why: string; stats: Array<{ label: string; value: string }>; lines: Array<{ label: string; value: string; note: string }>; footer: string }
  /** Cinturão do grupo: dono, dias, defesas e a disputa aberta. */
  | { kind: 'cinturao'; mode: 'dono' | 'troca' | 'defesa' | 'vago'; holder: string; group: string; days: number; defenses: number; record: { name: string; days: number } | null; lines: string[]; headline?: string }
  /** Cartaz genérico das novidades do plano 65 (noite, semana, treino, concentração, fecho). */
  | { kind: 'cartaz'; tag: string; title: string; subtitle?: string; rows: Array<{ mark?: string; head: string; note?: string; value?: string; highlight?: boolean }>; footer?: string; accent?: 'lime' | 'blue' | 'orange' | 'gold' }
  /** Corpo Mole: placar e lances; no replay, mostra quem amarelou. */
  | { kind: 'corpomole'; view: 'placar' | 'var' | 'replay'; state: CorpoMoleParty; note?: string }
  | { kind: 'pranchetaBoard'; phase: 'rodada' | 'revelacao' | 'final'; state: PranchetaParty }
  | { kind: 'textBoard'; game: PartyGame; title: string; subtitle: string; rows: Array<{ head: string; lines: string[]; color?: string; highlight?: boolean }>; /** Etiqueta do canto (padrão: nome do jogo). */ pill?: string }
  /** Cravada: a pergunta da rodada (lista + posição pedida). */
  | { kind: 'cravadaRound'; listId: string; rank: number; round: number; total: number; seconds: number }
  /**
   * Cravada: a revelação. Cada palpite com a cor do jogador (índice na sala) e
   * o item da lista que ele acertou (index; -1 = fora da lista).
   */
  | { kind: 'cravadaReveal'; listId: string; rank: number; round: number; total: number; reason: string; guesses: CravadaGuessView[] }
  /** Cravada: os temas ("temas da cravada"). */
  | { kind: 'cravadaThemes' }
  /** Guerra de Clubes: sorteio dos clubes, rodada, revelação e final. */
  | { kind: 'guerraBoard'; phase: 'sorteio' | 'rodada' | 'revelacao' | 'final'; state: GuerraParty }
  | { kind: 'duplasBoard'; phase: 'sorteio' | 'rodada' | 'resultado' | 'final'; state: DuplasParty }
  /** Corrida de Craques: a pista (largada, rodada, revelação e bandeirada). */
  | { kind: 'corridaBoard'; phase: 'largada' | 'rodada' | 'revelacao' | 'final'; state: CorridaParty }
  // Melhores do Ano na web (plano 43.1): logo em data URL; prazo já em texto.
  | { kind: 'votoAnuncio'; phase: 'aberta' | 'lembrete' | 'encerrada'; name: string; categories: number; voters?: number; logo?: string | null; deadline?: string }
  | { kind: 'votoCategoria'; edition: string; index: number; total: number; name: string; rows: Array<{ name: string; votes: number; pct: number }>; votes: number; logo?: string | null }
  | { kind: 'votoResumo'; edition: string; winners: Array<{ category: string; name: string; pct: number; tie?: boolean }>; voters: number; logo?: string | null }
  /** Eleições ADM (plano 47): uma imagem por etapa. */
  | { kind: 'eleicao'; phase: EleicaoImagePhase; group?: string; chapas: EleicaoChapaView[]; voters?: number; note?: string }
  /** Jogo da Maleta: quadro das maletas (focus = maleta aberta em destaque) e os times. */
  | { kind: 'maletaBoard'; state: MaletaParty; focus?: number }
  | { kind: 'maletaTeams'; state: MaletaParty; final: boolean }
  /** Rosto Borrado: level 0 a 2 = borrão (forte a leve), 3 = foto limpa (revelação, com o nome em `answer`). */
  | { kind: 'faceQuiz'; photoId: string; level: number; round: number; total: number; answer?: string; /** Rostos e crédito da foto sorteada (fotos do admin não estão no código). */ faces?: Array<[number, number, number, number]>; credit?: string; /** Preenchidos na hora de renderizar: a foto (data URI) e o tamanho dela. */ photo?: string; photoW?: number; photoH?: number };

/** Palpite da Cravada na revelação (imagem e texto). */
export interface CravadaGuessView {
  player: string;
  /** Cor do jogador: a posição dele na sala. */
  color: number;
  guess: string;
  /** Item da lista (-1 = fora da lista). */
  index: number;
  points: number;
}

/** Bandeira desenhada só com formas (faixas, círculo, cruz, triângulo, cantão). */
export interface FlagSpec {
  /** Faixas: direção, cores e pesos (padrão: iguais). */
  dir: 'h' | 'v';
  colors: string[];
  weights?: number[];
  /** Círculo: cor, centro horizontal (0 a 1) e diâmetro em fração da altura. */
  circle?: { color: string; cx?: number; size?: number };
  /** Cruz nórdica (deslocada), centralizada de ponta a ponta ou curta (Suíça); contorno opcional. */
  cross?: { color: string; kind: 'nordic' | 'center' | 'plus'; outline?: string };
  /** Triângulo encostado no mastro: cor e quanto da largura ocupa. */
  triangle?: { color: string; depth?: number };
  /** Faixa vertical no mastro (Emirados): cor e fração da largura. */
  hoist?: { color: string; width: number };
  /** Cantão (canto superior esquerdo) com uma bandeira simples dentro. */
  canton?: { flag: FlagSpec; width: number; height: number };
  /** Losango central (Brasil). */
  diamond?: { color: string };
}

/** Etapas com imagem nas Eleições ADM. */
export type EleicaoImagePhase = 'abertura' | 'candidatos' | 'fechada' | 'cedula' | 'confirmado' | 'parcial' | 'resultado';

/** Uma chapa como aparece na imagem (já com nomes, números e votos prontos). */
export interface EleicaoChapaView {
  id: string;
  name: string;
  color: string;
  duties: string[];
  /** aberta = candidaturas abertas; disputa = 2+ candidatos; aclamacao = 1; vaga = nenhum. */
  status: 'aberta' | 'disputa' | 'aclamacao' | 'vaga';
  candidates: Array<{ n: number; name: string; votes?: number; pct?: number; win?: boolean; isNew?: boolean }>;
  /** Posição da chapa na resposta do voto (1ª, 2ª...), só nas chapas em disputa. */
  order?: number;
  /** Voto confirmado: o nome escolhido (ou "Branco"). */
  choice?: string;
  brancos?: number;
  tie?: boolean;
}
