import type { CarreiraParty, GradeParty, IncomingMessage, Outgoing, PartyGame, PartyPlayer, PartyState, PenaltisParty, PonteParty } from '../game/types';
import type { PartyDeps, Save } from './common';
import { scoreImage } from './common';
import { CARREIRA_RULES, carreiraAnswer, carreiraTimeout, finishCarreira, newCarreira, openCarreiraRound, skipCarreira, startCarreira } from './carreira';
import { PONTE_RULES, closePonteRound, newPonte, openPonteRound, ponteAnswer, startPonte } from './ponte';
import { GRADE_RULES, finishGrade, gradeAnswer, gradeTimeout, newGrade, startGrade } from './grade';
import { PENALTIS_RULES, finishPenaltis, goals, newPenaltis, penaltisAnswer, penaltisTimeout, scoreLine, startPenaltis } from './penaltis';
import { finishByScore } from './common';
import { LEILAO_RULES, closeLot, endLeilao, leilaoAnswer, leilaoBoard, newLeilao, startLeilao } from './leilao';
import type { BingoParty, CorpoMoleParty, DesafioTimesParty, PiorTimeParty, RaraParty } from '../game/types';
import { DESAFIO_TIMES_RULES, desafioAnswer, desafioBoard, desafioTimeout, finishDesafioTimes, newDesafioTimes, openPhase, startDesafioTimes } from './desafiotimes';
import { CORPO_MOLE_RULES, corpoMoleAnswer, corpoMoleBoard, corpoMoleTimeout, finishCorpoMole, newCorpoMole, resumeCorpoMole, skipCorpoMole, startCorpoMole } from './corpomole';
import { BINGO_RULES, bingoAnswer, bingoTimeout, finishBingo, newBingo, skipBingo, startBingo } from './bingo';
import { RARA_RULES, finishRara, newRara, openRaraRound, raraAnswer, raraTimeout, skipRara, startRara } from './rara';
import { PIOR_RULES, closePiorRound, finishPior, openPiorRound, piorAnswer, piorBoard, startPiorTime } from './piortime';
import type { AnagramaParty, BatataParty, CampeonatoParty, CaoParty, PranchetaParty, CorridaParty, MariaParty, AbecedarioParty, ProibidaParty, TelefoneParty, CravadaParty, DuplasParty, GuerraParty, ImpostorParty, LeilaoParty, MaletaParty, RostoParty, Top100Party } from '../game/types';
import { GUERRA_RULES, finishGuerra, guerraAnswer, guerraTimeout, newGuerra, openGuerraRound, skipGuerra, startGuerra } from './guerra';
import { DUPLAS_RULES, duplasAnswer, duplasTimeout, finishDuplas, newDuplas, openDuplasRound, skipDuplas, startDuplas } from './duplas';
import { MALETA_RULES, finishMaleta, maletaAnswer, maletaTimeout, newMaleta, openMaletaRound, skipMaleta, startMaleta } from './maleta';
import { CRAVADA_RULES, cravadaAnswer, cravadaTimeout, newCravada, openCravadaRound, skipCravada, startCravada } from './cravada';
import { ROSTO_RULES, newRosto, openRostoRound, rostoAnswer, rostoTimeout, skipRosto, startRosto } from './rosto';
import { IMPOSTOR_RULES, endImpostor, impostorAnswer, impostorBoard, impostorSkip, impostorTimeout, isInterrogation, newImpostor, startImpostor, startInterrogation } from './impostor';
import { TOP100_RULES, finishTop100, newTop100, startTop100, top100Answer, top100Timeout } from './top100';
import { BATATA_RULES, batataAnswer, batataBoard, batataTimeout, finishBatata, newBatata, openBatataRound, skipBatata, startBatata } from './batata';
import { TELEFONE_RULES, finishTelefone, newTelefone, openTelefoneRound, skipTelefone, startTelefone, telefoneAnswer, telefoneBoard, telefoneTimeout } from './telefone';
import { CAMPEONATO_RULES, campeonatoAnswer, campeonatoBoard, campeonatoTimeout, finishCampeonato, newCampeonato, openCampeonatoRound, skipCampeonato, startCampeonato } from './campeonato';
import { CAO_RULES, caoAnswer, caoTimeout, finishCao, newCao, openCaoRound, skipCao, startCao } from './cao';
import { PRANCHETA_RULES, finishPrancheta, newPrancheta, openPranchetaRound, pranchetaAnswer, pranchetaTimeout, skipPrancheta, startPrancheta } from './prancheta';
import { CORRIDA_RULES, corridaAnswer, corridaTimeout, finishCorrida, newCorrida, openCorridaRound, skipCorrida, startCorrida } from './corrida';
import { ABECEDARIO_RULES, abecedarioAnswer, abecedarioBoard, abecedarioTimeout, finishAbecedario, newAbecedario, skipAbecedario, startAbecedario } from './abecedario';
import { PROIBIDA_RULES, finishProibida, newProibida, openProibidaRound, proibidaAnswer, proibidaTimeout, skipProibida, startProibida } from './proibida';
import { MARIA_RULES, finishMaria, mariaAnswer, mariaTimeout, newMaria, openMariaRound, skipMaria, startMaria } from './maria';
import { ANAGRAMA_RULES, anagramaAnswer, anagramaTimeout, newAnagrama, openAnagramaRound, skipAnagrama, startAnagrama } from './anagrama';

/**
 * Jogos gerados da base de jogadores (frente F2). Cada um declara as peças
 * que o motor das salas usa; assim o motor não precisa de um "if" por jogo.
 */
export type BaseGameState = CarreiraParty | PonteParty | GradeParty | PenaltisParty | LeilaoParty | AnagramaParty | Top100Party | ImpostorParty | RostoParty | CravadaParty | GuerraParty | MaletaParty | DuplasParty | BatataParty | TelefoneParty | CampeonatoParty | CorridaParty | CaoParty | ProibidaParty | MariaParty | AbecedarioParty | PranchetaParty | PiorTimeParty | BingoParty | RaraParty | CorpoMoleParty | DesafioTimesParty;

export interface PartyModule {
  rules: string[];
  create(): Partial<BaseGameState>;
  start(state: BaseGameState, deps: PartyDeps): Promise<Outgoing[]>;
  answer(state: BaseGameState, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[];
  timeout(state: BaseGameState, deps: PartyDeps): Outgoing[];
  /** "pular"/"próxima" do anfitrião. */
  skip(state: BaseGameState, deps: PartyDeps): Outgoing[];
  /** Fim da pausa entre rodadas. */
  resume?(state: BaseGameState, deps: PartyDeps): Outgoing[];
  finish(state: BaseGameState, reason: string): Outgoing[];
  board?(state: BaseGameState, final: boolean): Outgoing;
  /** O que entra no histórico do grupo (sem repetição). */
  seenItems(state: BaseGameState): string[];
}

const carreira: PartyModule = {
  rules: CARREIRA_RULES,
  create: newCarreira,
  start: (s, d) => startCarreira(s as CarreiraParty, d),
  answer: (s, p, m, d, save) => carreiraAnswer(s as CarreiraParty, p, m, d, save),
  timeout: (s, d) => carreiraTimeout(s as CarreiraParty, d),
  skip: (s, d) => skipCarreira(s as CarreiraParty, d),
  resume: (s, d) => openCarreiraRound(s as CarreiraParty, d),
  finish: (s, reason) => finishCarreira(s as CarreiraParty, reason),
  seenItems: (s) => (s as CarreiraParty).cards.map((c) => c.id),
};

const ponte: PartyModule = {
  rules: PONTE_RULES,
  create: newPonte,
  start: (s, d) => startPonte(s as PonteParty, d),
  answer: (s, p, m, d, save) => ponteAnswer(s as PonteParty, p, m, d, save),
  timeout: (s, d) => closePonteRound(s as PonteParty, d, 'Tempo esgotado.'),
  skip: (s, d) => closePonteRound(s as PonteParty, d, 'Rodada encerrada pelo anfitrião.'),
  resume: (s, d) => openPonteRound(s as PonteParty, d),
  finish: (s, reason) => finishByScore(s, reason, 'abrir ponte'),
  seenItems: (s) => (s as PonteParty).rounds.map((r) => r.exampleId),
};

const grade: PartyModule = {
  rules: GRADE_RULES,
  create: newGrade,
  start: (s, d) => startGrade(s as GradeParty, d),
  answer: (s, p, m, d, save) => gradeAnswer(s as GradeParty, p, m, d, save),
  timeout: (s, d) => gradeTimeout(s as GradeParty, d),
  skip: (s, d) => gradeTimeout(s as GradeParty, d),
  finish: (s, reason) => finishGrade(s as GradeParty, reason, null),
  board: (s, final) => ({ type: 'image', image: { kind: 'gradeBoard', state: structuredClone(s as GradeParty), final } }),
  seenItems: () => [],
};

const penaltis: PartyModule = {
  rules: PENALTIS_RULES,
  create: newPenaltis,
  start: (s, d) => startPenaltis(s as PenaltisParty, d),
  answer: (s, p, m, d, save) => penaltisAnswer(s as PenaltisParty, p, m, d, save),
  timeout: (s, d) => penaltisTimeout(s as PenaltisParty, d),
  skip: (s, d) => penaltisTimeout(s as PenaltisParty, d),
  finish: (s, reason) => {
    const st = s as PenaltisParty;
    const [a, b] = st.players;
    const ga = goals(st, a.jid);
    const gb = goals(st, b.jid);
    return finishPenaltis(st, `${reason}\n${scoreLine(st)}`, ga === gb ? null : ga > gb ? a.jid : b.jid);
  },
  board: (s) => ({ type: 'text', text: scoreLine(s as PenaltisParty) }),
  seenItems: () => [],
};

const leilao: PartyModule = {
  rules: LEILAO_RULES,
  create: () => newLeilao(),
  start: (s, d) => startLeilao(s as LeilaoParty, d),
  answer: (s, p, m, d, save) => leilaoAnswer(s as LeilaoParty, p, m, d, save),
  timeout: (s, d) => closeLot(s as LeilaoParty, d),
  skip: (s, d) => closeLot(s as LeilaoParty, d, (s as LeilaoParty).phase === 'voting' ? 'Votação encerrada pelo anfitrião.' : 'Martelo batido pelo anfitrião.'),
  finish: (s, reason) => endLeilao(s as LeilaoParty, reason),
  board: (s, final) => leilaoBoard(s as LeilaoParty, final),
  seenItems: (s) => (s as LeilaoParty).lots.map((l) => l.id),
};

const anagrama: PartyModule = {
  rules: ANAGRAMA_RULES,
  create: () => newAnagrama(),
  start: async (s, d) => startAnagrama(s as AnagramaParty, d),
  answer: (s, p, m, d, save) => anagramaAnswer(s as AnagramaParty, p, m, d, save),
  timeout: (s, d) => anagramaTimeout(s as AnagramaParty, d),
  skip: (s, d) => skipAnagrama(s as AnagramaParty, d),
  resume: (s, d) => openAnagramaRound(s as AnagramaParty, d),
  finish: (s, reason) => finishByScore(s, reason, 'abrir anagrama'),
  seenItems: (s) => (s as AnagramaParty).order,
};

const top100: PartyModule = {
  rules: TOP100_RULES,
  create: () => newTop100(new Date()),
  start: async (s, d) => startTop100(s as Top100Party, d),
  answer: (s, p, m, d, save) => top100Answer(s as Top100Party, p, m, d, save),
  timeout: (s) => top100Timeout(s as Top100Party),
  skip: (s) => finishTop100(s as Top100Party, 'Encerrado pelo anfitrião.'),
  finish: (s, reason) => finishTop100(s as Top100Party, reason),
  board: (s, final) => ({ type: 'image', image: { kind: 'top100Board', state: structuredClone(s as Top100Party), final } }),
  // Marca o dia (o grupo só joga uma vez por dia) e a lista.
  seenItems: (s) => [(s as Top100Party).listId],
};

const impostor: PartyModule = {
  rules: IMPOSTOR_RULES,
  create: () => newImpostor(),
  start: async (s, d) => (isInterrogation(s as ImpostorParty) ? startInterrogation(s as ImpostorParty, d) : startImpostor(s as ImpostorParty, d)),
  answer: (s, p, m, d, save) => impostorAnswer(s as ImpostorParty, p, m, d, save),
  timeout: (s, d) => impostorTimeout(s as ImpostorParty, d),
  skip: (s, d) => impostorSkip(s as ImpostorParty, d),
  finish: (s, reason) => endImpostor(s as ImpostorParty, reason),
  board: (s, final) => impostorBoard(s as ImpostorParty, final),
  seenItems: (s) => [(s as ImpostorParty).secretId],
};

const rosto: PartyModule = {
  rules: ROSTO_RULES,
  create: () => newRosto(),
  start: async (s, d) => startRosto(s as RostoParty, d),
  answer: (s, p, m, d, save) => rostoAnswer(s as RostoParty, p, m, d, save),
  timeout: (s, d) => rostoTimeout(s as RostoParty, d),
  skip: (s, d) => skipRosto(s as RostoParty, d),
  resume: (s, d) => openRostoRound(s as RostoParty, d),
  finish: (s, reason) => finishByScore(s, reason, 'abrir rosto borrado'),
  seenItems: (s) => (s as RostoParty).order,
};

const cravada: PartyModule = {
  rules: CRAVADA_RULES,
  create: () => newCravada(),
  start: async (s, d) => startCravada(s as CravadaParty, d),
  answer: (s, p, m, d, save) => cravadaAnswer(s as CravadaParty, p, m, d, save),
  timeout: (s, d) => cravadaTimeout(s as CravadaParty, d),
  skip: (s, d) => skipCravada(s as CravadaParty, d),
  resume: (s, d) => openCravadaRound(s as CravadaParty, d),
  finish: (s, reason) => finishByScore(s, reason, 'abrir cravada'),
  // As listas da partida (o sorteio prioriza as que o grupo ainda não jogou).
  seenItems: (s) => [...new Set((s as CravadaParty).rounds.map((r) => r.listId))],
};

const guerra: PartyModule = {
  rules: GUERRA_RULES,
  create: () => newGuerra(),
  start: async (s, d) => startGuerra(s as GuerraParty, d),
  answer: (s, p, m, d, save) => guerraAnswer(s as GuerraParty, p, m, d, save),
  timeout: (s, d) => guerraTimeout(s as GuerraParty, d),
  skip: (s, d) => skipGuerra(s as GuerraParty, d),
  resume: (s, d) => openGuerraRound(s as GuerraParty, d),
  finish: (s, reason) => finishGuerra(s as GuerraParty, reason),
  board: (s, final) => ({ type: 'image', image: { kind: 'guerraBoard', phase: final ? 'final' : 'revelacao', state: structuredClone(s as GuerraParty) } }),
  seenItems: (s) => (s as GuerraParty).themes,
};

const maleta: PartyModule = {
  rules: MALETA_RULES,
  create: () => newMaleta(),
  start: async (s, d) => startMaleta(s as MaletaParty, d),
  answer: (s, p, m, d, save) => maletaAnswer(s as MaletaParty, p, m, d, save),
  timeout: (s, d) => maletaTimeout(s as MaletaParty, d),
  skip: (s, d) => skipMaleta(s as MaletaParty, d),
  resume: (s, d) => openMaletaRound(s as MaletaParty, d),
  finish: (s, reason) => finishMaleta(s as MaletaParty, reason),
  board: (s, final) => ({ type: 'image', image: { kind: 'maletaTeams', state: structuredClone(s as MaletaParty), final } }),
  seenItems: (s) => (s as MaletaParty).themes,
};

const duplas: PartyModule = {
  rules: DUPLAS_RULES,
  create: () => newDuplas(),
  start: async (s, d) => startDuplas(s as DuplasParty, d),
  answer: (s, p, m, d, save) => duplasAnswer(s as DuplasParty, p, m, d, save),
  timeout: (s, d) => duplasTimeout(s as DuplasParty, d),
  skip: (s, d) => skipDuplas(s as DuplasParty, d),
  resume: (s, d) => openDuplasRound(s as DuplasParty, d),
  finish: (s, reason) => finishDuplas(s as DuplasParty, reason),
  board: (s, final) => ({ type: 'image', image: { kind: 'duplasBoard', phase: final ? 'final' : 'resultado', state: structuredClone(s as DuplasParty) } }),
  seenItems: (s) => (s as DuplasParty).secrets,
};

const batata: PartyModule = {
  rules: BATATA_RULES,
  create: () => newBatata(),
  start: async (s, d) => startBatata(s as BatataParty, d),
  answer: (s, p, m, d, save) => batataAnswer(s as BatataParty, p, m, d, save),
  timeout: (s, d) => batataTimeout(s as BatataParty, d),
  skip: (s, d) => skipBatata(s as BatataParty, d),
  resume: (s, d) => openBatataRound(s as BatataParty, d),
  finish: (s, reason) => finishBatata(s as BatataParty, reason),
  board: (s, final) => batataBoard(s as BatataParty, final ? 'Resultado final' : 'Vidas e corrente', null),
  seenItems: (s) => [...new Set((s as BatataParty).cats.map((c) => `cat:${c}`))],
};

const telefone: PartyModule = {
  rules: TELEFONE_RULES,
  create: () => newTelefone(),
  start: async (s, d) => startTelefone(s as TelefoneParty, d),
  answer: (s, p, m, d, save) => telefoneAnswer(s as TelefoneParty, p, m, d, save),
  timeout: (s, d) => telefoneTimeout(s as TelefoneParty, d),
  skip: (s, d) => skipTelefone(s as TelefoneParty, d),
  resume: (s, d) => openTelefoneRound(s as TelefoneParty, d),
  finish: (s, reason) => finishTelefone(s as TelefoneParty, reason),
  board: (s, final) => telefoneBoard(s as TelefoneParty, final),
  seenItems: (s) => (s as TelefoneParty).secrets,
};

const campeonato: PartyModule = {
  rules: CAMPEONATO_RULES,
  create: () => newCampeonato(),
  start: async (s, d) => startCampeonato(s as CampeonatoParty, d),
  answer: (s, p, m, d, save) => campeonatoAnswer(s as CampeonatoParty, p, m, d, save),
  timeout: (s, d) => campeonatoTimeout(s as CampeonatoParty, d),
  skip: (s, d) => skipCampeonato(s as CampeonatoParty, d),
  resume: (s, d) => openCampeonatoRound(s as CampeonatoParty, d),
  finish: (s, reason) => finishCampeonato(s as CampeonatoParty, reason),
  board: (s, final) => campeonatoBoard(s as CampeonatoParty, final),
  seenItems: (s) => [...new Set((s as CampeonatoParty).themes)],
};

const corrida: PartyModule = {
  rules: CORRIDA_RULES,
  create: () => newCorrida(),
  start: (s, d) => startCorrida(s as CorridaParty, d),
  answer: (s, p, m, d, save) => corridaAnswer(s as CorridaParty, p, m, d, save),
  timeout: (s, d) => corridaTimeout(s as CorridaParty, d),
  skip: (s, d) => skipCorrida(s as CorridaParty, d),
  resume: (s, d) => openCorridaRound(s as CorridaParty, d),
  finish: (s, reason) => finishCorrida(s as CorridaParty, reason),
  board: (s, final) => ({ type: 'image', image: { kind: 'corridaBoard', phase: final ? 'final' : 'largada', state: structuredClone(s as CorridaParty) } }),
  seenItems: (s) => Object.values((s as CorridaParty).cars).map((c) => c.id),
};

const cao: PartyModule = {
  rules: CAO_RULES,
  create: () => newCao(),
  start: async (s, d) => startCao(s as CaoParty, d),
  answer: (s, p, m, d, save) => caoAnswer(s as CaoParty, p, m, d, save),
  timeout: (s, d) => caoTimeout(s as CaoParty, d),
  skip: (s, d) => skipCao(s as CaoParty, d),
  resume: (s, d) => openCaoRound(s as CaoParty, d),
  finish: (s, reason) => finishCao(s as CaoParty, reason),
  seenItems: (s) => (s as CaoParty).facts,
};

const prancheta: PartyModule = {
  rules: PRANCHETA_RULES,
  create: () => newPrancheta(),
  start: async (s, d) => startPrancheta(s as PranchetaParty, d),
  answer: (s, p, m, d, save) => pranchetaAnswer(s as PranchetaParty, p, m, d, save),
  timeout: (s, d) => pranchetaTimeout(s as PranchetaParty, d),
  skip: (s, d) => skipPrancheta(s as PranchetaParty, d),
  resume: (s, d) => openPranchetaRound(s as PranchetaParty, d),
  finish: (s, reason) => finishPrancheta(s as PranchetaParty, reason),
  board: (s, final) => ({ type: 'image', image: { kind: 'pranchetaBoard', phase: final ? 'final' : 'revelacao', state: structuredClone(s as PranchetaParty) } }),
  seenItems: () => [],
};

const proibida: PartyModule = {
  rules: PROIBIDA_RULES,
  create: () => newProibida(),
  start: async (s, d) => startProibida(s as ProibidaParty, d),
  answer: (s, p, m, d, save) => proibidaAnswer(s as ProibidaParty, p, m, d, save),
  timeout: (s, d) => proibidaTimeout(s as ProibidaParty, d),
  skip: (s, d) => skipProibida(s as ProibidaParty, d),
  resume: (s, d) => openProibidaRound(s as ProibidaParty, d),
  finish: (s, reason) => finishProibida(s as ProibidaParty, reason),
  seenItems: (s) => (s as ProibidaParty).deck.slice(0, (s as ProibidaParty).used),
};

const maria: PartyModule = {
  rules: MARIA_RULES,
  create: () => newMaria(),
  start: async (s, d) => startMaria(s as MariaParty, d),
  answer: (s, p, m, d, save) => mariaAnswer(s as MariaParty, p, m, d, save),
  timeout: (s, d) => mariaTimeout(s as MariaParty, d),
  skip: (s, d) => skipMaria(s as MariaParty, d),
  resume: (s, d) => openMariaRound(s as MariaParty, d),
  finish: (s, reason) => finishMaria(s as MariaParty, reason),
  seenItems: (s) => (s as MariaParty).prompts,
};

const abecedario: PartyModule = {
  rules: ABECEDARIO_RULES,
  create: () => newAbecedario(),
  start: async (s, d) => startAbecedario(s as AbecedarioParty, d),
  answer: (s, p, m, d, save) => abecedarioAnswer(s as AbecedarioParty, p, m, d, save),
  timeout: (s, d) => abecedarioTimeout(s as AbecedarioParty, d),
  skip: (s, d) => skipAbecedario(s as AbecedarioParty, d),
  finish: (s, reason) => finishAbecedario(s as AbecedarioParty, reason),
  board: (s, final) => abecedarioBoard(s as AbecedarioParty, final),
  seenItems: (s) => ((s as AbecedarioParty).theme ? [(s as AbecedarioParty).theme!] : []),
};

/** Pior Time do Século (plano 55): criado pelo motor (o admin abre e marca os torcedores), sem sala. */
const piortime: PartyModule = {
  rules: PIOR_RULES,
  create: () => ({}),
  start: async (s, d) => startPiorTime(s as PiorTimeParty, d),
  answer: (s, p, m, d, save) => piorAnswer(s as PiorTimeParty, p, m, d, save),
  timeout: (s, d) => closePiorRound(s as PiorTimeParty, d, '⏱️ Tempo!'),
  skip: (s, d) => closePiorRound(s as PiorTimeParty, d, 'Votação encerrada pelo anfitrião.'),
  resume: (s, d) => openPiorRound(s as PiorTimeParty, d),
  finish: (s, reason) => finishPior(s as PiorTimeParty, reason),
  board: (s) => piorBoard(s as PiorTimeParty),
  seenItems: (s) => [(s as PiorTimeParty).clubId],
};

const bingo: PartyModule = {
  rules: BINGO_RULES,
  create: () => newBingo(null),
  start: (s, d) => startBingo(s as BingoParty, d),
  answer: (s, p, m, d, save) => bingoAnswer(s as BingoParty, p, m, d, save),
  timeout: (s, d) => bingoTimeout(s as BingoParty, d),
  skip: (s, d) => skipBingo(s as BingoParty, d),
  finish: (s, reason) => finishBingo(s as BingoParty, reason),
  seenItems: (s) => (s as BingoParty).balls.map((b) => b.id),
};

const rara: PartyModule = {
  rules: RARA_RULES,
  create: () => newRara(false),
  start: (s, d) => startRara(s as RaraParty, d),
  answer: (s, p, m, d, save) => raraAnswer(s as RaraParty, p, m, d, save),
  timeout: (s, d) => raraTimeout(s as RaraParty, d),
  skip: (s, d) => skipRara(s as RaraParty, d),
  resume: (s, d) => openRaraRound(s as RaraParty, d),
  finish: (s, reason) => finishRara(s as RaraParty, reason),
  board: (s, final) => ({ type: 'image', image: { kind: 'raraBoard', state: structuredClone(s as RaraParty), final } }),
  seenItems: () => [],
};

const corpomole: PartyModule = {
  rules: CORPO_MOLE_RULES,
  create: () => newCorpoMole(),
  start: async (s, d) => startCorpoMole(s as CorpoMoleParty, d),
  answer: (s, p, m, d, save) => corpoMoleAnswer(s as CorpoMoleParty, p, m, d, save),
  timeout: (s, d) => corpoMoleTimeout(s as CorpoMoleParty, d),
  skip: (s, d) => skipCorpoMole(s as CorpoMoleParty, d),
  resume: (s, d) => resumeCorpoMole(s as CorpoMoleParty, d),
  finish: (s, reason) => finishCorpoMole(s as CorpoMoleParty, reason),
  board: (s, final) => corpoMoleBoard(s as CorpoMoleParty, final),
  seenItems: (s) => [(s as CorpoMoleParty).rival],
};

const desafiotimes: PartyModule = {
  rules: DESAFIO_TIMES_RULES,
  create: () => newDesafioTimes(false),
  start: async (s, d) => startDesafioTimes(s as DesafioTimesParty, d),
  answer: (s, p, m, d, save) => desafioAnswer(s as DesafioTimesParty, p, m, d, save),
  timeout: (s, d) => desafioTimeout(s as DesafioTimesParty, d),
  skip: (s, d) => desafioTimeout(s as DesafioTimesParty, d),
  resume: (s, d) => openPhase(s as DesafioTimesParty, d),
  finish: (s, reason) => finishDesafioTimes(s as DesafioTimesParty, reason),
  board: (s) => desafioBoard(s as DesafioTimesParty),
  seenItems: () => [],
};

export const MODULES: Partial<Record<PartyGame, PartyModule>> = { carreira, ponte, grade, penaltis, leilao, anagrama, top100, impostor, rosto, cravada, guerra, maleta, duplas, batata, telefone, campeonato, corrida, cao, proibida, maria, abecedario, prancheta, piortime, bingo, rara, corpomole, desafiotimes };

export function isBaseGame(state: PartyState): state is BaseGameState {
  return state.game in MODULES;
}

export function moduleOf(state: BaseGameState): PartyModule {
  return MODULES[state.game]!;
}

export function moduleBoard(state: BaseGameState, final: boolean): Outgoing {
  return moduleOf(state).board?.(state, final) ?? scoreImage(state, final);
}
