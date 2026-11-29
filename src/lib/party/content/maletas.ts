import type { Position } from '../../game/types';

/**
 * Temas do Jogo da Maleta (rodadas 19 e 20). Cada tema é de uma posição e traz
 * jogadores em 3 faixas: LENDA (88 a 99), BOM (76 a 89) e FRIA (55 a 72, a
 * "maleta fria": ruim para o time, não um julgamento da pessoa). Posição,
 * nacionalidade, clube e liga são fatos da carreira; a faixa e a nota são
 * critério do jogo, como o overall do Leilão. A faixa vale dentro do tema
 * (quem decepcionou num clube pode ser "fria" ali e "bom" em outro tema).
 *
 * Fica de fora quem tem condenação ou processo em aberto por crime sexual,
 * violência doméstica ou contra a mulher, homicídio (inclusive no trânsito)
 * ou manipulação de resultado e apostas (plano, seção 40.4). Na dúvida, o
 * nome não entra.
 *
 * Formato: "Nome:nota" separados por vírgula.
 */
export interface MaletaPlayer {
  name: string;
  tier: 1 | 2 | 3;
  rating: number;
}

/** Pacote do tema: futebol brasileiro ou de fora ("gringa"). */
export type MaletaPack = 'br' | 'mundo';

export interface MaletaTheme {
  id: string;
  position: Position;
  pack: MaletaPack;
  title: string;
  /** Recorte do tema, na legenda e na imagem ("fora o Brasil", os clubes...). */
  hint?: string;
  players: MaletaPlayer[];
}

const parse = (tier: 1 | 2 | 3, list: string): MaletaPlayer[] =>
  list
    .split(',')
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((raw) => {
      const [name, rating] = raw.split(':');
      return { name: name.trim(), tier, rating: Number(rating) };
    });

const theme = (
  id: string,
  position: Position,
  pack: MaletaPack,
  title: string,
  hint: string,
  lendas: string,
  bons: string,
  frias: string,
): MaletaTheme => ({
  id,
  position,
  pack,
  title,
  ...(hint ? { hint } : {}),
  players: [...parse(3, lendas), ...parse(2, bons), ...parse(1, frias)],
});

const RIO = 'Flamengo, Fluminense, Vasco e Botafogo';
const SP = 'Corinthians, Palmeiras, São Paulo e Santos';
const SUL_MINAS = 'Grêmio, Internacional, Cruzeiro e Atlético-MG';
const DOS_2000 = 'anos 2000 em diante';
const RESTO = 'África, Ásia e Américas do Norte e Central';

export const MALETA_THEMES: MaletaTheme[] = [
  // ======================= Goleiros =======================
  theme(
    'gol-brasileiros', 'GOL', 'br', 'Goleiros brasileiros', '',
    'Taffarel:95, Marcos:94, Rogério Ceni:94, Alisson:95, Júlio César:93, Dida:92, Gilmar:92, Leão:88',
    'Ederson:88, Weverton:83, Cássio:83, Fábio:82, Victor:80, Diego Alves:81, Bento:79, Zetti:82, Castilho:84, Manga:84, Félix:83, Carlos:83',
    'Doni:63, Alex Muralha:60, Sidão:58, Paulo Victor:64, Magrão:68',
  ),
  theme(
    'gol-brasileirao', 'GOL', 'br', 'Goleiros do Brasileirão', DOS_2000,
    'Rogério Ceni:94, Marcos:93, Fábio:89, Cássio:89, Weverton:88',
    'Victor:84, Diego Alves:84, Jefferson:83, Agustín Rossi:83, Marcelo Grohe:82, Gatito Fernández:81, Santos:80, Vanderlei:79, John:77',
    'Alex Muralha:60, Sidão:58, Paulo Victor:64, Magrão:68, Felipe Alves:66',
  ),
  theme(
    'gol-rio', 'GOL', 'br', 'Goleiros dos 4 grandes do Rio', RIO,
    'Castilho:92, Barbosa:90, Manga:90, Raul Plassmann:89, Júlio César:93, Fábio:90, Jefferson:89',
    'Carlos Germano:84, Diego Alves:85, Diego Cavalieri:83, Fernando Prass:82, Hélton:82, Gatito Fernández:83, Santos:80, Agustín Rossi:83, John:82, Léo Jardim:81, Martín Silva:80, Cantarele:79, Felipe:77',
    'Alex Muralha:60, Paulo Victor:64, Sidão:58, Diego Loureiro:66, Fernando Miguel:66, César:66',
  ),
  theme(
    'gol-sp', 'GOL', 'br', 'Goleiros dos 4 grandes de SP', SP,
    'Rogério Ceni:95, Marcos:94, Cássio:91, Gilmar:92, Zetti:89, Weverton:89, Leão:90, Dida:90',
    'Ronaldo Giovanelli:82, Fernando Prass:83, Velloso:80, Fábio Costa:80, Rafael Cabral:78, Vanderlei:79, Carlos:82, Valdir Peres:82, Gilmar Rinaldi:80, Jailson:78, Tiago Volpi:78, João Paulo:79',
    'Sidão:58, Felipe Alves:66, Denis:66, Vladimir:64, Marcelo Lomba:70',
  ),
  theme(
    'gol-sul-minas', 'GOL', 'br', 'Goleiros dos grandes do Sul e de Minas', SUL_MINAS,
    'Fábio:92, Victor:90, Taffarel:94, Dida:91, Danrlei:88, Raul Plassmann:88, Manga:89, Alisson:95, Cássio:90',
    'Marcelo Grohe:84, Clemer:82, Everson:81, Mazarópi:82, João Leite:84, Marcelo Lomba:78, Danilo Fernandes:76, Renan:77',
    'Brenno:66, Gabriel Grando:64, Keiller:68, Uilson:64, Giovanni:62',
  ),
  theme(
    'gol-europeus', 'GOL', 'mundo', 'Goleiros europeus', '',
    'Gianluigi Buffon:97, Lev Yashin:96, Manuel Neuer:96, Iker Casillas:95, Peter Schmeichel:94, Oliver Kahn:93, Dino Zoff:93, Gordon Banks:93, Sepp Maier:91',
    'Petr Čech:89, Thibaut Courtois:89, Jan Oblak:88, Edwin van der Sar:89, Gianluigi Donnarumma:87, Marc-André ter Stegen:87, Hugo Lloris:85, David de Gea:85, Fabien Barthez:84, Peter Shilton:86, Rinat Dasayev:86',
    'Loris Karius:62, Massimo Taibi:56, Rob Green:61, Scott Carson:60, Kepa Arrizabalaga:70',
  ),
  theme(
    'gol-sul-americanos', 'GOL', 'mundo', 'Goleiros sul-americanos', 'fora o Brasil',
    'José Luis Chilavert:93, Emiliano Martínez:92, Ubaldo Fillol:91, René Higuita:89, Claudio Bravo:89, Sergio Goycochea:88, Amadeo Carrizo:88',
    'David Ospina:84, Fernando Muslera:84, Óscar Córdoba:83, Franco Armani:82, Agustín Rossi:81, Gatito Fernández:80, Sergio Romero:80, Esteban Andrada:78, Roberto Abbondanzieri:82, Ladislao Mazurkiewicz:86',
    'Willy Caballero:68, Mariano Andújar:66, Johnny Herrera:65, Marcelo Barovero:71',
  ),
  theme(
    'gol-premier', 'GOL', 'mundo', 'Goleiros da Premier League', '',
    'Peter Schmeichel:95, Petr Čech:93, Edwin van der Sar:92, Alisson:95, David Seaman:89, David de Gea:89, Ederson:90, Neville Southall:88',
    'Thibaut Courtois:87, Hugo Lloris:85, Pepe Reina:84, Brad Friedel:82, Shay Given:83, Tim Howard:81, Jordan Pickford:82, Aaron Ramsdale:79, David Raya:84, Mark Schwarzer:80, Jussi Jääskeläinen:80, Kasper Schmeichel:82, Emiliano Martínez:88, Joe Hart:82, Nick Pope:80, Ben Foster:77',
    'Loris Karius:62, Massimo Taibi:56, Rob Green:61, Scott Carson:60, Kepa Arrizabalaga:70, Claudio Bravo:66, Adrián:64, Roy Carroll:64',
  ),
  theme(
    'gol-italia', 'GOL', 'mundo', 'Goleiros do Campeonato Italiano', 'quem jogou a Serie A',
    'Gianluigi Buffon:97, Dino Zoff:93, Walter Zenga:90, Dida:90, Júlio César:91, Gianluca Pagliuca:88, Angelo Peruzzi:89, Francesco Toldo:88, Gianluigi Donnarumma:88, Alisson:95, Taffarel:92',
    'Samir Handanović:87, Mike Maignan:87, Wojciech Szczęsny:85, Christian Abbiati:82, Morgan De Sanctis:80, Federico Marchetti:79, Salvatore Sirigu:79, Yann Sommer:84, Sebastiano Rossi:83, Luca Marchegiani:80, Ivan Provedel:78, Alex Meret:78, Mattia Perin:79, André Onana:80',
    'Carlo Pinsoglio:62, Alberto Brignoli:64, Christian Puggioni:62, Simone Scuffet:66, Marco Storari:70, Emiliano Viviano:70',
  ),
  theme(
    'gol-espanha', 'GOL', 'mundo', 'Goleiros do Campeonato Espanhol', 'quem jogou a La Liga',
    'Iker Casillas:95, Thibaut Courtois:92, Jan Oblak:92, Marc-André ter Stegen:90, Andoni Zubizarreta:90, Víctor Valdés:88, Santiago Cañizares:88, Keylor Navas:89',
    'Pepe Reina:82, Diego López:82, Andrés Palop:80, David de Gea:85, Sergio Asenjo:78, Unai Simón:85, Yassine Bounou:85, Claudio Bravo:84, Germán Burgos:79, Bodo Illgner:82, Paco Buyo:84, Roberto Abbondanzieri:79, Gerónimo Rulli:79',
    'Kepa Arrizabalaga:70, José Manuel Pinto:70, Kiko Casilla:66, Antonio Adán:70, Albert Jorquera:64, Neto:70, Rüştü Reçber:70',
  ),
  theme(
    'gol-copa', 'GOL', 'mundo', 'Goleiros de Copa do Mundo', 'quem jogou uma Copa',
    'Lev Yashin:96, Gordon Banks:94, Sepp Maier:92, Dino Zoff:93, Iker Casillas:95, Gianluigi Buffon:97, Manuel Neuer:96, Oliver Kahn:93, Taffarel:95, Emiliano Martínez:92, Ubaldo Fillol:90',
    'Fabien Barthez:86, Hugo Lloris:86, Thibaut Courtois:89, Guillermo Ochoa:84, Keylor Navas:86, Tim Howard:82, Sergio Goycochea:85, Thomas N\'Kono:84, Jorge Campos:82, Yassine Bounou:85, Peter Shilton:87, Rinat Dasayev:87, Thomas Ravelli:82, Dominik Livaković:82, Kasper Schmeichel:81',
    'Rob Green:61, Willy Caballero:68, Mohamed Al-Deayea:70, Faouzi Chaouchi:64, Peter Bonetti:72',
  ),
  theme(
    'gol-resto', 'GOL', 'mundo', 'Goleiros do resto do mundo', RESTO,
    'Keylor Navas:93, Thomas N\'Kono:89, Bruce Grobbelaar:88, Yassine Bounou:89, Essam El-Hadary:89, Badou Zaki:88, Jorge Campos:88, Guillermo Ochoa:88',
    'Tim Howard:85, Brad Friedel:85, André Onana:84, Édouard Mendy:86, Joseph-Antoine Bell:84, Vincent Enyeama:84, Kasey Keller:82, Lee Woon-jae:81, Oswaldo Sánchez:82, Mohamed Al-Deayea:82, Mark Schwarzer:82, Alireza Beiranvand:78, Carlos Kameni:79',
    'Zack Steffen:66, Brad Guzan:72, Eiji Kawashima:72, Esteban Alvarado:66, Kim Seung-gyu:70',
  ),

  // ======================= Defensores =======================
  theme(
    'def-zagueiros-brasileiros', 'DEF', 'br', 'Zagueiros brasileiros', '',
    'Thiago Silva:93, Lúcio:92, Domingos da Guia:92, Aldair:91, Marquinhos:90, Juan:89, Luís Pereira:89, Bellini:88, Mauro Ramos:88',
    'Gabriel Magalhães:86, Éder Militão:86, Miranda:85, David Luiz:84, Luisão:82, Alex:82, Réver:80, Dedé:79, Ricardo Rocha:82, Mozer:83, Márcio Santos:80, Oscar:83',
    'Rafael Vaz:60, Juan Jesus:68, Doria:66, Chicão:66, Anderson Conceição:64',
  ),
  theme(
    'def-laterais-brasileiros', 'DEF', 'br', 'Laterais brasileiros', '',
    'Cafu:95, Roberto Carlos:95, Nílton Santos:94, Carlos Alberto Torres:94, Djalma Santos:93, Marcelo:92, Júnior:91, Leandro:89',
    'Maicon:88, Filipe Luís:86, Alex Sandro:82, Danilo:82, Guilherme Arana:81, Rafinha:80, Alex Telles:78, Renan Lodi:77, Fagner:76, Branco:85, Jorginho:85, Léo Moura:82',
    'Pará:63, Rodinei:66, Juninho Capixaba:65, Diogo Barbosa:66',
  ),
  theme(
    'def-brasileirao', 'DEF', 'br', 'Zagueiros do Brasileirão', DOS_2000,
    'Miranda:89, Gustavo Gómez:90, Thiago Silva:92, Diego Lugano:88, Juan:88, Réver:88',
    'Dedé:86, Rodrigo Caio:85, Gil:85, Alex:84, Pedro Geromel:86, Walter Kannemann:85, Murilo:82, Léo Ortiz:83, Fabrício Bruno:82, Leonardo Silva:84, Luisão:82, Victor Cuesta:80, Manoel:79, Rafael Tolói:79, Edu Dracena:82, Thiago Heleno:82',
    'Rafael Vaz:60, Anderson Conceição:64, Chicão:66, Doria:66, Lucão:62, Werley:66',
  ),
  theme(
    'def-laterais-brasileirao', 'DEF', 'br', 'Laterais do Brasileirão', DOS_2000,
    'Léo Moura:89, Marcelo:90, Filipe Luís:89, Fagner:88, Roberto Carlos:92',
    'Guilherme Arana:86, Kléber:84, Marcos Rocha:84, Mayke:80, Rafinha:84, Alex Telles:80, Renan Lodi:78, Jorge:80, Wesley:80, Guillermo Varela:80, Joaquín Piquerez:82, Zé Roberto:85, Reinaldo:79, Ayrton Lucas:79',
    'Pará:63, Rodinei:66, Juninho Capixaba:65, Diogo Barbosa:66, Egídio:70',
  ),
  theme(
    'def-selecao-copa', 'DEF', 'br', 'Defensores da Seleção em Copas', 'quem jogou uma Copa pelo Brasil',
    'Cafu:95, Roberto Carlos:94, Nílton Santos:94, Djalma Santos:93, Carlos Alberto Torres:94, Lúcio:92, Aldair:90, Thiago Silva:92, Bellini:89, Mauro Ramos:88, Júnior:90, Leandro:88, Luís Pereira:88, Marquinhos:89',
    'Branco:85, Jorginho:85, Ricardo Rocha:82, Mozer:82, Márcio Santos:82, Edinho:82, Oscar:83, Juan:86, Maicon:87, Marcelo:89, David Luiz:84, Miranda:84, Danilo:82, Éder Militão:86, Alex Sandro:80, Filipe Luís:83, Roque Júnior:80, Edmílson:80, Maxwell:78, Fagner:77',
    'Zé Carlos:66, Dante:70, Michel Bastos:70, Júnior Baiano:72',
  ),
  theme(
    'def-europeus', 'DEF', 'mundo', 'Defensores europeus', '',
    'Franz Beckenbauer:98, Paolo Maldini:97, Franco Baresi:95, Bobby Moore:93, Fabio Cannavaro:93, Sergio Ramos:93, Alessandro Nesta:92, Virgil van Dijk:92, Carles Puyol:91, Philipp Lahm:90',
    'Rio Ferdinand:89, Giorgio Chiellini:89, John Terry:89, Gerard Piqué:88, Mats Hummels:87, Rúben Dias:87, Raphaël Varane:86, Leonardo Bonucci:86, Lilian Thuram:89, Marcel Desailly:88',
    'Phil Jones:62, Shkodran Mustafi:63, Djimi Traoré:60, Titus Bramble:58, Harry Maguire:70',
  ),
  theme(
    'def-sul-americanos', 'DEF', 'mundo', 'Defensores sul-americanos', 'fora o Brasil',
    'Daniel Passarella:94, Elías Figueroa:94, Javier Zanetti:92, Diego Godín:91, José Nasazzi:90, Roberto Ayala:89, Walter Samuel:88',
    'Cristian Romero:87, Iván Córdoba:85, Ronald Araújo:85, José María Giménez:85, Diego Lugano:85, Nicolás Otamendi:85, Gabriel Heinze:84, Lisandro Martínez:84, Gary Medel:81, Juan Pablo Sorín:84, Óscar Ruggeri:87',
    'Ramiro Funes Mori:66, Facundo Roncaglia:64, Jonathan Maidana:67, Bruno Valdez:66',
  ),
  theme(
    'def-premier', 'DEF', 'mundo', 'Defensores da Premier League', '',
    'Virgil van Dijk:93, John Terry:91, Rio Ferdinand:91, Nemanja Vidić:90, Ashley Cole:90, Vincent Kompany:90, Sol Campbell:88, Gary Neville:88, Jamie Carragher:88, Rúben Dias:88, Trent Alexander-Arnold:88, Andrew Robertson:88, Ricardo Carvalho:88',
    'Kyle Walker:86, William Gallas:83, Jaap Stam:87, Patrice Evra:86, Marcel Desailly:87, Kolo Touré:82, Laurent Koscielny:82, Gabriel Magalhães:86, William Saliba:87, Ledley King:84, Branislav Ivanović:84, César Azpilicueta:85, Pablo Zabaleta:84, Sami Hyypiä:86, Gary Cahill:82, Martin Škrtel:81',
    'Phil Jones:62, Titus Bramble:58, Djimi Traoré:60, Shkodran Mustafi:63, Harry Maguire:70, Alberto Moreno:64, Jean-Alain Boumsong:62, Pascal Chimbonda:66',
  ),
  theme(
    'def-italianos', 'DEF', 'mundo', 'Defensores italianos', '',
    'Paolo Maldini:97, Franco Baresi:95, Fabio Cannavaro:93, Alessandro Nesta:92, Giacinto Facchetti:91, Gaetano Scirea:91, Giuseppe Bergomi:89, Giorgio Chiellini:89, Claudio Gentile:88, Antonio Cabrini:88',
    'Leonardo Bonucci:86, Andrea Barzagli:85, Gianluca Zambrotta:86, Alessandro Costacurta:86, Ciro Ferrara:85, Marco Materazzi:83, Christian Panucci:83, Fabio Grosso:81, Alessandro Bastoni:86, Giovanni Di Lorenzo:82, Mauro Tassotti:84, Pietro Vierchowod:85, Francesco Acerbi:81, Riccardo Calafiori:80',
    'Davide Santon:66, Marco Motta:64, Mattia Caldara:66, Daniele Rugani:68, Andrea Ranocchia:68',
  ),
  theme(
    'def-laterais-mundo', 'DEF', 'mundo', 'Laterais gringos', 'fora o Brasil',
    'Philipp Lahm:92, Javier Zanetti:92, Ashley Cole:90, Giacinto Facchetti:91, Andreas Brehme:89, Lilian Thuram:90, Bixente Lizarazu:89, Paul Breitner:89, Ruud Krol:89, Trent Alexander-Arnold:88',
    'Andrew Robertson:87, Jordi Alba:87, Patrice Evra:86, Gary Neville:86, Gianluca Zambrotta:86, João Cancelo:86, Alphonso Davies:86, Kyle Walker:85, Dani Carvajal:87, Theo Hernández:85, Michel Salgado:82, Raphaël Guerreiro:80, Lucas Digne:79, Pablo Zabaleta:83, Juan Pablo Sorín:84, Nicolás Tagliafico:80, Gonzalo Montiel:78',
    'Alberto Moreno:64, José Enrique:66, Mathieu Debuchy:68, Paul Konchesky:62, Aly Cissokho:62, Kenny Tete:66',
  ),
  theme(
    'def-la-liga', 'DEF', 'mundo', 'Defensores da La Liga', '',
    'Sergio Ramos:93, Carles Puyol:91, Fernando Hierro:91, Roberto Carlos:95, Marcelo:92, Dani Carvajal:88, Gerard Piqué:89, Diego Godín:90, Fabio Cannavaro:93, Ronald Koeman:90, Manuel Sanchís:88, Jordi Alba:88',
    'Raphaël Varane:87, Pepe:87, Éder Militão:86, Jules Koundé:85, Ronald Araújo:85, José María Giménez:85, Stefan Savić:81, Juanfran:82, Filipe Luís:86, Michel Salgado:82, Rafael Márquez:85, Iván Helguera:82, Carlos Marchena:80, Joan Capdevila:80, Eric Abidal:83, Javier Mascherano:86',
    'Douglas:58, Dmytro Chygrynskiy:62, Jesús Vallejo:64, Thomas Vermaelen:70, Martín Cáceres:70, Álvaro Odriozola:66',
  ),
  theme(
    'def-alemaes-holandeses', 'DEF', 'mundo', 'Defensores alemães e holandeses', '',
    'Franz Beckenbauer:98, Philipp Lahm:92, Virgil van Dijk:93, Ruud Krol:89, Ronald Koeman:90, Frank de Boer:88, Jaap Stam:88, Andreas Brehme:89, Jürgen Kohler:89, Matthias Sammer:90, Paul Breitner:89, Berti Vogts:88',
    'Mats Hummels:87, Antonio Rüdiger:86, Per Mertesacker:82, Christoph Metzelder:80, Guido Buchwald:82, Matthijs de Ligt:85, Stefan de Vrij:83, Daley Blind:81, Denzel Dumfries:82, Nathan Aké:81, Giovanni van Bronckhorst:83, Michael Reiziger:80, Jonathan Tah:82, Niklas Süle:80, Benedikt Höwedes:80, Arne Friedrich:79',
    'Shkodran Mustafi:63, Timothy Fosu-Mensah:62, Kenny Tete:66, Patrick van Aanholt:68, Bruno Martins Indi:66, Robert Huth:72',
  ),

  // ======================= Meias =======================
  theme(
    'mei-volantes-brasileiros', 'MEI', 'br', 'Volantes brasileiros', '',
    'Falcão:94, Dunga:92, Casemiro:92, Clodoaldo:90, Zito:90, Toninho Cerezo:89, Mauro Silva:89, Gilberto Silva:89',
    'Bruno Guimarães:87, Fernandinho:87, Fabinho:86, Paulinho:83, Ramires:82, Lucas Leiva:81, Elias:80, Felipe Melo:79, Arthur:79, Emerson:84, Mazinho:82, Andrade:85',
    'Márcio Araújo:62, Bruno Silva:66, Rômulo:67, Jucilei:70',
  ),
  theme(
    'mei-meias-brasileiros', 'MEI', 'br', 'Meias brasileiros', '',
    'Zico:96, Ronaldinho:96, Rivaldo:94, Kaká:94, Sócrates:93, Didi:93, Rivellino:93, Gérson:92, Juninho Pernambucano:89, Ademir da Guia:89, Raí:89',
    'Alex:86, Djalminha:86, Philippe Coutinho:85, Marcelinho Carioca:85, Lucas Paquetá:84, Oscar:82, Diego Ribas:82, Everton Ribeiro:82, Paulo Henrique Ganso:80, Zinho:82, Adílio:84',
    'Anderson:70, Carlos Alberto:68, Vitinho:66, Michel Bastos:70',
  ),
  theme(
    'mei-brasileirao', 'MEI', 'br', 'Meias do Brasileirão', DOS_2000,
    'Alex:92, Darío Conca:90, Ronaldinho:93, Giorgian de Arrascaeta:90, Andrés D\'Alessandro:89, Juninho Pernambucano:88, Kaká:90, Clarence Seedorf:90, Dejan Petković:88, Everton Ribeiro:88',
    'Paulo Henrique Ganso:85, Diego Ribas:86, Thiago Neves:84, Walter Montillo:85, Lucas Lima:81, Raphael Veiga:85, Gustavo Scarpa:83, Jadson:83, Renato Augusto:85, Douglas:80, Danilo:81, Hernanes:84, Zé Roberto:85, Nenê:80, Juan Cazares:79, Luan:84, Deco:85',
    'Federico Mancuello:66, Carlos Eduardo:68, Anderson:70, Michel Bastos:70, Carlos Alberto:68',
  ),
  theme(
    'mei-volantes-brasileirao', 'MEI', 'br', 'Volantes do Brasileirão', DOS_2000,
    'Paulinho:89, Fernandinho:88, Gerson:88, Lucas Leiva:88, Hernanes:88',
    'Felipe Melo:86, Elias:84, Ralf:84, Mineiro:84, Josué:83, Arthur:85, Zé Rafael:82, Willian Arão:82, Pierre:80, Arouca:80, Rodrigo Dourado:79, Thiago Maia:78, Gabriel Menino:78, Edenílson:80',
    'Márcio Araújo:62, Bruno Silva:66, Rômulo:67, Jucilei:70, Patrick de Paula:66',
  ),
  theme(
    'mei-rio', 'MEI', 'br', 'Meias dos 4 grandes do Rio', RIO,
    'Zico:96, Didi:93, Gérson:92, Rivellino:93, Clarence Seedorf:90, Dejan Petković:88, Giorgian de Arrascaeta:90, Juninho Pernambucano:92, Darío Conca:90, Deco:88',
    'Everton Ribeiro:86, Adílio:86, Andrade:86, Zinho:82, Geovani:85, Thiago Neves:83, Paulo Henrique Ganso:84, Nenê:81, Djalminha:82, Renato Augusto:82, Diego Ribas:85, Marcelinho Carioca:82, Felipe:83',
    'Federico Mancuello:66, Carlos Eduardo:68, Patrick de Paula:66, Carlos Alberto:68, Bruno Silva:66',
  ),
  theme(
    'mei-europeus', 'MEI', 'mundo', 'Meias europeus', '',
    'Zinedine Zidane:98, Johan Cruyff:98, Michel Platini:95, Andrés Iniesta:95, Xavi:95, Luka Modrić:94, Andrea Pirlo:93, Kevin De Bruyne:93, Toni Kroos:92, Steven Gerrard:91, Frank Lampard:91, Lothar Matthäus:92',
    'Paul Scholes:89, Jude Bellingham:89, Bastian Schweinsteiger:88, David Silva:88, Cesc Fàbregas:87, Pedri:86, Mesut Özil:86, Pavel Nedvěd:89, Rui Costa:88, Wesley Sneijder:87',
    'Bebé:55, Ravel Morrison:60, Jack Rodwell:62, Danny Drinkwater:64, Tom Cleverley:66',
  ),
  theme(
    'mei-sul-americanos', 'MEI', 'mundo', 'Meias sul-americanos', 'fora o Brasil',
    'Diego Maradona:99, Juan Román Riquelme:93, Enzo Francescoli:92, Carlos Valderrama:91, Juan Sebastián Verón:89, Ángel Di María:89, Fernando Redondo:91',
    'Federico Valverde:88, Javier Mascherano:88, James Rodríguez:87, Alexis Mac Allister:86, Pablo Aimar:87, Ariel Ortega:87, Giorgian de Arrascaeta:85, Enzo Fernández:85, Rodrigo De Paul:84, Diego Simeone:86, Esteban Cambiasso:86',
    'Ezequiel Barco:66, Lucas Romero:66, Fernando Belluschi:70, Matías Fernández:72',
  ),
  theme(
    'mei-premier', 'MEI', 'mundo', 'Meias da Premier League', '',
    'Kevin De Bruyne:94, Steven Gerrard:92, Frank Lampard:92, Paul Scholes:90, Roy Keane:90, Patrick Vieira:91, David Silva:90, Yaya Touré:89, N\'Golo Kanté:89, Rodri:90, Xabi Alonso:89, Luka Modrić:92',
    'Cesc Fàbregas:88, Bruno Fernandes:88, Michael Carrick:86, Mesut Özil:86, Claude Makélélé:87, Michael Essien:86, Santi Cazorla:85, Mikel Arteta:82, Martin Ødegaard:87, Declan Rice:86, Jordan Henderson:83, Fernandinho:86, Gareth Barry:79, Darren Fletcher:79',
    'Eric Djemba-Djemba:60, Kléberson:70, Danny Drinkwater:64, Jack Rodwell:62, Tom Cleverley:66, Anderson:70, Tiémoué Bakayoko:66',
  ),
  theme(
    'mei-italia', 'MEI', 'mundo', 'Meias do Campeonato Italiano', 'quem jogou a Serie A',
    'Michel Platini:95, Andrea Pirlo:93, Kaká:94, Zinedine Zidane:98, Diego Maradona:99, Clarence Seedorf:90, Gennaro Gattuso:88, Pavel Nedvěd:92, Lothar Matthäus:92, Ruud Gullit:93, Frank Rijkaard:91, Daniele De Rossi:88, Edgar Davids:88, Gianni Rivera:92, Rui Costa:88',
    'Claudio Marchisio:84, Paul Pogba:87, Miralem Pjanić:85, Marek Hamšík:86, Sergej Milinković-Savić:85, Nicolò Barella:87, Hakan Çalhanoğlu:85, Wesley Sneijder:88, Dejan Stanković:85, Esteban Cambiasso:86, Juan Sebastián Verón:86, Massimo Ambrosini:82, Simone Perrotta:80, Alberto Aquilani:79, Sami Khedira:84, Radja Nainggolan:84',
    'Andrea Bertolacci:64, Christian Poulsen:66, Mohamed Sissoko:70, Sulley Muntari:72, Antonio Nocerino:70',
  ),
  theme(
    'mei-la-liga', 'MEI', 'mundo', 'Meias da La Liga', '',
    'Xavi:95, Andrés Iniesta:96, Luka Modrić:94, Toni Kroos:92, Zinedine Zidane:98, Sergio Busquets:90, Johan Cruyff:98, Michael Laudrup:92, Fernando Redondo:91, Juan Román Riquelme:90, Deco:89, Casemiro:90, Xabi Alonso:89',
    'Guti:86, Pedri:87, Gavi:84, Frenkie de Jong:86, Federico Valverde:88, Jude Bellingham:89, Koke:85, Gabi:82, Santi Cazorla:85, Marcos Senna:83, Ivan Rakitić:86, Isco:85, Dani Parejo:83, Thiago Alcântara:86, Mesut Özil:86, Claude Makélélé:86, Cesc Fàbregas:86',
    'André Gomes:66, Denis Suárez:66, Kevin-Prince Boateng:64, Lucas Silva:64, Thomas Gravesen:66, Arda Turan:70, Alex Song:70',
  ),
  theme(
    'mei-volantes-mundo', 'MEI', 'mundo', 'Volantes gringos', 'fora o Brasil',
    'Claude Makélélé:89, Patrick Vieira:91, Roy Keane:90, Sergio Busquets:90, N\'Golo Kanté:89, Rodri:90, Lothar Matthäus:92, Frank Rijkaard:91, Didier Deschamps:88, Gennaro Gattuso:88, Javier Mascherano:88, Xabi Alonso:89, Fernando Redondo:91, Edgar Davids:88',
    'Daniele De Rossi:87, Michael Essien:86, Esteban Cambiasso:86, Mark van Bommel:84, Nigel de Jong:83, Michael Carrick:86, Declan Rice:86, Joshua Kimmich:89, Marcos Senna:82, Sami Khedira:84, Blaise Matuidi:83, Diego Simeone:86, Gary Medel:80, Leandro Paredes:80, Lucas Torreira:79, Aurélien Tchouaméni:84',
    'Eric Djemba-Djemba:60, Mohamed Sissoko:70, Tiémoué Bakayoko:66, Danny Drinkwater:64, Jack Rodwell:62, Christian Poulsen:66, Thomas Gravesen:66, Pablo García:64',
  ),
  theme(
    'mei-resto', 'MEI', 'mundo', 'Meias do resto do mundo', RESTO,
    'Yaya Touré:90, Jay-Jay Okocha:89, Abedi Pelé:89, Michael Essien:88, Mohamed Aboutrika:88',
    'Park Ji-sung:86, Hidetoshi Nakata:86, Landon Donovan:85, Shunsuke Nakamura:84, Seydou Keita:84, Tim Cahill:84, Hakim Ziyech:84, Keisuke Honda:82, Shinji Kagawa:82, Andrés Guardado:82, Stephen Appiah:82, Mikel John Obi:82, Kevin-Prince Boateng:80, Sofyan Amrabat:80, Wataru Endo:80',
    'Eric Djemba-Djemba:60, Freddy Adu:58, Junichi Inamoto:66, Mohamed Sissoko:70, Nii Lamptey:64',
  ),

  // ======================= Atacantes =======================
  theme(
    'ata-brasileiros', 'ATA', 'br', 'Atacantes brasileiros', '',
    'Pelé:99, Ronaldo:98, Garrincha:96, Romário:96, Neymar:94, Jairzinho:92, Ademir de Menezes:92, Vavá:89, Careca:90, Bebeto:90, Leônidas da Silva:92, Tostão:93, Reinaldo:90',
    'Vinícius Júnior:89, Raphinha:87, Adriano:87, Roberto Firmino:85, Luís Fabiano:84, Gabriel Jesus:84, Hulk:83, Fred:82, Richarlison:82, Gabigol:82, Serginho Chulapa:84',
    'Keirrison:58, Afonso Alves:60, André:62, Walter:63',
  ),
  theme(
    'ata-brasileirao', 'ATA', 'br', 'Centroavantes do Brasileirão', DOS_2000,
    'Romário:92, Hulk:90, Fred:89, Luís Fabiano:88, Gabigol:88',
    'Pedro:87, Germán Cano:86, Ricardo Oliveira:83, Washington:82, Diego Souza:80, Borges:80, Jô:80, Leandro Damião:79, Kléber Pereira:79, Henrique Dourado:77, Paolo Guerrero:85, Vágner Love:84, Jonathan Calleri:82',
    'Miguel Borja:66, Leandro Pereira:64, Nicolás López:64, Rafael Moura:68',
  ),
  theme(
    'ata-pontas-brasileiros', 'ATA', 'br', 'Pontas brasileiros', '',
    'Garrincha:96, Jairzinho:92, Neymar:94, Julinho Botelho:89, Zagallo:88, Paulo César Caju:88, Éder Aleixo:88, Renato Gaúcho:88, Vinícius Júnior:90',
    'Denílson:86, Raphinha:87, Douglas Costa:84, Willian:84, Lucas Moura:84, Gabriel Martinelli:84, Rodrygo:86, Savinho:83, Luiz Henrique:80, Everton Cebolinha:81, Malcom:80, Edu:84, Taison:78, Dudu:82, Marinho:78, Michael:77, Keno:77',
    'Bernard:72, Kenedy:68, Pedro Rocha:66, Wellington Nem:66, Gustavo Mosquito:64, Vitinho:66',
  ),
  theme(
    'ata-rio', 'ATA', 'br', 'Atacantes dos 4 grandes do Rio', RIO,
    'Romário:96, Roberto Dinamite:92, Garrincha:96, Leônidas da Silva:92, Ademir de Menezes:92, Jairzinho:92, Bebeto:90, Fred:89, Gabigol:89, Adriano:89, Túlio Maravilha:88, Heleno de Freitas:88, Waldo:88',
    'Pedro:87, Germán Cano:86, Vágner Love:84, Paolo Guerrero:85, Washington:83, Loco Abreu:82, Renato Gaúcho:84, Sávio:82, Dodô:80, Alecsandro:78, Hernane:79, Tiquinho Soares:81, Pablo Vegetti:80, Elkeson:79, Luiz Henrique:80, Nunes:84, Assis:82, Magno Alves:80, Ézio:80',
    'Deivid:64, Pedro Rocha:66, Bruno Mezenga:62, Rodrigo Pimpão:66, Vitinho:66',
  ),
  theme(
    'ata-sp', 'ATA', 'br', 'Atacantes dos 4 grandes de SP', SP,
    'Pelé:99, Neymar:94, Ronaldo:95, Coutinho:92, Pepe:90, Careca:90, Luís Fabiano:89, Serginho Chulapa:88, Casagrande:88, Evair:88, Baltazar:88',
    'França:85, Vágner Love:84, Paolo Guerrero:85, Liedson:84, Jô:80, Gabigol:85, Ricardo Oliveira:83, Jonathan Calleri:82, Rony:80, Flaco López:80, Endrick:83, Yuri Alberto:80, Grafite:82, Aloísio:80, Borges:80, Kléber Pereira:79, Müller:85, Palhinha:82, Dudu:83, Viola:82, Amoroso:84, Alex Mineiro:80',
    'Miguel Borja:66, Leandro Pereira:64, Mauro Boselli:66, Kazim:64, Leandro Damião:72, Pablo:70',
  ),
  theme(
    'ata-sul-minas', 'ATA', 'br', 'Atacantes dos grandes do Sul e de Minas', SUL_MINAS,
    'Reinaldo:93, Tostão:93, Ronaldo:95, Hulk:91, Renato Gaúcho:90, Jardel:89, Dadá Maravilha:88, Fernandão:88, Valdomiro:88, Luis Suárez:92',
    'Nilmar:86, Diego Tardelli:85, Fred:86, Leandro Damião:84, Alexandre Pato:83, Jô:82, Everton Cebolinha:82, Luan:85, Paulo Nunes:84, Marcelo Ramos:83, Guilherme Alves:80, Rafael Sóbis:82, Ricardo Oliveira:82, Rafael Santos Borré:80, Enner Valencia:80, Paulinho:82, Marcelo Moreno:81',
    'Sassá:64, Nicolás López:64, Willian Pottker:66, André:62',
  ),
  theme(
    'ata-europeus', 'ATA', 'mundo', 'Atacantes europeus', '',
    'Cristiano Ronaldo:98, Ferenc Puskás:96, Gerd Müller:96, Marco van Basten:96, Eusébio:95, Thierry Henry:94, Kylian Mbappé:94, Zlatan Ibrahimović:92, Robert Lewandowski:92, Karim Benzema:91, Raúl:90, Roberto Baggio:94, Luís Figo:91',
    'Erling Haaland:89, Harry Kane:89, Alan Shearer:89, Wayne Rooney:89, David Villa:88, Antoine Griezmann:88, Fernando Torres:86, Olivier Giroud:82, Ruud van Nistelrooy:88, Robin van Persie:88, Andriy Shevchenko:89',
    'Andy Carroll:66, Ricky van Wolfswinkel:60, Emile Heskey:67, Roberto Soldado:69',
  ),
  theme(
    'ata-sul-americanos', 'ATA', 'mundo', 'Atacantes sul-americanos', 'fora o Brasil',
    'Lionel Messi:99, Alfredo Di Stéfano:98, Gabriel Batistuta:94, Luis Suárez:94, Sergio Agüero:92, Mario Kempes:92, Edinson Cavani:90, Diego Forlán:89, Radamel Falcao:89',
    'Hernán Crespo:89, Carlos Tevez:88, Lautaro Martínez:88, Gonzalo Higuaín:87, Julián Álvarez:87, Iván Zamorano:87, Marcelo Salas:87, Alexis Sánchez:86, Germán Cano:80, Diego Milito:86, Darwin Núñez:82',
    'Pablo Mouche:62, Brian Fernández:61, Facundo Ferreyra:64, Mauro Zárate:68',
  ),
  theme(
    'ata-premier', 'ATA', 'mundo', 'Atacantes da Premier League', '',
    'Thierry Henry:95, Alan Shearer:92, Cristiano Ronaldo:97, Wayne Rooney:91, Sergio Agüero:92, Mohamed Salah:93, Harry Kane:90, Didier Drogba:91, Erling Haaland:90, Dennis Bergkamp:92, Ruud van Nistelrooy:90, Robin van Persie:89, Eden Hazard:90, Luis Suárez:92, Michael Owen:88',
    'Andy Cole:86, Robbie Fowler:86, Jermain Defoe:82, Teddy Sheringham:84, Dwight Yorke:85, Les Ferdinand:83, Jimmy Floyd Hasselbaink:85, Fernando Torres:87, Romelu Lukaku:82, Jamie Vardy:85, Son Heung-min:87, Raheem Sterling:85, Sadio Mané:88, Carlos Tevez:86, Emmanuel Adebayor:80, Ian Wright:85, Nicolas Anelka:84, Gianfranco Zola:87, Olivier Giroud:80',
    'Andy Carroll:66, Emile Heskey:67, Ricky van Wolfswinkel:60, Roberto Soldado:69, Afonso Alves:60, Francis Jeffers:62, Marouane Chamakh:64, Ali Dia:55, Wout Weghorst:66',
  ),
  theme(
    'ata-italia', 'ATA', 'mundo', 'Atacantes do Campeonato Italiano', 'quem jogou a Serie A',
    'Marco van Basten:96, Ronaldo:98, Roberto Baggio:95, Gabriel Batistuta:94, Francesco Totti:93, Alessandro Del Piero:93, Andriy Shevchenko:93, Zlatan Ibrahimović:92, Giuseppe Meazza:92, George Weah:91, Paolo Rossi:90, Gigi Riva:90, Christian Vieri:89',
    'Filippo Inzaghi:88, Diego Milito:87, Hernán Crespo:87, Lautaro Martínez:88, Edinson Cavani:88, Ciro Immobile:87, Antonio Di Natale:85, Luca Toni:84, Fabrizio Ravanelli:82, Alberto Gilardino:82, Gonzalo Higuaín:87, Dries Mertens:85, Victor Osimhen:86, Paulo Dybala:87, Rafael Leão:85, Antonio Cassano:84, Giuseppe Signori:85, Vincenzo Montella:84',
    'Darko Pančev:60, Luiz Adriano:62, Mattia Destro:66, Stefano Okaka:64, Simone Zaza:70, Pablo Osvaldo:70',
  ),
  theme(
    'ata-la-liga', 'ATA', 'mundo', 'Atacantes da La Liga', '',
    'Lionel Messi:99, Cristiano Ronaldo:98, Alfredo Di Stéfano:98, Ronaldo:98, Ferenc Puskás:96, Romário:95, Neymar:94, Luis Suárez:94, Raúl:92, Hugo Sánchez:92, Samuel Eto\'o:92, Karim Benzema:92, Luís Figo:92, Hristo Stoichkov:90, Telmo Zarra:89, David Villa:89',
    'Antoine Griezmann:88, Diego Forlán:87, Radamel Falcao:87, Fernando Torres:85, Gareth Bale:87, Iago Aspas:82, Aritz Aduriz:82, Fernando Morientes:84, Diego Costa:85, Vinícius Júnior:89, Álvaro Morata:80, Gerard Moreno:80, Iván Zamorano:84, Roy Makaay:84, Diego Tristán:82, Pedro:82, Robert Lewandowski:89',
    'Julio Baptista:70, Javier Portillo:64, Bojan:70, Jesé Rodríguez:64, Martin Braithwaite:66, Mariano Díaz:64',
  ),
  theme(
    'ata-resto', 'ATA', 'mundo', 'Atacantes do resto do mundo', RESTO,
    'George Weah:93, Samuel Eto\'o:93, Didier Drogba:92, Mohamed Salah:93, Roger Milla:90, Sadio Mané:89, Hugo Sánchez:92, Son Heung-min:89, Ali Daei:88, Cha Bum-kun:88, Rabah Madjer:88',
    'Nwankwo Kanu:86, Emmanuel Adebayor:82, Pierre-Emerick Aubameyang:87, Victor Osimhen:86, Riyad Mahrez:87, Javier Hernández:84, Carlos Vela:83, Raúl Jiménez:80, Clint Dempsey:82, Christian Pulisic:84, Dwight Yorke:85, Frédéric Kanouté:84, Asamoah Gyan:81, Obafemi Martins:80, Benni McCarthy:80, Shinji Okazaki:80, Kaoru Mitoma:80, Hirving Lozano:80, Patrick Mboma:82, Rashidi Yekini:82, Kalusha Bwalya:82, Mark Viduka:83, Harry Kewell:82, Cuauhtémoc Blanco:86',
    'Freddy Adu:58, Jozy Altidore:68, Marouane Chamakh:64, Park Chu-young:60, Ryo Miyaichi:58, Ali Dia:55',
  ),
];

export function getMaletaTheme(id: string): MaletaTheme | undefined {
  return MALETA_THEMES.find((t) => t.id === id);
}

/** Como o grupo pede cada pacote (sem acento). */
const PACK_WORDS: Array<[RegExp, MaletaPack]> = [
  [/^(brasil|brasileira|brasileiro|brasileiros|br|nacional|daqui|tupiniquim)$/, 'br'],
  [/^(gringa|gringo|gringos|gringas|mundo|mundial|internacional|exterior|de fora|fora)$/, 'mundo'],
];

/** "brasil" → 'br'; "gringa" → 'mundo'; vazio → null (tudo misturado); desconhecido → undefined. */
export function maletaPackOf(text: string): MaletaPack | null | undefined {
  const t = text.trim().replace(/^(da |do |de )/, '');
  if (!t) return null;
  return PACK_WORDS.find(([re]) => re.test(t))?.[1];
}

export const PACK_LABEL: Record<MaletaPack, string> = { br: 'só futebol brasileiro', mundo: 'só gringos' };

/** Quantas lendas, bons e frias numa rodada com `total` maletas (o dobro de jogadores). */
export function maletaMix(total: number): { lendas: number; bons: number; frias: number } {
  const lendas = Math.max(1, Math.floor(total / 4));
  const frias = Math.max(1, Math.floor(total / 3));
  return { lendas, bons: Math.max(0, total - lendas - frias), frias };
}

export const TIER_LABEL: Record<1 | 2 | 3, string> = { 3: 'LENDA', 2: 'BOM', 1: 'FRIA' };
export const TIER_STARS: Record<1 | 2 | 3, string> = { 3: '⭐⭐⭐', 2: '⭐⭐', 1: '⭐' };

/** Reações sorteadas (rodada 20): deixam a abertura das maletas mais viva. */
export const MALETA_REACTIONS = {
  open: {
    3: ['🤩 LENDA na maleta!', '🔥 Que maleta! Saiu lenda.', '👑 Tirou uma lenda!', '😱 Lenda! Vai trocar? Nem pensar...', '🏆 Isso é time de campeão!', '⭐ Maleta de ouro!'],
    2: ['👍 Jogador bom. Fica ou arrisca?', '🙂 Nada mal! Mas pode ter lenda aí...', '🤔 Bom jogador. Troca ou segura?', '💪 Dá pro gasto. E aí?', '😎 Boa maleta. Vale o risco de trocar?', '👌 Jogador sólido. Arrisca?'],
    1: ['🥶 Maleta fria!', '😬 Ih... maleta fria.', '🧊 Gelou! Essa é das frias.', '😅 Vai trocar, né?', '🙈 Fria! Ainda dá para trocar.', '❄️ Frio de doer.'],
  },
  keep: {
    3: ['😎 Óbvio!', '👑 Nem pensou duas vezes.', '🔒 Lenda guardada.'],
    2: ['👍 Sem arriscar.', '🙂 Jogou seguro.', '🤝 Fechado.'],
    1: ['😅 Corajoso! Ficou com a fria.', '🧊 Ficou com a fria mesmo...', '🤨 Confia no taco.'],
  },
  better: ['🍀 Trocou e se deu bem!', '🎯 Troca certeira!', '😁 Valeu o risco!', '🙌 Que troca!'],
  worse: ['💀 Trocou e se deu mal...', '🤦 Era melhor ter ficado!', '😭 A troca saiu cara.', '📉 Piorou!'],
  same: ['😐 Trocou seis por meia dúzia.', '🤷 Deu no mesmo.', '😶 Nem melhor, nem pior.'],
  lendaLeft: ['A lenda *{n}* ficou na maleta! 😱', 'Ninguém abriu a maleta da lenda *{n}*! 🙈', '*{n}* (lenda) ficou esquecido na maleta! 😭', 'E a lenda *{n}* ali, fechadinha... 🫣'],
} as const;
