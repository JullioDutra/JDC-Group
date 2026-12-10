import type { ContentCategory, Top10Item, Top10List } from '../../game/types';
import type { Card } from './cards';
import type { ChuteQuestion } from './chute';
import type { ConexoesPuzzle } from './conexoes';
import type { FactCard } from './fato';
import type { IntrusoSet } from './intruso';
import type { TimelineEvent } from './linha';
import type { SurvivorList } from './sobrevivente';
import type { WhoIsCard } from './whois';

/**
 * Rodada 26 (10/12/2026): lote para todos os jogos (plano 51.5), metade
 * futebol e metade fora dele. Só fatos estáveis e fechados antes de 2026:
 * nada de campeonato em andamento. Onde a lista muda com o tempo, o título
 * diz até quando vale ("até a Copa de 2022").
 */

const c = (id: string, category: ContentCategory, prompt: string, answer: string, aliases: string[] = []): Card => ({
  id, category, prompt, answer, ...(aliases.length ? { aliases } : {}),
});
const f = (id: string, category: ContentCategory, fact: boolean, text: string, why: string): FactCard => ({ id, category, fact, text, why });
const e = (id: string, category: ContentCategory, year: number, text: string): TimelineEvent => ({ id, category, year, text });
const q = (id: string, category: ContentCategory, prompt: string, answer: number, unit?: string): ChuteQuestion => ({
  id, category, prompt, answer, ...(unit ? { unit } : {}),
});
const it = (rank: number, name: string, detail: string, aliases: string[] = []): Top10Item => ({
  rank, name, ...(detail ? { detail } : {}), ...(aliases.length ? { aliases } : {}),
});

// ---------------------------------------------------------------- Quiz Relâmpago

export const RELAMPAGO_R26: Card[] = [
  // Futebol
  c('r26-invenciveis', 'futebol', 'Que clube inglês terminou a Premier League 2003/04 sem perder e ganhou o apelido de "Os Invencíveis"?', 'Arsenal'),
  c('r26-copa-1930', 'futebol', 'Que seleção ganhou a primeira Copa do Mundo, em 1930?', 'Uruguai'),
  c('r26-iniesta-2010', 'futebol', 'Quem fez o gol do título da Espanha na final da Copa de 2010?', 'Iniesta', ['andres iniesta']),
  c('r26-chilavert', 'futebol', 'Que goleiro paraguaio ficou famoso por bater faltas e pênaltis?', 'Chilavert', ['jose luis chilavert']),
  c('r26-millonarios', 'futebol', 'Que clube argentino é chamado de "Millonarios"?', 'River Plate', ['river']),
  c('r26-xeneizes', 'futebol', 'Que clube argentino é chamado de "Xeneizes"?', 'Boca Juniors', ['boca']),
  c('r26-aguia-luz', 'futebol', 'Que clube português tem a águia como símbolo e joga no Estádio da Luz?', 'Benfica'),
  c('r26-tricolor-aco', 'futebol', 'Que clube brasileiro é chamado de "Tricolor de Aço"?', 'Bahia', ['esporte clube bahia']),
  c('r26-colorado', 'futebol', 'Que clube gaúcho tem o apelido de "Colorado"?', 'Internacional', ['inter']),
  c('r26-velha-senhora', 'futebol', 'Que clube italiano é chamado de "Velha Senhora"?', 'Juventus', ['juve']),
  c('r26-red-devils', 'futebol', 'Que clube inglês tem o apelido de "Red Devils" (Diabos Vermelhos)?', 'Manchester United', ['united', 'man united', 'manchester utd']),
  c('r26-kaka-2007', 'futebol', 'Que brasileiro foi eleito o melhor jogador do mundo pela FIFA em 2007?', 'Kaká', ['kaka', 'ricardo kaka']),
  c('r26-felipao-2002', 'futebol', 'Que técnico comandou o Brasil no penta, em 2002?', 'Felipão', ['felipao', 'luiz felipe scolari', 'scolari']),
  c('r26-dunga-capitao', 'futebol', 'Quem era o capitão do Brasil que levantou a taça do tetra, em 1994?', 'Dunga'),
  c('r26-van-basten-88', 'futebol', 'Que holandês fez um gol de voleio quase sem ângulo na final da Euro de 1988?', 'Van Basten', ['marco van basten']),
  c('r26-marrocos-2022', 'futebol', 'Que seleção africana chegou às semifinais da Copa de 2022?', 'Marrocos'),
  c('r26-franca-1998', 'futebol', 'Que seleção venceu a Copa de 1998, em casa?', 'França', ['franca']),
  c('r26-santos-62', 'futebol', 'Qual foi o primeiro clube brasileiro campeão da Libertadores, em 1962?', 'Santos'),
  c('r26-sinal-iduna', 'futebol', 'Que clube alemão joga de amarelo e preto no Signal Iduna Park?', 'Borussia Dortmund', ['dortmund', 'borussia']),
  c('r26-messi-inicio', 'futebol', 'Em que clube Messi estreou como profissional?', 'Barcelona', ['barca']),
  c('r26-maracanazo-gol', 'futebol', 'Que uruguaio fez o gol da virada no Maracanazo, em 1950?', 'Ghiggia', ['alcides ghiggia']),
  c('r26-cartoes-1970', 'futebol', 'Em que Copa os cartões amarelo e vermelho foram usados pela primeira vez?', '1970', ['copa de 1970', 'mexico 1970']),
  c('r26-mineiro-2005', 'futebol', 'Que volante fez o gol do São Paulo na final do Mundial de 2005, contra o Liverpool?', 'Mineiro'),
  c('r26-ajax-cidade', 'futebol', 'Em que cidade fica o Ajax, o clube mais famoso da Holanda?', 'Amsterdã', ['amsterda', 'amsterdam']),
  // Ciência, arte e geografia
  c('r26-venus-quente', 'geral', 'Qual é o planeta mais quente do Sistema Solar?', 'Vênus', ['venus']),
  c('r26-hexagono', 'geral', 'Quantos lados tem um hexágono?', 'Seis', ['6']),
  c('r26-sismografo', 'geral', 'Que aparelho registra os terremotos?', 'Sismógrafo', ['sismografo', 'sismometro']),
  c('r26-santiago', 'geral', 'Qual é a capital do Chile?', 'Santiago', ['santiago do chile', 'santiago de chile']),
  c('r26-bogota', 'geral', 'Qual é a capital da Colômbia?', 'Bogotá', ['bogota']),
  c('r26-rio-branco', 'geral', 'Qual é a capital do Acre?', 'Rio Branco'),
  c('r26-campo-grande', 'geral', 'Qual é a capital de Mato Grosso do Sul?', 'Campo Grande'),
  c('r26-vivaldi', 'geral', 'Que compositor italiano escreveu "As Quatro Estações"?', 'Vivaldi', ['antonio vivaldi']),
  c('r26-beethoven', 'geral', 'Que compositor alemão escreveu a Nona Sinfonia já quase totalmente surdo?', 'Beethoven', ['ludwig van beethoven']),
  c('r26-edison', 'geral', 'Que inventor americano patenteou a lâmpada incandescente, em 1879?', 'Thomas Edison', ['edison']),
  c('r26-frida-mexico', 'geral', 'Em que país nasceu a pintora Frida Kahlo?', 'México', ['mexico']),
  c('r26-cinderela', 'geral', 'Que princesa perdeu um sapatinho de cristal na escadaria do palácio?', 'Cinderela', ['cinderella', 'gata borralheira']),
  // História e anime
  c('r26-elizabeth', 'historia', 'Que rainha governou o Reino Unido de 1952 a 2022?', 'Elizabeth II', ['elizabeth', 'rainha elizabeth', 'elizabeth 2']),
  c('r26-rei-piratas', 'anime', 'Em que anime o protagonista quer ser o Rei dos Piratas?', 'One Piece'),
  c('r26-caderno', 'anime', 'Em que anime um caderno mata quem tem o nome escrito nele?', 'Death Note'),
  c('r26-pikachu', 'anime', 'Qual é o Pokémon elétrico e amarelo que acompanha o Ash?', 'Pikachu'),
  c('r26-sasuke', 'anime', 'Como se chama o amigo e rival do Naruto, do clã Uchiha?', 'Sasuke', ['sasuke uchiha']),
  c('r26-luffy', 'anime', 'Quem é o capitão dos Piratas do Chapéu de Palha, em One Piece?', 'Luffy', ['monkey d luffy']),
];

// ---------------------------------------------------------------- Fato ou Fake

export const FACTS_R26: FactCard[] = [
  // Futebol
  f('ff26-uruguai-duas', 'futebol', true, 'O Uruguai ganhou duas Copas do Mundo.', 'Em 1930, em casa, e em 1950, no Maracanã.'),
  f('ff26-pele-europa', 'futebol', true, 'Pelé nunca jogou num clube europeu.', 'Jogou só no Santos e, no fim da carreira, no New York Cosmos, dos Estados Unidos.'),
  f('ff26-italia-europa', 'futebol', true, 'Todas as Copas que a Itália ganhou foram disputadas na Europa.', 'Itália 1934, França 1938, Espanha 1982 e Alemanha 2006.'),
  f('ff26-1986-final', 'futebol', false, 'A Argentina ganhou a Copa de 1986 vencendo o Brasil na final.', 'A final foi contra a Alemanha Ocidental: 3 x 2. O Brasil caiu nas quartas, para a França.'),
  f('ff26-zagallo', 'futebol', true, 'Zagallo foi campeão do mundo como jogador e como técnico.', 'Ganhou em 1958 e 1962 em campo e em 1970 como técnico (e foi coordenador em 1994).'),
  f('ff26-ronaldo-champions', 'futebol', false, 'Ronaldo Fenômeno ganhou a Champions League.', 'Ele jogou no Barcelona, na Inter, no Real Madrid e no Milan, mas nunca ganhou a Champions.'),
  f('ff26-mes-que', 'futebol', true, 'O lema do Barcelona é "Més que un club" (mais que um clube).', 'A frase é usada pelo clube desde o fim dos anos 1960.'),
  f('ff26-primeiro-gol', 'futebol', false, 'O primeiro gol da história das Copas foi de um brasileiro.', 'Foi do francês Lucien Laurent, contra o México, em 1930.'),
  f('ff26-messi-america', 'futebol', true, 'Messi ganhou a Copa América antes de ganhar a Copa do Mundo.', 'A Copa América foi em 2021, no Maracanã. A Copa do Mundo veio em 2022, no Catar.'),
  f('ff26-jules-rimet', 'futebol', true, 'A taça Jules Rimet, que ficou de vez com o Brasil, foi roubada e nunca mais apareceu.', 'Foi roubada da sede da CBF, no Rio, em 1983. A suspeita é que tenha sido derretida.'),
  f('ff26-goleiro-mao', 'futebol', false, 'O goleiro pode pegar com a mão o recuo de bola feito com o pé por um companheiro.', 'Desde 1992 isso é proibido: o recuo com o pé não pode ser agarrado.'),
  f('ff26-penta-invicto', 'futebol', true, 'O Brasil ganhou todos os jogos da Copa de 2002.', 'Foram 7 jogos e 7 vitórias, da estreia contra a Turquia à final contra a Alemanha.'),
  f('ff26-maradona-duas', 'futebol', false, 'Maradona ganhou duas Copas do Mundo.', 'Ganhou só a de 1986. Em 1990, a Argentina perdeu a final para a Alemanha Ocidental.'),
  f('ff26-holanda-campea', 'futebol', false, 'A Holanda já foi campeã do mundo.', 'Perdeu as três finais que jogou: 1974, 1978 e 2010.'),
  f('ff26-7x1-final', 'futebol', false, 'O 7 a 1 da Alemanha no Brasil foi na final da Copa de 2014.', 'Foi na semifinal, no Mineirão. A final foi Alemanha x Argentina, no Maracanã.'),
  f('ff26-romario-94', 'futebol', true, 'Romário foi eleito o melhor jogador da Copa de 1994.', 'Ganhou a Bola de Ouro da Copa, com 5 gols no torneio.'),
  f('ff26-ronaldinho-psg', 'futebol', true, 'Ronaldinho jogou no PSG antes de ir para o Barcelona.', 'Saiu do Grêmio para o PSG em 2001 e foi para o Barcelona em 2003.'),
  f('ff26-messi-duas-bolas', 'futebol', true, 'Messi foi eleito o melhor jogador de duas Copas diferentes.', 'Ganhou a Bola de Ouro da Copa em 2014 e em 2022. É o único com duas.'),
  f('ff26-goleiro-capitao', 'futebol', true, 'Um goleiro já levantou a taça da Copa do Mundo como capitão.', 'Aconteceu mais de uma vez: Zoff (Itália, 1982), Casillas (Espanha, 2010) e Lloris (França, 2018).'),
  // Ciência e bichos
  f('ff26-venus-gira', 'geral', true, 'Vênus gira ao contrário da maioria dos planetas.', 'Lá o Sol nasce no oeste e se põe no leste.'),
  f('ff26-elefante-pular', 'geral', true, 'Um elefante adulto não consegue pular.', 'Ele é pesado demais e as pernas não dobram do jeito necessário: sempre fica um pé no chão.'),
  f('ff26-abelha', 'geral', true, 'A abelha do mel morre depois de picar uma pessoa.', 'O ferrão tem farpas, fica preso na pele e arranca parte do corpo dela. A vespa não morre.'),
  f('ff26-golfinho', 'geral', true, 'O golfinho dorme com metade do cérebro de cada vez.', 'Uma metade descansa enquanto a outra fica alerta, para ele subir e respirar.'),
  f('ff26-agua-ferve', 'geral', true, 'No alto de uma montanha, a água ferve abaixo de 100 °C.', 'Com menos pressão do ar, ela ferve antes. No topo do Everest, ferve perto de 70 °C.'),
  f('ff26-ornitorrinco', 'geral', true, 'O ornitorrinco é um mamífero que bota ovos.', 'Ele põe ovos e depois amamenta os filhotes. Só ele e as equidnas fazem isso.'),
  f('ff26-bananeira', 'geral', false, 'A bananeira é uma árvore.', 'É uma erva gigante: o "tronco" é feito de folhas enroladas, sem madeira.'),
  // Geografia e história
  f('ff26-atlantico', 'geral', false, 'O Atlântico é o maior oceano do mundo.', 'O maior é o Pacífico, que sozinho é maior que todos os continentes juntos.'),
  f('ff26-mandarim', 'geral', true, 'O mandarim é a língua com mais falantes nativos do mundo.', 'São quase 1 bilhão de pessoas que aprenderam o mandarim em casa.'),
  f('ff26-russia', 'geral', true, 'A Rússia fica em dois continentes.', 'A parte oeste fica na Europa, e a maior parte do território fica na Ásia.'),
  f('ff26-piramides', 'geral', false, 'As pirâmides de Gizé ficam no meio do deserto, longe de qualquer cidade.', 'Ficam coladas na Grande Cairo: dá para ver prédios da cidade nas fotos.'),
  f('ff26-eiffel', 'geral', false, 'A Torre Eiffel foi construída para uma Olimpíada.', 'Foi para a Exposição Universal de 1889, nos 100 anos da Revolução Francesa.'),
  f('ff26-pedro-portugal', 'historia', true, 'Dom Pedro I também foi rei de Portugal.', 'Em 1826 virou Dom Pedro IV de Portugal e abriu mão do trono em poucos meses, para a filha.'),
  f('ff26-tiradentes', 'historia', true, 'O apelido Tiradentes vem do trabalho com dentes.', 'Além de alferes, Joaquim José da Silva Xavier arrancava e tratava dentes.'),
  f('ff26-arquiduque', 'historia', true, 'A Primeira Guerra Mundial começou depois do assassinato de um arquiduque.', 'Francisco Ferdinando, herdeiro da Áustria-Hungria, foi morto em Sarajevo, em 1914.'),
  // Anime
  f('ff26-vila-folha', 'anime', true, 'Naruto é da Vila Oculta da Folha.', 'É Konoha, a vila dos Hokage, no País do Fogo.'),
  f('ff26-luffy-nadar', 'anime', true, 'Luffy não sabe nadar.', 'Quem come uma Akuma no Mi, como ele, afunda na água.'),
  f('ff26-ash-charmander', 'anime', false, 'O primeiro Pokémon do Ash foi um Charmander.', 'Foi o Pikachu, que ele recebeu do Professor Carvalho.'),
];

// ---------------------------------------------------------------- Linha do Tempo

export const TIMELINE_R26: TimelineEvent[] = [
  // Futebol
  e('t26-sul-americano', 'futebol', 1916, 'Primeira edição do Campeonato Sul-Americano, a atual Copa América'),
  e('t26-italia-1934', 'futebol', 1934, 'Itália campeã do mundo em casa, na segunda Copa'),
  e('t26-berna', 'futebol', 1954, 'Milagre de Berna: a Alemanha Ocidental vence a Hungria de Puskás na final'),
  e('t26-chile-1962', 'futebol', 1962, 'Brasil bicampeão do mundo no Chile, com Garrincha'),
  e('t26-argentina-1978', 'futebol', 1978, 'Argentina campeã do mundo em casa pela primeira vez'),
  e('t26-copa-uniao', 'futebol', 1987, 'Copa União: o Flamengo de Zico, Bebeto e Renato Gaúcho é campeão'),
  e('t26-sp-milan', 'futebol', 1993, 'São Paulo bicampeão mundial, contra o Milan, em Tóquio'),
  e('t26-franca-1998', 'futebol', 1998, 'França campeã do mundo em casa, com dois gols de Zidane na final'),
  e('t26-palmeiras-1999', 'futebol', 1999, 'Palmeiras de Felipão ganha a primeira Libertadores'),
  e('t26-istambul', 'futebol', 2005, 'Em Istambul, o Liverpool tira 3 a 0 do Milan e ganha a Champions nos pênaltis'),
  e('t26-sp-liverpool', 'futebol', 2005, 'São Paulo vence o Liverpool e é tricampeão mundial, com gol de Mineiro'),
  e('t26-cr7-real', 'futebol', 2009, 'Cristiano Ronaldo troca o Manchester United pelo Real Madrid'),
  e('t26-messi-91', 'futebol', 2012, 'Messi faz 91 gols num ano, o recorde'),
  e('t26-gotze', 'futebol', 2014, 'Alemanha tetracampeã no Maracanã, com gol de Götze na prorrogação'),
  e('t26-franca-2018', 'futebol', 2018, 'França bicampeã do mundo na Rússia'),
  // Ciência, cultura e história
  e('t26-nobel', 'geral', 1901, 'Entregue o primeiro Prêmio Nobel'),
  e('t26-amundsen', 'historia', 1911, 'Roald Amundsen é o primeiro a chegar ao Polo Sul'),
  e('t26-lindbergh', 'historia', 1927, 'Lindbergh atravessa o Atlântico sozinho de avião, sem escalas'),
  e('t26-plutao', 'geral', 1930, 'Descoberto Plutão, hoje um planeta anão'),
  e('t26-dia-d', 'historia', 1944, 'Dia D: os Aliados desembarcam na Normandia'),
  e('t26-everest', 'historia', 1953, 'Hillary e Tenzing chegam pela primeira vez ao topo do Everest'),
  e('t26-woodstock', 'geral', 1969, 'Festival de Woodstock, nos Estados Unidos'),
  e('t26-tubarao', 'geral', 1975, 'Estreia o filme "Tubarão", de Steven Spielberg'),
  e('t26-elvis', 'geral', 1977, 'Morre Elvis Presley, o Rei do Rock'),
  e('t26-lennon', 'geral', 1980, 'John Lennon é assassinado em Nova York'),
  e('t26-sambodromo', 'geral', 1984, 'Inaugurado o Sambódromo da Marquês de Sapucaí'),
  e('t26-de-volta', 'geral', 1985, 'Estreia o filme "De Volta para o Futuro"'),
  e('t26-halley', 'geral', 1986, 'O cometa Halley passa perto da Terra'),
  e('t26-xuxa', 'geral', 1986, 'Estreia o "Xou da Xuxa", na TV Globo'),
  e('t26-jurassic', 'geral', 1993, 'Estreia o filme "Jurassic Park"'),
  e('t26-mamonas', 'geral', 1996, 'Acidente aéreo mata os Mamonas Assassinas'),
  e('t26-titanic-filme', 'geral', 1997, 'Estreia o filme "Titanic", de James Cameron'),
  e('t26-michael', 'geral', 2009, 'Morre Michael Jackson, o Rei do Pop'),
];

// ---------------------------------------------------------------- Emoji

export const EMOJI_R26: Card[] = [
  // Filmes, séries e histórias
  c('e26-crepusculo', 'geral', '🧛 🐺 👧 🌲 (filme)', 'Crepúsculo', ['crepusculo', 'twilight']),
  c('e26-era-gelo', 'geral', '🐿️ 🌰 🧊 🦣 (filme)', 'A Era do Gelo', ['era do gelo']),
  c('e26-minions', 'geral', '💛 👓 🍌 🦹 (filme)', 'Minions', ['meu malvado favorito']),
  c('e26-tarzan', 'geral', '👨 🐒 🌴 🦍 🗣️ (filme)', 'Tarzan'),
  c('e26-pinoquio', 'geral', '🪵 🧒 🤥 👃 (filme)', 'Pinóquio', ['pinoquio']),
  c('e26-forrest', 'geral', '🏃 🍫 📦 🪶 (filme)', 'Forrest Gump'),
  c('e26-noite-museu', 'geral', '🌙 🏛️ 🦖 🗿 (filme)', 'Uma Noite no Museu', ['noite no museu']),
  c('e26-lobo-wall', 'geral', '🐺 💵 📈 🏙️ (filme)', 'O Lobo de Wall Street', ['lobo de wall street']),
  c('e26-bela-adormecida', 'geral', '👸 😴 🌹 💋 (filme)', 'A Bela Adormecida', ['bela adormecida']),
  c('e26-chapeuzinho', 'geral', '👧 🔴 🐺 👵 🧺 (história)', 'Chapeuzinho Vermelho'),
  c('e26-pe-feijao', 'geral', '👦 🫘 🌱 ☁️ 🏰 (história)', 'João e o Pé de Feijão', ['joao e o pe de feijao', 'pe de feijao']),
  c('e26-porquinhos', 'geral', '🐷 🐷 🐷 🐺 💨 🏠 (história)', 'Os Três Porquinhos', ['tres porquinhos', 'os 3 porquinhos', '3 porquinhos']),
  c('e26-house', 'geral', '🏥 🦯 💊 🩺 😒 (série)', 'House', ['dr house', 'doutor house']),
  c('e26-maluquinho', 'geral', '👦 🥘 😜 📚 (personagem do Ziraldo)', 'Menino Maluquinho', ['o menino maluquinho']),
  // Músicas e cantigas
  c('e26-atirei-pau', 'geral', '🪵 🐱 🙀 🎶 (cantiga)', 'Atirei o Pau no Gato'),
  c('e26-borboletinha', 'geral', '🦋 🍳 🍫 👩 (cantiga)', 'Borboletinha'),
  c('e26-cravo-rosa', 'geral', '🌸 ⚔️ 🌹 🎶 (cantiga)', 'O Cravo e a Rosa', ['cravo e a rosa', 'o cravo brigou com a rosa']),
  c('e26-champions-queen', 'geral', '🏆 🎤 👑 🎸 (música do Queen)', 'We Are the Champions'),
  // Ditados
  c('e26-cara-coracao', 'geral', '👀 😊 🚫 ❤️ (ditado)', 'Quem vê cara não vê coração', ['quem ve cara nao ve coracao']),
  c('e26-filho-peixe', 'geral', '🐟 👶 🐟 (ditado)', 'Filho de peixe, peixinho é', ['filho de peixe peixinho e']),
  c('e26-gato-escaldado', 'geral', '🐱 ♨️ 💧 😨 (ditado)', 'Gato escaldado tem medo de água fria', ['gato escaldado tem medo de agua fria', 'gato escaldado']),
  c('e26-macaco-velho', 'geral', '🐒 👴 🥣 ✋ 🚫 (ditado)', 'Macaco velho não mete a mão em cumbuca', ['macaco velho nao mete a mao em cumbuca', 'macaco velho']),
  c('e26-cavalo-dado', 'geral', '🐴 🎁 🦷 🚫 👀 (ditado)', 'Cavalo dado não se olham os dentes', ['cavalo dado nao se olham os dentes', 'cavalo dado nao se olha os dentes', 'cavalo dado']),
  // Futebol
  c('e26-coelho', 'futebol', '🐰 💚 ⚫ (clube brasileiro)', 'América Mineiro', ['america mg', 'america-mg', 'america']),
  c('e26-ponte', 'futebol', '🌉 ⚫ ⚪ (clube de Campinas)', 'Ponte Preta'),
  c('e26-marta', 'futebol', '👑 ⚽ 👩 🇧🇷 6️⃣ (jogadora)', 'Marta', ['rainha marta']),
  c('e26-bebeto', 'futebol', '👶 🤱 ⚽ 🇧🇷 🇺🇸 (comemoração famosa, jogador)', 'Bebeto'),
  c('e26-penta', 'futebol', '🇧🇷 🏆 5️⃣ 🇯🇵 🇰🇷 (conquista)', 'Penta', ['pentacampeonato', 'copa de 2002', '2002', 'o penta']),
  c('e26-frango', 'futebol', '🐔 🧤 ⚽ 😬 (lance)', 'Frango'),
  c('e26-hat-trick', 'futebol', '🎩 ⚽ ⚽ ⚽ (lance)', 'Hat-trick', ['hat trick', 'hattrick']),
  c('e26-gol-olimpico', 'futebol', '🚩 ⚽ 🌀 🥅 (lance)', 'Gol olímpico', ['gol olimpico']),
  c('e26-pedalada', 'futebol', '🚲 🦶 ⚽ 🌀 (drible)', 'Pedalada', ['pedaladas']),
];

// ---------------------------------------------------------------- Chute Certo

export const CHUTE_R26: ChuteQuestion[] = [
  // Futebol
  q('c26-prorrogacao', 'futebol', 'Quantos minutos dura, ao todo, a prorrogação de um jogo de futebol?', 30, 'minutos'),
  q('c26-copa-2022-times', 'futebol', 'Quantas seleções disputaram a Copa do Mundo de 2022?', 32, 'seleções'),
  q('c26-argentina-copas', 'futebol', 'Quantas Copas do Mundo a Argentina ganhou (até 2026)?', 3, 'Copas'),
  q('c26-alemanha-copas', 'futebol', 'Quantas Copas do Mundo a Alemanha ganhou (até 2026)?', 4, 'Copas'),
  q('c26-jogos-2002', 'futebol', 'Quantos jogos o Brasil fez na Copa de 2002, todos com vitória?', 7, 'jogos'),
  q('c26-barca-champions', 'futebol', 'Em que ano o Barcelona ganhou a sua primeira Copa dos Campeões (a atual Champions)?', 1992),
  q('c26-ouro-olimpico', 'futebol', 'Em que ano o futebol masculino do Brasil ganhou o primeiro ouro olímpico?', 2016),
  q('c26-futsal-tempo', 'futebol', 'Quantos minutos cronometrados dura cada tempo de um jogo de futsal?', 20, 'minutos'),
  q('c26-cruzeiro-lib', 'futebol', 'Em que ano o Cruzeiro ganhou a sua primeira Libertadores?', 1976),
  q('c26-flamengo-lib', 'futebol', 'Em que ano o Flamengo ganhou a sua primeira Libertadores?', 1981),
  q('c26-vasco-lib', 'futebol', 'Em que ano o Vasco ganhou a Libertadores?', 1998),
  q('c26-feminina-vice', 'futebol', 'Em que ano a seleção feminina do Brasil foi vice-campeã do mundo, com Marta?', 2007),
  // Gerais
  q('c26-polvo-coracoes', 'geral', 'Quantos corações tem um polvo?', 3, 'corações'),
  q('c26-mao-ossos', 'geral', 'Quantos ossos tem cada mão de um adulto?', 27, 'ossos'),
  q('c26-piano-pretas', 'geral', 'Quantas teclas pretas tem um piano padrão?', 36, 'teclas'),
  q('c26-titanic-minutos', 'geral', 'Quantos minutos dura o filme "Titanic", de 1997?', 194, 'minutos'),
  q('c26-avenida-brasil', 'geral', 'Em que ano estreou a novela "Avenida Brasil"?', 2012),
  q('c26-friends', 'geral', 'Quantas temporadas tem a série "Friends"?', 10, 'temporadas'),
  q('c26-breaking-bad', 'geral', 'Quantas temporadas tem a série "Breaking Bad"?', 5, 'temporadas'),
  q('c26-got', 'geral', 'Quantas temporadas tem a série "Game of Thrones"?', 8, 'temporadas'),
  q('c26-hp-filmes', 'geral', 'Quantos filmes tem a saga principal de Harry Potter?', 8, 'filmes'),
  q('c26-dalmatas', 'geral', 'Quantos dálmatas há no título do desenho da Disney?', 101, 'dálmatas'),
  q('c26-bts', 'geral', 'Quantos integrantes tem o BTS?', 7, 'integrantes'),
  q('c26-mozart', 'historia', 'Com quantos anos Mozart morreu?', 35, 'anos'),
  q('c26-senna', 'geral', 'Quantos títulos mundiais de Fórmula 1 Ayrton Senna ganhou?', 3, 'títulos'),
  q('c26-hamilton', 'geral', 'Quantos títulos mundiais de Fórmula 1 Lewis Hamilton tinha até 2025?', 7, 'títulos'),
  q('c26-phelps', 'geral', 'Quantas medalhas de ouro olímpicas Michael Phelps ganhou?', 23, 'ouros'),
];

// ---------------------------------------------------------------- Intruso

export const INTRUSO_R26: IntrusoSet[] = [
  { id: 'i26-libertadores', members: ['Santos', 'Grêmio', 'Cruzeiro', 'Vasco'], intruder: 'Sport', reason: 'Foram campeões da Libertadores. O Sport nunca ganhou.' },
  { id: 'i26-tricolores', members: ['Fluminense', 'São Paulo', 'Grêmio', 'Bahia'], intruder: 'Internacional', reason: 'São chamados de Tricolor. O Inter é o Colorado.' },
  { id: 'i26-alvinegros', members: ['Corinthians', 'Botafogo', 'Santos', 'Atlético Mineiro'], intruder: 'Palmeiras', reason: 'São alvinegros. O Palmeiras é alviverde.' },
  { id: 'i26-londres', members: ['Arsenal', 'Chelsea', 'Tottenham', 'West Ham'], intruder: 'Liverpool', reason: 'São clubes de Londres. O Liverpool é da cidade de Liverpool.' },
  { id: 'i26-espanhois', members: ['Sevilla', 'Valencia', 'Villarreal', 'Real Betis'], intruder: 'Benfica', reason: 'São clubes espanhóis. O Benfica é português.' },
  { id: 'i26-dez-copa', members: ['Pelé', 'Zico', 'Rivaldo', 'Kaká'], intruder: 'Romário', reason: 'Usaram a camisa 10 do Brasil numa Copa. Romário foi o 11 do tetra.' },
  { id: 'i26-goleiros-gol', members: ['Rogério Ceni', 'Chilavert', 'Higuita', 'Jorge Campos'], intruder: 'Buffon', reason: 'São goleiros famosos por fazer gols. Buffon nunca marcou um gol oficial.' },
  { id: 'i26-final-2002', members: ['Marcos', 'Lúcio', 'Edmílson', 'Gilberto Silva'], intruder: 'Mauro Silva', reason: 'Foram titulares na final da Copa de 2002. Mauro Silva foi titular no tetra, em 1994.' },
  { id: 'i26-sem-copa', members: ['Cruyff', 'Puskás', 'Zico', 'Eusébio'], intruder: 'Romário', reason: 'Craques que nunca ganharam a Copa. Romário ganhou em 1994.' },
  { id: 'i26-argentinos', members: ['Boca Juniors', 'River Plate', 'Racing', 'Independiente'], intruder: 'Peñarol', reason: 'São clubes argentinos. O Peñarol é uruguaio.' },
  { id: 'i26-portugueses', members: ['Benfica', 'Porto', 'Sporting', 'Braga'], intruder: 'Celta de Vigo', reason: 'São clubes portugueses. O Celta é espanhol.' },
  { id: 'i26-rochosos', category: 'geral', members: ['Mercúrio', 'Vênus', 'Terra', 'Marte'], intruder: 'Júpiter', reason: 'São planetas rochosos. Júpiter é um gigante gasoso.' },
  { id: 'i26-oceanos', category: 'geral', members: ['Atlântico', 'Pacífico', 'Índico', 'Ártico'], intruder: 'Mediterrâneo', reason: 'São oceanos. O Mediterrâneo é um mar.' },
  { id: 'i26-centro-oeste', category: 'geral', members: ['Goiás', 'Mato Grosso', 'Mato Grosso do Sul', 'Distrito Federal'], intruder: 'Tocantins', reason: 'Ficam no Centro-Oeste. O Tocantins é da Região Norte.' },
  { id: 'i26-signos', category: 'geral', members: ['Áries', 'Touro', 'Leão', 'Escorpião'], intruder: 'Dragão', reason: 'São signos do zodíaco. O Dragão é do horóscopo chinês.' },
  { id: 'i26-xadrez', category: 'geral', members: ['Rei', 'Rainha', 'Torre', 'Bispo'], intruder: 'Coringa', reason: 'São peças do xadrez. O coringa é do baralho.' },
  { id: 'i26-hogwarts', category: 'geral', members: ['Grifinória', 'Sonserina', 'Corvinal', 'Lufa-Lufa'], intruder: 'Azkaban', reason: 'São as casas de Hogwarts. Azkaban é a prisão dos bruxos.' },
  { id: 'i26-chaves', category: 'geral', members: ['Chaves', 'Kiko', 'Seu Madruga', 'Dona Florinda'], intruder: 'Chapolin', reason: 'São personagens de Chaves. O Chapolin é de outra série.' },
  { id: 'i26-simpsons', category: 'geral', members: ['Homer', 'Marge', 'Bart', 'Lisa'], intruder: 'Peter Griffin', reason: 'São Simpsons. Peter Griffin é de Uma Família da Pesada.' },
  { id: 'i26-nintendo', category: 'geral', members: ['Mario', 'Link', 'Kirby', 'Donkey Kong'], intruder: 'Sonic', reason: 'São personagens da Nintendo. O Sonic é da Sega.' },
  { id: 'i26-viloes-disney', category: 'geral', members: ['Scar', 'Úrsula', 'Jafar', 'Malévola'], intruder: 'Mufasa', reason: 'São vilões da Disney. Mufasa é o pai do Simba, o rei bom.' },
  { id: 'i26-nordicos', category: 'geral', members: ['Thor', 'Odin', 'Loki', 'Freya'], intruder: 'Zeus', reason: 'São deuses nórdicos. Zeus é grego.' },
  { id: 'i26-bandeirantes', category: 'historia', members: ['Borba Gato', 'Fernão Dias', 'Raposo Tavares', 'Anhanguera'], intruder: 'Tiradentes', reason: 'Foram bandeirantes. Tiradentes foi da Inconfidência Mineira.' },
  { id: 'i26-hunter', category: 'anime', members: ['Gon', 'Killua', 'Kurapika', 'Leorio'], intruder: 'Yusuke', reason: 'São de Hunter x Hunter. Yusuke é de Yu Yu Hakusho.' },
];

// ---------------------------------------------------------------- Sobrevivente

export const SURVIVOR_R26: SurvivorList[] = [
  {
    id: 's26-suarez-clubes', category: 'futebol', level: 2, title: 'clubes em que Luis Suárez jogou como profissional (até 2025)',
    items: [['Nacional', 'nacional do uruguai'], ['Groningen'], ['Ajax'], ['Liverpool'], ['Barcelona', 'barca'], ['Atlético de Madrid', 'atletico de madrid', 'atletico'], ['Grêmio', 'gremio'], ['Inter Miami']],
  },
  {
    id: 's26-beckham-clubes', category: 'futebol', level: 2, title: 'clubes em que David Beckham jogou como profissional',
    items: [['Manchester United', 'united', 'man united', 'manchester'], ['Preston North End', 'preston'], ['Real Madrid', 'real'], ['LA Galaxy', 'galaxy', 'los angeles galaxy'], ['Milan', 'ac milan'], ['PSG', 'paris saint-germain', 'paris saint germain']],
  },
  {
    id: 's26-haaland-clubes', category: 'futebol', level: 3, title: 'clubes em que Haaland jogou como profissional (até 2025)',
    items: [['Bryne'], ['Molde'], ['Red Bull Salzburg', 'salzburg', 'rb salzburg'], ['Borussia Dortmund', 'dortmund', 'borussia'], ['Manchester City', 'city', 'man city']],
  },
  {
    id: 's26-adriano-clubes', category: 'futebol', level: 3, title: 'clubes em que Adriano Imperador jogou como profissional',
    items: [['Flamengo'], ['Inter de Milão', 'inter', 'internazionale', 'inter de milao'], ['Fiorentina'], ['Parma'], ['São Paulo', 'sao paulo'], ['Roma'], ['Corinthians'], ['Athletico Paranaense', 'atletico paranaense', 'athletico', 'atletico-pr'], ['Miami United']],
  },
  {
    id: 's26-final-1998', category: 'futebol', level: 3, title: 'titulares do Brasil na final da Copa de 1998 (0 x 3 para a França)',
    items: [['Taffarel'], ['Cafu'], ['Júnior Baiano', 'junior baiano'], ['Aldair'], ['Roberto Carlos'], ['César Sampaio', 'cesar sampaio'], ['Dunga'], ['Leonardo'], ['Rivaldo'], ['Bebeto'], ['Ronaldo', 'ronaldo fenomeno']],
  },
  {
    id: 's26-corinthians-2012', category: 'futebol', level: 3, title: 'titulares do Corinthians campeão mundial de 2012 (1 x 0 no Chelsea)',
    items: [['Cássio', 'cassio'], ['Alessandro'], ['Chicão', 'chicao'], ['Paulo André', 'paulo andre'], ['Fábio Santos', 'fabio santos'], ['Ralf'], ['Paulinho'], ['Danilo'], ['Jorge Henrique'], ['Emerson', 'emerson sheik', 'sheik'], ['Guerrero', 'paolo guerrero']],
  },
  {
    id: 's26-sao-paulo-2005', category: 'futebol', level: 3, title: 'titulares do São Paulo campeão mundial de 2005 (1 x 0 no Liverpool)',
    items: [['Rogério Ceni', 'rogerio ceni', 'ceni'], ['Cicinho'], ['Fabão', 'fabao'], ['Lugano', 'diego lugano'], ['Edcarlos'], ['Júnior', 'junior'], ['Mineiro'], ['Josué', 'josue'], ['Danilo'], ['Aloísio', 'aloisio'], ['Amoroso']],
  },
  { id: 's26-gigantes-gasosos', category: 'geral', level: 1, title: 'os planetas gigantes do Sistema Solar (gasosos e gelados)', items: [['Júpiter', 'jupiter'], ['Saturno'], ['Urano'], ['Netuno']] },
  { id: 's26-weasley', category: 'geral', level: 2, title: 'os irmãos Weasley, de Harry Potter', items: [['Gui', 'bill'], ['Carlinhos', 'charlie'], ['Percy'], ['Fred'], ['Jorge', 'george'], ['Rony', 'ron', 'roni'], ['Gina', 'ginny']] },
  { id: 's26-cubo-magico', category: 'geral', level: 1, title: 'as 6 cores do cubo mágico clássico', items: [['Branco'], ['Amarelo'], ['Vermelho'], ['Laranja'], ['Azul'], ['Verde']] },
  { id: 's26-spice-girls', category: 'geral', level: 3, title: 'os apelidos das 5 Spice Girls', items: [['Scary', 'scary spice'], ['Sporty', 'sporty spice'], ['Baby', 'baby spice'], ['Ginger', 'ginger spice'], ['Posh', 'posh spice']] },
  { id: 's26-jackson-5', category: 'geral', level: 3, title: 'os irmãos do Jackson 5', items: [['Jackie'], ['Tito'], ['Jermaine'], ['Marlon'], ['Michael']] },
  { id: 's26-simpsons', category: 'geral', level: 1, title: 'a família Simpson (os cinco da casa)', items: [['Homer'], ['Marge'], ['Bart'], ['Lisa'], ['Maggie']] },
  { id: 's26-fronteira-argentina', category: 'geral', level: 2, title: 'países que fazem fronteira com a Argentina', items: [['Chile'], ['Bolívia', 'bolivia'], ['Paraguai'], ['Brasil'], ['Uruguai']] },
  { id: 's26-ginyu', category: 'anime', level: 3, title: 'as Forças Especiais Ginyu, em Dragon Ball Z', items: [['Ginyu', 'capitao ginyu', 'capitão ginyu'], ['Recoome', 'rikum', 'recoom'], ['Burter', 'baata'], ['Jeice', 'jiisu'], ['Guldo', 'gurdo']] },
];

// ---------------------------------------------------------------- Conexões

export const CONEXOES_R26: ConexoesPuzzle[] = [
  {
    id: 'cx26-clubes-estado', category: 'futebol',
    groups: [
      { label: 'Clubes de Minas Gerais', items: ['Cruzeiro', 'Atlético Mineiro', 'América Mineiro', 'Tombense'] },
      { label: 'Clubes de Pernambuco', items: ['Sport', 'Náutico', 'Santa Cruz', 'Central'] },
      { label: 'Clubes do Ceará', items: ['Ceará', 'Fortaleza', 'Ferroviário', 'Icasa'] },
      { label: 'Clubes do Pará', items: ['Remo', 'Paysandu', 'Tuna Luso', 'Águia de Marabá'] },
    ],
  },
  {
    id: 'cx26-classicos', category: 'futebol',
    groups: [
      { label: 'Clássicos do Rio', items: ['Fla-Flu', 'Clássico dos Milhões', 'Clássico Vovô', 'Clássico dos Gigantes'] },
      { label: 'Clássicos de São Paulo', items: ['Dérbi', 'Choque-Rei', 'Majestoso', 'San-São'] },
      { label: 'Clássicos do Nordeste', items: ['Ba-Vi', 'Clássico-Rei', 'Clássico das Multidões', 'Clássico dos Clássicos'] },
      { label: 'Clássicos do Sul, de Minas e do Norte', items: ['Gre-Nal', 'Atletiba', 'Clássico Mineiro', 'Re-Pa'] },
    ],
  },
  {
    id: 'cx26-apelidos', category: 'futebol',
    groups: [
      { label: 'Apelidos de craques brasileiros', items: ['Fenômeno', 'Imperador', 'Bruxo', 'Baixinho'] },
      { label: 'Apelidos de craques estrangeiros', items: ['Kaiser', 'La Pulga', 'El Niño', 'Pibe de Oro'] },
      { label: 'Apelidos de clubes europeus', items: ['Merengues', 'Blaugrana', 'Red Devils', 'Gunners'] },
      { label: 'Apelidos de clubes argentinos', items: ['Millonarios', 'Xeneizes', 'La Academia', 'Pincharratas'] },
    ],
  },
  {
    id: 'cx26-ligas-eua', category: 'geral',
    groups: [
      { label: 'Times da NBA', items: ['Lakers', 'Celtics', 'Bulls', 'Warriors'] },
      { label: 'Times da NFL', items: ['Patriots', 'Cowboys', 'Packers', 'Steelers'] },
      { label: 'Times de beisebol (MLB)', items: ['Yankees', 'Red Sox', 'Dodgers', 'Cubs'] },
      { label: 'Times de hóquei (NHL)', items: ['Canadiens', 'Maple Leafs', 'Bruins', 'Penguins'] },
    ],
  },
  {
    id: 'cx26-carros', category: 'geral',
    groups: [
      { label: 'Marcas de carro japonesas', items: ['Toyota', 'Honda', 'Nissan', 'Mitsubishi'] },
      { label: 'Marcas de carro alemãs', items: ['Volkswagen', 'BMW', 'Audi', 'Mercedes-Benz'] },
      { label: 'Marcas de carro italianas', items: ['Fiat', 'Ferrari', 'Lamborghini', 'Alfa Romeo'] },
      { label: 'Marcas de carro americanas', items: ['Ford', 'Chevrolet', 'Jeep', 'Tesla'] },
    ],
  },
  {
    id: 'cx26-apps', category: 'geral',
    groups: [
      { label: 'Redes sociais', items: ['Instagram', 'TikTok', 'Facebook', 'X'] },
      { label: 'Apps de mensagem', items: ['WhatsApp', 'Telegram', 'Signal', 'Messenger'] },
      { label: 'Streaming de vídeo', items: ['Netflix', 'Disney+', 'Prime Video', 'Globoplay'] },
      { label: 'Streaming de música', items: ['Spotify', 'Deezer', 'Apple Music', 'YouTube Music'] },
    ],
  },
  {
    id: 'cx26-jogos', category: 'geral',
    groups: [
      { label: 'Jogos de tabuleiro', items: ['Xadrez', 'Damas', 'Banco Imobiliário', 'War'] },
      { label: 'Jogos de cartas', items: ['Truco', 'Buraco', 'Pôquer', 'Uno'] },
      { label: 'Brincadeiras de rua', items: ['Pique-esconde', 'Amarelinha', 'Queimada', 'Pega-pega'] },
      { label: 'Videogames de futebol', items: ['FIFA', 'PES', 'Football Manager', 'Winning Eleven'] },
    ],
  },
  {
    id: 'cx26-sagas', category: 'geral',
    groups: [
      { label: 'Personagens de Harry Potter', items: ['Hermione', 'Rony', 'Dumbledore', 'Snape'] },
      { label: 'Personagens de O Senhor dos Anéis', items: ['Frodo', 'Gandalf', 'Aragorn', 'Gollum'] },
      { label: 'Personagens de Star Wars', items: ['Luke', 'Leia', 'Yoda', 'Chewbacca'] },
      { label: 'Personagens de Matrix', items: ['Neo', 'Trinity', 'Morpheus', 'Agente Smith'] },
    ],
  },
  {
    id: 'cx26-esportes', category: 'geral',
    groups: [
      { label: 'Esportes de raquete', items: ['Tênis', 'Badminton', 'Squash', 'Pádel'] },
      { label: 'Esportes de taco', items: ['Golfe', 'Beisebol', 'Hóquei', 'Críquete'] },
      { label: 'Esportes na água', items: ['Natação', 'Polo aquático', 'Surfe', 'Remo'] },
      { label: 'Esportes de combate', items: ['Boxe', 'Judô', 'Caratê', 'Esgrima'] },
    ],
  },
  {
    id: 'cx26-animes', category: 'anime',
    groups: [
      { label: 'My Hero Academia', items: ['Deku', 'Bakugo', 'All Might', 'Todoroki'] },
      { label: 'Bleach', items: ['Ichigo', 'Rukia', 'Aizen', 'Byakuya'] },
      { label: 'Yu Yu Hakusho', items: ['Yusuke', 'Kuwabara', 'Kurama', 'Hiei'] },
      { label: 'Guerreiras de Sailor Moon', items: ['Sailor Mercury', 'Sailor Mars', 'Sailor Jupiter', 'Sailor Venus'] },
    ],
  },
  {
    id: 'cx26-casa', category: 'geral',
    groups: [
      { label: 'Cômodos da casa', items: ['Sala', 'Cozinha', 'Quarto', 'Banheiro'] },
      { label: 'Móveis', items: ['Sofá', 'Mesa', 'Cadeira', 'Armário'] },
      { label: 'Eletrodomésticos', items: ['Geladeira', 'Fogão', 'Micro-ondas', 'Liquidificador'] },
      { label: 'Utensílios de cozinha', items: ['Panela', 'Frigideira', 'Concha', 'Espátula'] },
    ],
  },
  {
    id: 'cx26-profissoes', category: 'geral',
    groups: [
      { label: 'Profissões da saúde', items: ['Médico', 'Enfermeiro', 'Dentista', 'Fisioterapeuta'] },
      { label: 'Profissões do direito e da lei', items: ['Advogado', 'Juiz', 'Promotor', 'Delegado'] },
      { label: 'Profissões da construção', items: ['Pedreiro', 'Engenheiro', 'Arquiteto', 'Eletricista'] },
      { label: 'Profissões da comunicação', items: ['Jornalista', 'Publicitário', 'Locutor', 'Repórter'] },
    ],
  },
];

// ---------------------------------------------------------------- Quem é

export const WHOIS_R26: WhoIsCard[] = [
  {
    id: 'w26-taffarel', answer: 'Taffarel', aliases: ['claudio taffarel'],
    clues: [
      'Nasceu em Santa Rosa, no Rio Grande do Sul, em 1966.',
      'Começou no Internacional.',
      'Ganhou a Copa da UEFA de 2000 pelo Galatasaray, da Turquia.',
      'Foi o goleiro titular do Brasil nas Copas de 1990, 1994 e 1998.',
      'Pegou o pênalti de Massaro na decisão do tetra, em 1994.',
    ],
  },
  {
    id: 'w26-dunga', answer: 'Dunga', aliases: ['carlos caetano bledorn verri'],
    clues: [
      'Nasceu em Ijuí, no Rio Grande do Sul, em 1963.',
      'O apelido vem de um dos sete anões da Branca de Neve.',
      'Jogou na Fiorentina, na Itália, e no Stuttgart, na Alemanha.',
      'Era o capitão que levantou a taça do tetra, em 1994.',
      'Depois de parar, foi técnico da Seleção em duas passagens.',
    ],
  },
  {
    id: 'w26-bebeto', answer: 'Bebeto', aliases: ['jose roberto gama de oliveira'],
    clues: [
      'Nasceu em Salvador, em 1964.',
      'Foi ídolo do Flamengo e do Vasco nos anos 80.',
      'Brilhou no Deportivo La Coruña, na Espanha.',
      'Comemorou um gol da Copa de 1994 embalando um bebê imaginário.',
      'Formou dupla de ataque com Romário no tetra.',
    ],
  },
  {
    id: 'w26-juninho-pe', answer: 'Juninho Pernambucano', aliases: ['juninho', 'antonio augusto ribeiro reis junior'],
    clues: [
      'Nasceu em Recife, em 1975.',
      'Começou no Sport e virou ídolo do Vasco campeão da Libertadores de 1998.',
      'Ganhou sete Campeonatos Franceses seguidos pelo Lyon.',
      'É lembrado como um dos maiores cobradores de falta da história.',
      'Jogou a Copa de 2006 pela Seleção.',
    ],
  },
  {
    id: 'w26-rai', answer: 'Raí', aliases: ['rai', 'rai souza vieira de oliveira'],
    clues: [
      'Nasceu em Ribeirão Preto, em 1965.',
      'É o irmão mais novo de um craque que era médico.',
      'Fez os dois gols do São Paulo na vitória sobre o Barcelona, no Mundial de 1992.',
      'Virou ídolo do PSG, na França.',
      'Estava no grupo do tetra, em 1994.',
    ],
  },
  {
    id: 'w26-careca', answer: 'Careca', aliases: ['antonio de oliveira filho'],
    clues: [
      'Nasceu em Araraquara, em 1960.',
      'Foi campeão brasileiro pelo Guarani em 1978, ainda garoto.',
      'Também foi ídolo do São Paulo nos anos 80.',
      'Formou dupla de ataque com Maradona no Napoli.',
      'Jogou as Copas de 1986 e 1990 pela Seleção.',
    ],
  },
  {
    id: 'w26-dinamite', answer: 'Roberto Dinamite', aliases: ['dinamite', 'carlos roberto de oliveira'],
    clues: [
      'Nasceu em Duque de Caxias, em 1954.',
      'Jogou rapidamente no Barcelona, em 1980.',
      'É o maior artilheiro da história do Campeonato Brasileiro.',
      'É o maior artilheiro da história do Vasco.',
      'Depois de parar, foi presidente do clube onde virou ídolo.',
    ],
  },
  {
    id: 'w26-piquet', category: 'geral', answer: 'Nelson Piquet', aliases: ['piquet'],
    clues: [
      'Nasceu no Rio de Janeiro, em 1952.',
      'No começo, correu com o sobrenome da mãe para o pai não descobrir.',
      'Foi campeão mundial em 1981 e 1983 pela Brabham.',
      'Ganhou o terceiro título em 1987, pela Williams.',
      'É pai de um piloto que também correu na Fórmula 1.',
    ],
  },
  {
    id: 'w26-oscar-schmidt', category: 'geral', answer: 'Oscar Schmidt', aliases: ['oscar'],
    clues: [
      'Nasceu em Natal, em 1958.',
      'Liderou o Brasil no ouro do Pan de 1987 contra os Estados Unidos, em Indianápolis.',
      'Jogou anos na Itália, pelo Caserta.',
      'É o maior cestinha da história dos Jogos Olímpicos.',
      'Ficou conhecido como Mão Santa.',
    ],
  },
  {
    id: 'w26-faustao', category: 'geral', answer: 'Faustão', aliases: ['faustao', 'fausto silva'],
    clues: [
      'Nasceu em Rio Claro, São Paulo, em 1950.',
      'Começou como repórter esportivo no rádio.',
      'Comandou um programa de domingo na Globo por mais de 30 anos.',
      'Tem o bordão "Ô loco, meu!".',
      'Fez um transplante de coração em 2023.',
    ],
  },
  {
    id: 'w26-galvao', category: 'geral', answer: 'Galvão Bueno', aliases: ['galvao', 'galvao bueno'],
    clues: [
      'Nasceu no Rio de Janeiro, em 1950.',
      'Narrou as vitórias de Ayrton Senna na Fórmula 1.',
      'Gritou "É tetra! É tetra!" em 1994.',
      'Tem o bordão "Haja coração!".',
      'Deixou a Globo depois da Copa de 2022.',
    ],
  },
  {
    id: 'w26-ziraldo', category: 'geral', answer: 'Ziraldo', aliases: ['ziraldo alves pinto'],
    clues: [
      'Nasceu em Caratinga, Minas Gerais, em 1932.',
      'Foi um dos fundadores do jornal O Pasquim.',
      'Criou a Turma do Pererê.',
      'Criou O Menino Maluquinho, o que usava uma panela na cabeça.',
      'Morreu em 2024, aos 91 anos.',
    ],
  },
  {
    id: 'w26-mauricio', category: 'geral', answer: 'Mauricio de Sousa', aliases: ['mauricio de souza'],
    clues: [
      'Nasceu em Santa Isabel, São Paulo, em 1935.',
      'Começou como repórter policial de jornal.',
      'O primeiro personagem foi um cachorro, o Bidu.',
      'Criou a dona da rua inspirado numa das filhas.',
      'Criou a Turma da Mônica.',
    ],
  },
  {
    id: 'w26-gilberto-gil', category: 'geral', answer: 'Gilberto Gil', aliases: ['gil'],
    clues: [
      'Nasceu em Salvador, em 1942.',
      'Foi um dos criadores da Tropicália, ao lado de Caetano Veloso.',
      'Foi exilado em Londres pela ditadura.',
      'Foi ministro da Cultura entre 2003 e 2008.',
      'Compôs "Aquele Abraço" e "Andar com Fé".',
    ],
  },
  {
    id: 'w26-dom-joao', category: 'historia', answer: 'Dom João VI', aliases: ['joao vi', 'd joao vi', 'dom joao'],
    clues: [
      'Veio para o Brasil em 1808, fugindo das tropas de Napoleão.',
      'Abriu os portos do Brasil às nações amigas.',
      'Criou o Banco do Brasil e o Jardim Botânico do Rio.',
      'Elevou o Brasil a Reino Unido a Portugal e Algarves, em 1815.',
      'Era pai de Dom Pedro I.',
    ],
  },
  {
    id: 'w26-rondon', category: 'historia', answer: 'Marechal Rondon', aliases: ['rondon', 'candido rondon', 'candido mariano da silva rondon'],
    clues: [
      'Nasceu em Mato Grosso, em 1865.',
      'Instalou linhas de telégrafo pelo interior do país.',
      'Tinha o lema "Morrer se preciso for; matar, nunca".',
      'Acompanhou o ex-presidente americano Theodore Roosevelt numa expedição pela Amazônia.',
      'Um estado brasileiro tem o nome dele.',
    ],
  },
  {
    id: 'w26-ichigo', category: 'anime', answer: 'Ichigo Kurosaki', aliases: ['ichigo', 'kurosaki'],
    clues: [
      'Enxerga espíritos desde criança.',
      'Tem cabelo laranja.',
      'Vira Shinigami substituto depois de receber os poderes da Rukia.',
      'A espada dele se chama Zangetsu.',
      'É o protagonista de Bleach.',
    ],
  },
  {
    id: 'w26-deku', category: 'anime', answer: 'Deku', aliases: ['izuku midoriya', 'izuku', 'midoriya'],
    clues: [
      'Nasceu sem poder num mundo em que quase todo mundo tem um.',
      'Tem cabelo verde e sardas.',
      'Sonha em entrar na U.A. e virar herói.',
      'Herdou o One For All do maior herói do Japão.',
      'É o protagonista de My Hero Academia.',
    ],
  },
];

// ---------------------------------------------------------------- Top 10

export const TOP10_R26: Top10List[] = [
  {
    id: 'r26-bola-ouro-2000s', category: 'futebol', title: 'Bola de Ouro de 2000 a 2009, em ordem',
    source: 'France Football, pela lista de vencedores da Bola de Ouro da Wikipédia',
    items: [
      it(1, 'Luís Figo', '2000', ['figo', 'luis figo']),
      it(2, 'Michael Owen', '2001', ['owen']),
      it(3, 'Ronaldo', '2002', ['ronaldo fenomeno', 'r9', 'ronaldo nazario']),
      it(4, 'Pavel Nedvěd', '2003', ['nedved', 'pavel nedved']),
      it(5, 'Andriy Shevchenko', '2004', ['shevchenko', 'chevchenko']),
      it(6, 'Ronaldinho', '2005', ['ronaldinho gaucho', 'r10']),
      it(7, 'Fabio Cannavaro', '2006', ['cannavaro']),
      it(8, 'Kaká', '2007', ['kaka']),
      it(9, 'Cristiano Ronaldo', '2008', ['cr7', 'cristiano']),
      it(10, 'Lionel Messi', '2009', ['messi']),
    ],
  },
  {
    id: 'r26-sedes-1930-1974', category: 'futebol', title: 'Sedes das Copas do Mundo de 1930 a 1974, em ordem',
    source: 'FIFA, pela lista de Copas do Mundo da Wikipédia',
    items: [
      it(1, 'Uruguai', '1930'), it(2, 'Itália', '1934', ['italia']), it(3, 'França', '1938', ['franca']), it(4, 'Brasil', '1950'),
      it(5, 'Suíça', '1954', ['suica']), it(6, 'Suécia', '1958', ['suecia']), it(7, 'Chile', '1962'), it(8, 'Inglaterra', '1966'),
      it(9, 'México', '1970', ['mexico']), it(10, 'Alemanha Ocidental', '1974', ['alemanha']),
    ],
  },
  {
    id: 'r26-participacoes-copa', category: 'futebol', title: 'Seleções com mais participações em Copas do Mundo (até a Copa de 2022)',
    source: 'FIFA, pelas participações por seleção da Wikipédia (Alemanha conta a Alemanha Ocidental)',
    items: [
      it(1, 'Brasil', '22 Copas, todas'), it(2, 'Alemanha', '20', ['alemanha ocidental']), it(3, 'Itália', '18', ['italia']), it(3, 'Argentina', '18'),
      it(5, 'México', '17', ['mexico']), it(6, 'Inglaterra', '16'), it(6, 'França', '16', ['franca']), it(6, 'Espanha', '16'),
      it(9, 'Bélgica', '14', ['belgica']), it(9, 'Uruguai', '14'),
    ],
  },
  {
    id: 'r26-artilheiros-1970-1990', category: 'futebol', title: 'Artilheiros das Copas de 1970 a 1990, em ordem',
    source: 'FIFA, pela Chuteira de Ouro de cada Copa (Wikipédia)',
    items: [
      it(1, 'Gerd Müller', '1970: 10 gols', ['gerd muller', 'muller']), it(2, 'Lato', '1974: 7 gols', ['grzegorz lato']),
      it(3, 'Mario Kempes', '1978: 6 gols', ['kempes']), it(4, 'Paolo Rossi', '1982: 6 gols', ['rossi']),
      it(5, 'Gary Lineker', '1986: 6 gols', ['lineker']), it(6, 'Salvatore Schillaci', '1990: 6 gols', ['schillaci', 'toto schillaci']),
    ],
  },
  {
    id: 'r26-f1-brasileiros', category: 'geral', title: 'Brasileiros que venceram GP na Fórmula 1, pela ordem da primeira vitória',
    source: 'FIA, pela lista de vencedores de GP da Fórmula 1 da Wikipédia',
    items: [
      it(1, 'Emerson Fittipaldi', 'EUA 1970', ['fittipaldi', 'emerson']),
      it(2, 'José Carlos Pace', 'Brasil 1975', ['pace', 'carlos pace', 'moco']),
      it(3, 'Nelson Piquet', 'EUA-Oeste 1980', ['piquet']),
      it(4, 'Ayrton Senna', 'Portugal 1985', ['senna']),
      it(5, 'Rubens Barrichello', 'Alemanha 2000', ['barrichello', 'rubinho']),
      it(6, 'Felipe Massa', 'Turquia 2006', ['massa']),
    ],
  },
  {
    id: 'r26-shrek', category: 'geral', title: 'Os filmes do Shrek, em ordem de lançamento (até 2025)',
    source: 'DreamWorks Animation, pela franquia Shrek da Wikipédia',
    items: [
      it(1, 'Shrek', '2001', ['shrek 1']), it(2, 'Shrek 2', '2004'), it(3, 'Shrek Terceiro', '2007', ['shrek 3', 'shrek o terceiro']),
      it(4, 'Shrek para Sempre', '2010', ['shrek 4', 'shrek forever']),
    ],
  },
  {
    id: 'r26-continentes-pop', category: 'geral', title: 'Continentes, do mais ao menos populoso (com as Américas separadas; ONU, 2024)',
    source: 'ONU, World Population Prospects 2024',
    items: [
      it(1, 'Ásia', '4,8 bilhões', ['asia']), it(2, 'África', '1,5 bilhão', ['africa']), it(3, 'Europa', '745 milhões'),
      it(4, 'América do Norte', 'com a América Central e o Caribe', ['america do norte']), it(5, 'América do Sul', '435 milhões', ['america do sul']),
      it(6, 'Oceania', '46 milhões'),
    ],
  },
  {
    id: 'r26-bilheterias-2024', category: 'geral', title: 'Maiores bilheterias da história do cinema (até o fim de 2024)',
    source: 'Box Office Mojo, pela lista de maiores bilheterias da Wikipédia',
    items: [
      it(1, 'Avatar', '2009'), it(2, 'Vingadores: Ultimato', '2019', ['ultimato', 'avengers endgame', 'vingadores ultimato']),
      it(3, 'Avatar: O Caminho da Água', '2022', ['avatar 2', 'o caminho da agua', 'avatar o caminho da agua']), it(4, 'Titanic', '1997'),
      it(5, 'Star Wars: O Despertar da Força', '2015', ['o despertar da forca', 'star wars 7', 'star wars o despertar da forca']),
      it(6, 'Vingadores: Guerra Infinita', '2018', ['guerra infinita', 'vingadores guerra infinita']),
      it(7, 'Homem-Aranha: Sem Volta para Casa', '2021', ['sem volta para casa', 'homem aranha sem volta para casa']),
      it(8, 'Divertida Mente 2', '2024', ['divertidamente 2']), it(9, 'Jurassic World', '2015', ['jurassic world o mundo dos dinossauros']),
      it(10, 'O Rei Leão (2019)', '2019', ['o rei leao', 'rei leao']),
    ],
  },
  {
    id: 'r26-argentina-2022', category: 'futebol', title: 'Os adversários da Argentina na Copa de 2022, em ordem',
    source: 'FIFA, pela campanha da Argentina na Copa de 2022 (Wikipédia)',
    items: [
      it(1, 'Arábia Saudita', '1 x 2, na estreia', ['arabia saudita', 'arabia']), it(2, 'México', '2 x 0', ['mexico']), it(3, 'Polônia', '2 x 0', ['polonia']),
      it(4, 'Austrália', 'oitavas: 2 x 1', ['australia']), it(5, 'Holanda', 'quartas: 2 x 2, pênaltis', ['paises baixos']),
      it(6, 'Croácia', 'semi: 3 x 0', ['croacia']), it(7, 'França', 'final: 3 x 3, pênaltis', ['franca']),
    ],
  },
  {
    id: 'r26-franca-2018', category: 'futebol', title: 'Os adversários da França na Copa de 2018, em ordem',
    source: 'FIFA, pela campanha da França na Copa de 2018 (Wikipédia)',
    items: [
      it(1, 'Austrália', '2 x 1, na estreia', ['australia']), it(2, 'Peru', '1 x 0'), it(3, 'Dinamarca', '0 x 0'),
      it(4, 'Argentina', 'oitavas: 4 x 3'), it(5, 'Uruguai', 'quartas: 2 x 0'), it(6, 'Bélgica', 'semi: 1 x 0', ['belgica']),
      it(7, 'Croácia', 'final: 4 x 2', ['croacia']),
    ],
  },
];

// ---------------------------------------------------------------- Caô (agora também fora do futebol)

export const CAO_R26: Array<{ id: string; q: string; a: string; aliases?: string[]; house: [string, string] }> = [
  // Futebol
  { id: 'r26-tite-nome', q: 'O nome de batismo do Tite é Adenor Leonardo ____.', a: 'Bachi', house: ['Bianchi', 'Bertolini'] },
  { id: 'r26-hulk-nome', q: 'O nome verdadeiro do atacante Hulk é Givanildo ____ de Souza.', a: 'Vieira', house: ['Pereira', 'Alves'] },
  { id: 'r26-cafu-nome', q: 'O nome do Cafu é Marcos Evangelista de ____.', a: 'Morais', aliases: ['Moraes'], house: ['Moura', 'Medeiros'] },
  { id: 'r26-didi-nome', q: 'O nome de batismo do Didi, bicampeão do mundo, é Waldyr ____.', a: 'Pereira', house: ['Moreira', 'Silveira'] },
  { id: 'r26-pele-arantes', q: 'O nome completo do Pelé é Edson ____ do Nascimento.', a: 'Arantes', house: ['Alves', 'Antunes'] },
  { id: 'r26-corinthians-operarios', q: 'O Corinthians foi fundado em 1910 por um grupo de ____ do Bom Retiro.', a: 'operários', aliases: ['operarios', 'trabalhadores'], house: ['estudantes de direito', 'imigrantes italianos'] },
  { id: 'r26-corinthians-nome', q: 'O nome "Corinthians" veio de um time ____ que excursionou pelo Brasil em 1910.', a: 'inglês', aliases: ['ingles', 'da Inglaterra'], house: ['grego', 'escocês'] },
  { id: 'r26-palestra', q: 'Até 1942, o Palmeiras se chamava Palestra ____.', a: 'Itália', aliases: ['Italia'], house: ['Roma', 'Paulista'] },
  { id: 'r26-po-arroz', q: 'O Fluminense é chamado de Pó de ____ por causa de um jogador que passava maquiagem no rosto, em 1914.', a: 'Arroz', house: ['Ouro', 'Giz'] },
  { id: 'r26-inter-povo', q: 'O Internacional tem o apelido de Clube do ____.', a: 'Povo', house: ['Coração', 'Sul'] },
  { id: 'r26-jorge-jesus', q: 'O primeiro técnico estrangeiro campeão brasileiro na era dos pontos corridos foi ____, em 2019.', a: 'Jorge Jesus', aliases: ['Jesus'], house: ['Abel Ferreira', 'Juan Pablo Vojvoda'] },
  { id: 'r26-maracana-nome', q: 'O Maracanã foi inaugurado em 1950 com o nome oficial de Estádio ____.', a: 'Municipal', aliases: ['Municipal do Rio de Janeiro'], house: ['Nacional', 'Getúlio Vargas'] },
  { id: 'r26-jules-1983', q: 'A taça Jules Rimet, que ficou de vez com o Brasil em 1970, foi ____ em 1983.', a: 'roubada', aliases: ['furtada'], house: ['devolvida à FIFA', 'leiloada em Londres'] },
  { id: 'r26-camisa-branca', q: 'Antes da camisa amarela, a Seleção jogava de ____, como no Maracanazo.', a: 'branco', aliases: ['branca', 'camisa branca'], house: ['azul', 'verde'] },
  { id: 'r26-schlee', q: 'A camisa amarela foi desenhada por Aldyr Schlee, que torcia para a seleção do ____.', a: 'Uruguai', house: ['Paraguai', 'Chile'] },
  { id: 'r26-hakan', q: 'O gol mais rápido da história das Copas, do turco Hakan Şükür em 2002, saiu com ____ segundos.', a: '11', aliases: ['onze', '10,8', '10.8'], house: ['7', '15'] },
  { id: 'r26-barbosa', q: 'O goleiro do Brasil no Maracanazo, em 1950, era o ____.', a: 'Barbosa', aliases: ['Moacir Barbosa'], house: ['Castilho', 'Gylmar'] },
  { id: 'r26-ceni-100', q: 'Rogério Ceni fez o 100º gol da carreira em 2011, de ____, contra o Corinthians.', a: 'falta', aliases: ['cobrança de falta'], house: ['pênalti', 'cabeça'] },
  { id: 'r26-romario-1000', q: 'O milésimo gol do Romário, em 2007, foi de ____, contra o Sport.', a: 'pênalti', aliases: ['penalti', 'penalty'], house: ['bicicleta', 'cabeça'] },
  { id: 'r26-ronaldinho-bernabeu', q: 'Em 2005, Ronaldinho fez dois golaços no Bernabéu e foi aplaudido de pé pela torcida do ____.', a: 'Real Madrid', aliases: ['Real'], house: ['Barcelona', 'Atlético de Madrid'] },
  // Fora do futebol
  { id: 'r26-vera-cruz', q: 'O primeiro nome que Cabral deu ao Brasil, em 1500, foi Ilha de ____.', a: 'Vera Cruz', house: ['Santa Cruz', 'São Vicente'] },
  { id: 'r26-hino-letra', q: 'A letra do Hino Nacional brasileiro é de Joaquim Osório ____.', a: 'Duque Estrada', house: ['Pereira da Silva', 'de Andrada'] },
  { id: 'r26-eiffel-ano', q: 'A Torre Eiffel foi construída para a Exposição Universal de ____.', a: '1889', house: ['1900', '1856'] },
  { id: 'r26-cristo-ano', q: 'O Cristo Redentor foi inaugurado em ____.', a: '1931', house: ['1922', '1950'] },
  { id: 'r26-coca', q: 'A Coca-Cola foi inventada nos Estados Unidos por um ____.', a: 'farmacêutico', aliases: ['farmaceutico', 'boticário'], house: ['dentista', 'padeiro'] },
  { id: 'r26-emilia', q: 'Monteiro Lobato criou a boneca de pano falante chamada ____.', a: 'Emília', aliases: ['Emilia'], house: ['Narizinho', 'Tia Nastácia'] },
  { id: 'r26-pequeno-principe', q: '"O Pequeno Príncipe" foi escrito por Antoine de ____.', a: 'Saint-Exupéry', aliases: ['Saint Exupery', 'Saint-Exupery'], house: ['La Fontaine', 'Saint-Germain'] },
  { id: 'r26-mortimer', q: 'O Mickey ia se chamar ____ Mouse, mas a mulher de Walt Disney não gostou.', a: 'Mortimer', house: ['Marvin', 'Morris'] },
  { id: 'r26-pikachu-tipo', q: 'O Pikachu é um Pokémon do tipo ____.', a: 'elétrico', aliases: ['eletrico', 'elétrico'], house: ['fogo', 'normal'] },
  { id: 'r26-mario-nome', q: 'O nome do Mario, da Nintendo, veio do dono do ____ que a empresa alugava nos Estados Unidos.', a: 'galpão', aliases: ['galpao', 'armazém', 'depósito'], house: ['restaurante', 'fliperama'] },
  { id: 'r26-14bis-paris', q: 'Santos Dumont voou com o 14-Bis em 1906, na cidade de ____.', a: 'Paris', house: ['Rio de Janeiro', 'Londres'] },
  { id: 'r26-big-ben', q: 'Big Ben é o nome do ____ da torre do Parlamento de Londres.', a: 'sino', aliases: ['grande sino'], house: ['relógio', 'arquiteto da torre'] },
  { id: 'r26-liberdade', q: 'A Estátua da Liberdade foi um presente da ____ para os Estados Unidos.', a: 'França', aliases: ['Franca'], house: ['Inglaterra', 'Itália'] },
  { id: 'r26-neblina', q: 'O ponto mais alto do Brasil é o Pico da ____.', a: 'Neblina', house: ['Bandeira', 'Agulhas Negras'] },
  { id: 'r26-abolicao', q: 'O Brasil aboliu a escravidão em ____, o último país das Américas a fazer isso.', a: '1888', house: ['1850', '1871'] },
  { id: 'r26-chiclete', q: 'O chiclete se popularizou com a seiva de uma árvore chamada ____.', a: 'sapotizeiro', aliases: ['sapoti', 'chicle', 'sapota'], house: ['seringueira', 'pau-brasil'] },
  { id: 'r26-patinhas', q: 'O Tio Patinhas é tio do ____.', a: 'Pato Donald', aliases: ['Donald'], house: ['Pateta', 'Zé Carioca'] },
  { id: 'r26-cebolinha', q: 'O Cebolinha troca o R pela letra ____.', a: 'L', house: ['V', 'D'] },
  { id: 'r26-gotham', q: 'O Batman protege a cidade de ____.', a: 'Gotham', aliases: ['Gotham City'], house: ['Metrópolis', 'Star City'] },
  { id: 'r26-camberra', q: 'A capital da Austrália é ____.', a: 'Camberra', aliases: ['Canberra'], house: ['Sydney', 'Melbourne'] },
  { id: 'r26-everest-china', q: 'O Monte Everest fica na fronteira entre o Nepal e a ____.', a: 'China', aliases: ['Tibete'], house: ['Índia', 'Mongólia'] },
];

// ---------------------------------------------------------------- Anagrama e Impostor: nomes a mais

/** Anagrama (e o Impostor, que herda os temas): nomes a mais por tema. Os repetidos são ignorados. */
export const ANAGRAM_R26: Record<string, string> = {
  'clube brasileiro': 'Náutico|nautico, Santa Cruz, Paysandu, Remo, Avaí|avai, Figueirense, Criciúma|criciuma, Cuiabá|cuiaba, Mirassol, América Mineiro|america mg, Novorizontino, Operário|operario',
  'clube do exterior': 'Benfica, Porto, Ajax, Celtic, Napoli, Lazio, Sevilla, Valencia, Boca Juniors|boca, River Plate|river, Peñarol|penarol, Nacional',
  'craque do mundo': 'Lewandowski, Modric|modrić, Salah, Benzema, Griezmann, Kane|harry kane, De Bruyne, Neuer, Courtois, Van Dijk',
  capital: 'Ottawa, Ancara, Rabat, Nairóbi|nairobi, Hanói|hanoi, Camberra|canberra, Berna, Oslo, Helsinque, Varsóvia|varsovia, Dublin, Atenas',
  animal: 'Ornitorrinco, Tamanduá|tamandua, Capivara, Jacaré|jacare, Suricato, Pinguim, Flamingo, Guaxinim, Lontra, Preguiça|preguica, Camaleão|camaleao, Tucano',
  'fruta ou comida': 'Pitanga, Jabuticaba, Carambola, Lasanha, Estrogonofe|strogonoff, Tapioca, Pamonha, Brigadeiro, Coxinha, Feijoada',
  'profissão': 'Astronauta, Bombeiro, Veterinário|veterinario, Eletricista, Carpinteiro, Jornalista, Arquiteto, Farmacêutico|farmaceutico',
  filme: 'Gladiador, Tubarão|tubarao, Coringa, Barbie, Oppenheimer, Interestelar, Ratatouille, Frozen',
  'figura histórica': 'Rondon, Dom João|dom joao, Anita Garibaldi, Pedro Álvares Cabral|cabral',
  'personagem de anime': 'Deku, Bakugo, Rukia, Yusuke, Kurama, Hiei, Gon, Killua, Light, Ryuk',
};

/** Impostor: nomes a mais nos temas dele. Os repetidos são ignorados. */
export const IMPOSTOR_R26: Record<string, string> = {
  goleiro: 'Taffarel, Dida, Marcos|sao marcos, Júlio César|julio cesar, Alisson, Ederson, Cássio|cassio, Fábio|fabio, Weverton, Courtois, Neuer, Buffon, Casillas, Oblak, Dibu Martínez|dibu',
  'craque argentino': 'Batistuta, Riquelme, Tévez|tevez, Agüero|aguero, Di María|di maria, Mascherano, Crespo, Zanetti, Simeone, Julián Álvarez|julian alvarez, Enzo Fernández|enzo, Lautaro',
  'personagem de desenho': 'Zé Carioca|ze carioca, Tio Patinhas, Margarida, Pluto, Tom, Jerry, Dexter, Bob Esponja, Lula Molusco, Sr. Siriguejo|siriguejo, Plankton, Finn, Jake, Pinky, Cérebro|cerebro, Coragem',
  'herói ou vilão': 'Coringa, Arlequina, Thanos, Loki, Pantera Negra, Doutor Estranho, Mulher-Maravilha, Aquaman, Flash, Lanterna Verde, Venom, Duende Verde, Magneto, Wolverine, Deadpool',
  'série': 'Friends, Breaking Bad, Stranger Things, Round 6, La Casa de Papel, Game of Thrones, The Office, Dark, Narcos, Wandinha',
  'personagem de filme': 'Shrek, Burro, Fiona, Gato de Botas, Woody, Buzz Lightyear|buzz, Darth Vader, Yoda, Jack Sparrow, Indiana Jones, Rocky, Forrest Gump',
  'cantor internacional': 'Bruno Mars, Ed Sheeran, Rihanna, Beyoncé|beyonce, Shakira, Adele, Lady Gaga, Justin Bieber, Dua Lipa, The Weeknd, Bad Bunny, Billie Eilish',
  'banda internacional': 'Coldplay, Queen, Beatles, Rolling Stones, Nirvana, Metallica, Guns N Roses, Linkin Park, Imagine Dragons, Maroon 5, AC DC|acdc, Red Hot Chili Peppers|red hot',
  'atleta brasileiro': 'Rebeca Andrade, Gustavo Kuerten|guga, Ayrton Senna|senna, Oscar Schmidt|oscar, Hortência|hortencia, Isaquias Queiroz|isaquias, Gabriel Medina|medina, Rayssa Leal|rayssa, Bia Haddad, Popó|popo',
  'ponto turístico': 'Cristo Redentor, Pão de Açúcar|pao de acucar, Cataratas do Iguaçu, Lençóis Maranhenses, Fernando de Noronha, Pelourinho, Torre Eiffel, Coliseu, Machu Picchu, Muralha da China, Taj Mahal, Estátua da Liberdade',
  bebida: 'Caipirinha, Guaraná|guarana, Chimarrão|chimarrao, Tereré|terere, Café|cafe, Água de coco, Caldo de cana, Mate, Vinho, Cerveja',
  videogame: 'Minecraft, Fortnite, Free Fire, GTA, Tetris, Pac-Man, Sonic, Zelda, Street Fighter, Mortal Kombat, The Sims, Roblox',
  'objeto da casa': 'Geladeira, Fogão, Micro-ondas|microondas, Liquidificador, Ventilador, Sofá|sofa, Travesseiro, Espelho, Controle remoto, Vassoura',
  'comida brasileira': 'Feijoada, Acarajé|acaraje, Moqueca, Pão de queijo, Coxinha, Brigadeiro, Tapioca, Baião de dois, Vatapá|vatapa, Tacacá|tacaca, Arroz carreteiro, Galinhada',
  'técnico': 'Dorival Júnior|dorival, Fernando Diniz|diniz, Vanderlei Luxemburgo|luxemburgo, Hansi Flick|flick, Antonio Conte|conte, Thomas Tuchel|tuchel, Pochettino, Abel Braga, Paulo Autuori|autuori',
  'apresentador de TV': 'Tadeu Schmidt, Patrícia Abravanel, Adriane Galisteu|galisteu, Zeca Camargo, Maísa|maisa',
  comediante: 'Bruno Mazzeo, Agildo Ribeiro, Nany People, Dani Calabresa, Tirullipa, Charlie Chaplin|chaplin, Jim Carrey, Eddie Murphy, Adam Sandler, Rowan Atkinson|mr bean',
  'meio de transporte': 'Jangada, Carro, Charrete, Iate, Van, Dirigível|dirigivel, Asa-delta|asa delta, Veleiro, VLT, Monotrilho',
  'parte do corpo': 'Cabeça|cabeca, Braço|braco, Perna, Mão|mao, Pé|pe, Boca, Olho, Costas, Cílio|cilio, Coxa, Canela, Quadril, Nuca, Axila, Lábio|labio',
  'app ou rede social': 'Nubank, Mercado Livre, OLX, Reddit, Skype, PicPay, Airbnb, Shein, Deezer',
  'atleta do mundo': 'Jannik Sinner|sinner, Kevin Durant, Eliud Kipchoge|kipchoge, Maria Sharapova|sharapova, Andre Agassi|agassi, Pete Sampras|sampras',
  'instrumento musical': 'Baixo, Viola, Violoncelo, Bandolim, Órgão|orgao, Oboé|oboe, Fagote, Castanhola',
  'roupa ou acessório': 'Calça|calca, Casaco, Gorro, Sandália|sandalia, Bota, Blusa, Regata, Macacão|macacao, Capa de chuva, Tiara, Suspensório|suspensorio',
  'brincadeira ou brinquedo': 'Elástico|elastico, Cabra-cega|cabra cega, Telefone sem fio, Carrinho, Jogo da velha, Forca, Mímica|mimica, Bafo, Corrida de saco, Cama de gato, Escravos de Jó|escravos de jo, Ciranda, Morto-vivo|morto vivo, Tazo, Pogobol, Tamagotchi',
  'gíria do futebol': 'Chapéu|chapeu, Caneta, Lençol|lencol, Gol de placa, Pombo sem asa, Paradinha, Olé|ole, Peixinho, Trivela, Letra, Rabona, Elástico|elastico, Pedalada, Cavadinha, Firula, Bico, Balão|balao, Bater roupa, Muralha',
  'festa ou data': 'Finados, Corpus Christi, Sexta-feira Santa|sexta feira santa, Dia de Reis, Ano-Novo Chinês|ano novo chines, Quarta-feira de Cinzas|quarta feira de cinzas, Festa do Peão|festa do peao, Micareta, Lavagem do Bonfim',
  'narrador e comentarista': 'Rômulo Mendonça|romulo mendonca, Júnior|junior, Roger Flores|roger, Renata Silveira, Tino Marcos, Edmundo, Luiz Carlos Júnior, Gustavo Villani|villani, José Carlos Araújo|garotinho',
  'lance do futebol': 'Lateral, Tiro de meta, Falta, Drible, Cartão amarelo|cartao amarelo, Cobrança de falta|cobranca de falta, Tabela, Cruzamento, Contra-ataque|contra ataque, Assistência|assistencia, Rabona, Lançamento|lancamento, Desarme, Rebote, Toque de mão|toque de mao, Bola na trave, Recuo, Bola dividida',
  'estádio': 'Arena Fonte Nova|fonte nova, Mangueirão|mangueirao, Brinco de Ouro, Canindé|caninde, Arena das Dunas, Ressacada',
};

// ---------------------------------------------------------------- Stop: categorias novas

const split = (s: string) => s.split(',').map((w) => w.trim()).filter(Boolean);

export const STOP_DOCES = split(`
açaí, alfajor, ambrosia, arroz-doce, baba de moça, banana caramelada, bananada, beijinho, bem-casado, bolo, bombom, brigadeiro,
brownie, cajuzinho, canjica, cocada, churros, cheesecake, chocolate, cupcake, cuscuz doce, doce de leite, donut, éclair, fondue,
goiabada, gelatina, geleia, gelado, manjar, mousse, maria-mole, merengue, marshmallow, mil-folhas, nega maluca, olho de sogra,
pamonha, pão de mel, paçoca, pavê, pé de moleque, petit gâteau, pudim, quindim, rapadura, romeu e julieta, sagu, sonho, sorvete,
suspiro, tapioca doce, torta de limão, tiramisu, trufa, waffle, brigadeirão, banoffee, bolo de rolo, cartola, cuca, creme brulée,
algodão-doce, bala, broa, biscoito, panqueca, pirulito, palha italiana, torta alemã, taça da felicidade,
romeu-e-julieta, verrine, vaca preta, ninho trufado, nhá benta, flan, fios de ovos, figo em calda, doce de abóbora,
ganache, gelato, delícia de abacaxi, rocambole, sundae, tortinha, sequilho, brioche, brevidade, bolo de cenoura, mungunzá, merengada,
`);

export const STOP_PLANTAS = split(`
azaleia, amor-perfeito, antúrio, alecrim, arruda, babosa, begônia, bromélia, bambu, boldo, cacto, camomila, cravo, crisântemo,
coqueiro, copo-de-leite, dália, dente-de-leão, espada-de-são-jorge, erva-doce, eucalipto, girassol, gérbera, gardênia, gengibre,
hortelã, hibisco, hera, ipê, íris, jasmim, jacarandá, lavanda, lírio, lótus, louro, mandacaru, manjericão, margarida, maria-sem-vergonha,
orquídea, oliveira, palmeira, papoula, pau-brasil, pinheiro, primavera, rosa, samambaia, sálvia, salgueiro, tulipa, trevo,
violeta, vitória-régia, bonsai, buganvília, cidreira, comigo-ninguém-pode, cerejeira, carvalho, figueira, flor de lótus,
goiabeira, mangueira, guaco, gramínea, magnólia, mimosa, narciso, araucária, cedro, peroba, seringueira, sequoia, suculenta,
tomilho, tamareira, trepadeira, vinca, verbena, vassourinha, alfazema, rosa-do-deserto, dama-da-noite, flor-de-maio, lírio-da-paz,
`);

export const STOP_AVES = split(`
águia, andorinha, arara, avestruz, anu, azulão, bem-te-vi, beija-flor, bicudo, biguá, canário, cardeal, carcará, cegonha, coruja,
corvo, curió, cisne, codorna, ema, emu, falcão, faisão, flamingo, gaivota, galinha, galo, ganso, garça, gavião, gralha, harpia,
jacu, jandaia, joão-de-barro, juriti, kiwi, maritaca, marreco, melro, mutum, maracanã, papagaio, pardal, pato, pavão, peru, pelicano,
periquito, pica-pau, pinguim, pombo, quero-quero, rouxinol, sabiá, saracura, seriema, sanhaço, tucano, tico-tico, tuiuiú, urubu,
urutau, uirapuru, beija-flor-tesoura, araponga, atobá, albatroz, abutre, avoante, bacurau, colibri, calopsita, condor, chupim,
galinha-d'angola, guará, gaturamo, garibaldi, inhambu, lavadeira, martim-pescador, macuco, maçarico, noivinha, perdiz, pintassilgo,
socó, siriema, sabiá-laranjeira, tesourinha, tiziu, trinca-ferro, tangará, tiê-sangue, vira-bosta, verdilhão, cuco, cacatua,
`);

export const STOP_EXTRA_ARGENTINOS = split(`
Messi, Maradona, Batistuta, Riquelme, Tévez, Agüero, Di María, Mascherano, Crespo, Zanetti, Simeone, Kempes, Passarella,
Ardiles, Caniggia, Verón, Aimar, Saviola, Higuaín, Lavezzi, Otamendi, Dybala, Lautaro, Julián Álvarez, Enzo Fernández,
Mac Allister, De Paul, Dibu Martínez, Paredes, Romero, Tagliafico, Acuña, Molina, Montiel, Pezzella, Gago, Cambiasso, Samuel,
Ayala, Sorín, Ortega, Gallardo, Palermo, Burdisso, Heinze, Garay, Rojo, Biglia, Banega, Pastore, Icardi, Garnacho, Almada,
Echeverri, Mastantuono, Lo Celso, Correa, Di Stéfano, Sívori, Bochini, Labruna, Pedernera, Fillol, Goycochea,
`);

export const STOP_EXTRA_GRINGOS = split(`
Arrascaeta, Varela, Pulgar, De la Cruz, Lugano, Loco Abreu, Dario Conca, Conca, D'Alessandro, Guerrero, Valdivia, Montillo,
Gamarra, Petković, Pet, Gustavo Gómez, Piquerez, Flaco López, Calleri, Benítez, Sornoza, Cano, Arias, Galoppo, Ángel Romero,
Yeferson Soteldo, Soteldo, Zaracho, Alan Franco, Battaglia, Kannemann, Suárez, Payet, Cuéllar, Lucas Pratto, Pratto,
Rodrigo Garro, Garro, Villasanti, Rafael Borré, Borré, Matías Viña, Viña, Eduardo Vargas, Lucho González, Nicolás de la Cruz,
`);

/** Completa a categoria "Herói ou vilão" do Stop: 6+ nomes em B, C, D, M e S. */
export const STOP_EXTRA_HEROIS = split(`
  Bane, Blade, Besouro Azul, Bizarro, Charada, Cyborg, Caveira Vermelha, Colossus,
  Demolidor, Darth Vader, Doutor Octopus, Duas-Caras, Mística, Mercúrio, Mandarim, Morbius,
  Supergirl, Shazam, Senhor Fantástico, Surfista Prateado, Sinestro, Gamora, Galactus, Gambit
`);
