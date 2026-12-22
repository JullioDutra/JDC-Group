/**
 * Lista única de comandos: alimenta a imagem da ajuda e o texto (plano B
 * quando a imagem não sai). Mudou um comando? Muda aqui.
 */
export const GROUP_GAMES: Array<[command: string, what: string]> = [
  ['abrir sala', 'Escalação em Grupo · ex.: 1 brasileirão'],
  ['top 10', 'acertem o ranking'],
  ['abrir que time é esse', 'time e ano pela escalação'],
  ['abrir quem é', 'o craque pelas dicas'],
  ['abrir intruso', 'quem não pertence'],
  ['abrir intruso do clube', 'quem nunca jogou no clube?'],
  ['abrir emoji', 'adivinhe pelo emoji'],
  ['abrir relâmpago', 'perguntas rápidas'],
  ['abrir alfabeto', 'letra + clube ou seleção'],
  ['abrir chute certo', 'o número mais perto'],
  ['abrir bandeiraço', 'de que país é?'],
  ['abrir sobrevivente', 'errou, perde vida'],
  ['abrir conexões', '4 grupos escondidos'],
  ['abrir stop', 'a Adedonha (+ futebol ou geral)'],
  ['abrir draft', 'draft e o grupo vota'],
  ['abrir linha do tempo', 'ponha em ordem'],
  ['abrir fato ou fake', 'verdade ou mito?'],
  ['abrir carreira', 'de quem é a trajetória? (+ invertida)'],
  ['abrir trajetória', 'os clubes saem um por vez (+ brasileirão, difícil)'],
  ['abrir ponte', 'quem passou pelos 4 clubes'],
  ['abrir leilão', '100 moedas; + artilheiros, mais jogos'],
  ['abrir anagrama', '+ tema: clubes, capitais, filmes…'],
  ['abrir impostor', 'blefe: achem o impostor (+ pergunta, interrogatório)'],
  ['abrir rosto borrado', 'quem é o craque da foto?'],
  ['abrir cravada', 'quem é o 35º do ranking?'],
  ['abrir guerra de clubes', 'clube (ou seleção) seu; melhor de 5'],
  ['abrir maleta', 'monte o time; + brasil ou gringa'],
  ['abrir duplas', 'um dá a dica, o outro adivinha'],
  ['abrir batata quente', 'resposta certa passa a batata; pavio secreto'],
  ['abrir telefone sem fio', 'trios: a dica passa de mão em mão no privado'],
  ['abrir brasileirão', 'seu clube num campeonato de pontos corridos'],
  ['abrir corrida', 'seu craque na pista de 20 casas: acelera?'],
  ['abrir caô', 'invente a mentira; ache a verdade (privado)'],
  ['abrir mata-mata', 'seu clube; sai 1 por rodada, o pior valor'],
  ['abrir palavra proibida', 'explique sem as palavras proibidas'],
  ['abrir maria', 'pense como a maioria; sozinho = ovelha'],
  ['abrir abecedário', 'de A a Z, um por vez; errou, está fora'],
  ['abrir prancheta', 'estratégia: escale 10 em 3 faixas'],
  ['abrir bingo', 'cartela no privado; marque o craque cantado'],
  ['abrir grade rara', 'a grade do grupo; resposta rara vale mais'],
  ['abrir corpo mole', 'um time só, e alguém está vendido: achem'],
  ['abrir desafio dos times', 'copa de clubes; todos jogam juntos'],
  ['top 100', 'lista de 100; não repete até acabar'],
  ['pior time do século', 'o admin abre 1 por dia; todos votam no pior'],
];

export const DUEL_COMMANDS: Array<[command: string, what: string]> = [
  ['iniciar jogo', 'desafio 1 x 1'],
  ['iniciar aleatório', 'tema sorteado'],
  ['iniciar melhor time', 'clubes sorteados (+ tema)'],
  ['desafio grade', 'jogo da velha: clubes, ligas, títulos'],
  ['desafio pênaltis', '5 cobranças + morte súbita'],
  ['aceitar', 'entra no desafio'],
];

export const IN_GAME_COMMANDS = ['entrar', 'sair', 'começar', 'próxima', 'placar', 'pular', 'encerrar', 'tempo', 'cancelar'];

export const CATEGORIES_LINE = 'Categorias: some futebol, geral, história, anime ou política ao comando (ex.: abrir relâmpago geral). Política só quando pedida.';

export const NAMES_LINE = 'Jogador: vale o nome famoso, o completo ou o sobrenome. Apelido e erro de digitação não valem.';

/** Ajuda em texto (plano B da imagem). */
export function helpText(gameName: string): string {
  return [
    `*${gameName}* — comandos`,
    '',
    '*Em grupo* (mande o comando; quem quer jogar manda *entrar*; o anfitrião manda *começar*)',
    ...GROUP_GAMES.map(([c, w]) => `• *${c}* — ${w}`),
    '',
    '*1 x 1*',
    ...DUEL_COMMANDS.map(([c, w]) => `• *${c}* — ${w}`),
    '',
    `*Durante o jogo:* ${IN_GAME_COMMANDS.map((c) => `*${c}*`).join(' · ')}`,
    '',
    CATEGORIES_LINE,
    NAMES_LINE,
    '',
    '*Jogadores:* *ficha <nome>* mostra a ficha e os números · admin: *corrigir <nome> <dado> <valor>*, *nome famoso <apelido> = <nome>*',
    '*Temas e regras extras:* *temas melhor time* (sem conterrâneo, volta ao mundo, teto...) · *regras extras* (ex.: *7 rodado*, *1 maluco*) · nos jogos de pergunta, some *turbo*, *virada* ou *placar secreto* ao comando',
    '*Geral:* *regras* · *me explique sexta* (a Sexta explica a Prancheta) · *modos* · *ranking* (da temporada, top 10) · *ranking b* (11º ao 20º) · *campeões* (campeão de cada temporada) · *temas do anagrama* · *temas da cravada* · *simulador* (Brasileirão 2026: quem cai) · *ligas* (ligas dos temas de clube) · *novidades* (o que mudou na última atualização)',
    '*Admin:* *virada de temporada* (imagem com os melhores e ranking zerado) · *bloquear próxima @pessoa* / *liberar próxima @pessoa* / *bloqueados* · *ativar impostor* (grupo só com o Impostor, para grupo que não é de futebol) · *desativar jogos*',
  ].join('\n');
}
