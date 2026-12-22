import type { ContentCategory } from '../../game/types';
import type { CaoFact } from './cao';
import type { Card } from './cards';
import type { ChuteQuestion } from './chute';
import type { ConexoesPuzzle } from './conexoes';
import type { FactCard } from './fato';
import type { IntrusoSet } from './intruso';
import type { TimelineEvent } from './linha';
import type { MariaPrompt } from './maria';
import type { ProibidaCard } from './proibida';
import type { WhoIsCard } from './whois';

/**
 * Rodada 65 (22/12/2026): o lote da grande atualização. Só fatos estáveis e
 * fechados; nada do que ainda pode mudar em 2026.
 */
const c = (id: string, category: ContentCategory, prompt: string, answer: string, aliases: string[] = []): Card => ({
  id: `${id}`, category, prompt, answer, ...(aliases.length ? { aliases } : {}),
});
const f = (id: string, category: ContentCategory, fact: boolean, text: string, why: string): FactCard => ({ id: `f65-${id}`, category, fact, text, why });
const e = (id: string, category: ContentCategory, year: number, text: string): TimelineEvent => ({ id: `t65-${id}`, category, year, text });
const q = (id: string, category: ContentCategory, prompt: string, answer: number, unit?: string): ChuteQuestion => ({ id: `c65-${id}`, category, prompt, answer, ...(unit ? { unit } : {}) });
type Four = [string, string, string, string];
const g = (label: string, ...items: Four) => ({ label, items });
const cx = (id: string, category: ContentCategory, ...groups: ConexoesPuzzle['groups']): ConexoesPuzzle => ({ id: `cx65-${id}`, category, groups });
const who = (id: string, category: ContentCategory, answer: string, aliases: string[], ...clues: WhoIsCard['clues']): WhoIsCard => ({ id: `w65-${id}`, category, answer, aliases, clues }) as WhoIsCard;
const ca = (id: string, text: string, a: string, house: [string, string], aliases: string[] = []): CaoFact => ({ id: `ca65-${id}`, q: text, a, house, ...(aliases.length ? { aliases } : {}) });
const it = (id: string, category: ContentCategory, members: Four, intruder: string, reason: string): IntrusoSet => ({ id: `i65-${id}`, category, members, intruder, reason });

// ---------------------------------------------------------------- Conexões

export const CONEXOES_R65: ConexoesPuzzle[] = [
  cx('clubes-europa', 'futebol',
    g('Clubes franceses', 'Lyon', 'Monaco', 'Lille', 'Nantes'), g('Clubes alemães', 'Dortmund', 'Leverkusen', 'Schalke', 'Werder Bremen'),
    g('Clubes italianos', 'Napoli', 'Roma', 'Lazio', 'Fiorentina'), g('Clubes espanhóis', 'Sevilla', 'Valencia', 'Villarreal', 'Real Betis')),
  cx('clubes-america', 'futebol',
    g('Clubes uruguaios', 'Peñarol', 'Defensor', 'Danubio', 'Montevideo Wanderers'), g('Clubes chilenos', 'Colo-Colo', 'Universidad de Chile', 'Cobreloa', 'Huachipato'),
    g('Clubes colombianos', 'Millonarios', 'Junior', 'Deportivo Cali', 'Once Caldas'), g('Clubes paraguaios', 'Olimpia', 'Cerro Porteño', 'Libertad', 'Sportivo Luqueño')),
  cx('estadios-mundo', 'futebol',
    g('Estádios da Argentina', 'La Bombonera', 'Monumental de Núñez', 'Nuevo Gasómetro', 'Gigante de Arroyito'), g('Estádios de Portugal', 'Estádio da Luz', 'Dragão', 'José Alvalade', 'Bessa'),
    g('Estádios da França', 'Parc des Princes', 'Vélodrome', 'Stade de France', 'Geoffroy-Guichard'), g('Estádios do México', 'Azteca', 'Akron', 'Jalisco', 'Olímpico Universitário')),
  cx('capitaes', 'futebol',
    g('Capitães do Brasil campeões do mundo', 'Bellini', 'Mauro Ramos', 'Carlos Alberto Torres', 'Dunga'), g('Capitães estrangeiros campeões do mundo', 'Beckenbauer', 'Maradona', 'Casillas', 'Lahm'),
    g('Brasileiros eleitos o melhor do mundo', 'Romário', 'Rivaldo', 'Kaká', 'Ronaldinho'), g('Goleiros brasileiros que jogaram na Europa', 'Alisson', 'Ederson', 'Dida', 'Júlio César')),
  cx('cores', 'geral',
    g('Tons de azul', 'Marinho', 'Turquesa', 'Celeste', 'Anil'), g('Tons de vermelho', 'Escarlate', 'Carmim', 'Bordô', 'Rubi'),
    g('Tons de verde', 'Musgo', 'Oliva', 'Bandeira', 'Limão'), g('Tons de amarelo', 'Mostarda', 'Ouro', 'Canário', 'Gema')),
  cx('racas', 'geral',
    g('Raças de cachorro', 'Poodle', 'Pug', 'Beagle', 'Dálmata'), g('Raças de gato', 'Persa', 'Siamês', 'Maine Coon', 'Sphynx'),
    g('Raças de cavalo', 'Mangalarga', 'Quarto de Milha', 'Puro-sangue Inglês', 'Appaloosa'), g('Raças de gado', 'Nelore', 'Angus', 'Gir', 'Hereford')),
  cx('jogos-sinais', 'geral',
    g('Signos do zodíaco', 'Áries', 'Touro', 'Libra', 'Escorpião'), g('Animais do horóscopo chinês', 'Rato', 'Dragão', 'Serpente', 'Galo'),
    g('Naipes do baralho', 'Copas', 'Paus', 'Ouros', 'Espadas'), g('Peças do xadrez', 'Torre', 'Bispo', 'Peão', 'Dama')),
  cx('partes', 'geral',
    g('Partes do carro', 'Volante', 'Embreagem', 'Para-brisa', 'Capô'), g('Partes da bicicleta', 'Guidão', 'Selim', 'Garfo', 'Bagageiro traseiro'),
    g('Partes do avião', 'Asa', 'Turbina', 'Trem de pouso', 'Flap'), g('Partes do navio', 'Proa', 'Popa', 'Convés', 'Casco')),
  cx('capitais-regioes', 'geral',
    g('Capitais do Sul e do Sudeste', 'Curitiba', 'Florianópolis', 'Vitória', 'Belo Horizonte'), g('Capitais do Norte', 'Belém', 'Manaus', 'Macapá', 'Rio Branco'),
    g('Capitais do Centro-Oeste', 'Goiânia', 'Cuiabá', 'Campo Grande', 'Brasília'), g('Capitais do Nordeste', 'Natal', 'Maceió', 'Teresina', 'Aracaju')),
  cx('mesa', 'geral',
    g('Jeitos de tomar café', 'Espresso', 'Cappuccino', 'Latte', 'Mocha'), g('Pães', 'Ciabatta', 'Baguete', 'Brioche', 'Focaccia'),
    g('Cortes de carne', 'Picanha', 'Maminha', 'Fraldinha', 'Alcatra'), g('Peixes', 'Tilápia', 'Salmão', 'Sardinha', 'Tambaqui')),
  cx('bar', 'geral',
    g('Drinks', 'Mojito', 'Margarita', 'Negroni', 'Cosmopolitan'), g('Uvas de vinho', 'Malbec', 'Merlot', 'Cabernet Sauvignon', 'Chardonnay'),
    g('Tipos de cerveja', 'Pilsen', 'IPA', 'Stout', 'Weiss'), g('Destilados', 'Vodca', 'Uísque', 'Rum', 'Tequila')),
  cx('lendas', 'geral',
    g('Heróis gregos', 'Hércules', 'Aquiles', 'Perseu', 'Teseu'), g('Monstros da mitologia grega', 'Medusa', 'Minotauro', 'Ciclope', 'Hidra'),
    g('Folclore brasileiro', 'Saci', 'Curupira', 'Iara', 'Boitatá'), g('Monstros do cinema de terror', 'Drácula', 'Frankenstein', 'Múmia', 'Zumbi')),
  cx('livros-brasil', 'geral',
    g('Livros de Machado de Assis', 'Dom Casmurro', 'Quincas Borba', 'Esaú e Jacó', 'Helena'), g('Livros de Jorge Amado', 'Capitães da Areia', 'Tieta do Agreste', 'Mar Morto', 'Tenda dos Milagres'),
    g('Livros de Clarice Lispector', 'A Hora da Estrela', 'Laços de Família', 'Perto do Coração Selvagem', 'Água Viva'), g('Livros de Graciliano Ramos', 'Vidas Secas', 'São Bernardo', 'Angústia', 'Memórias do Cárcere')),
  cx('artes', 'geral',
    g('Movimentos da pintura', 'Cubismo', 'Impressionismo', 'Surrealismo', 'Expressionismo'), g('Gêneros de filme', 'Faroeste', 'Suspense', 'Terror', 'Ficção científica'),
    g('Gêneros musicais', 'Rock', 'Jazz', 'Reggae', 'Samba'), g('Tipos de texto', 'Conto', 'Crônica', 'Fábula', 'Poema')),
  cx('estojos', 'geral',
    g('Material escolar', 'Lápis', 'Borracha', 'Caderno', 'Apontador'), g('Ferramentas', 'Martelo', 'Alicate', 'Serrote', 'Chave de fenda'),
    g('Caixa de costura', 'Agulha', 'Dedal', 'Carretel', 'Botão'), g('Maquiagem', 'Batom', 'Rímel', 'Blush', 'Sombra')),
  cx('natureza-brasil', 'geral',
    g('Flores', 'Margarida', 'Girassol', 'Orquídea', 'Tulipa'), g('Árvores brasileiras', 'Ipê', 'Jacarandá', 'Pau-brasil', 'Araucária'),
    g('Cobras', 'Jiboia', 'Cascavel', 'Jararaca', 'Sucuri'), g('Aves brasileiras', 'Tucano', 'Arara', 'Sabiá', 'Bem-te-vi')),
  cx('povos', 'historia',
    g('Cidades da Antiguidade', 'Babilônia', 'Cartago', 'Esparta', 'Troia'), g('Povos das Américas antes de Colombo', 'Maias', 'Astecas', 'Incas', 'Olmecas'),
    g('Povos que invadiram o Império Romano', 'Hunos', 'Vândalos', 'Visigodos', 'Ostrogodos'), g('Dinastias da China', 'Ming', 'Qing', 'Han', 'Tang')),
  cx('lideres', 'historia',
    g('Presidentes dos Estados Unidos', 'George Washington', 'Abraham Lincoln', 'Franklin Roosevelt', 'John Kennedy'), g('Ditadores da Europa Ocidental', 'Hitler', 'Mussolini', 'Franco', 'Salazar'),
    g('Líderes de independência na América Latina', 'Simón Bolívar', 'San Martín', 'José Martí', 'Bernardo O\'Higgins'), g('Líderes da União Soviética', 'Lênin', 'Stálin', 'Khrushchev', 'Gorbachev')),
  cx('estado-brasileiro', 'politica',
    g('Ministérios', 'Fazenda', 'Saúde', 'Educação', 'Defesa'), g('Tribunais com sede em Brasília', 'STF', 'STJ', 'TSE', 'TST'),
    g('Cargos eleitos pelo voto', 'Vereador', 'Prefeito', 'Governador', 'Senador'), g('Casas do Legislativo', 'Câmara dos Deputados', 'Senado Federal', 'Assembleia Legislativa', 'Câmara Municipal')),
  cx('animes-poder', 'anime',
    g('Vilas ocultas de Naruto', 'Folha', 'Areia', 'Névoa', 'Nuvem'), g('Membros da Akatsuki', 'Itachi', 'Deidara', 'Kisame', 'Hidan'),
    g('Fusões de Dragon Ball', 'Gogeta', 'Vegetto', 'Gotenks', 'Kefla'), g('Titãs de Attack on Titan', 'Colossal', 'Encouraçado', 'Fêmea', 'Bestial')),
];

// ---------------------------------------------------------------- Quem É?

export const WHOIS_R65: WhoIsCard[] = [
  who('didi', 'futebol', 'Didi', ['waldyr pereira', 'valdir pereira'], 'Fiz o primeiro gol da história do Maracanã, em 1950.', 'Fui técnico do Peru na Copa de 1970.', 'Joguei no Real Madrid, mas não me entendi com Di Stéfano.', 'Fui eleito o melhor jogador da Copa de 1958.', 'Inventei a cobrança de falta chamada folha-seca.'),
  who('tostao', 'futebol', 'Tostão', ['eduardo goncalves de andrade'], 'Virei médico depois de parar de jogar.', 'Parei cedo, com menos de 30 anos, por um problema no olho.', 'Hoje escrevo colunas sobre futebol.', 'Sou o maior artilheiro da história do Cruzeiro.', 'Fui o camisa 9 do Brasil no tri de 1970.'),
  who('jairzinho', 'futebol', 'Jairzinho', ['jair ventura filho'], 'Joguei no Olympique de Marselha.', 'Ganhei a Libertadores de 1976 com o Cruzeiro.', 'Indiquei um garoto chamado Ronaldo, do São Cristóvão, ao Cruzeiro.', 'Sou ídolo do Botafogo e usei a camisa 7 no tri.', 'Fiz gol em todos os jogos da Copa de 1970: sou o Furacão da Copa.'),
  who('carlos-alberto', 'futebol', 'Carlos Alberto Torres', ['carlos alberto', 'capita'], 'Fui o técnico do Flamengo campeão brasileiro de 1983.', 'Joguei com Pelé e Beckenbauer no New York Cosmos.', 'Comecei no Fluminense e fiz história no Santos.', 'Fiz o quarto gol da final contra a Itália, depois de um passe de Pelé.', 'Sou o capitão que levantou a Jules Rimet em 1970.'),
  who('tele', 'futebol', 'Telê Santana', ['tele'], 'Como jogador, fui ídolo do Fluminense e chamado de Fio de Esperança.', 'Fui campeão do primeiro Campeonato Brasileiro, em 1971, com o Atlético-MG.', 'Dirigi a Seleção em duas Copas e perdi as duas jogando bonito.', 'A tragédia do Sarriá foi com o meu time.', 'Fui bicampeão mundial com o São Paulo, em 1992 e 1993.'),
  who('zagallo', 'futebol', 'Zagallo', ['mario jorge lobo zagallo', 'velho lobo'], 'Nasci em Alagoas e era ponta-esquerda.', 'Eu tinha uma superstição enorme com o número 13.', 'Ganhei duas Copas como jogador, em 1958 e 1962.', 'Fui o técnico do tri, em 1970, e o coordenador técnico do tetra.', 'Gritei para as câmeras: "Vocês vão ter que me engolir!"'),
  who('lewandowski', 'futebol', 'Robert Lewandowski', ['lewandowski', 'lewa'], 'Fiz 5 gols em 9 minutos, saindo do banco, em 2015.', 'Minha esposa é atleta de caratê e nutricionista.', 'Quebrei o recorde de gols numa temporada do Campeonato Alemão, com 41.', 'Joguei no Dortmund e no Bayern antes de ir para o Barcelona.', 'Sou o maior artilheiro da seleção da Polônia.'),
  who('ibra', 'futebol', 'Ibrahimović', ['zlatan ibrahimovic', 'zlatan', 'ibra', 'ibrahimovic'], 'Pratiquei taekwondo, e isso aparece nos meus gols.', 'Fui campeão na Holanda, na Itália, na Espanha e na França.', 'Fiz um gol de bicicleta de fora da área contra a Inglaterra, em 2012.', 'Falo de mim na terceira pessoa e me comparo a um leão.', 'Sou sueco e o maior artilheiro da seleção do meu país.'),
  who('drogba', 'futebol', 'Didier Drogba', ['drogba'], 'Pedi de joelhos, pela TV, o fim da guerra civil no meu país.', 'Joguei no Olympique de Marselha antes de ir para a Inglaterra.', 'Fui duas vezes artilheiro do Campeonato Inglês.', 'Empatei a final da Champions de 2012 de cabeça e bati o pênalti do título.', 'Sou da Costa do Marfim e ídolo do Chelsea.'),
  who('etoo', 'futebol', 'Samuel Eto\'o', ['etoo', 'eto o', 'samuel etoo'], 'Ganhei o ouro olímpico em 2000, nos pênaltis, contra a Espanha.', 'Fui quatro vezes o melhor jogador da África.', 'Fiz gol em duas finais de Champions, em 2006 e 2009.', 'Ganhei a tríplice coroa em dois anos seguidos, por dois clubes diferentes.', 'Sou camaronês e joguei no Barcelona e na Inter.'),
  who('neuer', 'futebol', 'Manuel Neuer', ['neuer'], 'Nasci em Gelsenkirchen e comecei no clube da cidade, o Schalke.', 'Ganhei a Luva de Ouro numa Copa do Mundo.', 'Sou famoso por sair da área e jogar com os pés, como um líbero.', 'Estava em campo no 7 a 1, do lado que ganhou.', 'Sou o goleiro alemão que virou lenda do Bayern.'),
  who('casillas', 'futebol', 'Iker Casillas', ['casillas'], 'Sofri um infarto durante um treino, no Porto, em 2019.', 'Beijei uma repórter ao vivo depois de ganhar a Copa.', 'Estreei no profissional do meu clube com 18 anos.', 'Defendi com o pé o chute de Robben na final de 2010.', 'Fui o goleiro e capitão da Espanha campeã do mundo.'),
  who('beckham', 'futebol', 'David Beckham', ['beckham'], 'Fiz um gol do meio de campo contra o Wimbledon, em 1996.', 'Fui expulso contra a Argentina na Copa de 1998.', 'Sou casado com uma ex-Spice Girl.', 'Vesti a 7 do Manchester United e bati faltas perfeitas.', 'Sou um dos donos do Inter Miami.'),
  who('formiga', 'futebol', 'Formiga', ['miraildes maciel mota'], 'Nasci em Salvador, em 1978, e fiz carreira no meio-campo.', 'Tenho duas pratas olímpicas, de 2004 e 2008.', 'Joguei no PSG, da França.', 'Meu apelido é o de um bicho pequeno e trabalhador.', 'Disputei sete Copas do Mundo, um recorde.'),
  who('batistuta', 'futebol', 'Gabriel Batistuta', ['batistuta', 'batigol'], 'Caí para a segunda divisão com o meu clube italiano e fiquei para subir.', 'Fui campeão italiano com a Roma, em 2001.', 'Fiz três gols num jogo em duas Copas diferentes.', 'Ganhei uma estátua em Florença.', 'Sou argentino e o maior ídolo da Fiorentina.'),
  who('gonzaga', 'geral', 'Luiz Gonzaga', ['gonzagao', 'luis gonzaga', 'rei do baiao'], 'Nasci em Exu, no sertão de Pernambuco.', 'Fui soldado antes de virar artista.', 'Meu filho também foi um cantor famoso.', 'Eu me apresentava de chapéu de couro e sanfona.', 'Cantei "Asa Branca" e virei rei de um ritmo nordestino.'),
  who('cazuza', 'geral', 'Cazuza', ['agenor de miranda araujo neto'], 'Meu nome de batismo é Agenor.', 'Meu pai comandava uma gravadora.', 'Cantei no primeiro Rock in Rio, em 1985, com a minha banda.', 'Saí do Barão Vermelho para fazer carreira solo.', 'Sou o autor de "Exagerado" e "O Tempo Não Para".'),
  who('renato-russo', 'geral', 'Renato Russo', ['renato manfredini junior'], 'Fui professor de inglês em Brasília.', 'Meu sobrenome artístico homenageia pensadores e um pintor.', 'Minha primeira banda foi a Aborto Elétrico.', 'Escrevi a história de João de Santo Cristo.', 'Fui o vocalista da Legião Urbana.'),
  who('portinari', 'geral', 'Candido Portinari', ['portinari'], 'Nasci numa fazenda de café em Brodowski, no interior paulista.', 'Pintei cenas de futebol, circo e trabalho na roça.', 'As tintas que eu usava me envenenaram aos poucos.', 'Fiz os painéis "Guerra e Paz", que ficam na sede da ONU.', 'Pintei "O Lavrador de Café" e "Retirantes".'),
  who('aleijadinho', 'geral', 'Aleijadinho', ['antonio francisco lisboa'], 'Nasci em Vila Rica, no século 18.', 'Meu pai era um arquiteto português, e minha mãe, uma mulher escravizada.', 'Trabalhei com pedra-sabão e madeira.', 'Uma doença deformou as minhas mãos, e daí vem o meu apelido.', 'Esculpi os 12 profetas de Congonhas, em Minas.'),
  who('castro-alves', 'geral', 'Castro Alves', [], 'Nasci na Bahia e morri com apenas 24 anos.', 'Amei uma atriz portuguesa, Eugênia Câmara.', 'Perdi um pé depois de um acidente numa caçada.', 'Uma praça famosa de Salvador tem o meu nome.', 'Escrevi "O Navio Negreiro" e fui o Poeta dos Escravos.'),
  who('jo-soares', 'geral', 'Jô Soares', ['jo', 'jose eugenio soares'], 'Estudei na Suíça e falava várias línguas.', 'Escrevi um romance em que Sherlock Holmes vem ao Brasil.', 'Tive um programa de humor chamado "Viva o Gordo".', 'Entrevistei milhares de pessoas, com uma banda no palco.', 'Eu me despedia com um "beijo do gordo".'),
  who('bolt', 'geral', 'Usain Bolt', ['bolt'], 'Meu primeiro esporte foi o críquete.', 'Comi nuggets de frango durante os Jogos de Pequim.', 'Ganhei as mesmas provas em três Olimpíadas seguidas.', 'Corri 100 metros em 9 segundos e 58.', 'Sou o jamaicano que comemorava imitando um raio.'),
  who('phelps', 'geral', 'Michael Phelps', ['phelps'], 'Nasci em Baltimore e tive diagnóstico de TDAH na infância.', 'Meu técnico foi sempre o mesmo, Bob Bowman.', 'Ganhei 8 ouros numa única Olimpíada, em 2008.', 'Minha melhor prova era no estilo borboleta.', 'Sou o maior medalhista olímpico da história, com 28 medalhas.'),
  who('serena', 'geral', 'Serena Williams', ['serena'], 'Aprendi o meu esporte em quadras públicas da Califórnia, com o meu pai.', 'Ganhei um torneio gigante grávida, em 2017.', 'Joguei muitas finais contra a minha irmã mais velha.', 'Tenho 23 títulos de Grand Slam em simples.', 'Sou uma tenista americana, irmã da Venus.'),
  who('jordan', 'geral', 'Michael Jordan', ['jordan'], 'Fui cortado do time principal da escola quando era adolescente.', 'Larguei tudo por um tempo para jogar beisebol.', 'Contracenei com o Pernalonga no cinema.', 'Meu nome virou marca de tênis.', 'Ganhei seis títulos da NBA com o Chicago Bulls, com a camisa 23.'),
  who('ali', 'geral', 'Muhammad Ali', ['mohamed ali', 'cassius clay'], 'Comecei a lutar depois que roubaram a minha bicicleta.', 'Perdi o meu título por me recusar a ir para a Guerra do Vietnã.', 'Acendi a pira dos Jogos de Atlanta, em 1996.', 'Venci George Foreman no Zaire, em 1974.', 'Eu flutuava como borboleta e ferroava como abelha.'),
  who('mozart', 'geral', 'Mozart', ['wolfgang amadeus mozart', 'amadeus mozart'], 'Nasci em Salzburgo, na Áustria.', 'Meu pai me levava para tocar nas cortes da Europa quando eu era criança.', 'Morri aos 35 anos e deixei um réquiem pela metade.', 'Escrevi a ópera "A Flauta Mágica".', 'Compus "Uma Pequena Serenata Noturna" e a "Marcha Turca".'),
  who('agatha', 'geral', 'Agatha Christie', [], 'Trabalhei como enfermeira na guerra e aprendi sobre venenos.', 'Desapareci por 11 dias, em 1926, e o país inteiro me procurou.', 'Uma peça minha está em cartaz em Londres desde 1952.', 'Criei a Miss Marple e o Hercule Poirot.', 'Escrevi "Assassinato no Expresso do Oriente".'),
  who('rowling', 'geral', 'J. K. Rowling', ['jk rowling', 'rowling', 'joanne rowling'], 'Fui professora de inglês em Portugal.', 'Várias editoras recusaram o meu primeiro livro.', 'Também escrevo romances policiais como Robert Galbraith.', 'Tive a minha grande ideia num trem atrasado para Londres.', 'Criei a escola de Hogwarts.'),
  who('malala', 'geral', 'Malala', ['malala yousafzai'], 'Meu pai era dono de uma escola.', 'Escrevi um blog com nome falso para a BBC.', 'Sofri um atentado dentro do ônibus escolar, em 2012.', 'Ganhei o Nobel da Paz aos 17 anos, a pessoa mais jovem até hoje.', 'Sou paquistanesa e luto pela educação das meninas.'),
  who('sherlock', 'geral', 'Sherlock Holmes', ['sherlock', 'holmes'], 'Toco violino e faço experiências de química em casa.', 'Meu irmão mais velho se chama Mycroft.', 'Meu maior inimigo é o professor Moriarty.', 'Moro no número 221B da Baker Street.', 'Meu parceiro é o doutor Watson.'),
  who('caxias', 'historia', 'Duque de Caxias', ['caxias', 'luis alves de lima e silva'], 'Venci a Balaiada, no Maranhão, e ganhei o meu primeiro título.', 'Ajudei a encerrar a Revolução Farroupilha.', 'Comandei as tropas brasileiras na Guerra do Paraguai.', 'Uma cidade da Baixada Fluminense tem o meu nome.', 'Sou o patrono do Exército Brasileiro.'),
  who('deodoro', 'historia', 'Marechal Deodoro', ['deodoro da fonseca', 'marechal deodoro da fonseca', 'deodoro'], 'Nasci em Alagoas, e a minha cidade hoje tem o meu nome.', 'Eu era amigo do imperador.', 'Renunciei em novembro de 1891.', 'Meu vice e sucessor foi Floriano Peixoto.', 'Proclamei a República e fui o primeiro presidente do Brasil.'),
  who('rui', 'historia', 'Rui Barbosa', ['ruy barbosa'], 'Nasci em Salvador, em 1849.', 'Fui o primeiro ministro da Fazenda da República.', 'Perdi duas eleições para presidente.', 'Presidi a Academia Brasileira de Letras depois de Machado de Assis.', 'Ganhei o apelido de Águia de Haia.'),
  who('leopoldina', 'historia', 'Imperatriz Leopoldina', ['leopoldina', 'maria leopoldina', 'dona leopoldina'], 'Eu era arquiduquesa da Áustria.', 'Trouxe cientistas e naturalistas comigo para o Brasil.', 'Presidi a reunião que decidiu pela Independência, dias antes do grito.', 'Uma escola de samba do Rio tem o meu nome.', 'Fui a primeira esposa de Dom Pedro I.'),
  who('itachi', 'anime', 'Itachi', ['itachi uchiha'], 'Eu era um gênio: virei capitão de elite aos 13 anos.', 'Uso corvos nas minhas ilusões.', 'Faço dupla com um homem-tubarão chamado Kisame.', 'Acabei com o meu próprio clã numa noite só.', 'Sou o irmão mais velho do Sasuke.'),
  who('freeza', 'anime', 'Freeza', ['frieza', 'freezer'], 'Meu pai se chama Cold.', 'Eu trabalho com compra e venda de planetas.', 'Destruí o planeta dos saiyajins.', 'Meu poder de luta é de 530 mil. E eu ainda me transformo.', 'Lutei com o Goku em Namekusei.'),
  who('levi', 'anime', 'Levi', ['levi ackerman', 'capitao levi'], 'Cresci numa cidade subterrânea.', 'Tenho mania de limpeza.', 'Meço só 1,60 m.', 'Meu esquadrão usa uma capa com asas nas costas.', 'Sou o capitão mais forte de Attack on Titan.'),
];

// ---------------------------------------------------------------- Quiz Relâmpago

const r = (id: string, category: ContentCategory, prompt: string, answer: string, aliases: string[] = []) => c(`r65-${id}`, category, prompt, answer, aliases);

export const RELAMPAGO_R65: Card[] = [
  r('colchoneros', 'futebol', 'Que clube espanhol é chamado de "Colchoneros"?', 'Atlético de Madrid', ['atletico madrid']),
  r('estadio-napoles', 'futebol', 'Que clube italiano joga no estádio Diego Armando Maradona?', 'Napoli'),
  r('les-bleus', 'futebol', 'Que seleção é chamada de "Les Bleus"?', 'França'),
  r('celeste', 'futebol', 'Que seleção é chamada de "Celeste Olímpica"?', 'Uruguai'),
  r('vozao', 'futebol', 'Que clube nordestino é chamado de "Vozão"?', 'Ceará'),
  r('papao', 'futebol', 'Que clube de Belém é chamado de "Papão da Curuzu"?', 'Paysandu', ['paissandu']),
  r('timbu', 'futebol', 'Que clube do Recife é chamado de "Timbu"?', 'Náutico'),
  r('macaca', 'futebol', 'Que clube de Campinas é chamado de "Macaca"?', 'Ponte Preta'),
  r('derby', 'futebol', 'Como é chamado o clássico entre Corinthians e Palmeiras?', 'Derby', ['derbi', 'derby paulista', 'derbi paulista']),
  r('yashin', 'futebol', 'Que goleiro soviético era chamado de "Aranha Negra"?', 'Yashin', ['lev yashin']),
  r('puskas', 'futebol', 'Que craque húngaro dá nome ao prêmio da FIFA para o gol mais bonito do ano?', 'Puskás', ['ferenc puskas']),
  r('euro-2004', 'futebol', 'Que seleção surpreendeu todo mundo e ganhou a Eurocopa de 2004?', 'Grécia'),
  r('euro-2016', 'futebol', 'Que seleção ganhou a Eurocopa de 2016?', 'Portugal'),
  r('kafka', 'geral', 'Quem escreveu "A Metamorfose", em que um homem acorda como inseto?', 'Kafka', ['franz kafka']),
  r('veneza', 'geral', 'Que cidade italiana é famosa por ter canais no lugar de ruas?', 'Veneza'),
  r('nero', 'historia', 'Que imperador romano, segundo a lenda, tocava lira enquanto Roma pegava fogo?', 'Nero'),
  r('guernica', 'historia', 'Que quadro de Picasso retrata o bombardeio de uma cidade espanhola em 1937?', 'Guernica'),
  r('collor', 'politica', 'Que presidente renunciou em 1992, durante o processo de impeachment?', 'Collor', ['fernando collor', 'fernando collor de mello']),
  r('janio', 'politica', 'Que presidente renunciou em 1961, com menos de sete meses no cargo?', 'Jânio Quadros', ['janio']),
  r('alphonse', 'anime', 'Em Fullmetal Alchemist, qual irmão vive dentro de uma armadura?', 'Alphonse', ['alphonse elric', 'al']),
  r('mestre-kame', 'anime', 'Que mestre de Dragon Ball mora numa ilha e inventou o Kamehameha?', 'Mestre Kame', ['kame']),
  r('kingston', 'geral', 'Qual é a capital da Jamaica?', 'Kingston'),
  r('tamisa', 'geral', 'Que rio corta a cidade de Londres?', 'Tâmisa', ['rio tamisa', 'thames']),
  r('kilimanjaro', 'geral', 'Em que país fica o monte Kilimanjaro, o mais alto da África?', 'Tanzânia'),
  r('monet', 'geral', 'Que francês pintou uma série de quadros com ninfeias?', 'Monet', ['claude monet']),
  r('moby', 'geral', 'Como se chama a baleia branca do livro de Herman Melville?', 'Moby Dick'),
  r('sal', 'geral', 'Que tempero tem a fórmula química NaCl?', 'Sal', ['cloreto de sodio', 'sal de cozinha']),
  r('braille', 'geral', 'Como se chama o sistema de escrita com pontos em relevo para pessoas cegas?', 'Braille', ['braile']),
  r('origami', 'geral', 'Como se chama a arte japonesa de dobrar papel?', 'Origami'),
  r('panda', 'geral', 'Que animal é o símbolo da WWF?', 'Panda', ['panda gigante', 'urso panda']),
  r('hipocrates', 'historia', 'Que grego é chamado de "pai da Medicina"?', 'Hipócrates'),
  r('coliseu', 'historia', 'Que arena de Roma recebia lutas de gladiadores?', 'Coliseu'),
  r('versalhes', 'historia', 'Que palácio francês foi a casa de Luís 14, o Rei Sol?', 'Palácio de Versalhes', ['versalhes']),
  r('bunshin', 'anime', 'Em Naruto, como se chama a técnica que cria cópias de si mesmo?', 'Kage Bunshin', ['clone das sombras', 'clones das sombras', 'kage bunshin no jutsu']),
  r('rena-medica', 'anime', 'Em One Piece, como se chama a rena que é o médico do bando?', 'Chopper', ['tony tony chopper']),
  r('merry', 'anime', 'Em One Piece, que barco levou o bando até Water 7 e ganhou um funeral?', 'Going Merry', ['merry']),
];

// ---------------------------------------------------------------- Adivinhe pelo Emoji

const em = (id: string, category: ContentCategory, prompt: string, answer: string, aliases: string[] = []) => c(`e65-${id}`, category, prompt, answer, aliases);

export const EMOJI_R65: Card[] = [
  em('mib', 'geral', '🕶️ 👽 🔫 🤵 (filme)', 'Homens de Preto', ['mib', 'men in black']),
  em('gladiador', 'geral', '⚔️ 🏛️ 🦁 🏟️ (filme)', 'Gladiador', ['gladiator']),
  em('karate-kid', 'geral', '🥋 👦 🥢 🪰 (filme)', 'Karatê Kid', ['karate kid']),
  em('top-gun', 'geral', '✈️ 🕶️ 🏍️ 🎖️ (filme)', 'Top Gun', ['ases indomaveis', 'top gun maverick']),
  em('bambi', 'geral', '🦌 👶 🌲 🐰 (filme)', 'Bambi'),
  em('dalmatas', 'geral', '1️⃣0️⃣1️⃣ 🐶 ⚫⚪ 🧥 (filme)', '101 Dálmatas', ['101 dalmatas', 'dalmatas', 'os 101 dalmatas', 'cento e um dalmatas']),
  em('vagabundo', 'geral', '🐶 🍝 🐕 ❤️ (filme)', 'A Dama e o Vagabundo', ['dama e o vagabundo']),
  em('dragao', 'geral', '👦 🐉 🪽 🎓 (filme)', 'Como Treinar o Seu Dragão', ['como treinar seu dragao']),
  em('happy-feet', 'geral', '🐧 👣 🎵 😄 (filme)', 'Happy Feet', ['happy feet o pinguim']),
  em('ralph', 'geral', '🕹️ 👊 🧱 🍬 (filme)', 'Detona Ralph'),
  em('vingadores', 'geral', '🛡️ 🔨 🏹 💚 🦾 (filme)', 'Os Vingadores', ['vingadores', 'avengers']),
  em('aquaman', 'geral', '🔱 🌊 🐠 🦸 (filme)', 'Aquaman'),
  em('popeye', 'geral', '⚓ 💪 🥬 (desenho)', 'Popeye'),
  em('trapalhoes', 'geral', '4️⃣ 🤡 📺 😂 🇧🇷 (programa de TV)', 'Os Trapalhões', ['trapalhoes']),
  em('addams', 'geral', '🖤 👨‍👩‍👧‍👦 ✋ 🏚️ (família da TV)', 'A Família Addams', ['familia addams', 'addams']),
  em('sapo-pe', 'geral', '🐸 🚫 🧼 🦶 (música infantil)', 'O Sapo Não Lava o Pé', ['sapo nao lava o pe']),
  em('cai-balao', 'geral', '🎈 ⬇️ ⬇️ ✋ (música junina)', 'Cai, Cai, Balão', ['cai cai balao']),
  em('noite-feliz', 'geral', '🌙 😊 👶 ⭐ (música de Natal)', 'Noite Feliz'),
  em('soldado', 'geral', '🚶 🪖 📄 👒 (música infantil)', 'Marcha Soldado'),
  em('macaco-galho', 'geral', '🐒 🌿 🐒 🌿 (ditado)', 'Cada macaco no seu galho', ['cada macaco em seu galho']),
  em('pressa', 'geral', '🏃 💨 👿 💎 (ditado)', 'A pressa é inimiga da perfeição', ['pressa e inimiga da perfeicao']),
  em('cedo', 'geral', '🙏 🤝 ⏰ 🌅 (ditado)', 'Deus ajuda quem cedo madruga'),
  em('andorinha', 'geral', '1️⃣ 🐦 ❌ ☀️ 🏖️ (ditado)', 'Uma andorinha só não faz verão', ['uma andorinha nao faz verao']),
  em('pimenta', 'geral', '🌶️ 👀 👥 🥤 (ditado)', 'Pimenta nos olhos dos outros é refresco'),
  em('reluz', 'geral', '✨ ❌ 🥇 (ditado)', 'Nem tudo que reluz é ouro', ['nem tudo o que reluz e ouro']),
  em('vento', 'geral', '🌱 💨 ➡️ 🧺 ⛈️ (ditado)', 'Quem semeia vento colhe tempestade', ['quem planta vento colhe tempestade']),
  em('napoli', 'futebol', '🍕 🌋 💙 🇮🇹 (clube)', 'Napoli'),
  em('roma', 'futebol', '🐺 🏛️ 🟡 🔴 (clube)', 'Roma', ['as roma']),
  em('dortmund', 'futebol', '🐝 💛 🖤 🇩🇪 (clube)', 'Borussia Dortmund', ['dortmund', 'bvb']),
  em('paysandu', 'futebol', '🐺 💙 🤍 🌧️ (clube brasileiro)', 'Paysandu', ['paissandu', 'papao']),
  em('goias', 'futebol', '🦜 💚 🌾 (clube brasileiro)', 'Goiás'),
  em('chape', 'futebol', '🏹 💚 🤍 (clube catarinense)', 'Chapecoense', ['chape']),
  em('penalti', 'futebol', '1️⃣1️⃣ 📏 👟 ⚽ 🧤 (lance)', 'Pênalti', ['penalti', 'penalidade']),
  em('escanteio', 'futebol', '🚩 📐 ⚽ 👟 (lance)', 'Escanteio', ['corner']),
  em('barreira', 'futebol', '🧱 🙎‍♂️🙎‍♂️🙎‍♂️ ⚽ (lance)', 'Barreira'),
  em('prorrogacao', 'futebol', '⏱️ ➕ 3️⃣0️⃣ 😮‍💨 (hora do jogo)', 'Prorrogação'),
];

// ---------------------------------------------------------------- Chute Certo

export const CHUTE_R65: ChuteQuestion[] = [
  q('minimo-jogadores', 'futebol', 'Com menos de quantos jogadores um time não pode seguir em campo?', 7, 'jogadores'),
  q('gols-2002', 'futebol', 'Quantos gols o Brasil fez na campanha do penta, em 2002?', 18, 'gols'),
  q('gols-1970', 'futebol', 'Quantos gols o Brasil fez na campanha do tri, em 1970?', 19, 'gols'),
  q('final-1970', 'futebol', 'Quantos gols saíram na final da Copa de 1970, somando os dois times?', 5, 'gols'),
  q('final-1958', 'futebol', 'Quantos gols saíram na final da Copa de 1958, somando os dois times?', 7, 'gols'),
  q('garrincha-copas', 'futebol', 'Quantos gols Garrincha marcou em Copas do Mundo?', 5, 'gols'),
  q('jejum-corinthians', 'futebol', 'Quantos anos o Corinthians ficou sem ganhar o Paulistão, até 1977?', 23, 'anos'),
  q('futsal', 'geral', 'Quantos jogadores de cada time ficam em quadra no futsal, contando o goleiro?', 5, 'jogadores'),
  q('beisebol', 'geral', 'Quantos jogadores ficam em campo na defesa, no beisebol?', 9, 'jogadores'),
  q('aro', 'geral', 'A quantos centímetros do chão fica o aro do basquete?', 305, 'cm'),
  q('rede-volei', 'geral', 'Quantos centímetros de altura tem a rede do vôlei masculino?', 243, 'cm'),
  q('damas', 'geral', 'Com quantas peças cada pessoa começa no jogo de damas brasileiro?', 12, 'peças'),
  q('senna-titulos', 'geral', 'Quantas vezes Ayrton Senna foi campeão mundial de Fórmula 1?', 3, 'títulos'),
  q('senna-morte', 'geral', 'Em que ano morreu Ayrton Senna?', 1994),
  q('youtube', 'geral', 'Em que ano o YouTube foi criado?', 2005),
  q('facebook', 'geral', 'Em que ano o Facebook foi criado?', 2004),
  q('instagram', 'geral', 'Em que ano o Instagram foi lançado?', 2010),
  q('netflix-br', 'geral', 'Em que ano a Netflix chegou ao Brasil?', 2011),
  q('titanic-oscar', 'geral', 'Quantos Oscars o filme "Titanic" ganhou?', 11, 'Oscars'),
  q('circulo', 'geral', 'Quantos graus tem um círculo completo?', 360, 'graus'),
  q('coracao', 'geral', 'Em quantas cavidades se divide o coração humano?', 4, 'cavidades'),
  q('sputnik', 'historia', 'Em que ano o Sputnik, o primeiro satélite, foi para o espaço?', 1957),
  q('gagarin', 'historia', 'Em que ano Yuri Gagarin foi ao espaço?', 1961),
  q('petrobras', 'historia', 'Em que ano a Petrobras foi criada?', 1953),
  q('tv-tupi', 'historia', 'Em que ano a televisão chegou ao Brasil, com a TV Tupi?', 1950),
  q('vargas-morte', 'historia', 'Em que ano Getúlio Vargas morreu?', 1954),
  q('voto-idade', 'politica', 'A partir de quantos anos já se pode votar no Brasil?', 16, 'anos'),
  q('mandato-governador', 'politica', 'Quantos anos dura o mandato de um governador?', 4, 'anos'),
  q('snooker', 'geral', 'Quantos pontos vale a bola preta na sinuca?', 7, 'pontos'),
  q('baralho', 'geral', 'Quantas cartas de cada naipe tem um baralho comum?', 13, 'cartas'),
];

// ---------------------------------------------------------------- Linha do Tempo

export const TIMELINE_R65: TimelineEvent[] = [
  e('munique-1958', 'futebol', 1958, 'Acidente aéreo em Munique mata jogadores do Manchester United'),
  e('corinthians-1977', 'futebol', 1977, 'Gol de Basílio acaba com o jejum do Corinthians no Paulistão'),
  e('inter-invicto', 'futebol', 1979, 'Internacional é campeão brasileiro sem perder nenhum jogo'),
  e('copa-america-89', 'futebol', 1989, 'Brasil ganha a Copa América no Maracanã, com gol de Romário'),
  e('dinamarca-92', 'futebol', 1992, 'Dinamarca entra na Eurocopa de última hora e é campeã'),
  e('nigeria-96', 'futebol', 1996, 'Nigéria vira contra o Brasil e ganha o ouro olímpico'),
  e('mercosul-2000', 'futebol', 2000, 'Vasco vira de 3 a 0 para 4 a 3 no Palmeiras e ganha a Mercosul'),
  e('grecia-2004', 'futebol', 2004, 'Grécia é campeã da Eurocopa em cima de Portugal, em Lisboa'),
  e('confederacoes', 'futebol', 2013, 'Brasil vence a Espanha por 3 a 0 na final da Copa das Confederações'),
  e('chelsea-2012', 'futebol', 2012, 'Chelsea ganha a primeira Champions, nos pênaltis, em Munique'),
  e('quixote', 'geral', 1605, 'Cervantes publica a primeira parte de "Dom Quixote"'),
  e('museu-nacional', 'geral', 2018, 'Incêndio destrói o Museu Nacional, no Rio de Janeiro'),
  e('pontes', 'geral', 2006, 'Marcos Pontes é o primeiro astronauta brasileiro no espaço'),
  e('mineiros-chile', 'geral', 2010, 'Resgate dos 33 mineiros presos numa mina no Chile'),
  e('tupi', 'historia', 1950, 'Entra no ar a TV Tupi, a primeira do Brasil'),
  e('petrobras', 'historia', 1953, 'Getúlio Vargas cria a Petrobras'),
  e('alasca', 'historia', 1867, 'Os Estados Unidos compram o Alasca da Rússia'),
  e('tutancamon', 'historia', 1922, 'Howard Carter encontra a tumba de Tutancâmon'),
  e('janio', 'politica', 1961, 'Jânio Quadros renuncia à Presidência'),
  e('plebiscito', 'politica', 1993, 'Plebiscito mantém o Brasil como república presidencialista'),
  e('junho-2013', 'politica', 2013, 'Protestos de junho levam multidões às ruas do Brasil'),
  e('dirigivel', 'geral', 1901, 'Santos Dumont contorna a Torre Eiffel com um dirigível'),
  e('oz', 'geral', 1939, 'Estreia o filme "O Mágico de Oz"'),
  e('moonwalk', 'geral', 1983, 'Michael Jackson faz o moonwalk na TV pela primeira vez'),
  e('guernica', 'geral', 1937, 'Picasso pinta "Guernica"'),
  e('wikipedia', 'geral', 2001, 'A Wikipédia entra no ar'),
  e('youtube', 'geral', 2005, 'O primeiro vídeo é publicado no YouTube'),
  e('burj', 'geral', 2010, 'Inaugurado o Burj Khalifa, o prédio mais alto do mundo'),
  e('bohemian', 'geral', 1975, 'O Queen lança "Bohemian Rhapsody"'),
  e('acre', 'historia', 1903, 'O Acre passa da Bolívia para o Brasil, no Tratado de Petrópolis'),
];

// ---------------------------------------------------------------- Fato ou Fake

export const FACTS_R65: FactCard[] = [
  f('gol-lateral', 'futebol', false, 'Vale gol direto de cobrança de lateral.', 'Se ninguém tocar na bola, a jogada termina em tiro de meta.'),
  f('sete', 'futebol', true, 'Um time pode seguir jogando com 7 jogadores.', 'O mínimo da regra é 7. Com 6, o jogo acaba.'),
  f('pele-goleiro', 'futebol', true, 'Pelé já jogou de goleiro em jogo oficial do Santos.', 'Em 1964, contra o Grêmio, ele foi para o gol no fim da partida.'),
  f('yashin', 'futebol', true, 'Um goleiro já ganhou a Bola de Ouro.', 'Foi o soviético Lev Yashin, em 1963.'),
  f('bolas-1930', 'futebol', true, 'Na final de 1930, cada tempo foi jogado com uma bola diferente.', 'Argentina e Uruguai não chegaram a um acordo: um tempo com a bola de cada um.'),
  f('escanteio', 'futebol', true, 'Gol direto de escanteio vale.', 'É o famoso gol olímpico.'),
  f('aranha', 'geral', false, 'A aranha é um inseto.', 'É um aracnídeo: tem 8 patas. Os insetos têm 6.'),
  f('som-agua', 'geral', true, 'O som viaja mais rápido na água do que no ar.', 'Na água, é mais de quatro vezes mais rápido.'),
  f('istambul', 'geral', true, 'Istambul fica em dois continentes.', 'A cidade turca tem uma parte na Europa e outra na Ásia.'),
  f('piramides', 'geral', false, 'O Egito é o país com mais pirâmides no mundo.', 'O Sudão tem mais: são cerca de 200, menores, dos reinos da Núbia.'),
  f('amendoim', 'geral', false, 'O amendoim é uma noz.', 'É uma leguminosa, parente do feijão, e cresce debaixo da terra.'),
  f('abacaxi', 'geral', false, 'O abacaxi dá em árvore.', 'Ele cresce perto do chão, no meio de uma planta baixa.'),
  f('baunilha', 'geral', true, 'A baunilha vem de uma orquídea.', 'As favas são o fruto de uma orquídea nativa do México.'),
  f('mosquito', 'geral', true, 'Só a fêmea do mosquito pica.', 'Ela usa o sangue para produzir os ovos. O macho se alimenta de néctar.'),
  f('gemeos', 'geral', false, 'Gêmeos idênticos têm a mesma impressão digital.', 'As digitais também dependem do que acontece na gravidez, e são diferentes.'),
  f('altura', 'geral', true, 'A gente é um pouco mais alto de manhã do que à noite.', 'Durante o dia, os discos da coluna se comprimem com o peso do corpo.'),
  f('frankenstein', 'geral', false, 'No livro, Frankenstein é o nome do monstro.', 'É o nome do cientista. O monstro não tem nome.'),
  f('monalisa', 'geral', true, 'A Mona Lisa já foi roubada do Louvre.', 'Em 1911, por um funcionário. Voltou dois anos depois.'),
  f('biscoito', 'geral', false, 'O biscoito da sorte foi inventado na China.', 'Ele se popularizou na Califórnia, a partir de um biscoito japonês.'),
  f('gladiadores', 'historia', false, 'Toda luta de gladiador terminava em morte.', 'Treinar um gladiador custava caro. Muitas lutas acabavam com os dois vivos.'),
  f('alasca', 'historia', true, 'O Alasca já foi da Rússia.', 'Os Estados Unidos compraram o território em 1867.'),
  f('vice', 'politica', false, 'No Brasil, a gente vota no presidente e no vice em votações separadas.', 'Os dois são eleitos juntos, na mesma chapa.'),
  f('tres-senadores', 'politica', true, 'Todo estado brasileiro tem o mesmo número de senadores.', 'São 3 por estado e 3 do Distrito Federal, somando 81.'),
  f('goku', 'anime', false, 'O Goku nasceu na Terra.', 'Ele é um saiyajin: veio bebê do planeta Vegeta, numa nave.'),
  f('manga', 'anime', true, 'O mangá japonês é lido da direita para a esquerda.', 'O livro começa pelo que, para nós, seria a última página.'),
  f('marrocos-2022', 'futebol', true, 'Marrocos foi a primeira seleção africana numa semifinal de Copa.', 'Em 2022, no Catar, depois de tirar Espanha e Portugal.'),
  f('touro', 'geral', false, 'O touro ataca porque a capa é vermelha.', 'Ele enxerga mal o vermelho. O que irrita é o movimento da capa.'),
  f('cafe', 'geral', false, 'O café é uma planta nativa do Brasil.', 'Ele veio da África, da região da Etiópia, e chegou ao Brasil em 1727.'),
  f('torre-pisa', 'historia', false, 'A Torre de Pisa foi construída torta de propósito.', 'O terreno macio cedeu ainda durante a obra, no século 12.'),
  f('batata', 'geral', true, 'A batata é originária da América do Sul.', 'Ela já era plantada nos Andes muito antes de chegar à Europa.'),
  f('guilhotina', 'historia', true, 'A França ainda usou a guilhotina no século 20.', 'A última execução foi em 1977.'),
  f('muro', 'historia', false, 'O Muro de Berlim separava a França da Alemanha.', 'Ele dividia a própria cidade de Berlim entre o lado ocidental e o oriental.'),
];

// ---------------------------------------------------------------- Caô

export const CAO_R65: CaoFact[] = [
  ca('zakumi', 'Zakumi, o mascote da Copa de 2010, na África do Sul, era um ____.', 'leopardo', ['leão', 'guepardo']),
  ca('zabivaka', 'Zabivaka, o mascote da Copa de 2018, na Rússia, era um ____.', 'lobo', ['urso', 'tigre']),
  ca('timbu', 'O Náutico, do Recife, tem o apelido de ____.', 'Timbu', ['Caranguejo', 'Jangadeiro']),
  ca('macaca', 'A Ponte Preta, de Campinas, tem o apelido de ____.', 'Macaca', ['Locomotiva', 'Onça']),
  ca('yashin', 'O goleiro soviético Lev Yashin era chamado de ____ Negra.', 'Aranha', ['Pantera', 'Muralha']),
  ca('osso', 'O menor osso do corpo humano fica no ____.', 'ouvido', ['nariz', 'dedo mindinho'], ['orelha']),
  ca('camelos', 'Um grupo de camelos se chama ____.', 'cáfila', ['récua', 'manada']),
  ca('lobos', 'Um grupo de lobos se chama ____.', 'alcateia', ['matilha', 'malhada']),
  ca('fechado', 'O medo de lugares fechados se chama ____.', 'claustrofobia', ['agorafobia', 'acrofobia']),
  ca('insetos', 'Quem estuda os insetos é o ____.', 'entomólogo', ['etimólogo', 'ornitólogo'], ['entomologista']),
  ca('nova-york', 'Antes de ser Nova York, a cidade se chamou Nova ____.', 'Amsterdã', ['Londres', 'Roterdã'], ['Amsterdam']),
  ca('acre', 'Antes de ser do Brasil, o Acre pertencia à ____.', 'Bolívia', ['Colômbia', 'Venezuela']),
  ca('mongolia', 'A capital da Mongólia é ____.', 'Ulan Bator', ['Tashkent', 'Astana'], ['Ulaanbaatar']),
  ca('krypton', 'O Superman nasceu no planeta ____.', 'Krypton', ['Xandar', 'Zenn-La'], ['Kripton']),
  ca('marlin', 'Em "Procurando Nemo", o pai do peixinho se chama ____.', 'Marlin', ['Gill', 'Bruce']),
  ca('sputnik', 'O primeiro satélite colocado no espaço, em 1957, foi o ____.', 'Sputnik', ['Vostok', 'Explorer']),
  ca('napoleao', 'Napoleão morreu no exílio, na ilha de ____.', 'Santa Helena', ['Elba', 'Córsega']),
  ca('iene', 'A moeda do Japão é o ____.', 'iene', ['won', 'yuan'], ['yen']),
  ca('orquidea', 'A baunilha vem de um tipo de ____.', 'orquídea', ['palmeira', 'raiz']),
  ca('alasca', 'Os Estados Unidos compraram o Alasca da ____.', 'Rússia', ['Inglaterra', 'Dinamarca']),
];

// ---------------------------------------------------------------- Maria vai com as outras

const ma = (id: string, text: string): MariaPrompt => ({ id: `mr65-${id}`, q: text });

export const MARIA_R65: MariaPrompt[] = [
  ma('perde-casa', 'Uma coisa que vive sumindo em casa'),
  ma('reclama', 'Uma coisa de que todo brasileiro reclama'),
  ma('lugar-fila', 'Um lugar que sempre tem fila'),
  ma('emprestado', 'Algo que você empresta e nunca volta'),
  ma('som-irritante', 'Um som irritante'),
  ma('ingrediente-feijoada', 'Um ingrediente da feijoada'),
  ma('recheio-pastel', 'Um recheio de pastel'),
  ma('recheio-tapioca', 'Um recheio de tapioca'),
  ma('doce-junino', 'Um doce de festa junina'),
  ma('festa-infantil', 'Algo que não falta em festa infantil'),
  ma('gruda', 'Uma coisa que gruda'),
  ma('estoura', 'Uma coisa que estoura'),
  ma('coisa-verde', 'Uma coisa verde'),
  ma('carteira', 'Algo que se guarda na carteira'),
  ma('palavra-ingles', 'Uma palavra em inglês que todo brasileiro usa'),
  ma('pais-morar', 'Um país bom para morar'),
  ma('carro-popular', 'Um carro popular brasileiro'),
  ma('remedio', 'Um remédio que todo mundo tem em casa'),
  ma('esporte-olimpico', 'Um esporte olímpico'),
  ma('nome-avo', 'Um nome de avó'),
  ma('domingo', 'Algo que tem cara de domingo'),
  ma('segunda', 'Algo que tem cara de segunda-feira'),
  ma('mercado-caro', 'Algo que ficou caro no mercado'),
  ma('figurinha', 'Um tipo de figurinha que todo grupo tem'),
  ma('grupo-familia', 'Algo que sempre aparece no grupo da família'),
  ma('desejo-ano-novo', 'Uma promessa de Ano Novo'),
];

// ---------------------------------------------------------------- Palavra Proibida

const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const w = (word: string, banned: string, aliases: string[] = []): ProibidaCard => ({ id: `pp-${slug(word)}`, word, banned: banned.split(' '), ...(aliases.length ? { aliases } : {}) });

export const PROIBIDA_R65: ProibidaCard[] = [
  w('Foca', 'bola mar palmas circo'),
  w('Rato', 'queijo ratoeira esgoto gato'),
  w('Aranha', 'teia patas veneno herói'),
  w('Morcego', 'noite asas sangue caverna'),
  w('Esquilo', 'noz árvore rabo roedor'),
  w('Urubu', 'preto carniça lixo Flamengo'),
  w('Peixe', 'água mar escama aquário'),
  w('Estrogonofe', 'creme frango batata cogumelo', ['strogonoff']),
  w('Paçoca', 'amendoim doce junina farelo'),
  w('Abacaxi', 'coroa fruta casca amarelo'),
  w('Queijo', 'leite rato mussarela Minas'),
  w('Coco', 'praia água canudo palmeira'),
  w('Uva', 'cacho vinho passa parreira'),
  w('Farofa', 'farinha mandioca churrasco bacon'),
  w('Cobertor', 'frio cama inverno dormir'),
  w('Ferro de passar', 'roupa quente amassado tábua', ['ferro']),
  w('Fogão', 'cozinha bocas panela gás'),
  w('Micro-ondas', 'esquentar cozinha comida pipoca', ['microondas']),
  w('Cueca', 'roupa homem íntima baixo'),
  w('Semáforo', 'trânsito verde vermelho rua', ['sinal', 'farol', 'sinaleira']),
  w('Ônibus', 'passageiro ponto motorista cobrador'),
  w('Moto', 'rodas capacete motor entregador'),
  w('Metrô', 'trilho subterrâneo estação trem'),
  w('Estádio', 'futebol torcida jogo arquibancada'),
  w('Museu', 'arte quadro exposição antigo'),
  w('Hotel', 'hospedar quarto viagem recepção'),
  w('Fazenda', 'boi campo roça trator'),
  w('Juiz', 'apito cartão tribunal futebol', ['arbitro']),
  w('Cantor', 'música voz show palco'),
  w('Ator', 'novela teatro filme papel'),
  w('Eclipse', 'Sol Lua escuro sombra'),
  w('Enchente', 'chuva água rio casa'),
  w('Sombra', 'Sol luz escuro árvore'),
  w('Silêncio', 'barulho quieto calado psiu'),
  w('Vergonha', 'vermelho tímido mico cara'),
  w('Churros', 'doce canela carrinho recheio'),
  w('Figurinha', 'álbum colar pacote WhatsApp', ['figurinhas']),
  w('Fantasia', 'Carnaval roupa imaginação festa'),
  w('Boleto', 'pagar conta banco vencimento'),
  w('Sinuca', 'taco bola mesa bar'),
];

// ---------------------------------------------------------------- Intruso

export const INTRUSO_R65: IntrusoSet[] = [
  it('copa-brasil', 'futebol', ['Criciúma', 'Juventude', 'Santo André', 'Paulista de Jundiaí'], 'Guarani', 'Ganharam a Copa do Brasil. O Guarani foi campeão brasileiro em 1978, mas nunca ganhou a Copa.'),
  it('euro', 'futebol', ['Dinamarca', 'Grécia', 'Portugal', 'Holanda'], 'Bélgica', 'Já foram campeãs da Eurocopa. A Bélgica foi vice em 1980.'),
  it('champions-raras', 'futebol', ['Celtic', 'Steaua Bucareste', 'Estrela Vermelha', 'Feyenoord'], 'Arsenal', 'Já ganharam a Champions (ou a Copa dos Campeões). O Arsenal nunca ganhou, até 2026.'),
  it('copa-america-raras', 'futebol', ['Bolívia', 'Peru', 'Paraguai', 'Colômbia'], 'Venezuela', 'Já ganharam a Copa América. A Venezuela nunca ganhou.'),
  it('sedes', 'futebol', ['Chile', 'Suécia', 'Suíça', 'África do Sul'], 'Bélgica', 'Já foram sede de uma Copa do Mundo. A Bélgica nunca foi.'),
  it('capitais', 'geral', ['Ottawa', 'Camberra', 'Wellington', 'Ancara'], 'Toronto', 'São capitais de países. A capital do Canadá é Ottawa, não Toronto.'),
  it('frutas', 'geral', ['Jabuticaba', 'Caju', 'Pitanga', 'Cupuaçu'], 'Manga', 'São frutas nativas do Brasil. A manga veio da Ásia.'),
  it('regencia', 'historia', ['Cabanagem', 'Balaiada', 'Sabinada', 'Farroupilha'], 'Inconfidência Mineira', 'São revoltas do período da Regência. A Inconfidência foi antes, no Brasil Colônia.'),
  it('executivo', 'politica', ['Presidente', 'Governador', 'Prefeito', 'Ministro de Estado'], 'Juiz', 'São cargos do Poder Executivo. O juiz é do Judiciário.'),
  it('turma-monica', 'geral', ['Cebolinha', 'Cascão', 'Magali', 'Chico Bento'], 'Emília', 'São personagens de Mauricio de Sousa. A Emília é do Sítio do Picapau Amarelo, de Monteiro Lobato.'),
  it('sopro', 'geral', ['Flauta', 'Saxofone', 'Trompete', 'Oboé'], 'Banjo', 'São instrumentos de sopro. O banjo é de corda.'),
  it('nordeste-litoral', 'geral', ['Recife', 'Natal', 'Fortaleza', 'Maceió'], 'Teresina', 'São capitais do Nordeste no litoral. Teresina é a única que fica no interior.'),
  it('euro-moeda', 'geral', ['Portugal', 'Alemanha', 'Grécia', 'Finlândia'], 'Suíça', 'Usam o euro. A Suíça usa o franco suíço.'),
  it('queijos', 'geral', ['Brie', 'Gorgonzola', 'Gouda', 'Provolone'], 'Salame', 'São tipos de queijo. O salame é um embutido.'),
  it('sherlock', 'geral', ['Sherlock Holmes', 'Hercule Poirot', 'Miss Marple', 'Columbo'], 'James Bond', 'São detetives da ficção. James Bond é um agente secreto.'),
  it('mesopotamia', 'historia', ['Sumérios', 'Assírios', 'Babilônios', 'Acádios'], 'Astecas', 'São povos da Mesopotâmia. Os astecas viveram no México.'),
  it('bijuu', 'anime', ['Kurama', 'Shukaku', 'Matatabi', 'Gyuki'], 'Gamabunta', 'São bestas com cauda de Naruto. O Gamabunta é um sapo invocado.'),
  it('hashira', 'anime', ['Giyu', 'Rengoku', 'Shinobu', 'Tengen'], 'Zenitsu', 'São Hashiras de Demon Slayer. O Zenitsu é parceiro do Tanjiro.'),
];
