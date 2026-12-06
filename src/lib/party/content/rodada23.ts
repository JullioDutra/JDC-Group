import type { ChuteQuestion } from './chute';
import type { ConexoesPuzzle } from './conexoes';
import type { SurvivorList } from './sobrevivente';

/**
 * Rodada 23 (06/12): lote de futebol para os jogos mais magros (plano 44.4).
 * Só fatos encerrados e conferíveis (Copas até 2022, campeonatos terminados,
 * anos de fundação). Nada de 2026.
 */

// ---------------------------------------------------------------- Conexões

export const CONEXOES_R23: ConexoesPuzzle[] = [
  {
    id: 'cx23-campeoes-posicoes',
    category: 'futebol',
    groups: [
      { label: 'Laterais do Brasil campeões do mundo', items: ['Nílton Santos', 'Carlos Alberto Torres', 'Branco', 'Roberto Carlos'] },
      { label: 'Zagueiros do Brasil campeões do mundo', items: ['Bellini', 'Brito', 'Aldair', 'Lúcio'] },
      { label: 'Volantes do Brasil campeões do mundo', items: ['Zito', 'Clodoaldo', 'Mauro Silva', 'Gilberto Silva'] },
      { label: 'Atacantes do Brasil campeões do mundo', items: ['Vavá', 'Tostão', 'Bebeto', 'Romário'] },
    ],
  },
  {
    id: 'cx23-revelados-br',
    category: 'futebol',
    groups: [
      { label: 'Revelados pelo Santos', items: ['Pelé', 'Robinho', 'Neymar', 'Rodrygo'] },
      { label: 'Revelados pelo Flamengo', items: ['Zico', 'Júnior', 'Adriano', 'Vinícius Júnior'] },
      { label: 'Revelados pelo São Paulo', items: ['Kaká', 'Casemiro', 'Lucas Moura', 'Éder Militão'] },
      { label: 'Revelados pelo Grêmio', items: ['Ronaldinho', 'Arthur', 'Everton Cebolinha', 'Douglas Costa'] },
    ],
  },
  {
    id: 'cx23-revelados-europa',
    category: 'futebol',
    groups: [
      { label: 'Revelados pelo Barcelona', items: ['Messi', 'Xavi', 'Iniesta', 'Puyol'] },
      { label: 'Revelados pelo Ajax', items: ['Cruyff', 'Bergkamp', 'Seedorf', 'Kluivert'] },
      { label: 'Revelados pelo Manchester United', items: ['Beckham', 'Giggs', 'Scholes', 'Rashford'] },
      { label: 'Revelados pelo Real Madrid', items: ['Raúl', 'Casillas', 'Guti', 'Carvajal'] },
    ],
  },
  {
    id: 'cx23-campeoes-copas',
    category: 'futebol',
    groups: [
      { label: 'Campeões do mundo pela Itália em 1982', items: ['Paolo Rossi', 'Zoff', 'Scirea', 'Tardelli'] },
      { label: 'Campeões do mundo pela Argentina em 1986', items: ['Maradona', 'Burruchaga', 'Valdano', 'Ruggeri'] },
      { label: 'Campeões do mundo pela Alemanha em 2014', items: ['Neuer', 'Lahm', 'Schweinsteiger', 'Götze'] },
      { label: 'Campeões do mundo pela Espanha em 2010', items: ['Casillas', 'Iniesta', 'Xavi', 'Puyol'] },
    ],
  },
  {
    id: 'cx23-copa-premios',
    category: 'futebol',
    groups: [
      { label: 'Artilheiros de uma Copa do Mundo', items: ['Eusébio', 'Lineker', 'Salenko', 'Harry Kane'] },
      { label: 'Fizeram gol numa final de Copa', items: ['Zidane', 'Götze', 'Iniesta', 'Di María'] },
      { label: 'Goleiros campeões do mundo', items: ['Gordon Banks', 'Buffon', 'Lloris', 'Emiliano Martínez'] },
      { label: 'Técnicos campeões do mundo', items: ['Del Bosque', 'Joachim Löw', 'Deschamps', 'Scaloni'] },
    ],
  },
  {
    id: 'cx23-libertadores-br',
    category: 'futebol',
    groups: [
      { label: 'Campeões da Libertadores com o Flamengo em 2019', items: ['Gabigol', 'Arrascaeta', 'Bruno Henrique', 'Everton Ribeiro'] },
      { label: 'Campeões da Libertadores com o Palmeiras em 2020 e 2021', items: ['Weverton', 'Gustavo Gómez', 'Raphael Veiga', 'Rony'] },
      { label: 'Campeões da Libertadores com o Atlético-MG em 2013', items: ['Ronaldinho', 'Victor', 'Réver', 'Jô'] },
      { label: 'Campeões da Libertadores com o Botafogo em 2024', items: ['John', 'Alex Telles', 'Luiz Henrique', 'Igor Jesus'] },
    ],
  },
  {
    id: 'cx23-cidades-clubes',
    category: 'futebol',
    groups: [
      { label: 'Clubes da Comunidade de Madri', items: ['Real Madrid', 'Atlético de Madrid', 'Rayo Vallecano', 'Getafe'] },
      { label: 'Clubes de Buenos Aires', items: ['Boca Juniors', 'River Plate', 'San Lorenzo', 'Vélez Sarsfield'] },
      { label: 'Clubes de Istambul', items: ['Galatasaray', 'Fenerbahçe', 'Beşiktaş', 'Başakşehir'] },
      { label: 'Clubes de Glasgow', items: ['Celtic', 'Rangers', 'Partick Thistle', "Queen's Park"] },
    ],
  },
  {
    id: 'cx23-brasileiros-europa',
    category: 'futebol',
    groups: [
      { label: 'Brasileiros que jogaram no Barcelona', items: ['Romário', 'Rivaldo', 'Ronaldinho', 'Neymar'] },
      { label: 'Brasileiros que jogaram no Chelsea', items: ['Willian', 'Oscar', 'David Luiz', 'Ramires'] },
      { label: 'Brasileiros que jogaram no Liverpool', items: ['Fabinho', 'Firmino', 'Alisson', 'Lucas Leiva'] },
      { label: 'Brasileiros que jogaram no Bayern', items: ['Élber', 'Zé Roberto', 'Dante', 'Rafinha'] },
    ],
  },
  {
    id: 'cx23-copa-2014',
    category: 'futebol',
    groups: [
      { label: 'Sedes da Copa de 2014 no Nordeste', items: ['Salvador', 'Recife', 'Fortaleza', 'Natal'] },
      { label: 'Sedes da Copa de 2014 no Sul e no Sudeste', items: ['Porto Alegre', 'Curitiba', 'Belo Horizonte', 'São Paulo'] },
      { label: 'Estádios da Copa de 2014', items: ['Maracanã', 'Mineirão', 'Castelão', 'Arena da Amazônia'] },
      { label: 'Adversários do Brasil na Copa de 2014', items: ['Croácia', 'Camarões', 'Chile', 'Colômbia'] },
    ],
  },
  {
    id: 'cx23-regras',
    category: 'futebol',
    groups: [
      { label: 'Infrações', items: ['Impedimento', 'Mão na bola', 'Carrinho por trás', 'Simulação'] },
      { label: 'Reinícios de jogo', items: ['Escanteio', 'Lateral', 'Tiro de meta', 'Tiro livre'] },
      { label: 'Equipe de arbitragem', items: ['VAR', 'Bandeirinha', 'Quarto árbitro', 'Árbitro principal'] },
      { label: 'Tipos de gol', items: ['Gol olímpico', 'Gol contra', 'Gol de placa', 'Gol de cabeça'] },
    ],
  },
  {
    id: 'cx23-mundiais',
    category: 'futebol',
    groups: [
      { label: 'Clubes brasileiros campeões mundiais', items: ['Santos', 'Grêmio', 'Internacional', 'Corinthians'] },
      { label: 'Clubes argentinos campeões mundiais', items: ['Boca Juniors', 'River Plate', 'Independiente', 'Estudiantes'] },
      { label: 'Clubes ingleses campeões mundiais', items: ['Manchester United', 'Liverpool', 'Chelsea', 'Manchester City'] },
      { label: 'Clubes de Portugal e da Holanda campeões mundiais', items: ['Porto', 'Ajax', 'Feyenoord', 'PSV'] },
    ],
  },
  {
    id: 'cx23-uniformes',
    category: 'futebol',
    groups: [
      { label: 'Seleções de uniforme principal azul', items: ['Itália', 'França', 'Uruguai', 'Japão'] },
      { label: 'Seleções de uniforme principal vermelho', items: ['Espanha', 'Portugal', 'Bélgica', 'Chile'] },
      { label: 'Seleções de uniforme principal amarelo', items: ['Brasil', 'Colômbia', 'Equador', 'Austrália'] },
      { label: 'Seleções de uniforme principal branco', items: ['Alemanha', 'Inglaterra', 'Estados Unidos', 'Peru'] },
    ],
  },
  {
    id: 'cx23-goleiros',
    category: 'futebol',
    groups: [
      { label: 'Goleiros titulares do Brasil em Copas', items: ['Taffarel', 'Dida', 'Júlio César', 'Alisson'] },
      { label: 'Goleiros italianos', items: ['Zoff', 'Buffon', 'Donnarumma', 'Zenga'] },
      { label: 'Goleiros alemães', items: ['Sepp Maier', 'Oliver Kahn', 'Neuer', 'Ter Stegen'] },
      { label: 'Goleiros espanhóis', items: ['Casillas', 'Zubizarreta', 'De Gea', 'Unai Simón'] },
    ],
  },
  {
    id: 'cx23-tecnicos-europa',
    category: 'futebol',
    groups: [
      { label: 'Técnicos italianos', items: ['Ancelotti', 'Capello', 'Lippi', 'Sacchi'] },
      { label: 'Técnicos espanhóis', items: ['Guardiola', 'Luis Enrique', 'Del Bosque', 'Xabi Alonso'] },
      { label: 'Técnicos alemães', items: ['Klopp', 'Joachim Löw', 'Heynckes', 'Hansi Flick'] },
      { label: 'Técnicos portugueses', items: ['Mourinho', 'Jorge Jesus', 'Abel Ferreira', 'Fernando Santos'] },
    ],
  },
  {
    id: 'cx23-anos-copa',
    category: 'futebol',
    groups: [
      { label: 'Anos de títulos mundiais do Brasil (antes de 2002)', items: ['1958', '1962', '1970', '1994'] },
      { label: 'Anos de títulos mundiais da Alemanha', items: ['1954', '1974', '1990', '2014'] },
      { label: 'Anos de títulos mundiais da Itália', items: ['1934', '1938', '1982', '2006'] },
      { label: 'Anos de títulos de Uruguai ou Argentina', items: ['1930', '1950', '1978', '2022'] },
    ],
  },
  {
    id: 'cx23-clubes-estados',
    category: 'futebol',
    groups: [
      { label: 'Clubes do Paraná', items: ['Athletico Paranaense', 'Coritiba', 'Paraná Clube', 'Londrina'] },
      { label: 'Clubes de Santa Catarina', items: ['Avaí', 'Figueirense', 'Chapecoense', 'Criciúma'] },
      { label: 'Clubes do Rio Grande do Sul', items: ['Grêmio', 'Internacional', 'Juventude', 'Caxias'] },
      { label: 'Clubes de Goiás', items: ['Goiás', 'Vila Nova', 'Atlético Goianiense', 'Aparecidense'] },
    ],
  },
];

// ---------------------------------------------------------------- Sobrevivente

const one = (names: string[]): Array<[string]> => names.map((n) => [n]);

export const SURVIVOR_R23: SurvivorList[] = [
  {
    id: 's23-tecnicos-campeoes-br', category: 'futebol', level: 1, title: 'técnicos do Brasil campeões da Copa do Mundo',
    items: [['Vicente Feola', 'feola'], ['Aymoré Moreira', 'aymore'], ['Zagallo', 'zagalo', 'mario zagallo'], ['Carlos Alberto Parreira', 'parreira'], ['Felipão', 'luiz felipe scolari', 'scolari']],
  },
  {
    id: 's23-capitaes-campeoes-br', category: 'futebol', level: 2, title: 'capitães que levantaram a Copa do Mundo pelo Brasil',
    items: [['Bellini', 'hilderaldo bellini'], ['Mauro Ramos', 'mauro'], ['Carlos Alberto Torres', 'carlos alberto', 'capita'], ['Dunga'], ['Cafu']],
  },
  {
    id: 's23-anos-titulos-br', category: 'futebol', level: 1, title: 'anos em que o Brasil foi campeão da Copa do Mundo',
    items: one(['1958', '1962', '1970', '1994', '2002']),
  },
  {
    id: 's23-goleiros-campeoes-br', category: 'futebol', level: 2, title: 'goleiros titulares do Brasil nas Copas que o Brasil ganhou',
    items: [['Gilmar', 'gylmar'], ['Félix', 'felix'], ['Taffarel', 'claudio taffarel'], ['Marcos', 'sao marcos']],
  },
  {
    id: 's23-champions-ingleses', category: 'futebol', level: 2, title: 'clubes ingleses campeões da Copa/Liga dos Campeões da Europa (até 2025)',
    items: [['Liverpool'], ['Manchester United', 'man united', 'united'], ['Nottingham Forest', 'nottingham', 'forest'], ['Aston Villa', 'villa'], ['Chelsea'], ['Manchester City', 'city', 'man city']],
  },
  {
    id: 's23-champions-espanha-italia', category: 'futebol', level: 1, title: 'clubes da Espanha e da Itália campeões da Copa/Liga dos Campeões (até 2025)',
    items: [['Real Madrid', 'real'], ['Barcelona', 'barca'], ['Milan'], ['Inter de Milão', 'inter', 'internazionale'], ['Juventus', 'juve']],
  },
  {
    id: 's23-libertadores-argentinos', category: 'futebol', level: 2, title: 'clubes argentinos campeões da Libertadores (até 2025)',
    items: [['Independiente'], ['Boca Juniors', 'boca'], ['Estudiantes'], ['River Plate', 'river'], ['Racing'], ['Argentinos Juniors', 'argentinos'], ['Vélez Sarsfield', 'velez'], ['San Lorenzo']],
  },
  {
    id: 's23-clubes-mourinho', category: 'futebol', level: 3, title: 'clubes que José Mourinho treinou (até 2025)',
    items: [['Benfica'], ['União de Leiria', 'uniao de leiria', 'leiria'], ['Porto'], ['Chelsea'], ['Inter de Milão', 'inter', 'internazionale'], ['Real Madrid', 'real'], ['Manchester United', 'man united', 'united'], ['Tottenham', 'spurs'], ['Roma'], ['Fenerbahçe', 'fenerbahce']],
  },
  {
    id: 's23-clubes-ancelotti', category: 'futebol', level: 3, title: 'clubes que Carlo Ancelotti treinou (antes da Seleção Brasileira)',
    items: [['Reggiana'], ['Parma'], ['Juventus', 'juve'], ['Milan'], ['Chelsea'], ['PSG', 'paris saint germain', 'paris'], ['Real Madrid', 'real'], ['Bayern de Munique', 'bayern'], ['Napoli'], ['Everton']],
  },
  {
    id: 's23-tecnicos-selecao', category: 'futebol', level: 3, title: 'técnicos da Seleção Brasileira de 2001 a 2025 (efetivos e interinos)',
    items: [
      ['Emerson Leão', 'leao'], ['Felipão', 'luiz felipe scolari', 'scolari'], ['Carlos Alberto Parreira', 'parreira'], ['Dunga'], ['Mano Menezes', 'mano'],
      ['Tite'], ['Ramon Menezes', 'ramon'], ['Fernando Diniz', 'diniz'], ['Dorival Júnior', 'dorival'], ['Carlo Ancelotti', 'ancelotti'],
    ],
  },
  {
    id: 's23-sedes-2014', category: 'futebol', level: 1, title: 'as 12 cidades-sede da Copa do Mundo de 2014',
    items: [
      ['Rio de Janeiro', 'rio'], ['São Paulo', 'sao paulo', 'sp'], ['Belo Horizonte', 'bh'], ['Brasília', 'brasilia'], ['Porto Alegre'], ['Curitiba'],
      ['Salvador'], ['Recife'], ['Fortaleza'], ['Natal'], ['Manaus'], ['Cuiabá', 'cuiaba'],
    ],
  },
  {
    id: 's23-estadios-2014', category: 'futebol', level: 2, title: 'os 12 estádios da Copa do Mundo de 2014',
    items: [
      ['Maracanã', 'maracana'], ['Arena Corinthians', 'itaquerao', 'neo quimica arena'], ['Mineirão', 'mineirao'], ['Mané Garrincha', 'mane garrincha'],
      ['Beira-Rio', 'beira rio'], ['Arena da Baixada', 'baixada'], ['Arena Fonte Nova', 'fonte nova'], ['Arena Pernambuco'], ['Castelão', 'castelao'],
      ['Arena das Dunas'], ['Arena da Amazônia', 'arena da amazonia'], ['Arena Pantanal'],
    ],
  },
  {
    id: 's23-mundial-2025-br', category: 'futebol', level: 1, title: 'clubes brasileiros no Mundial de Clubes da FIFA de 2025 (nos EUA)',
    items: one(['Palmeiras', 'Flamengo', 'Fluminense', 'Botafogo']),
  },
  {
    id: 's23-pontos-corridos', category: 'futebol', level: 2, title: 'clubes campeões brasileiros na era dos pontos corridos (2003 a 2025)',
    items: [['Cruzeiro'], ['Santos'], ['Corinthians'], ['São Paulo', 'sao paulo'], ['Flamengo'], ['Fluminense'], ['Palmeiras'], ['Atlético-MG', 'atletico mineiro', 'atletico mg', 'galo'], ['Botafogo']],
  },
  {
    id: 's23-conmebol', category: 'futebol', level: 1, title: 'as 10 seleções da Conmebol',
    items: one(['Argentina', 'Bolívia', 'Brasil', 'Chile', 'Colômbia', 'Equador', 'Paraguai', 'Peru', 'Uruguai', 'Venezuela']),
  },
  {
    id: 's23-alemanha-campeoes', category: 'futebol', level: 2, title: 'campeões alemães de 2000-01 a 2024-25',
    items: [['Bayern de Munique', 'bayern'], ['Borussia Dortmund', 'dortmund', 'borussia'], ['Werder Bremen', 'werder', 'bremen'], ['Stuttgart'], ['Wolfsburg'], ['Bayer Leverkusen', 'leverkusen']],
  },
  {
    id: 's23-espanha-campeoes', category: 'futebol', level: 2, title: 'campeões espanhóis de 1999-2000 a 2024-25',
    items: [['Deportivo La Coruña', 'deportivo', 'la coruna'], ['Real Madrid', 'real'], ['Valencia'], ['Barcelona', 'barca'], ['Atlético de Madrid', 'atletico de madrid', 'atletico']],
  },
  {
    id: 's23-italia-campeoes', category: 'futebol', level: 2, title: 'campeões italianos de 1999-2000 a 2024-25',
    items: [['Lazio'], ['Roma'], ['Juventus', 'juve'], ['Milan'], ['Inter de Milão', 'inter', 'internazionale'], ['Napoli']],
  },
  {
    id: 's23-franca-campeoes', category: 'futebol', level: 3, title: 'campeões franceses de 1999-2000 a 2024-25',
    items: [['Monaco'], ['Nantes'], ['Lyon', 'olympique lyonnais'], ['Bordeaux'], ['Olympique de Marseille', 'marseille', 'olympique'], ['Lille'], ['Montpellier'], ['PSG', 'paris saint germain', 'paris']],
  },
  {
    id: 's23-final-1958', category: 'futebol', level: 3, title: 'titulares do Brasil na final da Copa de 1958 (5 x 2 na Suécia)',
    items: [
      ['Gilmar', 'gylmar'], ['Djalma Santos', 'djalma'], ['Bellini'], ['Orlando'], ['Nílton Santos', 'nilton santos'], ['Zito'], ['Didi'],
      ['Garrincha'], ['Vavá', 'vava'], ['Pelé', 'pele'], ['Zagallo', 'zagalo'],
    ],
  },
  {
    id: 's23-final-1962', category: 'futebol', level: 3, title: 'titulares do Brasil na final da Copa de 1962 (3 x 1 na Tchecoslováquia)',
    items: [
      ['Gilmar', 'gylmar'], ['Djalma Santos', 'djalma'], ['Mauro Ramos', 'mauro'], ['Zózimo', 'zozimo'], ['Nílton Santos', 'nilton santos'], ['Zito'], ['Didi'],
      ['Garrincha'], ['Vavá', 'vava'], ['Amarildo'], ['Zagallo', 'zagalo'],
    ],
  },
  {
    id: 's23-brasil-1982', category: 'futebol', level: 3, title: 'titulares do Brasil no 3 x 2 para a Itália, na Copa de 1982',
    items: [
      ['Waldir Peres', 'valdir peres'], ['Leandro'], ['Oscar'], ['Luizinho'], ['Júnior', 'junior'], ['Toninho Cerezo', 'cerezo'], ['Falcão', 'falcao'],
      ['Sócrates', 'socrates'], ['Zico'], ['Serginho Chulapa', 'serginho'], ['Éder', 'eder'],
    ],
  },
  {
    id: 's23-flamengo-1981', category: 'futebol', level: 3, title: 'titulares do Flamengo campeão mundial de 1981 (3 x 0 no Liverpool)',
    items: [
      ['Raul', 'raul plassmann'], ['Leandro'], ['Marinho'], ['Mozer'], ['Júnior', 'junior'], ['Andrade'], ['Adílio', 'adilio'], ['Zico'],
      ['Tita'], ['Nunes'], ['Lico'],
    ],
  },
];

// ---------------------------------------------------------------- Chute Certo

export const CHUTE_R23: ChuteQuestion[] = [
  // Fundação de clubes brasileiros
  { id: 'c23-bahia', category: 'futebol', prompt: 'Em que ano o Bahia foi fundado?', answer: 1931 },
  { id: 'c23-sport', category: 'futebol', prompt: 'Em que ano o Sport Recife foi fundado?', answer: 1905 },
  { id: 'c23-vitoria', category: 'futebol', prompt: 'Em que ano o Vitória foi fundado?', answer: 1899 },
  { id: 'c23-athletico', category: 'futebol', prompt: 'Em que ano o Athletico Paranaense foi fundado?', answer: 1924 },
  { id: 'c23-coritiba', category: 'futebol', prompt: 'Em que ano o Coritiba foi fundado?', answer: 1909 },
  { id: 'c23-fortaleza', category: 'futebol', prompt: 'Em que ano o Fortaleza foi fundado?', answer: 1918 },
  { id: 'c23-ceara', category: 'futebol', prompt: 'Em que ano o Ceará foi fundado?', answer: 1914 },
  { id: 'c23-goias', category: 'futebol', prompt: 'Em que ano o Goiás foi fundado?', answer: 1943 },
  { id: 'c23-america-mg', category: 'futebol', prompt: 'Em que ano o América-MG foi fundado?', answer: 1912 },
  { id: 'c23-ponte', category: 'futebol', prompt: 'Em que ano a Ponte Preta foi fundada?', answer: 1900 },
  { id: 'c23-guarani', category: 'futebol', prompt: 'Em que ano o Guarani foi fundado?', answer: 1911 },
  { id: 'c23-portuguesa', category: 'futebol', prompt: 'Em que ano a Portuguesa foi fundada?', answer: 1920 },
  { id: 'c23-nautico', category: 'futebol', prompt: 'Em que ano o Náutico foi fundado?', answer: 1901 },
  { id: 'c23-chape', category: 'futebol', prompt: 'Em que ano a Chapecoense foi fundada?', answer: 1973 },
  { id: 'c23-juventude', category: 'futebol', prompt: 'Em que ano o Juventude foi fundado?', answer: 1913 },
  { id: 'c23-paysandu', category: 'futebol', prompt: 'Em que ano o Paysandu foi fundado?', answer: 1914 },
  { id: 'c23-remo', category: 'futebol', prompt: 'Em que ano o Remo foi fundado?', answer: 1905 },
  // Fundação de clubes de fora
  { id: 'c23-real', category: 'futebol', prompt: 'Em que ano o Real Madrid foi fundado?', answer: 1902 },
  { id: 'c23-barca', category: 'futebol', prompt: 'Em que ano o Barcelona foi fundado?', answer: 1899 },
  { id: 'c23-juve', category: 'futebol', prompt: 'Em que ano a Juventus foi fundada?', answer: 1897 },
  { id: 'c23-inter-milao', category: 'futebol', prompt: 'Em que ano a Inter de Milão foi fundada?', answer: 1908 },
  { id: 'c23-bayern', category: 'futebol', prompt: 'Em que ano o Bayern de Munique foi fundado?', answer: 1900 },
  { id: 'c23-boca', category: 'futebol', prompt: 'Em que ano o Boca Juniors foi fundado?', answer: 1905 },
  { id: 'c23-river', category: 'futebol', prompt: 'Em que ano o River Plate foi fundado?', answer: 1901 },
  { id: 'c23-psg', category: 'futebol', prompt: 'Em que ano o PSG foi fundado?', answer: 1970 },
  { id: 'c23-benfica', category: 'futebol', prompt: 'Em que ano o Benfica foi fundado?', answer: 1904 },
  { id: 'c23-ajax', category: 'futebol', prompt: 'Em que ano o Ajax foi fundado?', answer: 1900 },
  { id: 'c23-chelsea', category: 'futebol', prompt: 'Em que ano o Chelsea foi fundado?', answer: 1905 },
  { id: 'c23-liverpool', category: 'futebol', prompt: 'Em que ano o Liverpool foi fundado?', answer: 1892 },
  // Copas e recordes encerrados
  { id: 'c23-klose', category: 'futebol', prompt: 'Quantos gols Miroslav Klose marcou em Copas do Mundo (o recorde)?', answer: 16, unit: 'gols' },
  { id: 'c23-pele-copas', category: 'futebol', prompt: 'Quantos gols Pelé marcou em Copas do Mundo?', answer: 12, unit: 'gols' },
  { id: 'c23-ronaldo-copas', category: 'futebol', prompt: 'Quantos gols Ronaldo Fenômeno marcou em Copas do Mundo?', answer: 15, unit: 'gols' },
  { id: 'c23-pele-1958', category: 'futebol', prompt: 'Quantos anos Pelé tinha quando ganhou a Copa de 1958?', answer: 17, unit: 'anos' },
  { id: 'c23-7x1', category: 'futebol', prompt: 'Até que minuto do 1º tempo a Alemanha já fazia 5 x 0 no Brasil, na semifinal de 2014?', answer: 29, unit: 'minutos' },
  { id: 'c23-copa-1930', category: 'futebol', prompt: 'Quantas seleções disputaram a primeira Copa do Mundo, em 1930?', answer: 13, unit: 'seleções' },
  { id: 'c23-copa-america-1', category: 'futebol', prompt: 'Em que ano o Brasil ganhou a Copa América pela primeira vez?', answer: 1919 },
  { id: 'c23-libertadores-1', category: 'futebol', prompt: 'Em que ano foi disputada a primeira Libertadores?', answer: 1960 },
  { id: 'c23-taca-brasil', category: 'futebol', prompt: 'Em que ano foi disputada a primeira Taça Brasil (o 1º campeonato nacional)?', answer: 1959 },
  { id: 'c23-copa-do-brasil-1', category: 'futebol', prompt: 'Em que ano foi disputada a primeira Copa do Brasil?', answer: 1989 },
  { id: 'c23-fifa', category: 'futebol', prompt: 'Em que ano a FIFA foi fundada?', answer: 1904 },
  { id: 'c23-cbf', category: 'futebol', prompt: 'Em que ano a CBD virou CBF?', answer: 1979 },
  { id: 'c23-penalti', category: 'futebol', prompt: 'A quantos metros do gol fica a marca do pênalti?', answer: 11, unit: 'metros' },
  { id: 'c23-gol-largura', category: 'futebol', prompt: 'Quantos centímetros de largura tem o gol oficial?', answer: 732, unit: 'cm' },
  { id: 'c23-gol-altura', category: 'futebol', prompt: 'Quantos centímetros de altura tem o gol oficial?', answer: 244, unit: 'cm' },
  { id: 'c23-messi-2012', category: 'futebol', prompt: 'Quantos gols Messi marcou no ano de 2012 (recorde num ano)?', answer: 91, unit: 'gols' },
  { id: 'c23-cr7-bolas', category: 'futebol', prompt: 'Quantas Bolas de Ouro Cristiano Ronaldo ganhou?', answer: 5 },
  { id: 'c23-independiente', category: 'futebol', prompt: 'Quantas Libertadores o Independiente ganhou (o recorde)?', answer: 7 },
  { id: 'c23-corinthians-2000', category: 'futebol', prompt: 'Em que ano o Corinthians ganhou o primeiro Mundial de Clubes da FIFA?', answer: 2000 },
  { id: 'c23-spfc-lib', category: 'futebol', prompt: 'Em que ano o São Paulo ganhou a primeira Libertadores?', answer: 1992 },
  { id: 'c23-santos-lib', category: 'futebol', prompt: 'Em que ano o Santos ganhou a primeira Libertadores?', answer: 1962 },
  { id: 'c23-gremio-mundial', category: 'futebol', prompt: 'Em que ano o Grêmio foi campeão mundial, contra o Hamburgo?', answer: 1983 },
  { id: 'c23-inter-mundial', category: 'futebol', prompt: 'Em que ano o Internacional foi campeão mundial, contra o Barcelona?', answer: 2006 },
  { id: 'c23-jejum-70-94', category: 'futebol', prompt: 'Quantos anos o Brasil ficou sem ganhar a Copa entre 1970 e 1994?', answer: 24, unit: 'anos' },
  { id: 'c23-convocados', category: 'futebol', prompt: 'Quantos jogadores cada seleção pôde convocar para a Copa de 2022?', answer: 26, unit: 'jogadores' },
];
