import type { Card } from './cards';
import type { ChuteQuestion } from './chute';
import type { FactCard } from './fato';

const q = (id: string, category: Card['category'], prompt: string, answer: string, aliases: string[] = []): Card => ({ id: `r-r23b-${id}`, category, prompt, answer, aliases });
export const QUIZ_EXTRA_R23: Card[] = [
  q('milan-goleiro', 'futebol', 'Quem defendeu três pênaltis pelo Milan na decisão da Champions de 2003?', 'Dida', ['Nelson Dida']),
  q('milan-rival', 'futebol', 'Qual clube o Milan derrotou nos pênaltis na final europeia de 2003?', 'Juventus', ['juve']),
  q('forlan-vice', 'futebol', 'Qual clube inglês foi vice do Atlético de Madrid na Liga Europa de 2010?', 'Fulham'),
  q('forlan-dupla', 'futebol', 'Quem fez os dois gols do Atlético de Madrid na final da Liga Europa de 2010?', 'Diego Forlán', ['forlan']),
  q('robben-final', 'futebol', 'Quem fez o gol da vitória do Bayern na final da Champions de 2013?', 'Arjen Robben', ['robben']),
  q('dortmund-rival', 'futebol', 'Contra qual clube o Dortmund conquistou a Champions de 1997?', 'Juventus', ['juve']),
  q('seedorf-tres', 'futebol', 'Qual holandês ganhou a Champions por Ajax, Real Madrid e Milan?', 'Clarence Seedorf', ['seedorf']),
  q('etoo-origem', 'futebol', 'De qual clube espanhol o Barcelona contratou Samuel Eto’o em 2004?', 'Mallorca', ['real mallorca']),
  q('mane-origem', 'futebol', 'Qual clube vendeu Sadio Mané ao Liverpool em 2016?', 'Southampton'),
  q('vds-origem', 'futebol', 'De qual clube inglês Van der Sar saiu para chegar ao Manchester United em 2005?', 'Fulham'),
  q('taffarel-turquia', 'futebol', 'Por qual clube turco Taffarel conquistou a Copa da UEFA de 2000?', 'Galatasaray'),
  q('psg-goleiro', 'futebol', 'Quem foi o goleiro titular do PSG na final da Champions de 2020?', 'Keylor Navas', ['navas']),
  q('mariner2', 'geral', 'Qual planeta foi sobrevoado pela sonda Mariner 2 em 1962?', 'Vênus'),
  q('viking1', 'geral', 'Em qual planeta a sonda Viking 1 pousou em 1976?', 'Marte'),
  q('cassini', 'geral', 'De qual planeta Cassini se tornou uma sonda orbital em 2004?', 'Saturno'),
  q('horizons', 'geral', 'Qual planeta anão New Horizons sobrevoou em 2015?', 'Plutão'),
  q('famicom', 'geral', 'Qual era o nome japonês do console conhecido no Ocidente como NES?', 'Famicom', ['family computer']),
  q('superfamicom', 'geral', 'Qual era o nome japonês do Super Nintendo?', 'Super Famicom'),
  q('fabricante-ds', 'geral', 'Qual empresa lançou os portáteis DS e 3DS?', 'Nintendo'),
  q('pixar-segundo', 'geral', 'Qual foi o segundo longa-metragem da Pixar, lançado em 1998?', 'Vida de Inseto', ['a bugs life']),
  q('pixar-2007', 'geral', 'Qual longa da Pixar estreou originalmente em 2007, entre Carros e WALL-E?', 'Ratatouille'),
  q('pixar-2009', 'geral', 'Qual filme da Pixar de 2009 tem o subtítulo brasileiro “Altas Aventuras”?', 'Up', ['up altas aventuras']),
  q('pixar-terceiro', 'geral', 'Qual foi o primeiro longa da Pixar a ser uma sequência, em 1999?', 'Toy Story 2'),
  q('elemento20', 'geral', 'Qual elemento químico tem número atômico 20 e símbolo Ca?', 'Cálcio'),
];

const c = (id: string, category: ChuteQuestion['category'], prompt: string, answer: number, unit?: string): ChuteQuestion => ({ id: `c-r23b-${id}`, category, prompt, answer, unit });
export const CHUTE_EXTRA_R23: ChuteQuestion[] = [
  c('dida-penaltis', 'futebol', 'Quantas cobranças Dida defendeu na disputa de pênaltis da final da Champions de 2003?', 3, 'defesas'),
  c('gerrard-jogos', 'futebol', 'Quantas partidas oficiais Steven Gerrard disputou pelo Liverpool?', 710, 'partidas'),
  c('gerrard-gols', 'futebol', 'Quantos gols Steven Gerrard marcou pelo Liverpool?', 186, 'gols'),
  c('mane-gols', 'futebol', 'Com quantos gols Sadio Mané encerrou sua passagem pelo Liverpool em 2022?', 120, 'gols'),
  c('mane-jogos', 'futebol', 'Quantas partidas Sadio Mané disputou pelo Liverpool entre 2016 e 2022?', 269, 'partidas'),
  c('etoo-gols', 'futebol', 'Quantos gols Samuel Eto’o marcou pelo Barcelona em sua passagem de 2004 a 2009?', 152, 'gols'),
  c('etoo-jogos', 'futebol', 'Quantas partidas Samuel Eto’o disputou pelo Barcelona?', 234, 'partidas'),
  c('vds-idade', 'futebol', 'Quantos anos Van der Sar tinha quando foi contratado pelo Manchester United em 2005?', 34, 'anos'),
  c('lados-dodecagono', 'geral', 'Quantos lados tem um dodecágono?', 12, 'lados'),
  c('diagonais-hexagono', 'geral', 'Quantas diagonais tem um hexágono?', 9, 'diagonais'),
  c('cubos-dois', 'geral', 'Um cubo é cortado ao meio em cada uma das três dimensões. Quantos cubinhos iguais resultam?', 8, 'cubinhos'),
  c('segundos-hora-meia', 'geral', 'Quantos segundos há em uma hora e meia?', 5400, 'segundos'),
  c('pares-torneio', 'geral', 'Num torneio de 12 equipes em turno único, cada par se enfrenta uma vez. Quantas partidas acontecem?', 66, 'partidas'),
  c('xadrez-pretas', 'geral', 'Quantas casas pretas existem em um tabuleiro tradicional de xadrez de 8 por 8?', 32, 'casas'),
  c('romano-xlix', 'geral', 'Qual número decimal corresponde ao numeral romano XLIX?', 49),
  c('binario10101', 'geral', 'Qual número decimal corresponde ao binário 10101?', 21),
];

const f = (id: string, category: FactCard['category'], fact: boolean, text: string, why: string): FactCard => ({ id: `f-r23b-${id}`, category, fact, text, why });
export const FACTS_EXTRA_R23: FactCard[] = [
  f('dortmund97', 'futebol', true, 'O Borussia Dortmund derrotou a Juventus na final da Champions de 1997.', 'A final terminou em 3 x 1 para o Dortmund, em Munique.'),
  f('milan03', 'futebol', false, 'Milan e Juventus fizeram seis gols durante o jogo da final da Champions de 2003.', 'O jogo e a prorrogação terminaram em 0 x 0. O Milan venceu nos pênaltis.'),
  f('psg20', 'futebol', false, 'O PSG ganhou do Bayern na final da Champions de 2020.', 'O Bayern venceu por 1 x 0, com gol de Coman.'),
  f('seedorf', 'futebol', true, 'Seedorf foi campeão da Champions por três clubes diferentes.', 'Ajax em 1995, Real Madrid em 1998 e Milan em 2003 e 2007.'),
  f('etoo', 'futebol', true, 'Eto’o marcou nas finais da Champions de 2006 e 2009 pelo Barcelona.', 'Ele fez um gol em cada decisão: contra Arsenal e Manchester United.'),
  f('mane', 'futebol', false, 'Sadio Mané chegou ao Liverpool diretamente do Bayern.', 'Ele veio do Southampton em 2016 e saiu para o Bayern em 2022.'),
  f('vds', 'futebol', false, 'Van der Sar tinha menos de 25 anos quando chegou ao Manchester United.', 'Ele veio do Fulham em 2005, aos 34 anos.'),
  f('forlan', 'futebol', true, 'Forlán fez os dois gols do Atlético de Madrid na final da Liga Europa de 2010.', 'O Atlético venceu o Fulham por 2 x 1, depois da prorrogação.'),
  f('saturno', 'geral', true, 'Cassini entrou em órbita de Saturno em 2004.', 'A nave estudou o planeta, seus anéis e suas luas.'),
  f('viking', 'geral', false, 'A Viking 1 pousou em Vênus em 1976.', 'O pouso aconteceu em Marte.'),
  f('voyager', 'geral', true, 'A Voyager 2 passou por Urano antes de passar por Netuno.', 'Os encontros ocorreram em 1986 e 1989, respectivamente.'),
  f('horizons', 'geral', false, 'A New Horizons entrou em órbita de Plutão em 2015.', 'Ela fez um sobrevoo: passou pelo planeta anão e continuou viagem.'),
  f('zero-par', 'geral', true, 'O zero é um número par.', 'Um inteiro é par quando é múltiplo de 2; zero é 2 vezes zero.'),
  f('media', 'geral', false, 'A média aritmética de 10 e 30 é 15.', 'A média é (10 + 30) / 2 = 20.'),
  f('negativos', 'geral', true, 'O produto de dois números reais negativos é positivo.', 'Por exemplo, (-3) × (-4) = 12.'),
  f('desconto', 'geral', false, 'Dois descontos sucessivos de 50% tornam um produto gratuito.', 'Resta 25% do preço original: metade da metade. O desconto total é de 75%.'),
];
