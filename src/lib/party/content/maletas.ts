import type { Position } from '../../game/types';

/**
 * Temas do Jogo da Maleta (rodada 19). Cada tema é de uma posição e traz
 * jogadores em 3 faixas: LENDA (88 a 99), BOM (76 a 89) e FRIA (55 a 72, a
 * "maleta fria": ruim para o time, não um julgamento da pessoa). Posição e
 * nacionalidade são fatos da carreira; a faixa e a nota são critério do jogo,
 * como o overall do Leilão. Fica de fora quem tem condenação criminal ou caso
 * em aberto. Formato: "Nome:nota" separados por vírgula.
 */
export interface MaletaPlayer {
  name: string;
  tier: 1 | 2 | 3;
  rating: number;
}

export interface MaletaTheme {
  id: string;
  position: Position;
  title: string;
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

const theme = (id: string, position: Position, title: string, lendas: string, bons: string, frias: string): MaletaTheme => ({
  id,
  position,
  title,
  players: [...parse(3, lendas), ...parse(2, bons), ...parse(1, frias)],
});

export const MALETA_THEMES: MaletaTheme[] = [
  // ---------- Goleiros ----------
  theme(
    'gol-brasileiros', 'GOL', 'Goleiros brasileiros',
    'Taffarel:95, Marcos:94, Rogério Ceni:94, Alisson:95, Júlio César:93, Dida:92, Gilmar:92',
    'Ederson:88, Weverton:83, Cássio:83, Fábio:82, Victor:80, Diego Alves:81, Bento:79, Zetti:82',
    'Doni:63, Alex Muralha:60, Sidão:58, Paulo Victor:64, Magrão:68',
  ),
  theme(
    'gol-europeus', 'GOL', 'Goleiros europeus',
    'Gianluigi Buffon:97, Lev Yashin:96, Manuel Neuer:96, Iker Casillas:95, Peter Schmeichel:94, Oliver Kahn:93, Dino Zoff:93',
    'Petr Čech:89, Thibaut Courtois:89, Jan Oblak:88, Edwin van der Sar:89, Gianluigi Donnarumma:87, Marc-André ter Stegen:87, Hugo Lloris:85, David de Gea:85',
    'Loris Karius:62, Massimo Taibi:56, Rob Green:61, Scott Carson:60, Kepa Arrizabalaga:70',
  ),
  theme(
    'gol-sul-americanos', 'GOL', 'Goleiros sul-americanos (fora o Brasil)',
    'José Luis Chilavert:93, Emiliano Martínez:92, Ubaldo Fillol:91, René Higuita:89, Claudio Bravo:89, Sergio Goycochea:88',
    'David Ospina:84, Fernando Muslera:84, Óscar Córdoba:83, Franco Armani:82, Agustín Rossi:81, Gatito Fernández:80, Sergio Romero:80, Esteban Andrada:78',
    'Willy Caballero:68, Mariano Andújar:66, Johnny Herrera:65, Marcelo Barovero:71',
  ),
  theme(
    'gol-brasileirao', 'GOL', 'Goleiros do Brasileirão (anos 2000 em diante)',
    'Rogério Ceni:94, Marcos:93, Fábio:89, Cássio:89, Weverton:88',
    'Victor:84, Diego Alves:84, Jefferson:83, Agustín Rossi:83, Marcelo Grohe:82, Gatito Fernández:81, Santos:80, Vanderlei:79, John:77',
    'Alex Muralha:60, Sidão:58, Paulo Victor:64, Magrão:68, Felipe Alves:66',
  ),
  // ---------- Defensores ----------
  theme(
    'def-zagueiros-brasileiros', 'DEF', 'Zagueiros brasileiros',
    'Thiago Silva:93, Lúcio:92, Domingos da Guia:92, Aldair:91, Marquinhos:90, Juan:89, Luís Pereira:89',
    'Gabriel Magalhães:86, Éder Militão:86, Miranda:85, David Luiz:84, Luisão:82, Alex:82, Réver:80, Dedé:79',
    'Rafael Vaz:60, Juan Jesus:68, Doria:66, Chicão:66, Anderson Conceição:64',
  ),
  theme(
    'def-laterais-brasileiros', 'DEF', 'Laterais brasileiros',
    'Cafu:95, Roberto Carlos:95, Nílton Santos:94, Carlos Alberto Torres:94, Djalma Santos:93, Marcelo:92, Júnior:91, Leandro:89',
    'Maicon:88, Filipe Luís:86, Alex Sandro:82, Danilo:82, Guilherme Arana:81, Rafinha:80, Alex Telles:78, Renan Lodi:77, Fagner:76',
    'Pará:63, Rodinei:66, Juninho Capixaba:65, Diogo Barbosa:66',
  ),
  theme(
    'def-europeus', 'DEF', 'Defensores europeus',
    'Franz Beckenbauer:98, Paolo Maldini:97, Franco Baresi:95, Bobby Moore:93, Fabio Cannavaro:93, Sergio Ramos:93, Alessandro Nesta:92, Virgil van Dijk:92, Carles Puyol:91, Philipp Lahm:90',
    'Rio Ferdinand:89, Giorgio Chiellini:89, John Terry:89, Gerard Piqué:88, Mats Hummels:87, Rúben Dias:87, Raphaël Varane:86, Leonardo Bonucci:86',
    'Phil Jones:62, Shkodran Mustafi:63, Djimi Traoré:60, Titus Bramble:58, Harry Maguire:70',
  ),
  theme(
    'def-sul-americanos', 'DEF', 'Defensores sul-americanos (fora o Brasil)',
    'Daniel Passarella:94, Elías Figueroa:94, Javier Zanetti:92, Diego Godín:91, José Nasazzi:90, Roberto Ayala:89, Walter Samuel:88',
    'Cristian Romero:87, Iván Córdoba:85, Ronald Araújo:85, José María Giménez:85, Diego Lugano:85, Nicolás Otamendi:85, Gabriel Heinze:84, Lisandro Martínez:84, Gary Medel:81',
    'Ramiro Funes Mori:66, Facundo Roncaglia:64, Jonathan Maidana:67, Bruno Valdez:66',
  ),
  // ---------- Meias ----------
  theme(
    'mei-volantes-brasileiros', 'MEI', 'Volantes brasileiros',
    'Falcão:94, Dunga:92, Casemiro:92, Clodoaldo:90, Zito:90, Toninho Cerezo:89, Mauro Silva:89, Gilberto Silva:89',
    'Bruno Guimarães:87, Fernandinho:87, Fabinho:86, Paulinho:83, Ramires:82, Lucas Leiva:81, Elias:80, Felipe Melo:79, Arthur:79',
    'Márcio Araújo:62, Bruno Silva:66, Rômulo:67, Jucilei:70',
  ),
  theme(
    'mei-meias-brasileiros', 'MEI', 'Meias brasileiros',
    'Zico:96, Ronaldinho:96, Rivaldo:94, Kaká:94, Sócrates:93, Didi:93, Rivellino:93, Gérson:92, Juninho Pernambucano:89',
    'Alex:86, Djalminha:86, Philippe Coutinho:85, Marcelinho Carioca:85, Lucas Paquetá:84, Oscar:82, Diego Ribas:82, Everton Ribeiro:82, Paulo Henrique Ganso:80',
    'Anderson:70, Carlos Alberto:68, Vitinho:66, Michel Bastos:70',
  ),
  theme(
    'mei-europeus', 'MEI', 'Meias europeus',
    'Zinedine Zidane:98, Johan Cruyff:98, Michel Platini:95, Andrés Iniesta:95, Xavi:95, Luka Modrić:94, Andrea Pirlo:93, Kevin De Bruyne:93, Toni Kroos:92, Steven Gerrard:91, Frank Lampard:91',
    'Paul Scholes:89, Jude Bellingham:89, Bastian Schweinsteiger:88, David Silva:88, Cesc Fàbregas:87, Pedri:86, Mesut Özil:86',
    'Bebé:55, Ravel Morrison:60, Jack Rodwell:62, Danny Drinkwater:64, Tom Cleverley:66',
  ),
  theme(
    'mei-sul-americanos', 'MEI', 'Meias sul-americanos (fora o Brasil)',
    'Diego Maradona:99, Juan Román Riquelme:93, Enzo Francescoli:92, Carlos Valderrama:91, Juan Sebastián Verón:89, Ángel Di María:89',
    'Federico Valverde:88, Javier Mascherano:88, James Rodríguez:87, Arturo Vidal:87, Pablo Aimar:87, Ariel Ortega:87, Giorgian de Arrascaeta:85, Enzo Fernández:85, Rodrigo De Paul:84',
    'Ezequiel Barco:66, Lucas Romero:66, Fernando Belluschi:70, Matías Fernández:72',
  ),
  // ---------- Atacantes ----------
  theme(
    'ata-brasileiros', 'ATA', 'Atacantes brasileiros',
    'Pelé:99, Ronaldo:98, Garrincha:96, Romário:96, Neymar:94, Jairzinho:92, Ademir de Menezes:92, Vavá:89, Careca:90, Bebeto:90',
    'Vinícius Júnior:89, Raphinha:87, Adriano:87, Roberto Firmino:85, Luís Fabiano:84, Gabriel Jesus:84, Hulk:83, Fred:82, Richarlison:82, Gabigol:82',
    'Keirrison:58, Afonso Alves:60, André:62, Walter:63',
  ),
  theme(
    'ata-europeus', 'ATA', 'Atacantes europeus',
    'Cristiano Ronaldo:98, Ferenc Puskás:96, Gerd Müller:96, Marco van Basten:96, Eusébio:95, Thierry Henry:94, Kylian Mbappé:94, Zlatan Ibrahimović:92, Robert Lewandowski:92, Karim Benzema:91, Raúl:90',
    'Erling Haaland:89, Harry Kane:89, Alan Shearer:89, Wayne Rooney:89, David Villa:88, Antoine Griezmann:88, Fernando Torres:86, Olivier Giroud:82',
    'Andy Carroll:66, Ricky van Wolfswinkel:60, Emile Heskey:67, Roberto Soldado:69',
  ),
  theme(
    'ata-sul-americanos', 'ATA', 'Atacantes sul-americanos (fora o Brasil)',
    'Lionel Messi:99, Alfredo Di Stéfano:98, Gabriel Batistuta:94, Luis Suárez:94, Sergio Agüero:92, Mario Kempes:92, Edinson Cavani:90, Diego Forlán:89, Radamel Falcao:89',
    'Hernán Crespo:89, Carlos Tevez:88, Lautaro Martínez:88, Gonzalo Higuaín:87, Julián Álvarez:87, Iván Zamorano:87, Marcelo Salas:87, Alexis Sánchez:86, Germán Cano:80',
    'Pablo Mouche:62, Brian Fernández:61, Facundo Ferreyra:64, Mauro Zárate:68',
  ),
  theme(
    'ata-brasileirao', 'ATA', 'Centroavantes do Brasileirão (anos 2000 em diante)',
    'Romário:92, Hulk:90, Fred:89, Luís Fabiano:88, Gabigol:88',
    'Pedro:87, Germán Cano:86, Ricardo Oliveira:83, Washington:82, Diego Souza:80, Borges:80, Jô:80, Leandro Damião:79, Kléber Pereira:79, Henrique Dourado:77',
    'Miguel Borja:66, Leandro Pereira:64, Nicolás López:64, Rafael Moura:68',
  ),
];

export function getMaletaTheme(id: string): MaletaTheme | undefined {
  return MALETA_THEMES.find((t) => t.id === id);
}

/** Quantas lendas, bons e frias numa rodada com `total` maletas (o dobro de jogadores). */
export function maletaMix(total: number): { lendas: number; bons: number; frias: number } {
  const lendas = Math.max(1, Math.floor(total / 4));
  const frias = Math.max(1, Math.floor(total / 3));
  return { lendas, bons: Math.max(0, total - lendas - frias), frias };
}

export const TIER_LABEL: Record<1 | 2 | 3, string> = { 3: 'LENDA', 2: 'BOM', 1: 'FRIA' };
export const TIER_STARS: Record<1 | 2 | 3, string> = { 3: '⭐⭐⭐', 2: '⭐⭐', 1: '⭐' };
