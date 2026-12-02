import type { Top10List, Top10Item } from '../../game/types';
import type { TimelineEvent } from './linha';
import type { SurvivorList } from './sobrevivente';

const seq = (rows: Array<[string, string, string[]?]>): Top10Item[] => rows.map(([name, detail, aliases], i) => ({ rank: i + 1, name, detail, aliases }));

/** Ordens históricas fechadas: não são avaliações subjetivas de qualidade. */
export const TOP10_R23: Top10List[] = [
  { id: 'r23-primeiros-campeoes-europa', category: 'futebol', title: 'Os 10 primeiros clubes distintos campeões da Copa dos Campeões, por ano do 1º título (1956–1977)',
    source: 'UEFA, palmarés histórico — https://www.uefa.com/uefachampionsleague/history/winners/',
    items: seq([
      ['Real Madrid', '1956', ['real']], ['Benfica', '1961'], ['Milan', '1963', ['ac milan']], ['Inter de Milão', '1964', ['inter', 'internazionale']],
      ['Celtic', '1967'], ['Manchester United', '1968', ['united', 'man utd']], ['Feyenoord', '1970'], ['Ajax', '1971'], ['Bayern de Munique', '1974', ['bayern']], ['Liverpool', '1977'],
    ]) },
  { id: 'r23-primeiros-campeoes-libertadores', category: 'futebol', title: 'Os 10 primeiros clubes distintos campeões da Libertadores, por ano do 1º título (1960–1981)',
    source: 'AUF, palmarés — https://www.auf.org.uy/datos-de-la-libertadores/; FIFA, finais e campeões',
    items: seq([
      ['Peñarol', '1960', ['penarol']], ['Santos', '1962'], ['Independiente', '1964'], ['Racing', '1967', ['racing club']], ['Estudiantes', '1968', ['estudiantes de la plata']],
      ['Nacional', '1971', ['nacional do uruguai', 'nacional de montevideo']], ['Cruzeiro', '1976'], ['Boca Juniors', '1977', ['boca']], ['Olimpia', '1979', ['olimpia do paraguai']], ['Flamengo', '1981', ['fla', 'mengao']],
    ]) },
  { id: 'r23-pixar-cronologia', category: 'geral', title: 'Os 10 primeiros longas da Pixar, por lançamento original (1995–2009)',
    source: 'Pixar, catálogo oficial — https://www.pixar.com/feature-films/',
    items: seq([
      ['Toy Story', '1995', ['toy story 1']], ['Vida de Inseto', '1998', ['a bugs life']], ['Toy Story 2', '1999'], ['Monstros S.A.', '2001', ['monstros sa', 'monsters inc']],
      ['Procurando Nemo', '2003', ['finding nemo']], ['Os Incríveis', '2004', ['incriveis', 'the incredibles']], ['Carros', '2006', ['cars']], ['Ratatouille', '2007'], ['WALL-E', '2008', ['walle', 'wall e']], ['Up: Altas Aventuras', '2009', ['up', 'altas aventuras']],
    ]) },
  { id: 'r23-elementos-11-20', category: 'geral', title: 'Elementos de número atômico 11 a 20, em ordem crescente',
    source: 'NIST/IUPAC, tabela periódica — https://www.nist.gov/system/files/documents/2024/06/25/NIST_periodictable_June24_iupac.pdf',
    items: seq([
      ['Sódio', '11 · Na', ['na']], ['Magnésio', '12 · Mg', ['mg']], ['Alumínio', '13 · Al', ['al']], ['Silício', '14 · Si', ['si']], ['Fósforo', '15 · P', ['p']],
      ['Enxofre', '16 · S', ['s']], ['Cloro', '17 · Cl', ['cl']], ['Argônio', '18 · Ar', ['argon', 'argao', 'ar']], ['Potássio', '19 · K', ['k']], ['Cálcio', '20 · Ca', ['ca']],
    ]) },
];

const event = (id: string, category: TimelineEvent['category'], year: number, text: string): TimelineEvent => ({ id: `t-r23-${id}`, category, year, text });
export const TIMELINE_R23: TimelineEvent[] = [
  // Nintendo: lançamento original, sem confundir com chegada à Europa ou ao Brasil.
  event('game-watch', 'geral', 1980, 'Nintendo lança a linha portátil Game & Watch'),
  event('donkey-kong', 'geral', 1981, 'Donkey Kong chega aos arcades'),
  event('famicom', 'geral', 1983, 'Nintendo lança o Famicom no Japão'),
  event('game-boy', 'geral', 1989, 'Lançamento original do Game Boy'),
  event('super-famicom', 'geral', 1990, 'Super Famicom chega ao Japão'),
  event('nintendo64', 'geral', 1996, 'Lançamento original do Nintendo 64'),
  event('gamecube', 'geral', 2001, 'Lançamento original do Nintendo GameCube'),
  event('ds', 'geral', 2004, 'Nintendo lança o portátil DS, com duas telas'),
  event('wii', 'geral', 2006, 'Lançamento original do Nintendo Wii'),
  event('3ds', 'geral', 2011, 'Lançamento original do Nintendo 3DS'),
  event('wii-u', 'geral', 2012, 'Lançamento original do Nintendo Wii U'),
  event('switch', 'geral', 2017, 'Lançamento original do Nintendo Switch'),
  // NASA: encontro/pouso, não data de lançamento da missão.
  event('mariner2', 'geral', 1962, 'Mariner 2 faz um sobrevoo bem-sucedido de Vênus'),
  event('viking1', 'geral', 1976, 'Viking 1 pousa em Marte'),
  event('voyager-urano', 'geral', 1986, 'Voyager 2 passa por Urano'),
  event('voyager-netuno', 'geral', 1989, 'Voyager 2 passa por Netuno'),
  event('cassini-saturno', 'geral', 2004, 'Cassini entra em órbita de Saturno'),
  event('new-horizons', 'geral', 2015, 'New Horizons sobrevoa Plutão'),
  event('dortmund-campeao', 'futebol', 1997, 'Borussia Dortmund conquista a Champions contra a Juventus'),
  event('milan-juve', 'futebol', 2003, 'Milan vence a Juventus nos pênaltis na final da Champions'),
  event('forlan-europa', 'futebol', 2010, 'Dois gols de Forlán dão a Liga Europa ao Atlético de Madrid contra o Fulham'),
  event('robben-wembley', 'futebol', 2013, 'Robben decide a final alemã da Champions em Wembley'),
];

export const SURVIVOR_EXTRA_R23: SurvivorList[] = [
  { id: 's-r23-milan-final2003', category: 'futebol', level: 3, title: 'os 11 titulares do Milan na final da Champions de 2003 (contra a Juventus)',
    items: [['Dida'], ['Costacurta', 'Alessandro Costacurta'], ['Nesta', 'Alessandro Nesta'], ['Maldini', 'Paolo Maldini'], ['Kaladze', 'Kakhaber Kaladze'], ['Gattuso', 'Gennaro Gattuso'], ['Pirlo', 'Andrea Pirlo'], ['Seedorf', 'Clarence Seedorf'], ['Rui Costa', 'Manuel Rui Costa'], ['Shevchenko', 'Andriy Shevchenko'], ['Inzaghi', 'Filippo Inzaghi']] },
  { id: 's-r23-brasil-final1998', category: 'futebol', level: 2, title: 'os 11 titulares do Brasil na final da Copa de 1998',
    items: [['Taffarel', 'Claudio Taffarel'], ['Cafu'], ['Júnior Baiano', 'Junior Baiano'], ['Aldair'], ['Roberto Carlos'], ['César Sampaio', 'Cesar Sampaio'], ['Dunga'], ['Leonardo'], ['Rivaldo'], ['Bebeto'], ['Ronaldo', 'Ronaldo Fenomeno', 'R9']] },
  { id: 's-r23-johto-iniciais', category: 'anime', level: 2, title: 'os três Pokémon iniciais de Johto e suas seis evoluções (geração II)',
    items: [['Chikorita'], ['Bayleef'], ['Meganium'], ['Cyndaquil'], ['Quilava'], ['Typhlosion'], ['Totodile'], ['Croconaw'], ['Feraligatr']] },
  { id: 's-r23-pixar-ate2004', category: 'geral', level: 1, title: 'os seis longas da Pixar lançados originalmente até o fim de 2004',
    items: [['Toy Story', 'Toy Story 1'], ['Vida de Inseto', 'A Bugs Life'], ['Toy Story 2'], ['Monstros S.A.', 'Monstros SA', 'Monsters Inc'], ['Procurando Nemo', 'Finding Nemo'], ['Os Incríveis', 'Incriveis', 'The Incredibles']] },
];
