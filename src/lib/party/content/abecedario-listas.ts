/**
 * Abecedário (rodada 27, plano 52): listas novas, feitas para ir de A a Z.
 * Só listas (sem import), para o Stop também poder usar os reforços sem
 * criar import circular. A IA do Stop decide o que estiver fora da lista.
 */
const split = (s: string) => s.split(',').map((w) => w.trim()).filter(Boolean);

/** Clubes do Brasil e do mundo (somam com a base de clubes do bot). */
export const ABC_TIMES = split(`
Ajax, Arsenal, Aston Villa, Atalanta, Atlético de Madrid, Athletic Bilbao, Anderlecht, AEK Atenas, Alavés, Almería, Augsburg, Auxerre, Angers,
Argentinos Juniors, Atlético Nacional, Alianza Lima, América do México, Al-Hilal, Al-Nassr, Al-Ahly, Al-Ittihad, Atlanta United, Avaí, América Mineiro,
Athletico Paranaense, Atlético Mineiro, Atlético Goianiense, ABC, América de Natal, Aparecidense, Amazonas, Atlético Tucumán, Arouca, AZ Alkmaar, Aberdeen,
Al-Sadd, Al-Ain, Al-Duhail,
Barcelona, Bayern de Munique, Benfica, Borussia Dortmund, Boca Juniors, Botafogo, Bahia, Bragantino, Betis, Bologna, Brighton, Brentford, Bournemouth,
Burnley, Basel, Besiktas, Braga, Brest, Bordeaux, Banfield, Belgrano, Barcelona de Guayaquil, Bolívar, Blackburn, Birmingham, Bochum, Bangu, Botafogo-SP,
Brasil de Pelotas, Brusque, Bayer Leverkusen, Benevento, Brescia, Bodø/Glimt, Boavista, Borussia Mönchengladbach, Brasiliense,
Corinthians, Cruzeiro, Ceará, Chapecoense, Coritiba, Criciúma, Cuiabá, CRB, CSA, Chelsea, Celtic, Celta de Vigo, Cagliari, Como, Cádiz, Colo-Colo,
Cerro Porteño, Club Brugge, Crystal Palace, Cardiff, Chievo, CSKA Moscou, Copenhague, Columbus Crew, Chicago Fire, Cruz Azul, Chivas, Confiança, Campinense,
Caxias, Cerezo Osaka, Cremonese, Coventry, Clermont, Cienciano, Colón,
Dortmund, Deportivo La Coruña, Dínamo de Kiev, Dínamo Zagreb, Derby County, Dundee, Defensor Sporting, Danubio, Deportivo Cali, Deportivo Táchira,
D.C. United, Darmstadt, Dijon, Djurgården, Duque de Caxias, Desportiva Ferroviária, Democrata,
Everton, Espanyol, Eintracht Frankfurt, Estudiantes, Emelec, Elche, Empoli, Estoril, Estrela Vermelha, Eibar, Excelsior, Exeter City,
Flamengo, Fluminense, Fortaleza, Figueirense, Ferroviária, Fenerbahçe, Feyenoord, Fiorentina, Fulham, Frosinone, Freiburg, Famalicão, Farense,
Ferro Carril Oeste, Feirense, Ferroviário, Fluminense de Feira,
Grêmio, Goiás, Guarani, Galatasaray, Getafe, Genoa, Gimnasia La Plata, Girona, Granada, Godoy Cruz, Gent, Grasshopper, Gil Vicente, Guadalajara,
Gamba Osaka, Groningen, Gaziantep, Gama, Guarany de Sobral,
Hamburgo, Hertha Berlin, Hoffenheim, Huracán, Hellas Verona, Hull City, Heerenveen, Heidenheim, Hajduk Split, Huddersfield, Hearts, Hibernian, Hannover,
Hapoel Tel Aviv, Houston Dynamo, Hércules,
Internacional, Inter de Milão, Independiente, Ipswich, Inter Miami, Ituano, Independiente del Valle, Independiente Medellín, Ipatinga, Instituto,
Inter de Limeira, Iraty,
Juventus, Juventude, Joinville, Junior Barranquilla, Jahn Regensburg, Jagiellonia, Jacuipense, Júbilo Iwata, Jeonbuk, Juventus da Mooca, Jorge Wilstermann,
Kashima Antlers, Kawasaki Frontale, Kaiserslautern, Krasnodar, Kayserispor, Kasimpasa, Kilmarnock, Kashiwa Reysol, Kyoto Sanga, Kortrijk, Konyaspor,
Liverpool, Lazio, Lyon, Lille, Lens, Leicester, Leeds, Leverkusen, Lecce, Lorient, Lanús, LDU, Londrina, Leganés, Levante, Las Palmas, LA Galaxy,
Los Angeles FC, Luton, Lokomotiv Moscou, Legia Varsóvia, Ludogorets, Lugano, Luverdense,
Manchester United, Manchester City, Milan, Monaco, Marseille, Mainz, Málaga, Mallorca, Millonarios, Mirassol, Monterrey, Middlesbrough, Montpellier,
Maccabi Tel Aviv, Mamelodi Sundowns, Melbourne Victory, Moreirense, Metz, Monza, Midtjylland, Marília, Moto Club, Madureira, Manaus, Maringá,
Napoli, Nacional, Newcastle, Nottingham Forest, Newell's Old Boys, Náutico, Novorizontino, Nantes, Nice, Norwich, Necaxa, Nacional da Madeira,
New York Red Bulls, New York City, Nashville, Nagoya Grampus, Nordsjælland, NEC Nijmegen, Nova Iguaçu,
Olimpia, Olympiacos, Osasuna, Operário, Oeste, Once Caldas, Orlando City, Oviedo, O'Higgins, Odense, Orlando Pirates, Oxford United, Olaria,
Palmeiras, Paysandu, Ponte Preta, Portuguesa, Paraná, Porto, PSG, Paris Saint-Germain, PSV, Parma, Peñarol, Pachuca, Panathinaikos, PAOK,
Portland Timbers, Philadelphia Union, Plymouth, Portsmouth, Preston, Palestino, Puebla, Pumas, Paços de Ferreira, Portimonense, Paulista,
Queens Park Rangers, Querétaro, Queen of the South, Qarabağ, Quilmes,
Real Madrid, Roma, River Plate, Racing, Rosario Central, Remo, Red Bull Bragantino, RB Leipzig, Rangers, Real Sociedad, Rayo Vallecano, Rennes, Reims,
Rapid Viena, Real Betis, Rio Ave, Real Salt Lake, Rostov, Rubin Kazan, Reggina, Retrô, Resende, Real Zaragoza, Real Valladolid,
Santos, São Paulo, Sport, Santa Cruz, Sampaio Corrêa, São Caetano, Santo André, Sporting, Sevilla, Schalke 04, Sassuolo, Sampdoria, Salernitana,
Spezia, Stuttgart, Southampton, Sunderland, Sheffield United, Sheffield Wednesday, Shakhtar Donetsk, Spartak Moscou, Salzburg, San Lorenzo, Sporting Cristal,
Santa Fe, Seattle Sounders, Strasbourg, Saint-Étienne, Standard de Liège, Sparta Praga, Slavia Praga, Stoke City, Swansea, São Bento, São José,
Tottenham, Torino, Toulouse, Trabzonspor, Talleres, Tigres, Toluca, Tombense, Treze, Tuna Luso, Twente, Tondela, Toronto FC, Troyes, Tupi,
Udinese, Universidad de Chile, Universitario, Union Berlin, Unión de Santa Fe, Universidad Católica, Urawa Reds, Ulsan Hyundai, Unión Española,
Vasco, Vitória, Vila Nova, Volta Redonda, Valencia, Villarreal, Vélez Sarsfield, Venezia, Verona, Valladolid, Vitória de Guimarães, Vitória de Setúbal,
Vancouver Whitecaps, Vissel Kobe, Vizela, Velo Clube,
Wolverhampton, Wolves, West Ham, Watford, Werder Bremen, Wolfsburg, West Bromwich, Wigan, Wanderers, Wydad Casablanca, Wisła Cracóvia,
Xerez, Xelajú, Xanthi, XV de Piracicaba, XV de Jaú,
Young Boys, Yokohama Marinos, Yverdon, York City,
Zenit, Zaragoza, Zulte Waregem, Zorya, Zürich, Zwolle
`);

/** Clubes brasileiros: das séries A a D e os tradicionais. */
export const ABC_TIMES_BR = split(`
ABC, Aparecidense, América Mineiro, América de Natal, America do Rio, Amazonas, Atlético Mineiro, Athletico Paranaense, Atlético Goianiense, Avaí,
Anápolis, Altos, ASA, Águia de Marabá, Atlético de Alagoinhas,
Bahia, Botafogo, Bragantino, Brasil de Pelotas, Brusque, Botafogo-SP, Botafogo da Paraíba, Bangu, Brasiliense, Boavista,
Corinthians, Cruzeiro, Ceará, Chapecoense, Coritiba, Criciúma, Cuiabá, CRB, CSA, Confiança, Campinense, Caxias, Cianorte, Cascavel, Caldense,
Duque de Caxias, Desportiva Ferroviária, Democrata,
Flamengo, Fluminense, Fortaleza, Figueirense, Ferroviária, Ferroviário, Floresta, Fluminense de Feira,
Grêmio, Goiás, Guarani, Goiânia, Gama, Guarany de Sobral, Grêmio Novorizontino,
Internacional, Ituano, Ipatinga, Iguatu, Inter de Limeira, Iraty,
Juventude, Joinville, Juventus da Mooca, Jacuipense,
Londrina, Luverdense,
Mirassol, Marília, Madureira, Moto Club, Manaus, Maringá, Mixto,
Náutico, Novorizontino, Nova Iguaçu,
Operário, Oeste, Olaria,
Palmeiras, Paysandu, Ponte Preta, Portuguesa, Paraná, Paulista, Portuguesa Santista,
Remo, Red Bull Bragantino, Retrô, Resende, River do Piauí,
Santos, São Paulo, Sport, Santa Cruz, Sampaio Corrêa, São Caetano, Santo André, São Bento, São José, Sergipe, São Raimundo,
Treze, Tombense, Tuna Luso, Tupi, Tocantinópolis,
Vasco, Vitória, Vila Nova, Volta Redonda, Velo Clube, Villa Nova,
XV de Piracicaba, XV de Jaú,
Ypiranga, Juazeirense, Itabaiana, Lagarto, Sousa, Potiguar, Icasa, Horizonte, Maranhão, Imperatriz, Parnahyba, Independente de Tucuruí,
Nacional do Amazonas, Princesa do Solimões, Fast Clube, Trem, Baré, Interporto, Araguaína, Real Brasília, Capital, Ceilândia, CRAC, Itumbiara,
Operário de Várzea Grande, União Rondonópolis, Comercial, Uberlândia, Uberaba, Pouso Alegre, Athletic Club, Boa Esporte, Patrocinense, Rio Branco,
Real Noroeste, Americano, Goytacaz, Friburguense, Água Santa, Noroeste, Linense, Taubaté, Primavera, Capivariano, Rio Claro, Azuriz, Hercílio Luz,
Metropolitano, Marcílio Dias, Concórdia, Esportivo, Glória, Novo Hamburgo, Aimoré, Pelotas, São Luiz, Avenida, Veranópolis, Central, Salgueiro,
Afogados, Bahia de Feira, Nacional de Patos, Globo, Estanciano
`);

/** Jogadores brasileiros pelo nome do futebol. */
export const ABC_JOGADORES_BR = split(`
Adriano, Alex, Alisson, Ademir da Guia, Amarildo, Aldair, Alemão, Antony, Arthur, Alexandre Pato, Adílio, Andrade, Arouca, Ailton,
Bebeto, Branco, Biro-Biro, Bruno Henrique, Bruno Guimarães, Breno, Baltazar, Basílio, Bellini, Batista,
Cafu, Careca, Casagrande, Casemiro, Coutinho, Cássio, Carlos Alberto Torres, Clodoaldo, Cicinho, César Sampaio, Cleiton Xavier, Cris,
Dida, Didi, Djalminha, Denílson, Dunga, Diego, Diego Souza, Dadá Maravilha, Daniel Alves, Dani Alves, Douglas Costa, Dante, David Luiz, Dirceu,
Edmundo, Elano, Edílson, Éder, Evaristo, Emerson, Edu, Endrick, Everton Ribeiro, Ederson, Edinho, Elias, Éder Militão,
Falcão, Fred, Fernandinho, Felipe Melo, Fábio, Fabinho, Firmino, Fio Maravilha, Fernandão, Felipe Anderson, Filipe Luís,
Garrincha, Gérson, Gabigol, Gabriel Jesus, Gilberto Silva, Gilmar, Grafite, Gabriel Magalhães, Giovanni, Ganso, Guerrero,
Hulk, Hernanes, Hernane, Helton, Hugo,
Iarley, Ilsinho, Ibson, Igor Jesus,
Jairzinho, Juninho Pernambucano, Juninho Paulista, Júlio César, Juan, Jô, Jardel, Jorginho, Josimar, Júnior, João Pedro,
Kaká, Kléberson, Kerlon, Keno, Kenedy, Kaio Jorge,
Leonardo, Lúcio, Luizão, Luís Fabiano, Leandro Damião, Lucas Moura, Lucas Paquetá, Leivinha, Leandro, Lima,
Marcelo, Marta, Maicon, Mauro Silva, Mazinho, Müller, Marquinhos, Martinelli, Militão, Marinho, Mário Zagallo,
Neymar, Nilton Santos, Nenê, Neto, Nunes,
Oscar, Obina, Odvan, Oséas,
Pelé, Pepe, Paulo Nunes, Paulinho, Pedro, Pita, Pato, Petković,
Romário, Ronaldo, Ronaldinho, Rivaldo, Rivelino, Raí, Robinho, Roberto Carlos, Rogério Ceni, Richarlison, Raphinha, Renato Gaúcho, Roberto Dinamite,
Reinaldo, Rodrygo, Ricardinho,
Sócrates, Serginho Chulapa, Sávio, Sonny Anderson, Sylvinho, Serginho, Sorato,
Taffarel, Tostão, Thiago Silva, Toninho Cerezo, Túlio Maravilha, Taison, Tinga, Thiago Motta,
Vinícius Júnior, Vini Jr, Vavá, Viola, Vampeta, Vágner Love, Valdir Peres, Vanderlei,
Willian, Wendell, Washington, Wagner Love, Weverton, Wellington,
Zico, Zagallo, Zé Roberto, Zinho, Zé Carlos, Zé Elias, Zé Maria
`);

export const ABC_NOMES_MENINO = split(`
Antônio, André, Arthur, Augusto, Alexandre, Alberto, Adriano, Alan, Ari, Armando, Anderson, Afonso, Álvaro, Abel, Ademir,
Bruno, Benjamin, Bernardo, Breno, Bento, Benedito, Benício, Brian, Baltazar,
Carlos, Caio, César, Cláudio, Cristiano, Caetano, Cauã, Cícero, Cristóvão, Celso,
Daniel, Diego, Davi, Douglas, Diogo, Danilo, Denis, Domingos, Dário,
Eduardo, Enzo, Emanuel, Elias, Everton, Edson, Emerson, Estêvão, Enrico, Ernesto,
Felipe, Fernando, Fábio, Francisco, Frederico, Flávio, Fausto, Fabrício, Feliciano,
Gabriel, Gustavo, Guilherme, Gilberto, Geraldo, Giovanni, Gael, Gilson, Gonçalo,
Henrique, Heitor, Hugo, Hélio, Humberto, Hélder, Horácio, Hamilton,
Igor, Ícaro, Ivan, Isaac, Ismael, Inácio, Iuri, Ivo,
João, José, Jorge, Júlio, Joaquim, Jonas, Juliano, Jefferson, Jair,
Kevin, Kauã, Kaique, Kleber, Kaio,
Lucas, Leonardo, Luiz, Lorenzo, Léo, Leandro, Lauro, Luan, Lázaro, Lucca,
Mateus, Miguel, Marcelo, Marcos, Mário, Murilo, Maurício, Márcio, Moisés, Manuel,
Nicolas, Natan, Nélson, Norberto, Noah, Nilton, Natanael, Nuno,
Otávio, Oscar, Otto, Orlando, Osvaldo, Olavo, Odair,
Pedro, Paulo, Pietro, Patrick, Plínio, Péricles, Pablo,
Rafael, Ricardo, Rodrigo, Roberto, Renato, Rui, Raul, Rogério, Ravi, Rubens,
Samuel, Sérgio, Sebastião, Sílvio, Saulo, Simão, Sandro, Severino,
Thiago, Tiago, Tomás, Túlio, Teodoro, Tadeu, Tales, Tobias,
Ulisses, Ubirajara, Uriel, Ubiratan,
Vítor, Vinícius, Valter, Vicente, Valentim, Vagner, Valdir,
William, Wagner, Wesley, Wellington, Walter, Wilson, Washington,
Xavier,
Yuri, Yago, Yan,
Zeca, Zacarias, Zeferino, Zé
`);

export const ABC_NOMES_MENINA = split(`
Ana, Alice, Amanda, Aline, Adriana, Alessandra, Aurora, Antônia, Ágatha, Andreia, Ângela, Augusta,
Beatriz, Bianca, Bruna, Bárbara, Brenda, Benedita, Betânia,
Carla, Camila, Clara, Cecília, Cristina, Carolina, Cláudia, Catarina, Célia, Cíntia,
Daniela, Débora, Denise, Diana, Dalva, Dandara, Daiane, Dora,
Elisa, Eduarda, Eloá, Emília, Elaine, Eliana, Ester, Elza, Estela,
Fernanda, Flávia, Fabiana, Francisca, Fátima, Flora, Fabíola,
Gabriela, Giovanna, Gisele, Glória, Graça, Giulia, Gilda,
Helena, Heloísa, Hilda, Hortência, Hellen,
Isabela, Isadora, Ingrid, Irene, Iara, Ísis, Ivone, Inês,
Juliana, Júlia, Joana, Jéssica, Janaína, Jaqueline, Josefa, Jordana,
Kátia, Karina, Kelly, Kamila, Keila, Karen,
Laura, Larissa, Letícia, Luana, Lúcia, Lívia, Lorena, Luíza, Lara,
Maria, Mariana, Marina, Mônica, Marta, Manuela, Melissa, Márcia, Míriam,
Natália, Nicole, Nina, Noemi, Nair, Neusa, Norma,
Olívia, Odete, Olga, Otília, Ofélia,
Patrícia, Paula, Priscila, Paloma, Pietra, Penélope, Poliana,
Rafaela, Renata, Rita, Rosa, Raquel, Rebeca, Roberta, Rosângela, Regina,
Sofia, Sara, Sandra, Simone, Sílvia, Sabrina, Sônia, Stela, Selma,
Tatiana, Thaís, Teresa, Tânia, Telma, Tereza,
Úrsula, Umbelina, Uiara,
Valentina, Vitória, Vanessa, Vera, Valéria, Vânia, Verônica,
Wanda, Wilma, Wanessa,
Yasmin, Yara, Yolanda,
Zélia, Zilda, Zoé, Zuleica, Zenaide
`);

export const ABC_VERBOS = split(`
amar, andar, abrir, achar, ajudar, almoçar, acordar, aprender, apagar, arrumar, assistir, atirar, avisar, abraçar, acender, agradecer, alugar, apertar,
beber, brincar, beijar, bater, buscar, balançar, bordar, brigar, berrar, bocejar, bronzear,
cantar, correr, comer, comprar, cozinhar, chorar, chegar, chutar, contar, costurar, cortar, colar, conversar, cuidar, cair, cavar,
dançar, dormir, dizer, dar, desenhar, dirigir, descansar, decidir, descer, devolver, discutir, dobrar, defender,
estudar, escrever, escutar, entrar, esperar, esquecer, enviar, empurrar, encontrar, ensinar, escolher, explicar, emprestar,
falar, fazer, fechar, fugir, ficar, filmar, fritar, furar, fotografar, festejar,
ganhar, gritar, gostar, guardar, gastar, girar, gelar, gravar, grudar, gaguejar,
habitar, herdar, hesitar, hidratar, homenagear, hospedar,
ir, imaginar, imprimir, inventar, ignorar, iluminar, irritar, investir, informar,
jogar, jantar, juntar, julgar, jurar, jejuar,
ler, lavar, levar, ligar, limpar, lembrar, levantar, lutar, lamber, largar,
morar, mandar, mudar, mentir, mexer, mergulhar, molhar, montar, morder, mostrar, marcar,
nadar, nascer, namorar, negar, nevar, notar, narrar,
olhar, ouvir, odiar, orar, organizar, obedecer, oferecer, ocupar,
pular, pensar, pagar, parar, pedir, pegar, perder, pintar, plantar, puxar, passear, perguntar,
querer, quebrar, queimar, questionar, quicar,
rir, rezar, rasgar, receber, responder, reclamar, remar, repetir, respirar, rodar, rabiscar,
sair, saber, sorrir, subir, sonhar, sentar, sentir, servir, soprar, sujar, suar, salvar,
tomar, trabalhar, tocar, tirar, trocar, tossir, torcer, treinar, tropeçar, terminar, telefonar,
usar, unir, uivar, urrar, untar,
ver, vir, viver, voar, vender, vencer, viajar, votar, voltar, vestir, varrer,
xingar, xeretar, xerocar,
zelar, zombar, zangar, zerar, zoar, zarpar
`);

export const ABC_CIDADES_BR = split(`
Aracaju, Anápolis, Americana, Araraquara, Arapiraca, Angra dos Reis, Aparecida, Altamira, Araçatuba, Alegrete,
Belém, Belo Horizonte, Brasília, Boa Vista, Blumenau, Bauru, Balneário Camboriú, Barueri, Bento Gonçalves, Betim, Barreiras,
Curitiba, Cuiabá, Campinas, Campo Grande, Caxias do Sul, Contagem, Cabo Frio, Campos dos Goytacazes, Cascavel, Chapecó, Criciúma, Caruaru, Camaçari,
Diadema, Divinópolis, Dourados, Duque de Caxias, Diamantina,
Eunápolis, Embu das Artes, Erechim, Esteio,
Fortaleza, Florianópolis, Feira de Santana, Foz do Iguaçu, Franca, Formosa,
Goiânia, Guarulhos, Gramado, Guarapari, Governador Valadares, Guarujá, Garanhuns,
Hortolândia, Holambra, Horizonte,
Ilhéus, Itajaí, Itabuna, Ipatinga, Imperatriz, Itu, Indaiatuba, Itaboraí, Itapetininga,
João Pessoa, Joinville, Juiz de Fora, Jundiaí, Juazeiro do Norte, Jaboatão dos Guararapes, Jaraguá do Sul,
Londrina, Limeira, Lages, Lavras, Luziânia, Lençóis,
Manaus, Maceió, Macapá, Maringá, Mossoró, Montes Claros, Marília, Macaé, Mogi das Cruzes, Mariana,
Natal, Niterói, Nova Iguaçu, Novo Hamburgo, Nova Friburgo,
Osasco, Olinda, Ouro Preto, Ourinhos,
Porto Alegre, Palmas, Porto Velho, Petrópolis, Piracicaba, Pelotas, Ponta Grossa, Paraty, Petrolina, Parnaíba,
Quixadá, Queimados, Quixeramobim,
Rio de Janeiro, Recife, Rio Branco, Ribeirão Preto, Rondonópolis, Resende, Rio Grande,
São Paulo, Salvador, São Luís, Santos, Sorocaba, Santa Maria, São José dos Campos, Santarém, Sobral, Suzano,
Teresina, Taubaté, Teresópolis, Toledo, Tubarão, Três Lagoas,
Uberlândia, Uberaba, Ubatuba, Uruguaiana,
Vitória, Volta Redonda, Vila Velha, Vitória da Conquista, Varginha, Vinhedo,
Xique-Xique, Xanxerê, Xapuri,
Aparecida de Goiânia, Arujá, Atibaia, Bagé, Barretos, Bragança Paulista, Cachoeiro de Itapemirim, Canoas, Carapicuíba, Catanduva, Cotia, Cubatão,
Estância, Gravataí, Itaquaquecetuba, Jacareí, Lajeado, Mauá, Mogi Guaçu, Navegantes, Palhoça, Paulínia, Praia Grande, Presidente Prudente, Rio Claro,
Santa Bárbara d'Oeste, Santana de Parnaíba, São Carlos, São Gonçalo, São José do Rio Preto, São Vicente, Sete Lagoas, Sumaré, Tatuí, Valinhos, Viamão,
Votorantim, Itanhaém, Ilhabela, Imbituba, Itapevi, Ibirité, Jequié, Juazeiro, Linhares, Lauro de Freitas, Maricá, Magé, Nilópolis, Nova Lima, Oeiras,
Ponta Porã, Parauapebas, Quissamã, Ji-Paraná, Juína, Teófilo Otoni, Uberaba, Unaí, Ubá
`);

/** Reforços para temas do Stop que o Abecedário usa (letras que faltavam). */
export const ABC_EXTRA_FRUTAS = split(`
butiá, buriti, dendê, durião, feijoa, figo-da-índia, guaraná, grumixama, ingá, imbu, jamelão, kinkan, kiwano, lima-da-pérsia, longan, mangostão, murici,
noni, noz, oiti, pitomba, physalis, rambutã, sapoti, tucumã, taperebá, tamarillo, umbu-cajá, uxi
`);
export const ABC_EXTRA_CORES = split(`
açafrão, berinjela, caramelo, cobalto, champanhe, fumê, grená, jambo, malva, mel, nude, negro, off-white, pêssego, rosé, rosa-choque, telha, tijolo,
verde-água, verde-limão, verde-musgo, gelo, ocre, zinco
`);
export const ABC_EXTRA_ESPORTES = split(`
atletismo, automobilismo, badminton, basquete, beisebol, bocha, boxe, canoagem, capoeira, ciclismo, críquete, curling, dardos, esgrima, escalada, esqui,
futebol, futsal, futevôlei, frescobol, golfe, ginástica, handebol, hipismo, hóquei, iatismo, jiu-jítsu, judô, karatê, kitesurf, kickboxing, luta livre,
motocross, mergulho, natação, nado sincronizado, polo aquático, pingue-pongue, paraquedismo, patinação, queimada, remo, rúgbi, rapel, surfe, sinuca,
skate, sumô, snowboard, taekwondo, tênis, tênis de mesa, tiro com arco, triatlo, ultramaratona, vôlei, vela, wrestling, windsurf, xadrez, zumba
`);
export const ABC_EXTRA_INSTRUMENTOS = split(`
agogô, atabaque, baixo, bateria, banjo, clarinete, contrabaixo, cavaquinho, cuíca, flauta, gaita, guitarra, harpa, kalimba, kazoo, piano, pandeiro,
reco-reco, saxofone, surdo, tamborim, teclado, triângulo, trombone, trompete, tuba, ukulele, violão, violino, xilofone, zabumba
`);
export const ABC_EXTRA_TECNICOS = split(`
Hernán Crespo, Hiddink, Heynckes, Inzaghi, Ivo Wortmann, Jorge Jesus, Jair Ventura, Joel Santana, Klinsmann, Koeman, Löw, Lopetegui, Leão, Nagelsmann,
Nelsinho Baptista, Odair Hellmann, Pochettino, Pellegrini, Parreira, Queiroz, Ranieri, Rafa Benítez, Sacchi, Spalletti, Ten Hag, Tata Martino, Unai Emery,
Van Gaal, Vítor Pereira, Wenger, Xabi Alonso, Xavi, Gattuso, Gareca, Eriksson, Enderson Moreira, Deschamps, Domènec Torrent, Conte, Capello, Cruyff
`);
