import { CAO_R26 } from './rodada26';
import { CAO_R65 } from './rodada65';

/**
 * Caô (plano 50): fatos clássicos do futebol com uma lacuna (____). Todos de
 * antes de 2026, conferidos na Wikipédia (pt/en), na FIFA e nos sites dos clubes.
 * `a` é a verdade; `aliases`, outras formas aceitas como verdade (quem mandar
 * uma delas como "mentira" tem que mandar outra); `house`, duas mentiras da casa
 * (entram quando a mesa manda poucas opções).
 */
export interface CaoFact {
  id: string;
  q: string;
  a: string;
  aliases?: string[];
  house: [string, string];
}

export const CAO_FACTS: CaoFact[] = [
  // Nomes de batismo e apelidos
  { id: 'zico-nome', q: 'O nome de batismo do Zico é ____ Antunes Coimbra.', a: 'Arthur', aliases: ['Artur'], house: ['Antônio', 'José'] },
  { id: 'kaka-nome', q: 'O nome completo do Kaká é Ricardo ____ dos Santos Leite.', a: 'Izecson', house: ['Kalil', 'Moreira'] },
  { id: 'ronaldinho-nome', q: 'O nome do Ronaldinho Gaúcho é Ronaldo de ____ Moreira.', a: 'Assis', house: ['Souza', 'Lima'] },
  { id: 'pele-edison', q: 'Pelé foi batizado Edson em homenagem ao inventor ____.', a: 'Thomas Edison', aliases: ['Edison', 'Thomas Alva Edison'], house: ['Santos Dumont', 'Graham Bell'] },
  { id: 'cr7-reagan', q: 'O "Ronaldo" de Cristiano Ronaldo é uma homenagem ao ator e presidente americano ____.', a: 'Ronald Reagan', aliases: ['Reagan'], house: ['John Kennedy', 'Richard Nixon'] },
  { id: 'garrincha-ave', q: 'Garrincha, o apelido de Mané, é o nome de um ____.', a: 'pássaro', aliases: ['passarinho', 'ave'], house: ['peixe de rio', 'doce de festa junina'] },
  { id: 'zico-galinho', q: 'Zico é chamado de Galinho de ____.', a: 'Quintino', house: ['Madureira', 'Gávea'] },
  { id: 'zagallo-formiguinha', q: 'Quando era jogador, Zagallo tinha o apelido de ____.', a: 'Formiguinha', aliases: ['Formiga'], house: ['Lobinho', 'Pernalonga'] },
  { id: 'ademir-queixada', q: 'Ademir de Menezes, artilheiro da Copa de 1950, era chamado de ____.', a: 'Queixada', house: ['Canela de Ouro', 'Foguete'] },
  { id: 'nilton-enciclopedia', q: 'Nílton Santos tinha o apelido de ____ do Futebol.', a: 'Enciclopédia', house: ['Professor', 'Dicionário'] },
  { id: 'gerson-canhotinha', q: 'Gérson, do tri de 1970, era o ____ de Ouro.', a: 'Canhotinha', house: ['Pezinho', 'Cérebro'] },
  { id: 'friedenreich-tigre', q: 'Arthur Friedenreich, o primeiro craque do Brasil, era chamado de El ____.', a: 'Tigre', aliases: ['O Tigre'], house: ['Leão', 'Diablo'] },
  { id: 'adriano-imperador', q: 'Adriano ficou conhecido no mundo todo como o ____.', a: 'Imperador', house: ['Rei de Roma', 'Tanque'] },
  { id: 'edmundo-animal', q: 'O atacante Edmundo é chamado de ____.', a: 'Animal', house: ['Furacão', 'Touro'] },
  { id: 'marcos-sao', q: 'O goleiro Marcos, ídolo do Palmeiras, é chamado de ____ Marcos.', a: 'São', aliases: ['Sao Marcos'], house: ['Paredão', 'Dom'] },
  { id: 'amarildo-1962', q: 'Na Copa de 1962, Pelé se machucou e quem entrou no lugar dele foi ____, o Possesso.', a: 'Amarildo', house: ['Coutinho', 'Pepe'] },
  { id: 'leonidas-chocolate', q: 'Leônidas da Silva, o Diamante Negro, virou nome de um ____.', a: 'chocolate', aliases: ['chocolate da Lacta', 'bombom'], house: ['navio da Marinha', 'cavalo de corrida'] },
  { id: 'fio-maravilha', q: 'A música "Fio Maravilha", de Jorge Ben, homenageia um atacante do ____.', a: 'Flamengo', house: ['Botafogo', 'Bangu'] },
  { id: 'socrates-medicina', q: 'Sócrates, o Doutor, se formou em ____.', a: 'Medicina', aliases: ['médico'], house: ['Direito', 'Filosofia'] },
  { id: 'socrates-rai', q: 'O irmão mais novo de Sócrates, também craque da Seleção, é o ____.', a: 'Raí', aliases: ['Rai'], house: ['Careca', 'Müller'] },
  { id: 'edinho-goleiro', q: 'Edinho, filho de Pelé, jogava de ____.', a: 'goleiro', house: ['zagueiro', 'lateral'] },

  // Mascotes
  { id: 'pickles', q: 'O cachorro que achou a taça Jules Rimet roubada em Londres, em 1966, se chamava ____.', a: 'Pickles', house: ['Rex', 'Lucky'] },
  { id: 'fuleco', q: 'O tatu-bola mascote da Copa de 2014 se chamava ____.', a: 'Fuleco', house: ['Tatuzinho', 'Bolinha'] },
  { id: 'striker', q: 'O cachorro mascote da Copa de 1994, nos Estados Unidos, se chamava ____.', a: 'Striker', house: ['Buddy', 'Goalie'] },
  { id: 'willie', q: 'O leão mascote da Copa de 1966, na Inglaterra, se chamava World Cup ____.', a: 'Willie', house: ['Leo', 'Freddie'] },
  { id: 'canarinho-pistola', q: 'O mascote da Seleção Brasileira é o Canarinho ____.', a: 'Pistola', house: ['Pistoleiro', 'Brabo'] },
  { id: 'palmeiras-periquito', q: 'Antes do porco, o mascote do Palmeiras era o ____.', a: 'Periquito', house: ['Papagaio', 'Leão'] },
  { id: 'saopaulo-santo', q: 'O mascote do São Paulo é o ____.', a: 'Santo Paulo', aliases: ['Santo', 'São Paulo'], house: ['Bambi', 'Tricolorzinho'] },
  { id: 'inter-saci', q: 'O mascote do Internacional é o ____.', a: 'Saci', aliases: ['Saci Pererê'], house: ['Colorado', 'Diabinho'] },
  { id: 'gremio-mosqueteiro', q: 'O mascote do Grêmio é o ____.', a: 'Mosqueteiro', house: ['Gaúcho', 'Lobo'] },
  { id: 'vasco-almirante', q: 'O mascote do Vasco é o ____.', a: 'Almirante', house: ['Pirata', 'Marinheiro'] },
  { id: 'flu-cartola', q: 'O mascote do Fluminense é o ____.', a: 'Cartola', house: ['Guerreiro', 'Pó de Arroz'] },
  { id: 'coritiba-vovo', q: 'O mascote do Coritiba é o ____.', a: 'Vovô', aliases: ['Vovo', 'Vovô Coxa'], house: ['Coxinha', 'Lobo'] },
  { id: 'santos-baleia', q: 'O mascote do Santos é a ____.', a: 'Baleia', house: ['Sereia', 'Gaivota'] },
  { id: 'america-coelho', q: 'O mascote do América-MG é o ____.', a: 'Coelho', house: ['Gato', 'Pato'] },
  { id: 'juventus-moleque', q: 'O Juventus, da Mooca, tem o apelido de ____.', a: 'Moleque Travesso', house: ['Grená da Mooca', 'Pequeno Gigante'] },

  // Estádios
  { id: 'maracana-nome', q: 'O nome oficial do Maracanã é Estádio Jornalista ____.', a: 'Mário Filho', aliases: ['Mario Filho'], house: ['Nelson Rodrigues', 'Armando Nogueira'] },
  { id: 'mineirao-nome', q: 'O nome oficial do Mineirão é Estádio Governador ____.', a: 'Magalhães Pinto', aliases: ['Magalhaes Pinto'], house: ['Juscelino Kubitschek', 'Israel Pinheiro'] },
  { id: 'morumbi-nome', q: 'O nome oficial do Morumbi é Estádio ____ Pompeu de Toledo.', a: 'Cícero', aliases: ['Cicero'], house: ['Laudo', 'Paulo'] },
  { id: 'maracana-1950', q: 'O Maracanã foi inaugurado para a Copa do Mundo de ____.', a: '1950', house: ['1954', '1946'] },
  { id: 'vasco-sao-januario', q: 'O estádio do Vasco é São ____.', a: 'Januário', aliases: ['Januario'], house: ['Cristóvão', 'Sebastião'] },
  { id: 'vasco-colina', q: 'O Vasco é chamado de Gigante da ____.', a: 'Colina', house: ['Baía', 'Barreira'] },
  { id: 'santos-vila', q: 'O estádio do Santos é a Vila ____.', a: 'Belmiro', house: ['Matias', 'Mathilde'] },
  { id: 'athletico-baixada', q: 'O estádio do Athletico-PR é a Arena da ____.', a: 'Baixada', house: ['Serra', 'Colina'] },
  { id: 'sport-ilha', q: 'O estádio do Sport é a Ilha do ____.', a: 'Retiro', house: ['Leão', 'Recife'] },
  { id: 'bahia-fonte', q: 'O estádio do Bahia é a Arena Fonte ____.', a: 'Nova', house: ['Luminosa', 'Velha'] },
  { id: 'flu-laranjeiras', q: 'O estádio histórico do Fluminense fica no bairro de ____.', a: 'Laranjeiras', house: ['Tijuca', 'Botafogo'] },
  { id: 'boca-bombonera', q: 'O estádio do Boca Juniors é chamado de La ____.', a: 'Bombonera', house: ['Caldera', 'Fortaleza'] },
  { id: 'river-nunez', q: 'O estádio do River Plate é o Monumental de ____.', a: 'Núñez', aliases: ['Nunez'], house: ['Palermo', 'Belgrano'] },
  { id: 'real-bernabeu', q: 'O estádio do Real Madrid tem o nome de Santiago ____.', a: 'Bernabéu', aliases: ['Bernabeu'], house: ['Calderón', 'Di Stéfano'] },
  { id: 'united-sonhos', q: 'O Old Trafford, do Manchester United, é chamado de Teatro dos ____.', a: 'Sonhos', house: ['Milagres', 'Campeões'] },
  { id: 'liverpool-hino', q: 'O hino "You\'ll Never Walk Alone" é cantado pela torcida do ____.', a: 'Liverpool', house: ['Arsenal', 'Celtic de Glasgow'] },

  // Copas do Mundo
  { id: 'primeira-copa', q: 'A primeira Copa do Mundo foi disputada em 1930 no ____.', a: 'Uruguai', house: ['Brasil', 'Itália'] },
  { id: 'primeiro-gol-copa', q: 'O primeiro gol da história das Copas foi do francês Lucien ____.', a: 'Laurent', house: ['Petit', 'Moreau'] },
  { id: 'hungria-10', q: 'Na Copa de 1982, a Hungria fez 10 gols num jogo só, contra ____.', a: 'El Salvador', house: ['Coreia do Sul', 'Haiti'] },
  { id: 'australia-31', q: 'Em 2001, a Austrália venceu a ____ por 31 a 0, a maior goleada entre seleções.', a: 'Samoa Americana', house: ['Ilhas Cook', 'Tonga'] },
  { id: 'fontaine-13', q: 'Em 1958, o francês Just Fontaine fez ____ gols numa Copa só.', a: '13', aliases: ['treze'], house: ['11', '15'] },
  { id: 'klose-16', q: 'Miroslav Klose é o maior artilheiro das Copas, com ____ gols.', a: '16', aliases: ['dezesseis'], house: ['15', '18'] },
  { id: 'pele-17', q: 'Pelé foi campeão do mundo pela primeira vez, em 1958, com ____ anos.', a: '17', aliases: ['dezessete'], house: ['16', '18'] },
  { id: 'camisa-amarela', q: 'A camisa amarela da Seleção nasceu num concurso em 1953; o autor, Aldyr Schlee, tinha ____ anos.', a: '19', aliases: ['dezenove'], house: ['23', '31'] },
  { id: 'azul-1958', q: 'Na final de 1958, contra a Suécia, o Brasil jogou de camisa ____.', a: 'azul', house: ['branca', 'verde'] },
  { id: 'ghiggia', q: 'O gol do título uruguaio no Maracanazo de 1950 foi de ____.', a: 'Ghiggia', aliases: ['Alcides Ghiggia'], house: ['Varela', 'Míguez'] },
  { id: 'chile-1962', q: 'O bicampeonato do Brasil, em 1962, foi conquistado no ____.', a: 'Chile', house: ['Peru', 'México'] },
  { id: 'carlos-alberto', q: 'O capitão do tri, em 1970, foi Carlos Alberto ____.', a: 'Torres', house: ['Parreira', 'Silva'] },
  { id: 'sarria', q: 'Em 1982, o Brasil de Telê caiu para a Itália no estádio ____, em Barcelona.', a: 'Sarriá', aliases: ['Sarria'], house: ['Montjuïc', 'Camp Nou'] },
  { id: 'rossi-3', q: 'Na tragédia do Sarriá, Paolo Rossi fez ____ gols no Brasil.', a: '3', aliases: ['três', 'tres'], house: ['2', '4'] },
  { id: 'tele-1986', q: 'Telê Santana dirigiu o Brasil nas Copas de 1982 e de ____.', a: '1986', house: ['1978', '1990'] },
  { id: 'parreira-94', q: 'O técnico do tetra, em 1994, foi Carlos Alberto ____.', a: 'Parreira', house: ['Silva', 'Torres'] },
  { id: 'dunga-taca', q: 'O capitão que levantou a taça do tetra, em 1994, foi ____.', a: 'Dunga', house: ['Raí', 'Ricardo Rocha'] },
  { id: 'bebeto-embala', q: 'Na Copa de 94, Bebeto comemorou um gol fazendo o gesto de ____.', a: 'embalar um bebê', aliases: ['embala nenem', 'ninar um bebe', 'embalar o bebe', 'nenem'], house: ['pescar um peixe', 'atirar com arco e flecha'] },
  { id: 'baggio-cima', q: 'Na final de 1994, Roberto Baggio isolou o pênalti decisivo por ____ do gol.', a: 'cima', house: ['fora', 'baixo'] },
  { id: 'romario-1994', q: 'Romário foi eleito o melhor jogador da Copa de ____.', a: '1994', house: ['1990', '1998'] },
  { id: 'ronaldo-convulsao', q: 'Horas antes da final de 1998, Ronaldo teve uma ____.', a: 'convulsão', aliases: ['convulsao'], house: ['intoxicação alimentar', 'crise de enxaqueca'] },
  { id: 'scolari-2002', q: 'O técnico do penta, em 2002, foi Luiz Felipe ____.', a: 'Scolari', house: ['Lazaroni', 'Menezes'] },
  { id: 'cafu-3-finais', q: 'Cafu é o único jogador a disputar ____ finais de Copa seguidas.', a: '3', aliases: ['três', 'tres'], house: ['4', '2'] },
  { id: 'iniesta-2010', q: 'A Espanha foi campeã em 2010 com gol de ____ na prorrogação.', a: 'Iniesta', aliases: ['Andrés Iniesta'], house: ['Xavi', 'David Villa'] },
  { id: 'gotze-2014', q: 'Mario Götze fez o gol do título da Alemanha em 2014 contra a ____.', a: 'Argentina', house: ['Holanda', 'Espanha'] },
  { id: 'mineirao-7x1', q: 'O 7 a 1 da Alemanha sobre o Brasil, em 2014, foi no ____.', a: 'Mineirão', aliases: ['Mineirao'], house: ['Maracanã', 'Itaquerão'] },
  { id: 'final-2022', q: 'A final da Copa de 2022 terminou ____ a 3 antes dos pênaltis.', a: '3', aliases: ['três', 'tres'], house: ['2', '4'] },
  { id: 'laranja-mecanica', q: '"Laranja Mecânica" era o apelido da seleção da ____.', a: 'Holanda', aliases: ['Países Baixos', 'Paises Baixos'], house: ['Bélgica', 'Costa do Marfim'] },
  { id: 'materazzi', q: 'Na final de 2006, Zidane deu uma cabeçada no peito do italiano ____.', a: 'Materazzi', aliases: ['Marco Materazzi'], house: ['Cannavaro', 'Gattuso'] },
  { id: 'mao-de-deus', q: 'Maradona chamou o gol de mão contra a Inglaterra, em 1986, de "Mão de ____".', a: 'Deus', house: ['Diego', 'Ouro'] },
  { id: 'suarez-ombro', q: 'Na Copa de 2014, Luis Suárez mordeu o ____ do Chiellini.', a: 'ombro', house: ['braço', 'pescoço'] },

  // Lances e números famosos
  { id: 'gol-de-placa', q: 'A expressão "gol de placa" nasceu de um gol de Pelé contra o ____, em 1961.', a: 'Fluminense', house: ['Corinthians', 'Botafogo'] },
  { id: 'pele-andrada', q: 'O goleiro que tomou o milésimo gol de Pelé, em 1969, foi o argentino ____.', a: 'Andrada', aliases: ['Edgardo Andrada'], house: ['Gatti', 'Fillol'] },
  { id: 'romario-mil', q: 'Romário fez o seu "gol mil" em 2007, de pênalti, contra o ____.', a: 'Sport', house: ['Botafogo', 'Atlético-MG'] },
  { id: 'neymar-222', q: 'O PSG pagou ____ milhões de euros para tirar Neymar do Barcelona, em 2017.', a: '222', house: ['198', '250'] },
  { id: 'ceni-131', q: 'Rogério Ceni, goleiro, marcou ____ gols na carreira.', a: '131', house: ['114', '152'] },
  { id: 'garrincha-perna', q: 'Uma perna de Garrincha era ____ centímetros mais curta que a outra.', a: '6', aliases: ['seis'], house: ['3', '9'] },
  { id: 'didi-folha', q: 'Didi ficou famoso pela cobrança de falta chamada ____.', a: 'folha seca', house: ['bola de neve', 'trivela'] },
  { id: 'rivellino-elastico', q: 'Rivellino ficou famoso pelo drible ____.', a: 'elástico', aliases: ['elastico'], house: ['chapéu', 'pedalada'] },
  { id: 'tostao-olho', q: 'Tostão encerrou a carreira cedo, aos 26 anos, por um problema na ____.', a: 'retina', aliases: ['vista', 'olho', 'olhos', 'visão'], house: ['coluna', 'cartilagem do joelho'] },
  { id: 'higuita-escorpiao', q: 'Em 1995, em Wembley, René Higuita fez a defesa do ____.', a: 'escorpião', aliases: ['escorpiao'], house: ['caranguejo', 'canguru'] },
  { id: 'roberto-carlos-franca', q: 'Roberto Carlos fez o famoso gol de falta "impossível", em 1997, contra a ____.', a: 'França', aliases: ['Franca'], house: ['Itália', 'Inglaterra'] },
  { id: 'panenka', q: 'A cavadinha no pênalti leva o nome do tcheco Antonín ____, que a eternizou em 1976.', a: 'Panenka', house: ['Masopust', 'Nedvěd'] },
  { id: 'istambul-2005', q: 'Em 2005, o Liverpool virou um 3 a 0 contra o ____ na final da Champions.', a: 'Milan', aliases: ['AC Milan'], house: ['Juventus', 'Inter de Milão'] },
  { id: 'messi-8', q: 'Lionel Messi ganhou ____ Bolas de Ouro.', a: '8', aliases: ['oito'], house: ['7', '9'] },
  { id: 'cr7-28', q: 'No Sporting, antes do Manchester United, Cristiano Ronaldo usava a camisa ____.', a: '28', house: ['17', '77'] },
  { id: 'kaka-2007', q: 'A Bola de Ouro de 2007 foi para o brasileiro ____.', a: 'Kaká', aliases: ['Kaka'], house: ['Ronaldinho', 'Robinho'] },
  { id: 'ronaldinho-2005', q: 'Ronaldinho ganhou a Bola de Ouro no ano de ____.', a: '2005', house: ['2004', '2006'] },
  { id: 'rivaldo-1999', q: 'Rivaldo foi eleito o melhor do mundo pela FIFA em ____.', a: '1999', house: ['1998', '2000'] },
  { id: 'marta-6', q: 'Marta foi eleita a melhor jogadora do mundo pela FIFA ____ vezes.', a: '6', aliases: ['seis'], house: ['5', '7'] },
  { id: 'formiga-7', q: 'A volante Formiga disputou ____ Copas do Mundo.', a: '7', aliases: ['sete'], house: ['6', '5'] },
  { id: 'cosmos', q: 'Nos Estados Unidos, Pelé jogou pelo New York ____.', a: 'Cosmos', house: ['Stars', 'Red Bulls'] },
  { id: 'messi-newells', q: 'Antes do Barcelona, Messi jogou na base do ____, de Rosário.', a: "Newell's Old Boys", aliases: ["Newell's", 'Newells'], house: ['Rosario Central', 'Boca Juniors'] },
  { id: 'ronaldo-sao-cristovao', q: 'Ronaldo Fenômeno começou no ____, do Rio, antes de ir para o Cruzeiro.', a: 'São Cristóvão', aliases: ['Sao Cristovao'], house: ['Olaria', 'Madureira'] },
  { id: 'romario-america', q: 'No Brasil, Romário jogou por Vasco, Flamengo, Fluminense e ____.', a: 'America', aliases: ['América', 'America-RJ', 'América do Rio'], house: ['Bangu', 'Botafogo'] },

  // Clubes: origens
  { id: 'charles-miller', q: 'Quem trouxe as primeiras bolas de futebol para o Brasil, em 1894, foi Charles ____.', a: 'Miller', house: ['Hope', 'Williams'] },
  { id: 'exeter', q: 'O primeiro jogo da Seleção Brasileira, em 1914, foi contra o clube inglês ____.', a: 'Exeter City', aliases: ['Exeter'], house: ['Corinthian', 'Southampton'] },
  { id: 'flamengo-remo', q: 'O Flamengo foi fundado em 1895 como um clube de ____.', a: 'remo', aliases: ['regatas'], house: ['ciclismo', 'críquete'] },
  { id: 'corinthians-ingles', q: 'O Corinthians ganhou esse nome por causa de um time ____ que excursionou pelo Brasil em 1910.', a: 'inglês', aliases: ['ingles', 'da Inglaterra'], house: ['grego', 'escocês'] },
  { id: 'bangu-tecidos', q: 'O Bangu nasceu entre funcionários de uma fábrica de ____.', a: 'tecidos', aliases: ['tecido', 'têxtil', 'textil'], house: ['cerveja', 'sabão'] },
  { id: 'inter-poppe', q: 'O Internacional foi fundado em 1909 pelos irmãos ____.', a: 'Poppe', house: ['Becker', 'Fontoura'] },
  { id: 'grenal-10', q: 'O primeiro Gre-Nal, em 1909, terminou ____ a 0 para o Grêmio.', a: '10', aliases: ['dez'], house: ['5', '7'] },
  { id: 'cruzeiro-palestra', q: 'Até 1942, o Cruzeiro se chamava ____.', a: 'Palestra Itália', aliases: ['Palestra Italia', 'Palestra'], house: ['Mineiro Futebol Clube', 'Ypiranga'] },
  { id: 'botafogo-estrela', q: 'O símbolo do Botafogo é a Estrela ____.', a: 'Solitária', aliases: ['Solitaria'], house: ['Guia', 'Dalva'] },
];

// Rodada 26: mais 40, agora também fora do futebol.
CAO_FACTS.push(...CAO_R26);

// Rodada 65: a grande atualização.
CAO_FACTS.push(...CAO_R65);

export const getCaoFact = (id: string | undefined) => CAO_FACTS.find((f) => f.id === id);
