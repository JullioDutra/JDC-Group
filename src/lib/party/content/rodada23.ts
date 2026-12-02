import type { AnagramTheme } from './anagramas';
import type { Card } from './cards';
import type { ChuteQuestion } from './chute';
import type { ConexoesPuzzle } from './conexoes';
import type { FactCard } from './fato';
import type { ImpostorQuestion } from './impostor-perguntas';
import type { IntrusoSet } from './intruso';
import type { SurvivorList } from './sobrevivente';

/**
 * Rodada 23 (02/12/2026). Conteúdo autoral; sem números de temporada.
 * Fontes e recortes: docs/PLANO-MELHORIAS-2026.md, seção 43.
 * Imports só de tipos: os acervos originais importam este módulo.
 */
export const ANAGRAM_THEMES_R23: AnagramTheme[] = [
  {
    theme: 'fundamento do futebol', category: 'futebol', keys: ['fundamentos', 'fundamento', 'fundamentos do futebol'],
    list: 'Passe curto, Passe longo, Passe de calcanhar, Passe em profundidade, Chute colocado, Chute cruzado, Cabeceio, Domínio, Condução, Drible, Finta, Desarme, Marcação, Cruzamento, Lançamento, Tabela, Interceptação, Antecipação, Cobertura, Finalização',
  },
  {
    theme: 'Pokémon de Johto', category: 'anime', keys: ['johto', 'pokemon de johto', 'pokemons de johto', 'pokemon johto'],
    list: 'Chikorita, Bayleef, Meganium, Cyndaquil, Quilava, Typhlosion, Totodile, Croconaw, Feraligatr, Raikou, Entei, Suicune, Lugia, Ho-Oh|ho oh|hooh, Celebi, Espeon, Umbreon, Togepi, Pichu, Scizor',
  },
  {
    theme: 'ferramenta', category: 'geral', keys: ['ferramentas', 'ferramenta', 'oficina'],
    list: 'Martelo, Alicate, Furadeira, Parafusadeira, Serrote, Serra, Lixadeira, Trena, Esquadro, Prumo, Formão, Lima, Torno, Morsa, Chave inglesa, Chave de fenda, Chave de boca, Chave Allen, Pé de cabra, Estilete',
  },
  {
    theme: 'material escolar', category: 'geral', keys: ['material escolar', 'materiais escolares', 'papelaria'],
    list: 'Caderno, Lápis, Caneta, Borracha, Apontador, Régua, Compasso, Transferidor, Fichário, Estojo, Mochila, Cartolina, Grampeador, Corretivo, Marca-texto|marca texto, Giz de cera, Cola, Tesoura, Pincel, Calculadora',
  },
  {
    theme: 'fenômeno natural', category: 'geral', keys: ['fenomenos naturais', 'fenomeno natural', 'natureza'],
    list: 'Arco-íris|arco iris, Relâmpago, Trovão, Nevasca, Granizo, Geada, Orvalho, Neblina, Tornado, Furacão, Terremoto, Tsunami, Avalanche, Erupção vulcânica, Eclipse solar, Eclipse lunar, Aurora boreal, Chuva de meteoros, Maré alta, Miragem',
  },
  {
    theme: 'objeto de acampamento', category: 'geral', keys: ['acampamento', 'camping', 'objetos de acampamento'],
    list: 'Barraca, Lanterna, Bússola, Cantil, Corda, Canivete, Mochila cargueira, Saco de dormir, Isolante térmico, Colchonete, Repelente, Protetor solar, Capa de chuva, Fósforo, Isqueiro, Fogareiro, Garrafa térmica, Binóculo, Rede de dormir, Mosquetão',
  },
  {
    theme: 'sobremesa', category: 'geral', keys: ['sobremesas', 'sobremesa', 'doces'],
    list: 'Quindim, Pudim, Pavê, Manjar, Curau, Canjica, Arroz-doce|arroz doce, Cocada, Paçoca, Pé de moleque, Goiabada, Rapadura, Beijinho, Cajuzinho, Maria-mole|maria mole, Bolo de rolo, Torta de limão, Mousse de maracujá, Rabanada, Sonho',
  },
  {
    theme: 'equipamento esportivo', category: 'geral', keys: ['equipamentos esportivos', 'equipamento esportivo', 'material esportivo'],
    list: 'Raquete, Peteca, Luva de boxe, Caneleira, Chuteira, Joelheira, Quimono, Prancha de surfe, Touca de natação, Óculos de natação, Taco de beisebol, Taco de golfe, Patins, Skate, Haltere, Kettlebell, Bola de boliche, Disco de hóquei, Rede de vôlei, Apito',
  },
];

// Mesmo tipo de resposta em cada par, sem gabarito factual nem dado atual.
const pairs = (category: ImpostorQuestion['category'], rows: Array<[string, string]>): ImpostorQuestion[] =>
  rows.map(([group, odd], i) => ({ id: `pq-r23-${category}-${i + 1}`, category, group, odd }));

export const IMPOSTOR_QUESTIONS_R23: ImpostorQuestion[] = [
  ...pairs('futebol', [
    ['Qual jogador você escolheria para ensinar uma criança a dar passe?', 'Qual jogador você escolheria para ensinar uma criança a driblar?'],
    ['Qual clube você escolheria para gravar um documentário sobre a torcida?', 'Qual clube você escolheria para gravar um documentário sobre a base?'],
    ['Qual jogador seria o melhor capitão de um time de desconhecidos?', 'Qual jogador seria o melhor treinador de um time de desconhecidos?'],
    ['Qual estádio você montaria em miniatura na sua casa?', 'Qual estádio você escolheria para uma partida de despedida?'],
    ['Qual jogador seria o último a sair de um treino de finalização?', 'Qual jogador seria o primeiro a chegar a um treino de finalização?'],
    ['Qual seleção você escolheria para jogar só de contra-ataque?', 'Qual seleção você escolheria para jogar só com passes curtos?'],
    ['Qual clube você usaria num videogame sem poder contratar ninguém?', 'Qual clube você usaria num videogame só com jogadores da base?'],
    ['Qual jogador você convidaria para narrar seus gols da pelada?', 'Qual jogador você convidaria para comentar seus erros da pelada?'],
    ['Qual técnico você chamaria para montar um time com pouco dinheiro?', 'Qual técnico você chamaria para recuperar um time sem confiança?'],
    ['Qual jogador você colocaria para organizar um rachão?', 'Qual jogador você colocaria para escolher os times de um rachão?'],
    ['Qual clube teria a melhor camisa em preto e branco?', 'Qual clube teria a melhor camisa sem patrocinador?'],
    ['Qual goleiro você escolheria para defender numa disputa de pênaltis na pelada?', 'Qual goleiro você escolheria para bater um pênalti na pelada?'],
    ['Qual jogador renderia o melhor filme de comédia?', 'Qual jogador renderia o melhor filme de superação?'],
    ['Qual seleção você escolheria para uma partida debaixo de neve?', 'Qual seleção você escolheria para uma partida debaixo de chuva?'],
    ['Qual jogador você escalaria improvisado na lateral?', 'Qual jogador você escalaria improvisado como centroavante?'],
    ['Qual clube você escolheria para visitar o museu?', 'Qual clube você escolheria para assistir a um treino aberto?'],
    ['Qual jogador daria a melhor entrevista depois de perder de goleada?', 'Qual jogador daria a melhor entrevista depois de ganhar de goleada?'],
    ['Qual técnico deveria comandar um time só de veteranos?', 'Qual técnico deveria comandar um time só de adolescentes?'],
    ['Qual jogador você chamaria para cobrar uma falta ensaiada?', 'Qual jogador você chamaria para inventar uma falta ensaiada?'],
    ['Qual estádio você escolheria para ver um jogo ao pôr do sol?', 'Qual estádio você escolheria para ver um jogo à noite?'],
  ]),
  ...pairs('geral', [
    ['Qual objeto você esconderia numa cápsula do tempo?', 'Qual objeto você levaria para uma exposição sobre sua vida?'],
    ['Qual comida você aprenderia a fazer para impressionar os amigos?', 'Qual comida você pediria para comemorar uma conquista?'],
    ['Qual profissão seria mais divertida por apenas um dia?', 'Qual profissão você gostaria de acompanhar por apenas um dia?'],
    ['Qual animal seria o pior colega de apartamento?', 'Qual animal seria o melhor mascote de uma escola?'],
    ['Qual sobremesa você tentaria preparar sem receita?', 'Qual sobremesa você escolheria para uma competição de culinária?'],
    ['Qual objeto da cozinha você levaria para um acampamento?', 'Qual objeto da cozinha você daria de presente para alguém que mora sozinho?'],
    ['Qual lugar da casa você reformaria primeiro?', 'Qual lugar da casa você escolheria para passar uma tarde lendo?'],
    ['Qual instrumento você tocaria numa festa surpresa?', 'Qual instrumento você aprenderia para tocar sozinho em casa?'],
    ['Qual filme você transformaria numa peça de escola?', 'Qual filme você transformaria num jogo de tabuleiro?'],
    ['Qual cidade você escolheria para passar um mês sem carro?', 'Qual cidade você escolheria para passar um mês fotografando?'],
    ['Qual esporte você tentaria praticar com seus avós?', 'Qual esporte você tentaria ensinar a uma criança?'],
    ['Qual cheiro lembra uma viagem boa?', 'Qual cheiro lembra a casa de um parente?'],
    ['Qual brinquedo você colocaria numa exposição sobre infância?', 'Qual brinquedo você reinventaria usando tecnologia?'],
    ['Qual objeto você sempre esquece de colocar na mala?', 'Qual objeto você sempre coloca na mala e nunca usa?'],
    ['Qual fruta combinaria com uma sobremesa gelada?', 'Qual fruta combinaria com um café da manhã caprichado?'],
    ['Qual personagem seria um bom guia turístico?', 'Qual personagem seria um bom professor substituto?'],
    ['Qual roupa você escolheria para um dia sem sair de casa?', 'Qual roupa você escolheria para uma viagem longa de ônibus?'],
    ['Qual música você usaria para abrir um programa de rádio?', 'Qual música você usaria para encerrar uma festa?'],
    ['Qual ferramenta você compraria para montar seus próprios móveis?', 'Qual ferramenta você emprestaria a um vizinho que vai se mudar?'],
    ['Qual matéria da escola renderia um bom programa de televisão?', 'Qual matéria da escola renderia uma boa excursão?'],
  ]),
];

export const CONEXOES_R23: ConexoesPuzzle[] = [
  { id: 'cx-r23-capitais-clubes', category: 'futebol', groups: [
    { label: 'Clubes de Londres', items: ['Arsenal', 'Chelsea', 'Tottenham', 'Fulham'] },
    { label: 'Clubes de Buenos Aires', items: ['Boca Juniors', 'River Plate', 'San Lorenzo', 'Vélez Sarsfield'] },
    { label: 'Clubes da cidade de São Paulo', items: ['Corinthians', 'Palmeiras', 'São Paulo', 'Portuguesa'] },
    { label: 'Clubes da cidade do Rio de Janeiro', items: ['Flamengo', 'Vasco', 'Fluminense', 'Botafogo'] },
  ] },
  { id: 'cx-r23-gramado', category: 'futebol', groups: [
    { label: 'Posições de jogadores', items: ['Goleiro', 'Zagueiro', 'Volante', 'Centroavante'] },
    { label: 'Equipamentos usados no corpo', items: ['Chuteira', 'Caneleira', 'Meião', 'Luva'] },
    { label: 'Áreas fora do campo de jogo', items: ['Vestiário', 'Bilheteria', 'Estacionamento', 'Camarote'] },
    { label: 'Formas de tocar na bola', items: ['Cabeceio', 'Voleio', 'Bicicleta', 'Trivela'] },
  ] },
  { id: 'cx-r23-oficina', category: 'geral', groups: [
    { label: 'Ferramentas de impacto, corte ou preensão', items: ['Martelo', 'Alicate', 'Serrote', 'Formão'] },
    { label: 'Elementos de fixação', items: ['Parafuso', 'Prego', 'Rebite', 'Porca'] },
    { label: 'Instrumentos de medição', items: ['Trena', 'Paquímetro', 'Micrômetro', 'Régua'] },
    { label: 'Equipamentos de proteção', items: ['Capacete', 'Óculos de proteção', 'Protetor auricular', 'Respirador'] },
  ] },
  { id: 'cx-r23-papelaria', category: 'geral', groups: [
    { label: 'Objetos usados para escrever', items: ['Lápis', 'Caneta', 'Giz', 'Pincel atômico'] },
    { label: 'Tipos de papel', items: ['Cartolina', 'Papel crepom', 'Papel vegetal', 'Papel carbono'] },
    { label: 'Objetos para guardar materiais', items: ['Estojo', 'Mochila', 'Fichário', 'Pasta'] },
    { label: 'Matérias escolares', items: ['Geografia', 'História', 'Física', 'Química'] },
  ] },
  { id: 'cx-r23-cozinha', category: 'geral', groups: [
    { label: 'Utensílios de cozinha', items: ['Concha', 'Escumadeira', 'Espátula', 'Ralador'] },
    { label: 'Eletrodomésticos', items: ['Geladeira', 'Liquidificador', 'Micro-ondas', 'Torradeira'] },
    { label: 'Temperos vegetais', items: ['Orégano', 'Manjericão', 'Alecrim', 'Cominho'] },
    { label: 'Técnicas de preparo', items: ['Assar', 'Fritar', 'Refogar', 'Gratinar'] },
  ] },
  { id: 'cx-r23-geometria', category: 'geral', groups: [
    { label: 'Polígonos', items: ['Triângulo', 'Quadrado', 'Pentágono', 'Hexágono'] },
    { label: 'Sólidos geométricos', items: ['Cubo', 'Esfera', 'Cone', 'Cilindro'] },
    { label: 'Unidades de comprimento', items: ['Milímetro', 'Centímetro', 'Metro', 'Quilômetro'] },
    { label: 'Operações aritméticas', items: ['Adição', 'Subtração', 'Multiplicação', 'Divisão'] },
  ] },
  { id: 'cx-r23-passeio', category: 'geral', groups: [
    { label: 'Meios de transporte aquático', items: ['Canoa', 'Lancha', 'Veleiro', 'Balsa'] },
    { label: 'Acessórios de viagem', items: ['Mala', 'Necessaire', 'Almofada de pescoço', 'Etiqueta de bagagem'] },
    { label: 'Tipos de hospedagem', items: ['Hotel', 'Pousada', 'Albergue', 'Resort'] },
    { label: 'Documentos pessoais', items: ['Passaporte', 'Certidão de nascimento', 'Carteira de identidade', 'Carteira de motorista'] },
  ] },
  { id: 'cx-r23-costura', category: 'geral', groups: [
    { label: 'Tecidos', items: ['Cetim', 'Veludo', 'Linho', 'Organza'] },
    { label: 'Fechos de roupas', items: ['Zíper', 'Botão', 'Velcro', 'Colchete'] },
    { label: 'Partes de uma camisa', items: ['Gola', 'Punho', 'Manga', 'Bainha'] },
    { label: 'Calçados', items: ['Sandália', 'Bota', 'Sapatilha', 'Mocassim'] },
  ] },
  { id: 'cx-r23-biblioteca', category: 'geral', groups: [
    { label: 'Partes físicas de um livro', items: ['Capa', 'Lombada', 'Miolo', 'Contracapa'] },
    { label: 'Gêneros narrativos', items: ['Conto', 'Romance', 'Fábula', 'Novela'] },
    { label: 'Sinais de pontuação', items: ['Vírgula', 'Ponto e vírgula', 'Travessão', 'Reticências'] },
    { label: 'Profissionais do livro', items: ['Editor', 'Revisor', 'Diagramador', 'Ilustrador'] },
  ] },
  { id: 'cx-r23-ambientes', category: 'geral', groups: [
    { label: 'Objetos de praia', items: ['Guarda-sol', 'Canga', 'Balde de areia', 'Prancha de surfe'] },
    { label: 'Objetos de escritório', items: ['Grampeador', 'Clipes', 'Porta-canetas', 'Furador de papel'] },
    { label: 'Objetos de jardinagem', items: ['Regador', 'Tesoura de poda', 'Ancinho', 'Enxada'] },
    { label: 'Instrumentos de percussão', items: ['Pandeiro', 'Tamborim', 'Surdo', 'Agogô'] },
  ] },
];

export const INTRUSO_R23: IntrusoSet[] = [
  { id: 'i-r23-londres', category: 'futebol', members: ['Arsenal', 'Chelsea', 'Fulham', 'Tottenham'], intruder: 'Everton', reason: 'Os quatro são clubes de Londres. O Everton é de Liverpool.' },
  { id: 'i-r23-buenos-aires', category: 'futebol', members: ['Boca Juniors', 'River Plate', 'San Lorenzo', 'Vélez Sarsfield'], intruder: 'Rosario Central', reason: 'Os quatro são da cidade de Buenos Aires. O Rosario Central é de Rosário.' },
  { id: 'i-r23-lisboa-porto', category: 'futebol', members: ['Benfica', 'Sporting', 'Belenenses', 'Casa Pia'], intruder: 'Boavista', reason: 'Os quatro clubes têm origem em Lisboa. O Boavista é da cidade do Porto.' },
  { id: 'i-r23-capitais-br', category: 'futebol', members: ['Goiás', 'Bahia', 'Coritiba', 'Fortaleza'], intruder: 'Guarani', reason: 'Os quatro são de capitais estaduais. O Guarani é de Campinas, no interior paulista.' },
  { id: 'i-r23-primos', category: 'geral', members: ['11', '13', '17', '19'], intruder: '21', reason: 'Os quatro são números primos. 21 é composto: 3 × 7.' },
  { id: 'i-r23-quadrados', category: 'geral', members: ['16', '25', '36', '49'], intruder: '48', reason: 'Os quatro são quadrados perfeitos de inteiros: 4², 5², 6² e 7². 48 não é.' },
  { id: 'i-r23-potencias', category: 'geral', members: ['8', '16', '32', '64'], intruder: '48', reason: 'Os quatro são potências inteiras de 2. 48 não é potência de 2.' },
  { id: 'i-r23-poligonos', category: 'geral', members: ['Triângulo', 'Quadrado', 'Pentágono', 'Hexágono'], intruder: 'Círculo', reason: 'Os quatro são polígonos, delimitados por segmentos de reta. O círculo tem contorno curvo.' },
  { id: 'i-r23-unidades', category: 'geral', members: ['Milímetro', 'Centímetro', 'Metro', 'Quilômetro'], intruder: 'Quilograma', reason: 'Os quatro medem comprimento. Quilograma é unidade de massa.' },
  { id: 'i-r23-simbolos', category: 'geral', members: ['H', 'C', 'N', 'O'], intruder: 'H2O', reason: 'Os quatro são símbolos de elementos químicos. H2O é a fórmula de uma substância composta, a água.' },
  { id: 'i-r23-primeiro-periodo', category: 'geral', members: ['Lítio', 'Berílio', 'Boro', 'Carbono'], intruder: 'Hélio', reason: 'Os quatro pertencem ao segundo período da tabela periódica. O hélio está no primeiro.' },
  { id: 'i-r23-nordeste', category: 'geral', members: ['Maranhão', 'Piauí', 'Ceará', 'Sergipe'], intruder: 'Tocantins', reason: 'Os quatro pertencem à Região Nordeste do IBGE. Tocantins pertence à Região Norte.' },
];

export const SURVIVOR_R23: SurvivorList[] = [
  { id: 's-r23-primos', category: 'geral', level: 2, title: 'números primos menores que 20 (algarismos ou por extenso)', items: [['2', 'dois'], ['3', 'três'], ['5', 'cinco'], ['7', 'sete'], ['11', 'onze'], ['13', 'treze'], ['17', 'dezessete'], ['19', 'dezenove']] },
  { id: 's-r23-divisores', category: 'geral', level: 3, title: 'divisores inteiros positivos de 24 (algarismos ou por extenso)', items: [['1', 'um'], ['2', 'dois'], ['3', 'três'], ['4', 'quatro'], ['6', 'seis'], ['8', 'oito'], ['12', 'doze'], ['24', 'vinte e quatro']] },
  { id: 's-r23-quadrados', category: 'geral', level: 2, title: 'quadrados perfeitos inteiros entre 1 e 100, inclusive', items: [['1', 'um'], ['4', 'quatro'], ['9', 'nove'], ['16', 'dezesseis'], ['25', 'vinte e cinco'], ['36', 'trinta e seis'], ['49', 'quarenta e nove'], ['64', 'sessenta e quatro'], ['81', 'oitenta e um'], ['100', 'cem']] },
  { id: 's-r23-segundo-periodo', category: 'geral', level: 3, title: 'elementos do segundo período da tabela periódica (nome ou símbolo)', items: [['Lítio', 'Li'], ['Berílio', 'Be'], ['Boro', 'B'], ['Carbono', 'C'], ['Nitrogênio', 'N', 'azoto'], ['Oxigênio', 'O'], ['Flúor', 'F'], ['Neônio', 'Ne', 'néon', 'neon']] },
  { id: 's-r23-primeiros-dez', category: 'geral', level: 2, title: 'elementos de número atômico de 1 a 10 (nome ou símbolo)', items: [['Hidrogênio', 'H'], ['Hélio', 'He'], ['Lítio', 'Li'], ['Berílio', 'Be'], ['Boro', 'B'], ['Carbono', 'C'], ['Nitrogênio', 'N', 'azoto'], ['Oxigênio', 'O'], ['Flúor', 'F'], ['Neônio', 'Ne', 'néon', 'neon']] },
  { id: 's-r23-meses-30', category: 'geral', level: 1, title: 'meses com exatamente 30 dias no calendário gregoriano', items: [['Abril'], ['Junho'], ['Setembro'], ['Novembro']] },
];

export const CHUTE_R23: ChuteQuestion[] = [
  { id: 'c-r23-diagonais', category: 'geral', prompt: 'Quantas diagonais tem um octógono convexo?', answer: 20, unit: 'diagonais' },
  { id: 'c-r23-hexagono', category: 'geral', prompt: 'Qual é a soma dos ângulos internos de um hexágono convexo, em graus?', answer: 720, unit: 'graus' },
  { id: 'c-r23-cubo-arestas', category: 'geral', prompt: 'Quantas arestas tem um cubo?', answer: 12, unit: 'arestas' },
  { id: 'c-r23-dodecaedro', category: 'geral', prompt: 'Quantas faces tem um dodecaedro?', answer: 12, unit: 'faces' },
  { id: 'c-r23-icosaedro', category: 'geral', prompt: 'Quantas faces tem um icosaedro?', answer: 20, unit: 'faces' },
  { id: 'c-r23-binario', category: 'geral', prompt: 'Qual é o valor decimal do número binário 1010?', answer: 10 },
  { id: 'c-r23-fatorial', category: 'geral', prompt: 'Quanto vale 5 fatorial (5!)?', answer: 120 },
  { id: 'c-r23-primos', category: 'geral', prompt: 'Quantos números primos existem entre 1 e 30, inclusive?', answer: 10, unit: 'números primos' },
  { id: 'c-r23-apertos', category: 'geral', prompt: 'Se 8 pessoas apertarem a mão de cada uma das outras exatamente uma vez, quantos apertos de mão serão dados?', answer: 28, unit: 'apertos de mão' },
  { id: 'c-r23-dados', category: 'geral', prompt: 'Ao lançar dois dados de seis faces, um azul e um vermelho, quantos pares de resultados são possíveis?', answer: 36, unit: 'pares de resultados' },
  { id: 'c-r23-ferro', category: 'geral', prompt: 'Qual é o número atômico do ferro (Fe)?', answer: 26 },
  { id: 'c-r23-prata', category: 'geral', prompt: 'Qual é o número atômico da prata (Ag)?', answer: 47 },
];

// Química: IUPAC (2022). Futebol: relato da final de 2010 publicado pela UEFA:
// https://www.uefa.com/european-qualifiers/news/0253-0d7c93af1ed8-28be4efeaa14-1000--iniesta-earns-spain-world-cup-crown/
export const RELAMPAGO_R23: Card[] = [
  { id: 'r-r23-prata', category: 'geral', prompt: 'Qual elemento químico é representado por Ag?', answer: 'Prata' },
  { id: 'r-r23-potassio', category: 'geral', prompt: 'Qual elemento químico é representado pela letra K?', answer: 'Potássio' },
  { id: 'r-r23-sodio', category: 'geral', prompt: 'Qual elemento químico é representado por Na?', answer: 'Sódio' },
  { id: 'r-r23-estanho', category: 'geral', prompt: 'Qual elemento químico é representado por Sn?', answer: 'Estanho' },
  { id: 'r-r23-chumbo', category: 'geral', prompt: 'Qual elemento químico é representado por Pb?', answer: 'Chumbo' },
  { id: 'r-r23-cobre', category: 'geral', prompt: 'Qual elemento químico é representado por Cu?', answer: 'Cobre' },
  { id: 'r-r23-tungstenio', category: 'geral', prompt: 'Qual elemento químico é representado pela letra W?', answer: 'Tungstênio', aliases: ['wolfrâmio'] },
  { id: 'r-r23-antimonio', category: 'geral', prompt: 'Qual elemento químico é representado por Sb?', answer: 'Antimônio' },
  { id: 'r-r23-hipotenusa', category: 'geral', prompt: 'Como se chama o lado oposto ao ângulo reto de um triângulo retângulo?', answer: 'Hipotenusa' },
  { id: 'r-r23-equilatero', category: 'geral', prompt: 'Como se chama um triângulo que tem os três lados de mesma medida?', answer: 'Equilátero', aliases: ['triângulo equilátero'] },
  { id: 'r-r23-denominador', category: 'geral', prompt: 'Como se chama o número que fica abaixo do traço de uma fração?', answer: 'Denominador' },
  { id: 'r-r23-quociente', category: 'geral', prompt: 'Como se chama o resultado de uma divisão?', answer: 'Quociente' },
  { id: 'r-r23-assistencia-2010', category: 'futebol', prompt: 'Quem deu o passe para o gol de Iniesta na final da Copa de 2010?', answer: 'Cesc Fàbregas', aliases: ['Fàbregas', 'Fabregas', 'Cesc'] },
  { id: 'r-r23-expulso-2010', category: 'futebol', prompt: 'Qual holandês foi expulso na prorrogação da final da Copa de 2010?', answer: 'John Heitinga', aliases: ['Heitinga'] },
  { id: 'r-r23-goleiro-2010', category: 'futebol', prompt: 'Qual goleiro defendia a Holanda na final da Copa de 2010?', answer: 'Maarten Stekelenburg', aliases: ['Stekelenburg'] },
  { id: 'r-r23-cidade-2010', category: 'futebol', prompt: 'Em que cidade sul-africana foi disputada a final da Copa de 2010?', answer: 'Joanesburgo', aliases: ['Johannesburg', 'Johanesburgo', 'Johannesburgo'] },
];

export const FACTS_R23: FactCard[] = [
  { id: 'f-r23-primo-um', category: 'geral', text: 'O número 1 é primo.', fact: false, why: 'Um primo tem exatamente dois divisores positivos distintos. O número 1 tem apenas um.' },
  { id: 'f-r23-primo-par', category: 'geral', text: 'O número 2 é o único número primo par.', fact: true, why: 'Qualquer outro inteiro positivo par é maior que 2 e divisível por 2, além de 1 e de si mesmo.' },
  { id: 'f-r23-quadrado', category: 'geral', text: 'Todo quadrado também é um retângulo.', fact: true, why: 'Retângulos são quadriláteros com quatro ângulos retos. O quadrado satisfaz essa definição e ainda tem lados iguais.' },
  { id: 'f-r23-aumento', category: 'geral', text: 'Aumentar um preço em 10% e depois reduzi-lo em 10% devolve o preço original.', fact: false, why: 'As bases são diferentes. Um preço de 100 vai a 110 e depois a 99.' },
  { id: 'f-r23-decimal', category: 'geral', text: 'A dízima periódica 0,999… é exatamente igual a 1.', fact: true, why: 'Com infinitos noves, a dízima vale 1. Um decimal finito, como 0,999, continua menor que 1.' },
  { id: 'f-r23-divisao-zero', category: 'geral', text: 'Na aritmética dos números reais, dividir 5 por zero resulta em zero.', fact: false, why: 'Essa divisão não é definida: não há número real que, multiplicado por zero, resulte em 5.' },
  { id: 'f-r23-k', category: 'geral', text: 'K é o símbolo químico do potássio.', fact: true, why: 'Na tabela periódica, o potássio tem símbolo K e número atômico 19.' },
  { id: 'f-r23-ag', category: 'geral', text: 'Ag é o símbolo químico do ouro.', fact: false, why: 'Ag representa a prata. O ouro é representado por Au.' },
  { id: 'f-r23-na', category: 'geral', text: 'Na representa o nitrogênio na tabela periódica.', fact: false, why: 'Na representa o sódio. O símbolo do nitrogênio é N.' },
  { id: 'f-r23-he', category: 'geral', text: 'O hélio tem número atômico 2.', fact: true, why: 'O hélio aparece como He, de número atômico 2, no primeiro período da tabela periódica.' },
  { id: 'f-r23-fe', category: 'geral', text: 'O símbolo químico do ferro é Fr.', fact: false, why: 'O ferro é Fe. Fr é o símbolo do frâncio.' },
  { id: 'f-r23-sn', category: 'geral', text: 'Sn é o símbolo químico do estanho.', fact: true, why: 'O estanho tem símbolo Sn e número atômico 50.' },
];

export const EMOJI_R23: Card[] = [
  { id: 'e-r23-costureiro', category: 'geral', prompt: '🧵 🪡 👗 (profissão)', answer: 'Costureiro', aliases: ['costureira'] },
  { id: 'e-r23-apicultor', category: 'geral', prompt: '🐝 🍯 🧑‍🌾 (profissão)', answer: 'Apicultor', aliases: ['apicultora'] },
  { id: 'e-r23-encanador', category: 'geral', prompt: '🚰 🔧 💧 (profissão)', answer: 'Encanador', aliases: ['encanadora', 'bombeiro hidráulico'] },
  { id: 'e-r23-joalheiro', category: 'geral', prompt: '💍 💎 🔨 (profissão)', answer: 'Joalheiro', aliases: ['joalheira', 'ourives'] },
  { id: 'e-r23-carteiro', category: 'geral', prompt: '✉️ 📬 🚶 (profissão)', answer: 'Carteiro', aliases: ['carteira'] },
  { id: 'e-r23-bibliotecario', category: 'geral', prompt: '📚 🗂️ 🤫 (profissão)', answer: 'Bibliotecário', aliases: ['bibliotecária'] },
  { id: 'e-r23-maquinista', category: 'geral', prompt: '🚂 🛤️ 🧑‍✈️ (profissão)', answer: 'Maquinista', aliases: ['condutor de trem'] },
  { id: 'e-r23-jardineiro', category: 'geral', prompt: '🌷 ✂️ 🌳 (profissão)', answer: 'Jardineiro', aliases: ['jardineira'] },
  { id: 'e-r23-paraquedas', category: 'geral', prompt: '🪂 ❓ (expressão: chegar sem conhecer o assunto)', answer: 'Cair de paraquedas', aliases: ['cair de paraquedas', 'caiu de paraquedas'] },
  { id: 'e-r23-chutar-balde', category: 'geral', prompt: '🦵 🪣 💢 (expressão popular)', answer: 'Chutar o balde', aliases: ['chutar balde'] },
  { id: 'e-r23-pagar-pato', category: 'geral', prompt: '💸 🦆 (expressão popular)', answer: 'Pagar o pato', aliases: ['pagar pato'] },
  { id: 'e-r23-manteiga', category: 'geral', prompt: '🧈 🫠 😢 (expressão para alguém que se emociona facilmente)', answer: 'Manteiga derretida' },
  { id: 'e-r23-caras', category: 'geral', prompt: '🪵 😐 (expressão para alguém sem vergonha)', answer: 'Cara de pau' },
  { id: 'e-r23-mao-roda', category: 'geral', prompt: '✋ 🛞 ✅ (expressão para uma grande ajuda)', answer: 'Uma mão na roda', aliases: ['mão na roda'] },
  { id: 'e-r23-segurar-vela', category: 'geral', prompt: '🧍 🕯️ 💑 (expressão popular)', answer: 'Segurar vela', aliases: ['segurar a vela'] },
  { id: 'e-r23-pe-jaca', category: 'geral', prompt: '🦶 🍈 🎉 (expressão para exagerar)', answer: 'Enfiar o pé na jaca', aliases: ['pé na jaca', 'enfiar pé na jaca'] },
];
