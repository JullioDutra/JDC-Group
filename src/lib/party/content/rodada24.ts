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
 * Rodada 24 (07/12/2026): lote sem futebol (plano 45.7). Ciência, geografia,
 * língua, cinema, música, desenhos, história e anime.
 * Só fatos estáveis: nada que dependa de um campeonato ou de uma eleição de
 * 2026. As listas fechadas valem como estão desde antes de 2025.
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

export const RELAMPAGO_R24: Card[] = [
  // Corpo e ciência
  c('r24-estribo', 'geral', 'Qual é o menor osso do corpo humano, que fica dentro do ouvido?', 'Estribo'),
  c('r24-figado', 'geral', 'Qual é o maior órgão interno do corpo humano?', 'Fígado', ['figado']),
  c('r24-doador-universal', 'geral', 'Qual tipo de sangue é chamado de doador universal?', 'O negativo', ['tipo o negativo', 'o neg']),
  c('r24-fotossintese', 'geral', 'Que gás as plantas tiram do ar para fazer a fotossíntese?', 'Gás carbônico', ['gas carbonico', 'dioxido de carbono', 'co2']),
  c('r24-sodio', 'geral', 'Qual elemento químico tem o símbolo Na?', 'Sódio', ['sodio']),
  c('r24-tita', 'geral', 'Qual é a maior lua de Saturno?', 'Titã', ['tita', 'titan']),
  c('r24-proxima-centauri', 'geral', 'Qual é a estrela mais próxima do Sol?', 'Proxima Centauri', ['proxima', 'proxima do centauro', 'alfa centauri c']),
  c('r24-elefante', 'geral', 'Qual é o maior animal terrestre do mundo?', 'Elefante-africano', ['elefante', 'elefante africano', 'elefante-africano-da-savana']),
  c('r24-pomba', 'geral', 'Que ave branca é o símbolo da paz?', 'Pomba', ['pomba branca', 'pombo']),
  // Geografia
  c('r24-nairobi', 'geral', 'Qual é a capital do Quênia?', 'Nairóbi', ['nairobi']),
  c('r24-berna', 'geral', 'Qual é a capital da Suíça?', 'Berna', ['bern']),
  c('r24-hanoi', 'geral', 'Qual é a capital do Vietnã?', 'Hanói', ['hanoi']),
  c('r24-la-paz', 'geral', 'Qual cidade boliviana é a sede do governo e a capital mais alta do mundo?', 'La Paz'),
  c('r24-curitiba', 'geral', 'Qual é a capital do Paraná?', 'Curitiba'),
  c('r24-macapa', 'geral', 'Qual é a capital do Amapá?', 'Macapá', ['macapa']),
  c('r24-boa-vista', 'geral', 'Qual é a capital de Roraima?', 'Boa Vista'),
  c('r24-noronha', 'geral', 'A que estado pertence o arquipélago de Fernando de Noronha?', 'Pernambuco', ['pe']),
  c('r24-jalapao', 'geral', 'Em que estado fica o Jalapão, com dunas e fervedouros?', 'Tocantins', ['to']),
  c('r24-volga', 'geral', 'Qual é o rio mais longo da Europa?', 'Volga', ['rio volga']),
  c('r24-argelia', 'geral', 'Qual é o maior país da África em área?', 'Argélia', ['argelia']),
  c('r24-nigeria', 'geral', 'Qual é o país mais populoso da África?', 'Nigéria', ['nigeria']),
  c('r24-petra', 'geral', 'Em que país fica Petra, a cidade esculpida na rocha?', 'Jordânia', ['jordania']),
  c('r24-angkor', 'geral', 'Em que país fica o templo de Angkor Wat?', 'Camboja'),
  c('r24-mandarim', 'geral', 'Qual é a língua com mais falantes nativos no mundo?', 'Mandarim', ['chines', 'chines mandarim']),
  c('r24-franco-suico', 'geral', 'Qual é a moeda oficial da Suíça?', 'Franco suíço', ['franco', 'franco suico']),
  c('r24-rupia', 'geral', 'Qual é a moeda da Índia?', 'Rúpia', ['rupia', 'rupia indiana']),
  // Livros e arte
  c('r24-cortico', 'geral', 'Quem escreveu "O Cortiço"?', 'Aluísio Azevedo', ['aluisio azevedo', 'aluisio']),
  c('r24-vidas-secas', 'geral', 'Quem escreveu "Vidas Secas"?', 'Graciliano Ramos', ['graciliano']),
  c('r24-orwell', 'geral', 'Quem escreveu "1984" e "A Revolução dos Bichos"?', 'George Orwell', ['orwell']),
  c('r24-garcia-marquez', 'geral', 'Quem escreveu "Cem Anos de Solidão"?', 'Gabriel García Márquez', ['garcia marquez', 'gabriel garcia marquez', 'gabo']),
  c('r24-alquimista', 'geral', 'Quem escreveu "O Alquimista"?', 'Paulo Coelho', ['coelho']),
  c('r24-hora-estrela', 'geral', 'Quem escreveu "A Hora da Estrela"?', 'Clarice Lispector', ['clarice', 'lispector']),
  c('r24-jorge-amado', 'geral', 'Quem escreveu "Capitães da Areia" e "Gabriela, Cravo e Canela"?', 'Jorge Amado'),
  c('r24-conan-doyle', 'geral', 'Que escritor criou o detetive Sherlock Holmes?', 'Arthur Conan Doyle', ['conan doyle', 'doyle']),
  c('r24-capela-sistina', 'geral', 'Quem pintou o teto da Capela Sistina?', 'Michelangelo', ['michelangelo buonarroti', 'miguel angelo']),
  c('r24-guernica', 'geral', 'Quem pintou "Guernica"?', 'Pablo Picasso', ['picasso']),
  c('r24-o-grito', 'geral', 'Quem pintou "O Grito"?', 'Edvard Munch', ['munch']),
  c('r24-retirantes', 'geral', 'Que pintor brasileiro fez o quadro "Retirantes", de 1944?', 'Candido Portinari', ['portinari', 'cândido portinari']),
  // Música e cinema
  c('r24-rei-baiao', 'geral', 'Quem é chamado de Rei do Baião?', 'Luiz Gonzaga', ['gonzagao']),
  c('r24-elis', 'geral', 'Que cantora gravou "Como Nossos Pais" e um disco inteiro com Tom Jobim, em 1974?', 'Elis Regina', ['elis']),
  c('r24-rei-rock', 'geral', 'Que cantor é chamado de Rei do Rock?', 'Elvis Presley', ['elvis']),
  c('r24-flauta-magica', 'geral', 'Que compositor austríaco escreveu a ópera "A Flauta Mágica"?', 'Mozart', ['wolfgang amadeus mozart']),
  c('r24-spielberg', 'geral', 'Que diretor fez "Tubarão", "E.T." e "Jurassic Park"?', 'Steven Spielberg', ['spielberg']),
  c('r24-titanic-cameron', 'geral', 'Que filme de James Cameron ganhou 11 Oscars?', 'Titanic'),
  c('r24-woody', 'geral', 'Qual é o nome do caubói de "Toy Story"?', 'Woody', ['xerife woody']),
  c('r24-marlin', 'geral', 'Como se chama o pai do Nemo, em "Procurando Nemo"?', 'Marlin'),
  c('r24-simba', 'geral', 'Como se chama o filho de Mufasa, em "O Rei Leão"?', 'Simba'),
  c('r24-snoopy', 'geral', 'Como se chama o cachorro do Charlie Brown?', 'Snoopy'),
  c('r24-cascao', 'geral', 'Que personagem da Turma da Mônica morre de medo de água?', 'Cascão', ['cascao']),
  c('r24-gargamel', 'geral', 'Como se chama o bruxo que vive atrás dos Smurfs?', 'Gargamel'),
  // História do Brasil e do mundo
  c('r24-sarney', 'historia', 'Quem tomou posse como presidente em 1985, no lugar de Tancredo Neves?', 'José Sarney', ['sarney', 'jose sarney']),
  c('r24-prudente', 'historia', 'Quem foi o primeiro presidente civil do Brasil, eleito em 1894?', 'Prudente de Morais', ['prudente']),
  c('r24-dom-joao', 'historia', 'Que príncipe regente trouxe a corte portuguesa para o Brasil em 1808?', 'Dom João VI', ['joao vi', 'd joao vi', 'dom joao', 'dom joao vi']),
  c('r24-joao-candido', 'historia', 'Que marinheiro liderou a Revolta da Chibata, em 1910?', 'João Cândido', ['joao candido', 'almirante negro']),
  c('r24-inconfidencia', 'historia', 'Que movimento de 1789, em Minas Gerais, tinha Tiradentes entre os líderes?', 'Inconfidência Mineira', ['inconfidencia mineira', 'inconfidencia', 'conjuracao mineira']),
  c('r24-magalhaes', 'historia', 'Que navegador português comandou a primeira viagem de volta ao mundo (e morreu no caminho)?', 'Fernão de Magalhães', ['magalhaes', 'fernao de magalhaes']),
  c('r24-cleopatra', 'historia', 'Que rainha do Egito se aliou a Júlio César e depois a Marco Antônio?', 'Cleópatra', ['cleopatra']),
  c('r24-beagle', 'historia', 'Como se chamava o navio em que Darwin deu a volta ao mundo?', 'Beagle', ['hms beagle']),
  // Língua portuguesa
  c('r24-cidadaos', 'geral', 'Qual é o plural de "cidadão"?', 'Cidadãos', ['cidadaos']),
  c('r24-paes', 'geral', 'Qual é o plural de "pão"?', 'Pães', ['paes']),
  c('r24-palindromo', 'geral', 'Como se chama a palavra que se lê igual de trás para frente, como "arara"?', 'Palíndromo', ['palindromo']),
  // Tecnologia e esporte
  c('r24-bill-gates', 'geral', 'Quem fundou a Microsoft com Paul Allen, em 1975?', 'Bill Gates', ['gates']),
  c('r24-www', 'geral', 'O que quer dizer a sigla "www" dos endereços da internet?', 'World Wide Web'),
  c('r24-tour', 'geral', 'Qual esporte disputa a Volta da França (Tour de France)?', 'Ciclismo'),
  c('r24-aneis-olimpicos', 'geral', 'Quantos anéis tem o símbolo dos Jogos Olímpicos?', '5', ['cinco']),
  c('r24-atenas-1896', 'historia', 'Que cidade recebeu os primeiros Jogos Olímpicos da era moderna, em 1896?', 'Atenas'),
  // Anime
  c('r24-ace', 'anime', 'Em One Piece, qual é o nome do irmão de Luffy que comeu a fruta do fogo?', 'Ace', ['portgas d ace', 'portgas']),
  c('r24-itachi', 'anime', 'Em Naruto, como se chama o irmão mais velho de Sasuke?', 'Itachi', ['itachi uchiha']),
  c('r24-charizard', 'anime', 'Qual Pokémon é a evolução final do Charmander?', 'Charizard'),
  c('r24-tanjiro', 'anime', 'Em Demon Slayer, como se chama o protagonista que carrega a irmã numa caixa?', 'Tanjiro', ['tanjiro kamado', 'tanjirou']),
  c('r24-kakarotto', 'anime', 'Qual é o nome saiyajin do Goku?', 'Kakarotto', ['kakaroto', 'kakarot']),
];

// ---------------------------------------------------------------- Fato ou Fake

export const FACTS_R24: FactCard[] = [
  // Bichos
  f('ff24-baleia-coracao', 'geral', true, 'O coração da baleia-azul pesa mais de 150 quilos.', 'Pesa perto de 180 kg: é o coração mais pesado do reino animal.'),
  f('ff24-polvo-azul', 'geral', true, 'O sangue do polvo é azul.', 'Ele usa a hemocianina, que tem cobre, para levar oxigênio. Por isso o sangue fica azulado.'),
  f('ff24-touro-vermelho', 'geral', false, 'O touro fica furioso por causa da cor vermelha.', 'Touros quase não distinguem o vermelho. O que irrita é o movimento da capa.'),
  f('ff24-beija-flor-menor', 'geral', false, 'A menor ave do mundo é um beija-flor brasileiro.', 'O menor é o beija-flor-abelha, de Cuba, com uns 5 cm.'),
  f('ff24-beija-flor-tras', 'geral', true, 'O beija-flor consegue voar para trás.', 'É uma das poucas aves que fazem isso, graças ao jeito como gira as asas.'),
  f('ff24-tubarao-arvore', 'geral', true, 'Os tubarões existem há mais tempo que as árvores.', 'Os tubarões surgiram há mais de 400 milhões de anos; as primeiras árvores, cerca de 385 milhões.'),
  f('ff24-flamingo', 'geral', true, 'O flamingo é cor-de-rosa por causa do que come.', 'Os pigmentos das algas e camarõezinhos da dieta dão a cor. Sem eles, a ave desbota.'),
  f('ff24-preguica', 'geral', true, 'A preguiça pode levar semanas para digerir uma refeição.', 'O metabolismo dela é lentíssimo: a digestão pode levar até um mês.'),
  f('ff24-gato-pe', 'geral', false, 'O gato sempre cai de pé e nunca se machuca na queda.', 'O reflexo ajuda, mas gatos se machucam, sim, principalmente em quedas de prédios.'),
  f('ff24-cavalo-marinho', 'geral', true, 'No cavalo-marinho, é o macho que fica "grávido".', 'A fêmea põe os ovos numa bolsa do macho, que carrega os filhotes até nascerem.'),
  f('ff24-porco-espinho', 'geral', false, 'O porco-espinho atira os espinhos no inimigo.', 'Ele não atira nada: os espinhos se soltam quando encostam no atacante.'),
  f('ff24-avestruz-olho', 'geral', true, 'O olho do avestruz é maior que o cérebro dele.', 'Cada olho tem uns 5 cm, maior que o cérebro da ave.'),
  // Corpo
  f('ff24-bebe-ossos', 'geral', true, 'O bebê tem mais ossos que o adulto.', 'Nasce com cerca de 300 peças; muitas se juntam com o tempo, até ficarem 206.'),
  f('ff24-ler-escuro', 'geral', false, 'Ler no escuro estraga a vista para sempre.', 'Cansa os olhos, mas não causa dano permanente.'),
  f('ff24-estalar-dedos', 'geral', false, 'Estalar os dedos causa artrite.', 'Os estudos não acharam ligação. O estalo é só gás saindo do líquido da articulação.'),
  f('ff24-nadar-comer', 'geral', false, 'Nadar logo depois de comer dá congestão e faz a pessoa se afogar.', 'Não há registro de afogamento por nadar de barriga cheia; no máximo dá desconforto.'),
  f('ff24-figado', 'geral', true, 'O fígado consegue crescer de novo depois de perder um pedaço.', 'É o órgão com maior poder de regeneração; por isso existe transplante com parte do fígado de um doador vivo.'),
  // Espaço
  f('ff24-venus-dia', 'geral', true, 'Em Vênus, um dia é mais longo que um ano.', 'Vênus leva 243 dias terrestres para girar em torno de si e 225 para dar a volta no Sol.'),
  f('ff24-sol-pequeno', 'geral', false, 'O Sol é menor que a maioria das estrelas da Via Láctea.', 'A maioria das estrelas são anãs vermelhas, menores que o Sol.'),
  f('ff24-lado-escuro', 'geral', false, 'O lado da Lua que não vemos vive no escuro.', 'Ele recebe tanta luz do Sol quanto o outro. Só não aparece para nós.'),
  f('ff24-pegadas-lua', 'geral', true, 'As pegadas dos astronautas na Lua podem durar milhões de anos.', 'Lá não tem vento nem chuva para apagar as marcas.'),
  f('ff24-espaco-explodir', 'geral', false, 'Sem traje, no espaço, o corpo humano explode na hora.', 'Não explode: a pessoa desmaia em uns 15 segundos por falta de oxigênio.'),
  f('ff24-olympus-mons', 'geral', true, 'O maior vulcão conhecido do Sistema Solar fica em Marte.', 'É o Monte Olimpo, com mais de 20 km de altura.'),
  f('ff24-mancha-jupiter', 'geral', true, 'Júpiter tem uma tempestade maior que a Terra, acompanhada há mais de 150 anos.', 'É a Grande Mancha Vermelha, observada sem parar pelos astrônomos desde o século 19.'),
  f('ff24-estacoes', 'geral', false, 'É verão quando a Terra está mais perto do Sol.', 'As estações vêm da inclinação da Terra. Tanto que é verão num hemisfério e inverno no outro ao mesmo tempo.'),
  // História
  f('ff24-colombo-asia', 'historia', false, 'Colombo morreu sabendo que tinha chegado a um continente novo.', 'Ele morreu achando que tinha chegado à Ásia.'),
  f('ff24-gladiadores', 'historia', false, 'As lutas de gladiadores sempre terminavam com a morte de um deles.', 'Gladiador custava caro para treinar; a maioria das lutas acabava sem morte.'),
  f('ff24-edison', 'historia', false, 'Thomas Edison inventou a lâmpada sozinho, do zero.', 'Outros já tinham lâmpadas elétricas. Edison criou uma versão durável e vendável.'),
  f('ff24-cleopatra-grega', 'historia', true, 'Cleópatra era de família grega, não egípcia.', 'Ela descendia de Ptolomeu, general macedônio de Alexandre, o Grande.'),
  f('ff24-liberdade-franca', 'historia', false, 'A Estátua da Liberdade foi construída nos Estados Unidos.', 'Foi feita na França, desmontada e mandada de presente de navio, em 1885.'),
  f('ff24-pisa', 'historia', true, 'A Torre de Pisa já estava torta antes de ficar pronta.', 'Ela começou a inclinar ainda na obra, no século 12, por causa do solo mole.'),
  f('ff24-lei-aurea', 'historia', true, 'A Lei Áurea tem só dois artigos.', 'O primeiro acaba com a escravidão; o segundo revoga o que for contrário.'),
  f('ff24-demoiselle', 'historia', true, 'Santos Dumont deixou o projeto do avião Demoiselle livre para qualquer um copiar.', 'Ele não patenteou: publicou os planos para que o avião se espalhasse.'),
  f('ff24-olimpia', 'historia', false, 'Os Jogos Olímpicos da Antiguidade eram disputados em Atenas.', 'Eram em Olímpia, no santuário de Zeus. Daí o nome.'),
  // Geografia
  f('ff24-franca-fusos', 'geral', true, 'A França é o país com mais fusos horários do mundo.', 'Com os territórios do outro lado do mundo, são 12 fusos, um a mais que a Rússia.'),
  f('ff24-canada-litoral', 'geral', true, 'O Canadá tem o maior litoral do mundo.', 'São mais de 200 mil km de costa, por causa das milhares de ilhas.'),
  f('ff24-everest-centro', 'geral', false, 'O topo do Everest é o ponto mais distante do centro da Terra.', 'É o Chimborazo, no Equador: a Terra é mais larga na linha do Equador.'),
  f('ff24-saara', 'geral', false, 'O Saara é o maior deserto do mundo.', 'Contando os desertos frios, o maior é a Antártida. O Saara é o maior deserto quente.'),
  f('ff24-australia-lua', 'geral', true, 'A Austrália é mais larga que a Lua.', 'A Austrália tem uns 4 mil km de leste a oeste; a Lua, cerca de 3.474 km de diâmetro.'),
  f('ff24-fronteiras', 'geral', true, 'Só dois países da América do Sul não fazem fronteira com o Brasil.', 'São o Chile e o Equador.'),
  f('ff24-nilo', 'geral', false, 'O Rio Nilo corre de norte para sul.', 'É o contrário: nasce no centro da África e deságua no Mediterrâneo, ao norte.'),
  f('ff24-livramento', 'geral', true, 'Existe uma cidade brasileira em que basta atravessar a rua para estar no Uruguai.', 'Santana do Livramento (RS) e Rivera (Uruguai) são separadas por uma praça e uma avenida.'),
  // Comida e invenções
  f('ff24-ketchup', 'geral', true, 'O ketchup já foi vendido como remédio.', 'Nos anos 1830, nos EUA, pílulas de extrato de tomate eram vendidas como remédio.'),
  f('ff24-cenoura', 'geral', false, 'A cenoura sempre foi laranja.', 'As primeiras cenouras cultivadas eram roxas ou amarelas. A laranja veio depois, na Europa.'),
  f('ff24-chocolate-branco', 'geral', false, 'O chocolate branco é feito com cacau em pó.', 'Ele leva só a manteiga de cacau, sem a massa do cacau. Por isso é branco.'),
  f('ff24-microondas', 'geral', true, 'O micro-ondas foi inventado depois que um chocolate derreteu num bolso.', 'O engenheiro Percy Spencer notou o chocolate derretido perto de um radar, nos anos 1940.'),
  f('ff24-fax', 'geral', true, 'O fax foi inventado antes do telefone.', 'A primeira patente de fax é de 1843; o telefone, de 1876.'),
  f('ff24-velcro', 'geral', false, 'O velcro foi inventado pela NASA.', 'Foi o suíço George de Mestral, inspirado nos carrapichos que grudavam no cachorro.'),
  f('ff24-nome-brasil', 'historia', false, 'O nome "Brasil" vem de uma tribo indígena.', 'Vem do pau-brasil, árvore de madeira cor de brasa explorada pelos portugueses.'),
  f('ff24-email-web', 'geral', true, 'O e-mail é mais antigo que a web.', 'O primeiro e-mail é de 1971; a web, de 1991.'),
  // Desenhos, games e anime
  f('ff24-mickey-luvas', 'geral', false, 'O Mickey usa luvas brancas desde o primeiro desenho.', 'Em "O Vapor Willie", de 1928, ele aparece sem luvas. Elas vieram no ano seguinte.'),
  f('ff24-bob-animal', 'geral', true, 'O Bob Esponja é um animal.', 'Esponja-do-mar é um animal, dos mais simples que existem.'),
  f('ff24-mario-carpinteiro', 'geral', false, 'O Mario já era encanador no primeiro jogo em que apareceu.', 'Em "Donkey Kong", de 1981, ele era carpinteiro e se chamava Jumpman.'),
  f('ff24-pacman', 'geral', true, 'O Pac-Man foi inspirado numa pizza sem uma fatia.', 'Segundo o criador, Toru Iwatani, a ideia veio de uma pizza na hora do almoço.'),
  f('ff24-porygon', 'anime', true, 'Um episódio de Pokémon mandou centenas de crianças para o hospital no Japão.', 'Em 1997, as luzes piscando de um episódio causaram crises em centenas de espectadores.'),
  f('ff24-ghibli', 'anime', false, 'O Studio Ghibli foi fundado por Akira Toriyama.', 'Foi fundado em 1985 por Hayao Miyazaki, Isao Takahata e Toshio Suzuki.'),
  f('ff24-simpsons', 'geral', true, 'Os Simpsons é a série de animação americana mais longa da história.', 'Está no ar desde 1989, com mais de 30 temporadas.'),
];

// ---------------------------------------------------------------- Linha do Tempo

export const TIMELINE_R24: TimelineEvent[] = [
  // História
  e('t24-hegira', 'historia', 622, 'Maomé deixa Meca rumo a Medina (a Hégira)'),
  e('t24-carlos-magno', 'historia', 800, 'Carlos Magno é coroado imperador'),
  e('t24-hastings', 'historia', 1066, 'Batalha de Hastings: os normandos conquistam a Inglaterra'),
  e('t24-cruzada', 'historia', 1096, 'Começa a Primeira Cruzada'),
  e('t24-gengis', 'historia', 1206, 'Gengis Khan é proclamado líder dos mongóis'),
  e('t24-marco-polo', 'historia', 1271, 'Marco Polo parte para a China'),
  e('t24-cem-anos', 'historia', 1337, 'Começa a Guerra dos Cem Anos'),
  e('t24-joana', 'historia', 1431, "Joana d'Arc é queimada em Ruão"),
  e('t24-mona-lisa', 'geral', 1503, 'Leonardo da Vinci começa a pintar a Mona Lisa'),
  e('t24-sistina', 'geral', 1512, 'Michelangelo termina o teto da Capela Sistina'),
  e('t24-copernico', 'geral', 1543, 'Copérnico publica que a Terra gira em torno do Sol'),
  e('t24-uniao-iberica', 'historia', 1580, 'Começa a União Ibérica: Portugal passa ao rei da Espanha'),
  e('t24-galileu', 'geral', 1609, 'Galileu aponta o telescópio para o céu'),
  e('t24-mayflower', 'historia', 1620, 'O navio Mayflower chega à América'),
  e('t24-holandeses', 'historia', 1654, 'Os holandeses são expulsos de Pernambuco'),
  e('t24-lisboa', 'historia', 1755, 'Terremoto destrói Lisboa'),
  e('t24-napoleao', 'historia', 1804, 'Napoleão é coroado imperador da França'),
  e('t24-pernambucana', 'historia', 1817, 'Revolução Pernambucana'),
  e('t24-abdicacao', 'historia', 1831, 'Dom Pedro I abdica do trono do Brasil'),
  e('t24-maioridade', 'historia', 1840, 'Golpe da Maioridade: Dom Pedro II assume aos 14 anos'),
  e('t24-manifesto', 'historia', 1848, 'Marx e Engels publicam o Manifesto Comunista'),
  e('t24-secessao', 'historia', 1861, 'Começa a Guerra Civil Americana'),
  e('t24-suez', 'historia', 1869, 'Inaugurado o Canal de Suez'),
  e('t24-sexagenarios', 'historia', 1885, 'Lei dos Sexagenários'),
  e('t24-constituicao-1891', 'historia', 1891, 'Primeira Constituição da República do Brasil'),
  e('t24-chibata', 'historia', 1910, 'Revolta da Chibata, no Rio de Janeiro'),
  e('t24-panama', 'geral', 1914, 'Inaugurado o Canal do Panamá'),
  e('t24-gripe', 'historia', 1918, 'A gripe espanhola se espalha pelo mundo'),
  e('t24-hitler', 'historia', 1933, 'Hitler chega ao poder na Alemanha'),
  e('t24-estado-novo', 'historia', 1937, 'Getúlio Vargas implanta o Estado Novo'),
  e('t24-clt', 'historia', 1943, 'Criada a CLT, a Consolidação das Leis do Trabalho'),
  e('t24-rosa-parks', 'historia', 1955, 'Rosa Parks se recusa a ceder o lugar no ônibus'),
  e('t24-muro', 'historia', 1961, 'Começa a construção do Muro de Berlim'),
  e('t24-misseis', 'historia', 1962, 'Crise dos Mísseis em Cuba'),
  e('t24-transplante', 'geral', 1967, 'Primeiro transplante de coração, na África do Sul'),
  e('t24-email', 'geral', 1971, 'Enviado o primeiro e-mail'),
  e('t24-cravos', 'historia', 1974, 'Revolução dos Cravos, em Portugal'),
  e('t24-vietna', 'historia', 1975, 'Fim da Guerra do Vietnã'),
  e('t24-proveta', 'geral', 1978, 'Nasce Louise Brown, o primeiro bebê de proveta'),
  e('t24-challenger', 'geral', 1986, 'Explosão do ônibus espacial Challenger'),
  e('t24-ue', 'historia', 1993, 'Nasce a União Europeia (Tratado de Maastricht)'),
  e('t24-diana', 'historia', 1997, 'Morte da princesa Diana'),
  e('t24-bin-laden', 'historia', 2011, 'Morte de Osama bin Laden'),
  e('t24-francisco', 'historia', 2013, 'Eleição do papa Francisco'),
  e('t24-mariana', 'historia', 2015, 'Rompimento da barragem de Mariana (MG)'),
  e('t24-brumadinho', 'historia', 2019, 'Rompimento da barragem de Brumadinho (MG)'),
  e('t24-notre-dame', 'geral', 2019, 'Incêndio na catedral de Notre-Dame, em Paris'),
  e('t24-elizabeth', 'historia', 2022, 'Morte da rainha Elizabeth II'),
  e('t24-enchentes-rs', 'historia', 2024, 'Enchentes históricas no Rio Grande do Sul'),
  // Cultura pop
  e('t24-superman', 'geral', 1938, 'O Superman aparece pela primeira vez nos quadrinhos'),
  e('t24-batman', 'geral', 1939, 'O Batman estreia nos quadrinhos'),
  e('t24-chega-saudade', 'geral', 1958, 'João Gilberto grava "Chega de Saudade", marco da bossa nova'),
  e('t24-barbie', 'geral', 1959, 'Lançamento da boneca Barbie'),
  e('t24-homem-aranha', 'geral', 1962, 'O Homem-Aranha aparece pela primeira vez nos quadrinhos'),
  e('t24-monica', 'geral', 1963, 'A Mônica aparece pela primeira vez, nas tirinhas de Mauricio de Sousa'),
  e('t24-star-trek', 'geral', 1966, 'Estreia a série "Jornada nas Estrelas" (Star Trek)'),
  e('t24-gundam', 'anime', 1979, 'Estreia o anime Mobile Suit Gundam'),
  e('t24-famicom', 'geral', 1983, 'A Nintendo lança o Famicom (o NES) no Japão'),
  e('t24-macintosh', 'geral', 1984, 'A Apple lança o primeiro Macintosh'),
  e('t24-mario', 'geral', 1985, 'Lançamento do jogo Super Mario Bros.'),
  e('t24-game-boy', 'geral', 1989, 'Lançamento do Game Boy'),
  e('t24-simpsons', 'geral', 1989, 'Estreia "Os Simpsons" como série de TV'),
  e('t24-friends', 'geral', 1994, 'Estreia a série "Friends"'),
  e('t24-ratimbum', 'geral', 1994, 'Estreia o "Castelo Rá-Tim-Bum", na TV Cultura'),
  e('t24-windows-95', 'geral', 1995, 'Lançamento do Windows 95'),
  e('t24-toy-story', 'geral', 1995, 'Estreia "Toy Story", o primeiro longa todo feito em computador'),
  e('t24-matrix', 'geral', 1999, 'Estreia o filme "Matrix"'),
  e('t24-shrek', 'geral', 2001, 'Estreia o filme "Shrek"'),
  e('t24-homem-de-ferro', 'geral', 2008, 'Estreia "Homem de Ferro", o primeiro filme do universo Marvel'),
  e('t24-got', 'geral', 2011, 'Estreia a série "Game of Thrones"'),
  e('t24-frozen', 'geral', 2013, 'Estreia o filme "Frozen"'),
  e('t24-stranger-things', 'geral', 2016, 'Estreia a série "Stranger Things"'),
  e('t24-casa-papel', 'geral', 2017, 'Estreia "La Casa de Papel", na TV espanhola'),
  e('t24-switch', 'geral', 2017, 'Lançamento do Nintendo Switch'),
  e('t24-round-6', 'geral', 2021, 'Estreia "Round 6" na Netflix'),
];

// ---------------------------------------------------------------- Emoji

export const EMOJI_R24: Card[] = [
  // Filmes
  c('e24-magico-oz', 'geral', '🌪️ 👧 🐶 👠 🦁 🤖 (filme)', 'O Mágico de Oz', ['magico de oz', 'o magico de oz']),
  c('e24-alice', 'geral', '👧 🐇 ⏰ 🍄 🫖 (filme)', 'Alice no País das Maravilhas', ['alice', 'alice no pais das maravilhas']),
  c('e24-peter-pan', 'geral', '🧚 👦 🏴‍☠️ 🐊 ⏰ (filme)', 'Peter Pan'),
  c('e24-mogli', 'geral', '👦 🐻 🐯 🐍 🌴 (filme)', 'Mogli', ['mogli o menino lobo', 'o livro da selva', 'livro da selva']),
  c('e24-dumbo', 'geral', '🐘 👂 🪶 🎪 (filme)', 'Dumbo'),
  c('e24-lilo-stitch', 'geral', '👧 👽 🌺 🏄 (filme)', 'Lilo & Stitch', ['lilo e stitch', 'stitch']),
  c('e24-incriveis', 'geral', '👨‍👩‍👧‍👦 🦸 🦸‍♀️ 🦹 (filme)', 'Os Incríveis', ['os incriveis', 'incriveis']),
  c('e24-wall-e', 'geral', '🤖 🌍 🗑️ 🌱 ❤️ (filme)', 'WALL-E', ['wall e', 'walle']),
  c('e24-valente', 'geral', '👩‍🦰 🏹 🐻 👑 (filme)', 'Valente'),
  c('e24-enrolados', 'geral', '👸 💇‍♀️ 🗼 🍳 (filme)', 'Enrolados', ['rapunzel']),
  c('e24-mulan', 'geral', '👧 ⚔️ 🐉 🏯 (filme)', 'Mulan'),
  c('e24-zootopia', 'geral', '🐰 🦊 👮 🏙️ (filme)', 'Zootopia'),
  c('e24-gato-botas', 'geral', '🐱 👢 🗡️ 🎩 (filme)', 'Gato de Botas', ['o gato de botas']),
  c('e24-ghost', 'geral', '👻 🏺 💑 (filme de 1990)', 'Ghost', ['ghost do outro lado da vida']),
  c('e24-king-kong', 'geral', '🦍 🏙️ ✈️ 👱‍♀️ (filme)', 'King Kong'),
  c('e24-godzilla', 'geral', '🦖 🌊 🏙️ 🇯🇵 (filme)', 'Godzilla'),
  c('e24-indiana', 'geral', '🤠 🐍 🏺 💎 (filme)', 'Indiana Jones'),
  c('e24-exterminador', 'geral', '🤖 🕶️ 🏍️ ⏳ (filme)', 'O Exterminador do Futuro', ['exterminador do futuro', 'exterminador', 'terminator']),
  c('e24-missao', 'geral', '🕵️ 💣 📼 🚫 (filme)', 'Missão Impossível', ['missao impossivel']),
  c('e24-duna', 'geral', '🏜️ 🪱 👦 🌶️ (filme)', 'Duna', ['dune']),
  c('e24-se-eu-fosse', 'geral', '👨 🔄 👩 (filme brasileiro)', 'Se Eu Fosse Você', ['se eu fosse voce']),
  // Séries
  c('e24-walking-dead', 'geral', '🧟 🧟‍♀️ 🔫 🚶 (série)', 'The Walking Dead', ['walking dead']),
  c('e24-greys', 'geral', '👩‍⚕️ 🏥 💔 🩺 (série)', "Grey's Anatomy", ['greys anatomy', 'grey s anatomy', 'greys']),
  c('e24-wandinha', 'geral', '👧 🖤 ✋ 💃 (série)', 'Wandinha', ['wednesday']),
  c('e24-the-crown', 'geral', '👑 🇬🇧 👵 📺 (série)', 'The Crown', ['crown']),
  c('e24-peaky', 'geral', '🧢 🪒 🥃 🇬🇧 (série)', 'Peaky Blinders'),
  c('e24-chris', 'geral', '👦🏿 🏫 🗽 😩 (série)', 'Todo Mundo Odeia o Chris', ['todo mundo odeia o chris', 'everybody hates chris']),
  c('e24-chapolin', 'geral', '🦗 🔨 ❤️ (série do Bolaños)', 'Chapolin', ['chapolin colorado']),
  // Desenhos
  c('e24-pica-pau', 'geral', '🐦 🔴 🌲 😂 (desenho)', 'Pica-Pau', ['pica pau', 'picapau', 'woody woodpecker']),
  c('e24-tom-jerry', 'geral', '🐱 🐭 🧀 💥 (desenho)', 'Tom e Jerry', ['tom and jerry']),
  c('e24-pernalonga', 'geral', '🐰 🥕 🕳️ (desenho)', 'Pernalonga', ['bugs bunny']),
  c('e24-smurfs', 'geral', '🔵 🧝 🍄 🏠 (desenho)', 'Os Smurfs', ['smurfs']),
  c('e24-pantera-rosa', 'geral', '🐆 🩷 🎷 (desenho)', 'Pantera Cor-de-Rosa', ['pantera cor de rosa', 'pink panther']),
  c('e24-peppa', 'geral', '🐷 👧 🟤 🥾 (desenho)', 'Peppa Pig', ['peppa']),
  c('e24-galinha', 'geral', '🐔 🟣 ⚪ 🎶 (desenho)', 'Galinha Pintadinha'),
  c('e24-patrulha', 'geral', '🐶 🚒 🚓 🦸 (desenho)', 'Patrulha Canina', ['paw patrol']),
  c('e24-hora-aventura', 'geral', '👦 🐶 🗡️ 🍬 (desenho)', 'Hora de Aventura', ['adventure time']),
  c('e24-ben-10', 'geral', '👦 ⌚ 👽 🔟 (desenho)', 'Ben 10', ['ben10', 'ben dez']),
  c('e24-superpoderosas', 'geral', '👧 👧 👧 💥 🧪 (desenho)', 'As Meninas Superpoderosas', ['meninas superpoderosas', 'superpoderosas', 'powerpuff girls']),
  c('e24-flintstones', 'geral', '🦴 🦖 🚗 🪨 (desenho)', 'Os Flintstones', ['flintstones']),
  c('e24-caverna', 'geral', '🐉 🏹 🧙 🚪 (desenho)', 'Caverna do Dragão', ['caverna do dragao']),
  // Novelas
  c('e24-rei-gado', 'geral', '👑 🐄 🤠 (novela)', 'O Rei do Gado', ['rei do gado']),
  c('e24-terra-nostra', 'geral', '🇮🇹 🚢 🇧🇷 ☕ (novela)', 'Terra Nostra'),
  c('e24-mulheres-areia', 'geral', '👯‍♀️ 🏖️ (novela)', 'Mulheres de Areia'),
  c('e24-carrossel', 'geral', '🎠 🏫 👧 (novela do SBT)', 'Carrossel'),
  // Ditados (o jogo lê até 40 letras: o começo do ditado vale)
  c('e24-agua-mole', 'geral', '💧 🪨 🔨 🕳️ (ditado)', 'Água mole em pedra dura, tanto bate até que fura', ['agua mole em pedra dura', 'agua mole em pedra dura tanto bate']),
  c('e24-cao-gato', 'geral', '🚫 🐶 🏹 🐱 (ditado)', 'Quem não tem cão caça com gato', ['quem nao tem cao caca com gato']),
  c('e24-passaro', 'geral', '🐦 ✋ ➡️ 🐦 🐦 🪽 (ditado)', 'Mais vale um pássaro na mão do que dois voando', ['mais vale um passaro na mao', 'mais vale um passaro na mao do que dois']),
  c('e24-boca-mosca', 'geral', '🤐 🚫 🪰 (ditado)', 'Em boca fechada não entra mosca', ['em boca fechada nao entra mosca']),
  c('e24-cao-ladra', 'geral', '🐶 🗣️ 🚫 🦷 (ditado)', 'Cão que ladra não morde', ['cao que ladra nao morde']),
  c('e24-grao', 'geral', '🌾 🌾 🐔 😋 (ditado)', 'De grão em grão, a galinha enche o papo', ['de grao em grao a galinha enche o papo', 'de grao em grao']),
  c('e24-ferreiro', 'geral', '🏠 🔨 🍢 🪵 (ditado)', 'Casa de ferreiro, espeto de pau', ['casa de ferreiro espeto de pau', 'casa de ferreiro']),
  // Músicas
  c('e24-aquarela', 'geral', '🎨 🖍️ ☀️ 🌈 (música do Toquinho)', 'Aquarela'),
  c('e24-asa-branca', 'geral', '🕊️ ⚪ 🌵 (música do Luiz Gonzaga)', 'Asa Branca'),
  c('e24-evidencias', 'geral', '👀 🔍 ❤️ (música do Chitãozinho & Xororó)', 'Evidências', ['evidencias']),
  c('e24-pais-tropical', 'geral', '🌴 ☀️ 🇧🇷 (música do Jorge Ben Jor)', 'País Tropical', ['pais tropical']),
  c('e24-ai-se-eu', 'geral', '😏 🫵 🤲 (música do Michel Teló)', 'Ai Se Eu Te Pego', ['ai se eu te pego']),
  c('e24-baby-shark', 'geral', '👶 🦈 🎶 (música infantil)', 'Baby Shark'),
  c('e24-thriller', 'geral', '🧟 🕺 🌕 (música do Michael Jackson)', 'Thriller'),
  c('e24-yellow-sub', 'geral', '🟡 🤿 🌊 🎶 (música dos Beatles)', 'Yellow Submarine', ['submarino amarelo']),
  c('e24-despacito', 'geral', '🐢 🎶 🇵🇷 (música)', 'Despacito'),
];

// ---------------------------------------------------------------- Chute Certo

export const CHUTE_R24: ChuteQuestion[] = [
  // Espaço
  q('c24-ano-terra', 'geral', 'Quantos dias a Terra leva para dar uma volta completa no Sol (arredonde)?', 365, 'dias'),
  q('c24-luas-marte', 'geral', 'Quantas luas tem Marte?', 2, 'luas'),
  q('c24-planetas-aneis', 'geral', 'Quantos planetas do Sistema Solar têm anéis?', 4, 'planetas'),
  q('c24-diametro-terra', 'geral', 'Qual é o diâmetro médio da Terra, em km (arredonde)?', 12742, 'km'),
  q('c24-terra-sol', 'geral', 'Qual é a distância média da Terra ao Sol, em milhões de km (arredonde)?', 150, 'milhões de km'),
  q('c24-temp-sol', 'geral', 'Qual é a temperatura da superfície do Sol, em graus Celsius (arredonde)?', 5500, '°C'),
  q('c24-proxima', 'geral', 'A quantos anos-luz fica a estrela mais próxima do Sol (arredonde)?', 4, 'anos-luz'),
  q('c24-ano-marte', 'geral', 'Quantos dias da Terra dura um ano em Marte (arredonde)?', 687, 'dias'),
  q('c24-dia-jupiter', 'geral', 'Quantas horas dura um dia em Júpiter (arredonde)?', 10, 'horas'),
  q('c24-lua-pessoas', 'geral', 'Quantas pessoas já pisaram na Lua (até 2025)?', 12, 'pessoas'),
  // Corpo e bichos
  q('c24-dentes-leite', 'geral', 'Quantos dentes de leite tem uma criança?', 20, 'dentes'),
  q('c24-costelas', 'geral', 'Quantos pares de costelas tem o ser humano?', 12, 'pares'),
  q('c24-inseto', 'geral', 'Quantas patas tem um inseto?', 6, 'patas'),
  q('c24-estomago-vaca', 'geral', 'Em quantas partes se divide o estômago de uma vaca?', 4, 'partes'),
  // Geografia
  q('c24-pao-acucar', 'geral', 'Qual é a altura do Pão de Açúcar, em metros?', 396, 'm'),
  q('c24-neblina', 'geral', 'Qual é a altitude do Pico da Neblina, ponto mais alto do Brasil, em metros?', 2995, 'm'),
  q('c24-fusos-br', 'geral', 'Quantos fusos horários tem o Brasil, contando as ilhas no oceano?', 4, 'fusos'),
  q('c24-paises-africa', 'geral', 'Quantos países tem a África?', 54, 'países'),
  q('c24-area-brasil', 'geral', 'Qual é a área do Brasil, em milhares de km² (arredonde)?', 8510, 'mil km²'),
  q('c24-estados-fronteira', 'geral', 'Quantos estados brasileiros fazem fronteira com outros países?', 11, 'estados'),
  q('c24-torre-eiffel', 'geral', 'Qual é a altura da Torre Eiffel com as antenas, em metros (arredonde)?', 330, 'm'),
  q('c24-burj', 'geral', 'Qual é a altura do Burj Khalifa, o prédio mais alto do mundo, em metros?', 828, 'm'),
  q('c24-liberdade', 'geral', 'Qual é a altura da Estátua da Liberdade, sem o pedestal, em metros (arredonde)?', 46, 'm'),
  q('c24-muralha', 'geral', 'Quantos km tem a Muralha da China, somando todos os trechos (levantamento de 2012)?', 21196, 'km'),
  // História do Brasil
  q('c24-rio-niteroi', 'historia', 'Em que ano foi inaugurada a Ponte Rio-Niterói?', 1974),
  q('c24-rio-fundacao', 'historia', 'Em que ano foi fundada a cidade do Rio de Janeiro?', 1565),
  q('c24-salvador', 'historia', 'Em que ano foi fundada Salvador, a primeira capital?', 1549),
  q('c24-farroupilha', 'historia', 'Em que ano começou a Revolução Farroupilha?', 1835),
  q('c24-farroupilha-anos', 'historia', 'Quantos anos durou a Revolução Farroupilha?', 10, 'anos'),
  q('c24-ditadura-anos', 'historia', 'Quantos anos durou a ditadura militar no Brasil?', 21, 'anos'),
  q('c24-vargas-anos', 'historia', 'Por quantos anos seguidos Getúlio Vargas governou o Brasil na primeira vez?', 15, 'anos'),
  q('c24-pedro-ii-idade', 'historia', 'Com quantos anos Dom Pedro II assumiu o trono, no Golpe da Maioridade?', 14, 'anos'),
  q('c24-imperio-anos', 'historia', 'Quantos anos durou o Império do Brasil, de 1822 a 1889?', 67, 'anos'),
  // Cultura e jogos
  q('c24-thriller', 'geral', 'Em que ano Michael Jackson lançou o álbum "Thriller"?', 1982),
  q('c24-beatles-fim', 'geral', 'Em que ano os Beatles se separaram?', 1970),
  q('c24-elvis', 'geral', 'Em que ano morreu Elvis Presley?', 1977),
  q('c24-violao', 'geral', 'Quantas cordas tem um violão comum?', 6, 'cordas'),
  q('c24-domino', 'geral', 'Quantas peças tem um jogo de dominó comum?', 28, 'peças'),
  q('c24-baralho', 'geral', 'Quantas cartas tem um baralho comum, sem os curingas?', 52, 'cartas'),
  q('c24-xadrez-pecas', 'geral', 'Com quantas peças cada jogador começa uma partida de xadrez?', 16, 'peças'),
  q('c24-dado', 'geral', 'Quanto dá a soma de todas as faces de um dado comum?', 21),
  q('c24-cubo', 'geral', 'Quantos quadradinhos tem cada face de um cubo mágico tradicional?', 9, 'quadradinhos'),
  q('c24-alfabeto', 'geral', 'Quantas letras tem o alfabeto da língua portuguesa hoje?', 26, 'letras'),
  q('c24-bodas-ouro', 'geral', 'Quantos anos de casamento se comemoram nas bodas de ouro?', 50, 'anos'),
  q('c24-handebol', 'geral', 'Quantos jogadores de cada time ficam em quadra no handebol, contando o goleiro?', 7, 'jogadores'),
  q('c24-golfe', 'geral', 'Quantos buracos tem um campo oficial de golfe?', 18, 'buracos'),
];

// ---------------------------------------------------------------- Intruso

export const INTRUSO_R24: IntrusoSet[] = [
  { id: 'i24-metais', category: 'geral', members: ['Ferro', 'Cobre', 'Ouro', 'Prata'], intruder: 'Carbono', reason: 'São metais. O carbono não é.' },
  { id: 'i24-gases', category: 'geral', members: ['Hidrogênio', 'Oxigênio', 'Nitrogênio', 'Cloro'], intruder: 'Mercúrio', reason: 'São gases na temperatura ambiente. O mercúrio é um metal líquido.' },
  { id: 'i24-pedras', category: 'geral', members: ['Rubi', 'Esmeralda', 'Safira', 'Diamante'], intruder: 'Pérola', reason: 'São pedras preciosas (minerais). A pérola é feita por um molusco.' },
  { id: 'i24-repteis', category: 'geral', members: ['Cobra', 'Lagarto', 'Jacaré', 'Tartaruga'], intruder: 'Sapo', reason: 'São répteis. O sapo é anfíbio.' },
  { id: 'i24-aracnideos', category: 'geral', members: ['Aranha', 'Escorpião', 'Carrapato', 'Ácaro'], intruder: 'Formiga', reason: 'São aracnídeos, com 8 patas. A formiga é inseto.' },
  { id: 'i24-mamiferos', category: 'geral', members: ['Morcego', 'Baleia', 'Ornitorrinco', 'Golfinho'], intruder: 'Pinguim', reason: 'São mamíferos. O pinguim é ave.' },
  { id: 'i24-felinos', category: 'geral', members: ['Leão', 'Tigre', 'Onça-pintada', 'Leopardo'], intruder: 'Lobo', reason: 'São felinos. O lobo é canídeo.' },
  { id: 'i24-ossos', category: 'geral', members: ['Úmero', 'Fêmur', 'Tíbia', 'Rádio'], intruder: 'Bíceps', reason: 'São ossos. O bíceps é músculo.' },
  { id: 'i24-estrelas', category: 'geral', members: ['Sol', 'Sirius', 'Betelgeuse', 'Proxima Centauri'], intruder: 'Lua', reason: 'São estrelas. A Lua é um satélite.' },
  { id: 'i24-capitais-europa', category: 'geral', members: ['Lisboa', 'Madri', 'Roma', 'Atenas'], intruder: 'Barcelona', reason: 'São capitais. Barcelona não é capital da Espanha.' },
  { id: 'i24-ilhas-asia', category: 'geral', members: ['Japão', 'Filipinas', 'Indonésia', 'Sri Lanka'], intruder: 'Tailândia', reason: 'São países-ilha (ou arquipélagos) da Ásia. A Tailândia fica no continente.' },
  { id: 'i24-biomas', category: 'geral', members: ['Amazônia', 'Cerrado', 'Caatinga', 'Pantanal'], intruder: 'Tundra', reason: 'São biomas brasileiros. A tundra fica perto dos polos.' },
  { id: 'i24-capitais-norte', category: 'geral', members: ['Manaus', 'Belém', 'Porto Velho', 'Rio Branco'], intruder: 'Cuiabá', reason: 'São capitais da Região Norte. Cuiabá fica no Centro-Oeste.' },
  { id: 'i24-germanicas', category: 'geral', members: ['Inglês', 'Alemão', 'Holandês', 'Sueco'], intruder: 'Francês', reason: 'São línguas germânicas. O francês vem do latim.' },
  { id: 'i24-princesas', category: 'geral', members: ['Branca de Neve', 'Cinderela', 'Ariel', 'Mulan'], intruder: 'Fiona', reason: 'São princesas da Disney. A Fiona é do Shrek, da DreamWorks.' },
  { id: 'i24-disney', category: 'geral', members: ['Mickey', 'Pato Donald', 'Pateta', 'Pluto'], intruder: 'Pernalonga', reason: 'São da Disney. O Pernalonga é da Warner.' },
  { id: 'i24-axe', category: 'geral', members: ['Ivete Sangalo', 'Claudia Leitte', 'Daniela Mercury', 'Margareth Menezes'], intruder: 'Marília Mendonça', reason: 'São cantoras de axé. Marília Mendonça era do sertanejo.' },
  { id: 'i24-sertanejo', category: 'geral', members: ['Chitãozinho & Xororó', 'Zezé Di Camargo & Luciano', 'Jorge & Mateus', 'Henrique & Juliano'], intruder: 'Sandy & Junior', reason: 'São duplas sertanejas. Sandy & Junior faziam pop.' },
  { id: 'i24-ritmos', category: 'geral', members: ['Samba', 'Bossa nova', 'Axé', 'Sertanejo'], intruder: 'Reggaeton', reason: 'São ritmos brasileiros. O reggaeton nasceu em Porto Rico e no Panamá.' },
  { id: 'i24-escritores', category: 'geral', members: ['Machado de Assis', 'José de Alencar', 'Clarice Lispector', 'Jorge Amado'], intruder: 'Fernando Pessoa', reason: 'São escritores brasileiros. Fernando Pessoa era português.' },
  { id: 'i24-comida-br', category: 'geral', members: ['Feijoada', 'Moqueca', 'Acarajé', 'Pão de queijo'], intruder: 'Paella', reason: 'São comidas brasileiras. A paella é espanhola.' },
  { id: 'i24-comida-jp', category: 'geral', members: ['Sushi', 'Lámen', 'Tempurá', 'Missoshiru'], intruder: 'Taco', reason: 'São comidas japonesas. O taco é mexicano.' },
  { id: 'i24-comida-it', category: 'geral', members: ['Pizza', 'Lasanha', 'Risoto', 'Tiramisu'], intruder: 'Croissant', reason: 'São comidas italianas. O croissant é francês.' },
  { id: 'i24-agua', category: 'geral', members: ['Natação', 'Remo', 'Canoagem', 'Polo aquático'], intruder: 'Esgrima', reason: 'São esportes na água. A esgrima, não.' },
  { id: 'i24-big-tech', category: 'geral', members: ['Google', 'Apple', 'Microsoft', 'Amazon'], intruder: 'Samsung', reason: 'São empresas americanas. A Samsung é sul-coreana.' },
  { id: 'i24-sistemas', category: 'geral', members: ['Windows', 'macOS', 'Linux', 'Android'], intruder: 'Photoshop', reason: 'São sistemas operacionais. O Photoshop é um programa de imagem.' },
  { id: 'i24-familia-real', category: 'historia', members: ['Dom Pedro I', 'Dom Pedro II', 'Dom João VI', 'Princesa Isabel'], intruder: 'Getúlio Vargas', reason: 'São da família real e imperial. Getúlio foi presidente.' },
  { id: 'i24-eixo', category: 'historia', members: ['Hitler', 'Mussolini', 'Hirohito', 'Tojo'], intruder: 'Churchill', reason: 'São líderes do Eixo na 2ª Guerra. Churchill liderava o Reino Unido, dos Aliados.' },
  { id: 'i24-planta', category: 'anime', members: ['Bulbasaur', 'Oddish', 'Bellsprout', 'Chikorita'], intruder: 'Charmander', reason: 'São Pokémon do tipo planta. O Charmander é de fogo.' },
  { id: 'i24-familia-goku', category: 'anime', members: ['Goku', 'Gohan', 'Goten', 'Bardock'], intruder: 'Vegeta', reason: 'São da família do Goku (Bardock é o pai dele). O Vegeta, não.' },
  { id: 'i24-ghibli', category: 'anime', members: ['Totoro', 'Chihiro', 'Kiki', 'Ponyo'], intruder: 'Doraemon', reason: 'São personagens do Studio Ghibli. O Doraemon, não.' },
];

// ---------------------------------------------------------------- Sobrevivente

export const SURVIVOR_R24: SurvivorList[] = [
  { id: 's24-mosqueteiros', category: 'geral', level: 2, title: 'os Três Mosqueteiros e o amigo deles, de Alexandre Dumas', items: [['Athos'], ['Porthos', 'portos'], ['Aramis'], ["D'Artagnan", 'dartagnan', 'd artagnan']] },
  {
    id: 's24-quarteto', category: 'geral', level: 2, title: 'o Quarteto Fantástico (nome de herói ou o nome real)',
    items: [['Senhor Fantástico', 'senhor fantastico', 'sr fantastico', 'reed richards'], ['Mulher Invisível', 'mulher invisivel', 'sue storm'], ['Tocha Humana', 'johnny storm'], ['Coisa', 'o coisa', 'ben grimm']],
  },
  { id: 's24-power-rangers', category: 'geral', level: 1, title: 'as cores dos 5 Power Rangers originais (1993)', items: [['Vermelho'], ['Azul'], ['Amarelo'], ['Rosa'], ['Preto']] },
  { id: 's24-superpoderosas', category: 'geral', level: 1, title: 'as Meninas Superpoderosas e o professor que as criou', items: [['Florzinha', 'blossom'], ['Lindinha', 'bubbles'], ['Docinho', 'buttercup'], ['Professor Utônio', 'professor utonio', 'utonio']] },
  { id: 's24-teletubbies', category: 'geral', level: 2, title: 'os Teletubbies', items: [['Tinky Winky', 'tinkywinky'], ['Dipsy'], ['Laa-Laa', 'laa laa', 'lala'], ['Po']] },
  { id: 's24-turma-monica', category: 'geral', level: 1, title: 'os 4 amigos principais da Turma da Mônica', items: [['Mônica', 'monica'], ['Cebolinha'], ['Cascão', 'cascao'], ['Magali']] },
  { id: 's24-trapalhoes', category: 'geral', level: 1, title: 'os Trapalhões', items: [['Didi', 'renato aragao'], ['Dedé', 'dede', 'dede santana'], ['Mussum'], ['Zacarias']] },
  { id: 's24-friends', category: 'geral', level: 2, title: 'os 6 amigos de "Friends"', items: [['Rachel'], ['Monica'], ['Phoebe'], ['Joey'], ['Chandler'], ['Ross']] },
  { id: 's24-hogwarts', category: 'geral', level: 1, title: 'as 4 casas de Hogwarts, em Harry Potter', items: [['Grifinória', 'grifinoria', 'gryffindor'], ['Sonserina', 'slytherin'], ['Corvinal', 'ravenclaw'], ['Lufa-Lufa', 'lufa lufa', 'lufalufa', 'hufflepuff']] },
  { id: 's24-queen', category: 'geral', level: 2, title: 'os 4 integrantes do Queen', items: [['Freddie Mercury', 'freddie'], ['Brian May'], ['Roger Taylor'], ['John Deacon', 'deacon']] },
  {
    id: 's24-mamonas', category: 'geral', level: 3, title: 'os 5 Mamonas Assassinas',
    items: [['Dinho'], ['Bento Hinoto', 'bento'], ['Júlio Rasec', 'julio rasec', 'julio'], ['Samuel Reoli', 'samuel'], ['Sérgio Reoli', 'sergio reoli', 'sergio']],
  },
  {
    id: 's24-gases-nobres', category: 'geral', level: 3, title: 'os 7 gases nobres (grupo 18 da tabela periódica)',
    items: [['Hélio', 'helio'], ['Neônio', 'neonio', 'neon'], ['Argônio', 'argonio', 'argon'], ['Criptônio', 'criptonio'], ['Xenônio', 'xenonio'], ['Radônio', 'radonio'], ['Oganessônio', 'oganessonio']],
  },
  { id: 's24-estados-materia', category: 'geral', level: 2, title: 'os 4 estados físicos da matéria (com o plasma)', items: [['Sólido', 'solido'], ['Líquido', 'liquido'], ['Gasoso', 'gas'], ['Plasma']] },
  {
    id: 's24-atmosfera', category: 'geral', level: 3, title: 'as 5 camadas da atmosfera da Terra',
    items: [['Troposfera'], ['Estratosfera'], ['Mesosfera'], ['Termosfera'], ['Exosfera']],
  },
  { id: 's24-pontos-cardeais', category: 'geral', level: 1, title: 'os 4 pontos cardeais', items: [['Norte'], ['Sul'], ['Leste', 'este', 'oriente'], ['Oeste', 'ocidente']] },
  { id: 's24-cores-olimpicas', category: 'geral', level: 2, title: 'as 5 cores dos anéis olímpicos', items: [['Azul'], ['Amarelo'], ['Preto'], ['Verde'], ['Vermelho']] },
  { id: 's24-nordicos', category: 'geral', level: 1, title: 'os 5 países nórdicos', items: [['Noruega'], ['Suécia', 'suecia'], ['Dinamarca'], ['Finlândia', 'finlandia'], ['Islândia', 'islandia']] },
  { id: 's24-brics', category: 'politica', level: 1, title: 'os 5 países do BRICS antes da ampliação de 2024', items: [['Brasil'], ['Rússia', 'russia'], ['Índia', 'india'], ['China'], ['África do Sul', 'africa do sul']] },
  {
    id: 's24-sul', category: 'geral', level: 1, title: 'os 3 estados da Região Sul e as 3 capitais deles',
    items: [['Paraná', 'parana'], ['Santa Catarina'], ['Rio Grande do Sul'], ['Curitiba'], ['Florianópolis', 'florianopolis', 'floripa'], ['Porto Alegre']],
  },
  { id: 's24-capitais-sudeste', category: 'geral', level: 1, title: 'as capitais da Região Sudeste', items: [['São Paulo', 'sao paulo'], ['Rio de Janeiro'], ['Belo Horizonte', 'bh'], ['Vitória', 'vitoria']] },
  { id: 's24-capitais-co', category: 'geral', level: 1, title: 'as capitais do Centro-Oeste (com Brasília)', items: [['Goiânia', 'goiania'], ['Cuiabá', 'cuiaba'], ['Campo Grande'], ['Brasília', 'brasilia']] },
  { id: 's24-elementos-gregos', category: 'historia', level: 1, title: 'os 4 elementos da Grécia Antiga', items: [['Terra'], ['Água', 'agua'], ['Fogo'], ['Ar']] },
  { id: 's24-reis-magos', category: 'historia', level: 2, title: 'os três Reis Magos e os três presentes que levaram', items: [['Melchior', 'belchior'], ['Gaspar'], ['Baltasar', 'baltazar'], ['Ouro'], ['Incenso'], ['Mirra']] },
  { id: 's24-evangelhos', category: 'historia', level: 1, title: 'os 4 evangelhos da Bíblia', items: [['Mateus'], ['Marcos'], ['Lucas'], ['João', 'joao']] },
  {
    id: 's24-sailors', category: 'anime', level: 2, title: 'as 5 Sailors principais de Sailor Moon',
    items: [['Sailor Moon', 'serena', 'usagi'], ['Sailor Mercúrio', 'sailor mercurio', 'sailor mercury', 'ami'], ['Sailor Marte', 'sailor mars', 'rei'], ['Sailor Júpiter', 'sailor jupiter', 'lita', 'makoto'], ['Sailor Vênus', 'sailor venus', 'mina', 'minako']],
  },
];

// ---------------------------------------------------------------- Conexões

export const CONEXOES_R24: ConexoesPuzzle[] = [
  {
    id: 'cx24-diretores', category: 'geral',
    groups: [
      { label: 'Filmes de Christopher Nolan', items: ['A Origem', 'Interestelar', 'Oppenheimer', 'Amnésia'] },
      { label: 'Filmes de Steven Spielberg', items: ['Tubarão', 'E.T.', 'Jurassic Park', 'A Lista de Schindler'] },
      { label: 'Filmes de James Cameron', items: ['Titanic', 'Avatar', 'Aliens', 'O Exterminador do Futuro'] },
      { label: 'Filmes de Quentin Tarantino', items: ['Pulp Fiction', 'Kill Bill', 'Bastardos Inglórios', 'Django Livre'] },
    ],
  },
  {
    id: 'cx24-series', category: 'geral',
    groups: [
      { label: 'Séries da Netflix', items: ['Stranger Things', 'Wandinha', 'Bridgerton', 'The Crown'] },
      { label: 'Séries de hospital', items: ["Grey's Anatomy", 'House', 'Plantão Médico', 'The Good Doctor'] },
      { label: 'Sitcoms americanas', items: ['Friends', 'Seinfeld', 'The Big Bang Theory', 'How I Met Your Mother'] },
      { label: 'Séries da HBO', items: ['Game of Thrones', 'Família Soprano', 'Succession', 'The Last of Us'] },
    ],
  },
  {
    id: 'cx24-comida-br', category: 'geral',
    groups: [
      { label: 'Comidas baianas', items: ['Acarajé', 'Vatapá', 'Caruru', 'Abará'] },
      { label: 'Comidas mineiras', items: ['Pão de queijo', 'Feijão tropeiro', 'Frango com quiabo', 'Tutu de feijão'] },
      { label: 'Comidas típicas do Sul', items: ['Churrasco', 'Arroz carreteiro', 'Barreado', 'Cuca'] },
      { label: 'Comidas de festa junina', items: ['Pé de moleque', 'Paçoca', 'Canjica', 'Pamonha'] },
    ],
  },
  {
    id: 'cx24-mundo', category: 'geral',
    groups: [
      { label: 'Países cortados pela linha do Equador', items: ['Equador', 'Colômbia', 'Quênia', 'Gabão'] },
      { label: 'Países sem saída para o mar', items: ['Bolívia', 'Paraguai', 'Suíça', 'Mongólia'] },
      { label: 'Países que são ilhas', items: ['Japão', 'Islândia', 'Madagascar', 'Cuba'] },
      { label: 'Países do Oriente Médio', items: ['Arábia Saudita', 'Irã', 'Iraque', 'Jordânia'] },
    ],
  },
  {
    id: 'cx24-ciencia', category: 'geral',
    groups: [
      { label: 'Partículas', items: ['Próton', 'Nêutron', 'Elétron', 'Fóton'] },
      { label: 'Unidades de comprimento', items: ['Metro', 'Milha', 'Polegada', 'Pé'] },
      { label: 'Tipos de nuvem', items: ['Cúmulo', 'Cirro', 'Estrato', 'Nimbo'] },
      { label: 'Ramos da biologia', items: ['Botânica', 'Zoologia', 'Genética', 'Ecologia'] },
    ],
  },
  {
    id: 'cx24-reis-rainhas', category: 'geral',
    groups: [
      { label: 'Cantores chamados de Rei', items: ['Elvis Presley', 'Michael Jackson', 'Roberto Carlos', 'Luiz Gonzaga'] },
      { label: 'Cantoras chamadas de Rainha', items: ['Madonna', 'Aretha Franklin', 'Celia Cruz', 'Rita Lee'] },
      { label: 'Bandas britânicas', items: ['Beatles', 'Queen', 'Coldplay', 'Oasis'] },
      { label: 'Grupos de K-pop', items: ['BTS', 'Blackpink', 'Twice', 'EXO'] },
    ],
  },
  {
    id: 'cx24-desenhos', category: 'geral',
    groups: [
      { label: 'Turma da Mônica', items: ['Cebolinha', 'Cascão', 'Magali', 'Chico Bento'] },
      { label: 'Looney Tunes', items: ['Pernalonga', 'Patolino', 'Piu-Piu', 'Frajola'] },
      { label: 'Turma do Scooby-Doo', items: ['Salsicha', 'Fred', 'Daphne', 'Velma'] },
      { label: 'Turma do Chaves', items: ['Seu Madruga', 'Quico', 'Chiquinha', 'Professor Girafales'] },
    ],
  },
  {
    id: 'cx24-bichos-palavras', category: 'geral',
    groups: [
      { label: 'Filhotes', items: ['Potro', 'Bezerro', 'Cordeiro', 'Leitão'] },
      { label: 'Coletivos de animais', items: ['Alcateia', 'Cardume', 'Enxame', 'Matilha'] },
      { label: 'Fêmeas', items: ['Égua', 'Ovelha', 'Cabra', 'Galinha'] },
      { label: 'Vozes de animais', items: ['Relincho', 'Mugido', 'Balido', 'Latido'] },
    ],
  },
  {
    id: 'cx24-cultura-br', category: 'geral',
    groups: [
      { label: 'Escolas de samba do Rio', items: ['Mangueira', 'Portela', 'Salgueiro', 'Beija-Flor'] },
      { label: 'Festas populares do Brasil', items: ['Carnaval', 'Festa Junina', 'Círio de Nazaré', 'Festival de Parintins'] },
      { label: 'Danças típicas', items: ['Frevo', 'Forró', 'Xaxado', 'Maracatu'] },
      { label: 'Instrumentos da música brasileira', items: ['Berimbau', 'Cuíca', 'Zabumba', 'Pandeiro'] },
    ],
  },
  {
    id: 'cx24-historia', category: 'historia',
    groups: [
      { label: 'Guerras do século 20', items: ['Guerra da Coreia', 'Guerra do Vietnã', 'Guerra do Golfo', 'Guerra das Malvinas'] },
      { label: 'Revoluções', items: ['Revolução Francesa', 'Revolução Russa', 'Revolução Cubana', 'Revolução dos Cravos'] },
      { label: 'Rainhas famosas', items: ['Cleópatra', 'Vitória', 'Elizabeth I', 'Maria Antonieta'] },
      { label: 'Grandes epidemias', items: ['Peste Negra', 'Gripe Espanhola', 'Cólera', 'Covid-19'] },
    ],
  },
  {
    id: 'cx24-olimpicos', category: 'geral',
    groups: [
      { label: 'Estilos da natação', items: ['Crawl', 'Costas', 'Peito', 'Borboleta'] },
      { label: 'Aparelhos da ginástica artística', items: ['Trave', 'Barras assimétricas', 'Solo', 'Salto'] },
      { label: 'Provas do atletismo', items: ['Maratona', 'Salto com vara', 'Arremesso de peso', 'Lançamento de dardo'] },
      { label: 'Artes marciais', items: ['Judô', 'Caratê', 'Taekwondo', 'Jiu-jítsu'] },
    ],
  },
  {
    id: 'cx24-tecnologia', category: 'geral',
    groups: [
      { label: 'Fundadores de gigantes da tecnologia', items: ['Bill Gates', 'Steve Jobs', 'Mark Zuckerberg', 'Jeff Bezos'] },
      { label: 'Consoles de videogame', items: ['PlayStation', 'Xbox', 'Nintendo Switch', 'Mega Drive'] },
      { label: 'Personagens de videogame', items: ['Mario', 'Sonic', 'Pac-Man', 'Lara Croft'] },
      { label: 'Linguagens de programação', items: ['Python', 'Java', 'JavaScript', 'C++'] },
    ],
  },
  {
    id: 'cx24-palavras', category: 'geral',
    groups: [
      { label: 'Palíndromos', items: ['Arara', 'Osso', 'Radar', 'Reviver'] },
      { label: 'Onomatopeias', items: ['Atchim', 'Tique-taque', 'Cocoricó', 'Blá-blá-blá'] },
      { label: 'Gírias para dinheiro', items: ['Grana', 'Bufunfa', 'Tutu', 'Dindim'] },
      { label: 'Jeitos de chamar um amigo', items: ['Mano', 'Parça', 'Brother', 'Chapa'] },
    ],
  },
  {
    id: 'cx24-mitologia', category: 'historia',
    groups: [
      { label: 'Deuses nórdicos', items: ['Odin', 'Thor', 'Loki', 'Freya'] },
      { label: 'Deuses egípcios', items: ['Rá', 'Anúbis', 'Osíris', 'Ísis'] },
      { label: 'Deuses romanos', items: ['Júpiter', 'Marte', 'Vênus', 'Netuno'] },
      { label: 'Orixás', items: ['Iemanjá', 'Oxum', 'Ogum', 'Xangô'] },
    ],
  },
  {
    id: 'cx24-brasil', category: 'geral',
    groups: [
      { label: 'Praias famosas', items: ['Copacabana', 'Ipanema', 'Jericoacoara', 'Porto de Galinhas'] },
      { label: 'Parques nacionais', items: ['Iguaçu', 'Chapada Diamantina', 'Lençóis Maranhenses', 'Chapada dos Veadeiros'] },
      { label: 'Cidades históricas de Minas', items: ['Ouro Preto', 'Tiradentes', 'Mariana', 'Diamantina'] },
      { label: 'Capitais planejadas', items: ['Brasília', 'Belo Horizonte', 'Goiânia', 'Palmas'] },
    ],
  },
  {
    id: 'cx24-anime', category: 'anime',
    groups: [
      { label: 'Usam o Sharingan (Naruto)', items: ['Sasuke', 'Itachi', 'Kakashi', 'Obito'] },
      { label: 'Hunter x Hunter', items: ['Gon', 'Killua', 'Kurapika', 'Leorio'] },
      { label: 'Jujutsu Kaisen', items: ['Yuji', 'Megumi', 'Nobara', 'Gojo'] },
      { label: 'Fullmetal Alchemist', items: ['Edward', 'Alphonse', 'Roy Mustang', 'Winry'] },
    ],
  },
  {
    id: 'cx24-pokemon', category: 'anime',
    groups: [
      { label: 'Evoluções do Eevee', items: ['Vaporeon', 'Jolteon', 'Flareon', 'Espeon'] },
      { label: 'Pokémon fantasmas', items: ['Gastly', 'Haunter', 'Gengar', 'Duskull'] },
      { label: 'Pokémon voadores', items: ['Pidgey', 'Spearow', 'Zubat', 'Pidgeot'] },
      { label: 'Pokémon de pedra', items: ['Geodude', 'Onix', 'Rhyhorn', 'Graveler'] },
    ],
  },
];

// ---------------------------------------------------------------- Quem é?

export const WHOIS_R24: WhoIsCard[] = [
  {
    id: 'w24-drummond', category: 'geral', answer: 'Carlos Drummond de Andrade', aliases: ['drummond', 'carlos drummond'],
    clues: [
      'Nasceu em Itabira, Minas Gerais, em 1902.',
      'Foi funcionário público por décadas, no Ministério da Educação.',
      'Escreveu o poema do "E agora, José?".',
      'Um poema seu diz: "No meio do caminho tinha uma pedra".',
      'Tem uma estátua sentada num banco da praia de Copacabana. É um dos maiores poetas do Brasil.',
    ],
  },
  {
    id: 'w24-lobato', category: 'geral', answer: 'Monteiro Lobato', aliases: ['lobato'],
    clues: [
      'Nasceu em Taubaté, São Paulo, em 1882.',
      'Foi preso no governo Vargas por defender o petróleo brasileiro.',
      'Criou o Jeca Tatu, o caipira mais famoso da literatura.',
      'É um dos pais da literatura infantil brasileira.',
      'Criou o Sítio do Picapau Amarelo, com a boneca Emília.',
    ],
  },
  {
    id: 'w24-vinicius', category: 'geral', answer: 'Vinicius de Moraes', aliases: ['vinicius', 'poetinha'],
    clues: [
      'Nasceu no Rio de Janeiro, em 1913, e foi diplomata.',
      'Casou-se nove vezes.',
      'Escreveu a peça "Orfeu da Conceição", que virou o filme "Orfeu Negro".',
      'Escreveu: "que não seja imortal, posto que é chama, mas que seja infinito enquanto dure".',
      'Fez a letra de "Garota de Ipanema", com Tom Jobim.',
    ],
  },
  {
    id: 'w24-raul', category: 'geral', answer: 'Raul Seixas', aliases: ['raul', 'raulzito', 'maluco beleza'],
    clues: [
      'Nasceu em Salvador, em 1945, e morreu em 1989.',
      'Fez vários sucessos em parceria com Paulo Coelho.',
      'Pregava a "Sociedade Alternativa".',
      'Cantou "Metamorfose Ambulante" e "Gita".',
      'Pai do rock brasileiro: em todo show alguém grita o nome dele pedindo música.',
    ],
  },
  {
    id: 'w24-elza', category: 'geral', answer: 'Elza Soares', aliases: ['elza'],
    clues: [
      'Nasceu no Rio de Janeiro, em 1930.',
      'Num programa de calouros de Ary Barroso, disse que vinha do "planeta fome".',
      'Foi casada com o craque Garrincha.',
      'Gravou o disco "A Mulher do Fim do Mundo", em 2015.',
      'Foi eleita numa votação da rádio BBC a cantora brasileira do milênio.',
    ],
  },
  {
    id: 'w24-rita-lee', category: 'geral', answer: 'Rita Lee', aliases: ['rita'],
    clues: [
      'Nasceu em São Paulo, em 1947, e morreu em 2023.',
      'Começou na banda Os Mutantes.',
      'Fez parceria com o marido, Roberto de Carvalho.',
      'Cantou "Ovelha Negra", "Lança Perfume" e "Mania de Você".',
      'É chamada de Rainha do Rock brasileiro.',
    ],
  },
  {
    id: 'w24-guga', category: 'geral', answer: 'Gustavo Kuerten', aliases: ['guga', 'kuerten'],
    clues: [
      'Nasceu em Florianópolis, em 1976.',
      'Terminou o ano de 2000 como número 1 do mundo.',
      'Ganhou o mesmo torneio três vezes: em 1997, 2000 e 2001.',
      'Desenhou um coração no saibro de Paris.',
      'É o maior tenista da história do Brasil, tricampeão de Roland Garros.',
    ],
  },
  {
    id: 'w24-chacrinha', category: 'geral', answer: 'Chacrinha', aliases: ['abelardo barbosa', 'velho guerreiro'],
    clues: [
      'Nasceu em Surubim, Pernambuco, em 1917.',
      'Começou no rádio, antes de ir para a TV.',
      'Dizia: "Quem não se comunica se trumbica".',
      'Jogava bacalhau na plateia e tocava uma buzina.',
      'Apresentador de auditório de roupas malucas, com as chacretes no palco.',
    ],
  },
  {
    id: 'w24-hebe', category: 'geral', answer: 'Hebe Camargo', aliases: ['hebe'],
    clues: [
      'Nasceu em Taubaté, São Paulo, em 1929.',
      'Começou como cantora, nos anos 1940.',
      'Por décadas recebeu os maiores nomes do Brasil no seu sofá.',
      'Chamava todo mundo de "gracinha" e dava selinho nos convidados.',
      'Apresentadora loira, rainha da TV brasileira, morreu em 2012.',
    ],
  },
  {
    id: 'w24-darwin', category: 'historia', answer: 'Charles Darwin', aliases: ['darwin'],
    clues: [
      'Nasceu na Inglaterra em 1809, no mesmo dia que Abraham Lincoln.',
      'Largou a faculdade de Medicina e foi estudar para ser padre.',
      'Passou cinco anos viajando no navio Beagle, inclusive pelo Brasil.',
      'Estudou os tentilhões das Ilhas Galápagos.',
      'Escreveu "A Origem das Espécies" e explicou a evolução pela seleção natural.',
    ],
  },
  {
    id: 'w24-hawking', category: 'geral', answer: 'Stephen Hawking', aliases: ['hawking'],
    clues: [
      'Nasceu em Oxford, em 1942, 300 anos depois da morte de Galileu.',
      'Aos 21 anos, descobriu uma doença que paralisa os músculos (a ELA).',
      'Mostrou que os buracos negros emitem radiação.',
      'Escreveu o best-seller "Uma Breve História do Tempo".',
      'Físico britânico que falava com voz de computador, numa cadeira de rodas.',
    ],
  },
  {
    id: 'w24-oswaldo-cruz', category: 'historia', answer: 'Oswaldo Cruz', aliases: ['oswaldo'],
    clues: [
      'Nasceu em São Luiz do Paraitinga, São Paulo, em 1872.',
      'Estudou no Instituto Pasteur, em Paris.',
      'Comandou o combate à febre amarela e à peste no Rio de Janeiro.',
      'A vacinação obrigatória que defendia provocou a Revolta da Vacina, em 1904.',
      'Médico sanitarista que dá nome à Fiocruz.',
    ],
  },
  {
    id: 'w24-chaves', category: 'geral', answer: 'Chaves', aliases: ['el chavo', 'chavo', 'chavinho'],
    clues: [
      'Personagem de TV mexicano, criado no começo dos anos 1970.',
      'Tem oito anos e vive numa vila.',
      'Adora sanduíche de presunto.',
      'Vive dizendo "foi sem querer querendo".',
      'Se esconde num barril. O SBT reprisa a série há décadas.',
    ],
  },
  {
    id: 'w24-bob-esponja', category: 'geral', answer: 'Bob Esponja', aliases: ['bob esponja calca quadrada', 'spongebob', 'bob'],
    clues: [
      'Foi criado por um professor de biologia marinha, Stephen Hillenburg.',
      'Trabalha como cozinheiro numa lanchonete.',
      'O melhor amigo é uma estrela-do-mar chamada Patrick.',
      'Faz o hambúrguer de siri, de receita secreta.',
      'Mora num abacaxi no fundo do mar.',
    ],
  },
  {
    id: 'w24-mario', category: 'geral', answer: 'Super Mario', aliases: ['mario', 'mario bros'],
    clues: [
      'Apareceu pela primeira vez em 1981, chamado de Jumpman.',
      'Foi criado por Shigeru Miyamoto.',
      'Tem um irmão mais alto, de roupa verde.',
      'Come cogumelos para crescer.',
      'Encanador italiano de boné vermelho, mascote da Nintendo, que salva a Princesa Peach.',
    ],
  },
  {
    id: 'w24-harry', category: 'geral', answer: 'Harry Potter', aliases: ['harry', 'potter'],
    clues: [
      'Nasceu em 31 de julho, numa história criada nos anos 1990.',
      'Morou anos num armário debaixo da escada, na casa dos tios.',
      'Joga como apanhador no quadribol.',
      'Tem uma cicatriz em forma de raio na testa.',
      'O bruxo de óculos da Grifinória, inimigo de Voldemort.',
    ],
  },
  {
    id: 'w24-edward', category: 'anime', answer: 'Edward Elric', aliases: ['edward', 'elric', 'ed elric'],
    clues: [
      'Virou alquimista do Estado aos 12 anos, o mais jovem da história.',
      'Tem um braço e uma perna de metal (automail).',
      'O irmão mais novo virou uma alma presa numa armadura.',
      'Os dois tentaram trazer a mãe de volta à vida, e deu tudo errado.',
      'O "Alquimista de Aço", baixinho e loiro, irmão de Alphonse.',
    ],
  },
  {
    id: 'w24-saitama', category: 'anime', answer: 'Saitama', aliases: ['one punch man'],
    clues: [
      'Treinou com cem flexões, cem abdominais, cem agachamentos e 10 km de corrida por dia.',
      'Ficou careca por causa do treino.',
      'O discípulo dele é o ciborgue Genos.',
      'Vive entediado porque vence qualquer inimigo com um soco.',
      'Herói careca de capa, protagonista do anime do "soco único".',
    ],
  },
  {
    id: 'w24-gon', category: 'anime', answer: 'Gon', aliases: ['gon freecss', 'gon freaks'],
    clues: [
      'Cresceu numa ilha, criado pela tia Mito.',
      'Saiu de casa para encontrar o pai, Ging.',
      'Pescador, usa uma vara de pescar como arma.',
      'O melhor amigo é Killua, de uma família de assassinos.',
      'O garoto de cabelo espetado verde-escuro que prestou o Exame Hunter, em Hunter x Hunter.',
    ],
  },
];

// ---------------------------------------------------------------- Top 10

export const TOP10_R24: Top10List[] = [
  {
    id: 'oscars-recordistas',
    category: 'geral',
    title: 'Filmes com mais Oscars (até a cerimônia de 2025)',
    source: 'Academia de Hollywood, pela lista de filmes mais premiados da Wikipédia',
    items: [
      it(1, 'Ben-Hur', '1959 · 11 Oscars', ['ben hur']),
      it(1, 'Titanic', '1997 · 11 Oscars'),
      it(1, 'O Retorno do Rei', 'O Senhor dos Anéis, 2003 · 11 Oscars', ['retorno do rei', 'senhor dos aneis', 'o senhor dos aneis']),
      it(4, 'Amor, Sublime Amor', '1961 · 10 Oscars', ['amor sublime amor', 'west side story']),
      it(5, 'Gigi', '1958 · 9 Oscars'),
      it(5, 'O Último Imperador', '1987 · 9 Oscars', ['ultimo imperador']),
      it(5, 'O Paciente Inglês', '1996 · 9 Oscars', ['paciente ingles']),
    ],
  },
  {
    id: 'corpo-elementos',
    category: 'geral',
    title: 'Elementos mais abundantes no corpo humano (em massa)',
    source: 'Composição do corpo humano (valores aproximados de livros de fisiologia)',
    items: [
      it(1, 'Oxigênio', 'cerca de 65%', ['oxigenio']),
      it(2, 'Carbono', 'cerca de 18%'),
      it(3, 'Hidrogênio', 'cerca de 10%', ['hidrogenio']),
      it(4, 'Nitrogênio', 'cerca de 3%', ['nitrogenio', 'azoto']),
      it(5, 'Cálcio', 'cerca de 1,5%', ['calcio']),
      it(6, 'Fósforo', 'cerca de 1%', ['fosforo']),
    ],
  },
  {
    id: 'star-wars-saga',
    category: 'geral',
    title: 'Os 9 episódios da saga Skywalker, de Star Wars, em ordem',
    source: 'Lucasfilm (numeração oficial dos episódios)',
    items: [
      it(1, 'A Ameaça Fantasma', 'Episódio I · 1999', ['ameaca fantasma']),
      it(2, 'Ataque dos Clones', 'Episódio II · 2002', ['o ataque dos clones']),
      it(3, 'A Vingança dos Sith', 'Episódio III · 2005', ['vinganca dos sith']),
      it(4, 'Uma Nova Esperança', 'Episódio IV · 1977', ['nova esperanca']),
      it(5, 'O Império Contra-Ataca', 'Episódio V · 1980', ['imperio contra ataca', 'o imperio contra ataca']),
      it(6, 'O Retorno de Jedi', 'Episódio VI · 1983', ['retorno de jedi', 'o retorno do jedi']),
      it(7, 'O Despertar da Força', 'Episódio VII · 2015', ['despertar da forca']),
      it(8, 'Os Últimos Jedi', 'Episódio VIII · 2017', ['ultimos jedi']),
      it(9, 'A Ascensão Skywalker', 'Episódio IX · 2019', ['ascensao skywalker']),
    ],
  },
  {
    id: 'pixar-1-10',
    category: 'geral',
    title: 'Os 10 primeiros longas da Pixar, em ordem de lançamento',
    source: 'Pixar Animation Studios (filmografia oficial)',
    items: [
      it(1, 'Toy Story', '1995'),
      it(2, 'Vida de Inseto', '1998', ['vida de inseto']),
      it(3, 'Toy Story 2', '1999'),
      it(4, 'Monstros S.A.', '2001', ['monstros sa', 'monstros s a', 'monstros']),
      it(5, 'Procurando Nemo', '2003', ['nemo']),
      it(6, 'Os Incríveis', '2004', ['incriveis']),
      it(7, 'Carros', '2006'),
      it(8, 'Ratatouille', '2007'),
      it(9, 'WALL-E', '2008', ['wall e', 'walle']),
      it(10, 'Up', '2009', ['up altas aventuras']),
    ],
  },
  {
    id: 'mcu-fase-2',
    category: 'geral',
    title: 'Filmes da Fase 2 da Marvel no cinema, em ordem de lançamento',
    source: 'Marvel Studios (divisão oficial das fases)',
    items: [
      it(1, 'Homem de Ferro 3', '2013'),
      it(2, 'Thor: O Mundo Sombrio', '2013', ['thor o mundo sombrio', 'o mundo sombrio', 'thor 2']),
      it(3, 'Capitão América: O Soldado Invernal', '2014', ['soldado invernal', 'capitao america 2', 'o soldado invernal']),
      it(4, 'Guardiões da Galáxia', '2014', ['guardioes da galaxia']),
      it(5, 'Vingadores: Era de Ultron', '2015', ['era de ultron', 'vingadores 2']),
      it(6, 'Homem-Formiga', '2015', ['homem formiga']),
    ],
  },
  {
    id: 'planetas-distancia',
    category: 'geral',
    title: 'Planetas do Sistema Solar, do mais perto ao mais longe do Sol',
    source: 'NASA (distância média ao Sol)',
    items: [
      it(1, 'Mercúrio', '58 milhões de km', ['mercurio']),
      it(2, 'Vênus', '108 milhões de km', ['venus']),
      it(3, 'Terra', '150 milhões de km'),
      it(4, 'Marte', '228 milhões de km'),
      it(5, 'Júpiter', '778 milhões de km', ['jupiter']),
      it(6, 'Saturno', '1,4 bilhão de km'),
      it(7, 'Urano', '2,9 bilhões de km'),
      it(8, 'Netuno', '4,5 bilhões de km'),
    ],
  },
  {
    id: 'arco-iris',
    category: 'geral',
    title: 'As cores do arco-íris, de fora para dentro',
    source: 'Espectro da luz visível (a conta tradicional de Newton, com 7 cores)',
    items: [
      it(1, 'Vermelho', 'a de fora'),
      it(2, 'Laranja', '', ['alaranjado']),
      it(3, 'Amarelo', ''),
      it(4, 'Verde', ''),
      it(5, 'Azul', ''),
      it(6, 'Anil', '', ['indigo', 'índigo']),
      it(7, 'Violeta', 'a de dentro', ['roxo']),
    ],
  },
  {
    id: 'iniciais-fogo',
    category: 'anime',
    title: 'Os Pokémon iniciais de fogo, geração por geração',
    source: 'The Pokémon Company (Pokédex nacional)',
    items: [
      it(1, 'Charmander', 'Kanto'),
      it(2, 'Cyndaquil', 'Johto'),
      it(3, 'Torchic', 'Hoenn'),
      it(4, 'Chimchar', 'Sinnoh'),
      it(5, 'Tepig', 'Unova'),
      it(6, 'Fennekin', 'Kalos'),
      it(7, 'Litten', 'Alola'),
      it(8, 'Scorbunny', 'Galar'),
      it(9, 'Fuecoco', 'Paldea'),
    ],
  },
  {
    id: 'iniciais-agua',
    category: 'anime',
    title: 'Os Pokémon iniciais de água, geração por geração',
    source: 'The Pokémon Company (Pokédex nacional)',
    items: [
      it(1, 'Squirtle', 'Kanto'),
      it(2, 'Totodile', 'Johto'),
      it(3, 'Mudkip', 'Hoenn'),
      it(4, 'Piplup', 'Sinnoh'),
      it(5, 'Oshawott', 'Unova'),
      it(6, 'Froakie', 'Kalos'),
      it(7, 'Popplio', 'Alola'),
      it(8, 'Sobble', 'Galar'),
      it(9, 'Quaxly', 'Paldea'),
    ],
  },
];
