/**
 * Conteúdo da Guerra de Clubes (rodada 20): os clássicos do sorteio por
 * rivais e a narração (chamada de cada tema e frases da revelação).
 *
 * Clássicos: nomes e pares conhecidos, só com clubes que existem na base
 * (`teams.ts`). Sem liga, o sorteio usa os de clubes grandes e médios; com
 * liga, todos os da liga.
 */
export interface Classico {
  name: string;
  clubs: [string, string];
}

export const CLASSICOS: Classico[] = [
  // Brasil
  { name: 'Fla-Flu', clubs: ['flamengo', 'fluminense'] },
  { name: 'Clássico dos Milhões', clubs: ['flamengo', 'vasco'] },
  { name: 'Clássico da Rivalidade', clubs: ['flamengo', 'botafogo'] },
  { name: 'Clássico dos Gigantes', clubs: ['vasco', 'fluminense'] },
  { name: 'Clássico Vovô', clubs: ['fluminense', 'botafogo'] },
  { name: 'Clássico da Amizade', clubs: ['vasco', 'botafogo'] },
  { name: 'Dérbi Paulista', clubs: ['corinthians', 'palmeiras'] },
  { name: 'Majestoso', clubs: ['sao-paulo', 'corinthians'] },
  { name: 'Choque-Rei', clubs: ['palmeiras', 'sao-paulo'] },
  { name: 'San-São', clubs: ['santos', 'sao-paulo'] },
  { name: 'Clássico Alvinegro', clubs: ['santos', 'corinthians'] },
  { name: 'Clássico da Saudade', clubs: ['santos', 'palmeiras'] },
  { name: 'Gre-Nal', clubs: ['gremio', 'internacional'] },
  { name: 'Clássico Mineiro', clubs: ['atletico-mg', 'cruzeiro'] },
  { name: 'Ba-Vi', clubs: ['bahia', 'vitoria'] },
  { name: 'Clássico-Rei', clubs: ['ceara', 'fortaleza'] },
  { name: 'Atletiba', clubs: ['athletico-pr', 'coritiba'] },
  { name: 'Clássico dos Clássicos', clubs: ['sport', 'nautico'] },
  { name: 'Clássico das Multidões', clubs: ['sport', 'santa-cruz'] },
  { name: 'Re-Pa', clubs: ['remo', 'paysandu'] },
  { name: 'Dérbi Campineiro', clubs: ['ponte-preta', 'guarani'] },
  // Rodada 23: clássicos regionais, com os clubes já cadastrados.
  { name: 'Clássico Goiano', clubs: ['goias', 'vila-nova'] },
  { name: 'Clássico da Capital Catarinense', clubs: ['avai', 'figueirense'] },
  { name: 'Clássico das Multidões de Alagoas', clubs: ['crb', 'csa'] },
  { name: 'Clássico-Rei Potiguar', clubs: ['abc', 'america-rn'] },
  { name: 'Clássico das Emoções', clubs: ['nautico', 'santa-cruz'] },
  { name: 'Clássico dos Maiorais', clubs: ['treze', 'campinense'] },
  // Argentina
  { name: 'Superclássico', clubs: ['boca', 'river'] },
  { name: 'Clássico de Avellaneda', clubs: ['racing', 'independiente'] },
  { name: 'Clássico de Rosário', clubs: ['rosario-central', 'newells'] },
  { name: 'Clássico Platense', clubs: ['estudiantes', 'gimnasia'] },
  { name: 'San Lorenzo x Huracán', clubs: ['san-lorenzo', 'huracan'] },
  // Espanha
  { name: 'El Clásico', clubs: ['real-madrid', 'barcelona'] },
  { name: 'Dérbi de Madri', clubs: ['real-madrid', 'atletico-madrid'] },
  { name: 'Dérbi de Sevilha', clubs: ['sevilla', 'betis'] },
  { name: 'Dérbi Basco', clubs: ['athletic', 'real-sociedad'] },
  { name: 'Dérbi de Barcelona', clubs: ['barcelona', 'espanyol'] },
  // Inglaterra
  { name: 'Clássico do Noroeste', clubs: ['manchester-united', 'liverpool'] },
  { name: 'Dérbi de Manchester', clubs: ['manchester-united', 'manchester-city'] },
  { name: 'Dérbi de Merseyside', clubs: ['liverpool', 'everton'] },
  { name: 'Dérbi do Norte de Londres', clubs: ['arsenal', 'tottenham'] },
  // Itália
  { name: 'Derby della Madonnina', clubs: ['milan', 'inter'] },
  { name: "Derby d'Italia", clubs: ['juventus', 'inter'] },
  { name: 'Derby della Capitale', clubs: ['roma', 'lazio'] },
  { name: 'Derby della Mole', clubs: ['juventus', 'torino'] },
  { name: 'Derby della Lanterna', clubs: ['genoa', 'sampdoria'] },
  // Alemanha
  { name: 'Der Klassiker', clubs: ['bayern', 'dortmund'] },
  { name: 'Revierderby', clubs: ['dortmund', 'schalke'] },
  { name: 'Nordderby', clubs: ['hamburgo', 'werder'] },
  // França
  { name: 'Le Classique', clubs: ['psg', 'marseille'] },
  { name: 'Derby du Rhône', clubs: ['lyon', 'saint-etienne'] },
  // Resto do mundo
  { name: 'O Clássico', clubs: ['porto', 'benfica'] },
  { name: 'Dérbi de Lisboa', clubs: ['benfica', 'sporting'] },
  { name: 'De Klassieker', clubs: ['ajax', 'feyenoord'] },
  { name: 'Old Firm', clubs: ['celtic', 'rangers'] },
  { name: 'Dérbi Intercontinental', clubs: ['fenerbahce', 'galatasaray'] },
  { name: 'Clássico Uruguaio', clubs: ['penarol', 'nacional-uru'] },
  { name: 'Clásico Nacional', clubs: ['club-america', 'chivas'] },
  { name: 'Dérbi dos Eternos Inimigos', clubs: ['olympiacos', 'panathinaikos'] },
  { name: 'Clássico de Riad', clubs: ['al-hilal', 'al-nassr'] },
  { name: 'Superclássico Chileno', clubs: ['colo-colo', 'universidad-chile'] },
  { name: 'Clássico Peruano', clubs: ['alianza-lima', 'universitario'] },
  { name: 'Superclássico Paraguaio', clubs: ['olimpia', 'cerro-porteno'] },
  { name: 'Dérbi de Moscou', clubs: ['spartak', 'cska'] },
  { name: 'Clássico Ucraniano', clubs: ['shakhtar', 'dynamo-kiev'] },
];

/** Chamada de cada tema na abertura da rodada: o clima e a dica de como pensar (sem emoji: a legenda já abre com ⚔️). */
export const THEME_CALLS: Record<string, string> = {
  raiz: 'Vale das antigas: pense nos ídolos de 50, 60 anos atrás.',
  artilheiros: 'Hora dos matadores. Conta a carreira inteira.',
  incansaveis: 'Quem jogou mais? Conta a carreira inteira, não só no clube.',
  gigantes: 'Hora dos grandalhões: goleiro e zagueiro costumam ajudar.',
  baixinhos: 'Tamanho não é documento: pense nos pontas e meias.',
  joias: 'Juventude: vale a joia mais nova.',
  rodados: 'Rodou o mundo? Pense em quem trocou muito de clube.',
  garcons: 'Servindo os companheiros: meias e pontas costumam liderar.',
  milionarios: 'Quem já valeu mais? O maior valor de mercado da carreira.',
  'papa-titulos': 'Taça na estante: títulos oficiais na carreira toda.',
  convocados: 'Camisa da seleção: quem mais vestiu a da sua seleção.',
  matadores: 'Gols pela seleção: o artilheiro da seleção leva.',
  mundialistas: 'Experiência de Copa: mais Copas do Mundo disputadas.',
  copa: 'Gol em Copa do Mundo: pense nos artilheiros de Copa.',
  'casca-grossa': 'Volante e zagueiro raçudo costumam liderar.',
  'rei-da-falta': 'Bola parada: quem mais fez gol de falta.',
  decisivo: 'Jogador de final: gols em finais de campeonato e de copa.',
  'dono-da-marca': 'Da marca da cal: gols de pênalti (disputa não conta).',
  champions: 'Noites de Champions: gols na Liga dos Campeões.',
  brasileirao: 'Rei do Brasileirão: gols no Campeonato Brasileiro.',
  libertadores: 'Copa Libertadores: gols na Libertadores.',
};

/**
 * Frases curtas da revelação, sem emoji, no fim da linha do resultado
 * ({w}: quem levou). Vitória comum e rodada em branco não ganham frase: o
 * resultado já diz tudo.
 */
export const RESULT_LINES = {
  atropelo: ['Atropelo!', 'Nem deu chance!', 'Sobrou na rodada!', 'Passeio!'],
  triz: ['Por um triz!', 'Decidido no detalhe!', 'Foi por pouco!'],
  normal: [],
  empate: ['Empate: quem empatou no topo leva.'],
  solo: ['Só *{w}* acertou um jogador.'],
  ninguem: [],
  matchPoint: ['*Match point*: se *{w}* levar a próxima, a guerra acaba.', '*{w}* está a uma rodada do título.'],
  ultima: ['Última rodada: vale tudo.', 'Rodada final: decide quem leva a guerra.'],
} as const;
