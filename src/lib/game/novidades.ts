import type { Outgoing, SextaPose } from './types';

/**
 * Novidades com imagem (rodada 13). Toda atualização com mudança que o grupo
 * percebe ganha uma entrada aqui (regra no CLAUDE.md). Depois de publicar, a
 * imagem sai sozinha, uma vez por grupo, na primeira resposta do bot fora de
 * partida. Item com `games` só aparece onde o jogo existe: o grupo só de
 * Impostor recebe só os itens do Impostor.
 */
export interface NewsItem {
  head: string;
  lines: string[];
  /** Jogos do item ('impostor'...). Sem: vale para o grupo com todos os jogos. */
  games?: string[];
}

export interface News {
  /** Identificador da versão (também a chave do "já viu"). */
  id: string;
  /** Data mostrada na imagem (DD/MM). */
  date: string;
  items: NewsItem[];
  /** Pose e fala da Sexta-Feira na imagem (plano 49). Sem: microfone e a fala padrão. */
  pose?: SextaPose;
  line?: string;
}

/** Fala padrão da Sexta-Feira nas novidades. */
export const NEWS_LINE = 'Atualização instalada. Pelos meus cálculos, vocês vão gostar disto:';

/** Da mais nova para a mais antiga. Linha com até 48 letras (cabe sem cortar na imagem). */
export const NEWS_LINE_MAX = 48;
export const NEWS: News[] = [
  {
    id: '2026-12-22',
    date: '22/12',
    pose: 'comemorando',
    line: 'A maior atualização até hoje. Pelos meus cálculos, alguém aqui vai fazer corpo mole e jurar que não.',
    items: [
      {
        head: 'Jogo novo: Corpo Mole',
        lines: [
          'Vocês são um time só. Um está vendido',
          'O capitão escala; cada um decide no privado',
          'Perdeu? Votem em quem amarelou',
          'De 4 a 10 pessoas: abrir corpo mole',
        ],
      },
      {
        head: 'Jogo novo: Desafio dos Times',
        lines: [
          'Copa de clubes: todos jogam ao mesmo tempo',
          'Cada fase tem um desafio diferente',
          'Time menor precisa de menos: dá zebra',
          'De 4 a 16 pessoas: abrir desafio dos times',
        ],
      },
      {
        head: 'Melhor Time com tema',
        lines: [
          'iniciar melhor time sem conterrâneo',
          'Ou: volta ao mundo, iniciais, fiel, teto...',
          'Dá para juntar com liga e votação',
          'A lista toda: temas melhor time',
        ],
      },
      {
        head: 'Regra extra nos outros jogos',
        lines: [
          'Duelo: 7 rodado, 1 maluco',
          'Draft: abrir draft das antigas',
          'Quiz e cia.: turbo, virada, placar secreto',
          'Exemplo: abrir quem é turbo virada',
        ],
      },
      {
        head: 'Conteúdo novo',
        lines: ['327 itens novos em 11 jogos', 'Quem É, Conexões, Quiz, Emoji, Caô e mais'],
      },
    ],
  },
  {
    id: '2026-12-11d',
    date: '11/12',
    pose: 'comemorando',
    line: 'Dois jogos de grade para o grupo todo ao mesmo tempo. Pelos meus cálculos, ninguém vai dormir cedo.',
    items: [
      {
        head: 'Bingo de Craques',
        lines: [
          'Cartela 4x4 no privado, cada um a sua',
          'O bot canta um craque por vez no grupo',
          'Marque no privado a casa dele: B3',
          'Linha, 2 linhas e cartela cheia: prêmio',
          'Casa errada tira 1 ponto; 1 coringa',
          'abrir bingo · bingo brasil · bingo gringa',
        ],
      },
      {
        head: 'Grade Rara',
        lines: [
          'Uma grade só, uma casa por rodada',
          'Mande o jogador no privado (3 chances)',
          'Ninguém mais lembrou dele? Vale 4',
          'No fim, a Grade do Grupo com os donos',
          'abrir grade rara · grade rara completa',
        ],
      },
      {
        head: 'Pior Time do Século',
        lines: [
          '103 nomes novos: 410 no total, todos com fonte',
          'Toda votação agora tem 4 nomes',
          'Faltou goleiro? Tem improvisado no gol',
          'Memes no elenco: Ribamar, Deivid e Sidão',
          'Menos repetição de um dia para o outro',
        ],
      },
    ],
  },
  {
    id: '2026-12-11',
    date: '11/12',
    pose: 'microfone',
    line: 'Resenha nova: o grupo escala o pior time do século. Pelos meus cálculos, vai ter discussão.',
    items: [
      {
        head: 'Pior Time do Século',
        lines: [
          'Um clube por dia: o pior dele no século XXI',
          '11 votações, uma por posição do 4-3-3',
          'Vote 1, 2 ou 3 no PIOR de cada posição',
          'Torcedor marcado pelo admin: voto vale 2',
          'No fim, o time no campo e a resenha',
        ],
      },
      {
        head: 'Como entra',
        lines: [
          'Quem abre é o admin, uma vez por dia',
          'Quem votar já está jogando: sem entrar',
          'Faltou alguém? Mande faltou + o nome',
          'Não vale ponto no ranking: é só zoeira',
        ],
      },
    ],
  },
  {
    // Substitui a 2026-12-10d (mesmo conteúdo + "me explique sexta"): só a mais nova sai sozinha no grupo.
    id: '2026-12-10e',
    date: '10/12',
    pose: 'pensando',
    line: 'Jogo de estratégia novo. Pelos meus cálculos, não existe escalação que ganhe sempre. Boa sorte.',
    items: [
      { head: 'Jogo novo: Prancheta', lines: ['Mande: abrir prancheta. Escale 10 entre', 'esquerda, centro e direita, no privado.'] },
      { head: 'Prancheta: leia os rivais', lines: ['Todos contra todos; mais gente na faixa', 'faz o gol. 6+ numa faixa cansa o time.'] },
      { head: 'Me explique, Sexta', lines: ['Dúvida na Prancheta? Mande: me explique', 'sexta. Eu explico tudo, com exemplo.'] },
      { head: 'Corrida mais longa', lines: ['Agora são 20 casas. O nitro só libera na', '3ª rodada e quem fica atrás pega vácuo.'] },
      { head: 'Mata-Mata: um por vez', lines: ['Sai só o pior de cada rodada. Empatou no', 'pior? Sai quem mandou por último.'] },
      { head: 'Top 100 sem limite', lines: ['Jogue quantas vezes quiser. A lista só', 'repete depois de passar por todas as 22.'] },
    ],
  },
  {
    id: '2026-12-10c',
    date: '10/12',
    pose: 'atencao',
    line: 'Jogo novo de A a Z. E um recado: trapaça agora custa pontos no ranking. Tô de olho.',
    items: [
      { head: 'Jogo novo: Abecedário', lines: ['Mande: abrir abecedário times. Um por vez,', 'de A a Z; errou ou travou, está fora.'] },
      { head: '36 temas no Abecedário', lines: ['Times, craques, cidades, nomes, frutas...', 'Mande: temas do abecedário.'] },
      { head: 'Trapaça custa pontos', lines: ['Trapaça comprovada: o admin tira pontos', 'do ranking. Mande: punições.'], games: ['impostor'] },
    ],
  },
  {
    id: '2026-12-10b',
    date: '10/12',
    pose: 'comemorando',
    line: 'Quatro jogos novos, um caminhão de conteúdo e agora eu comento as vitórias de vocês.',
    items: [
      { head: 'Jogo novo: Intruso do Clube', lines: ['Mande: abrir intruso do clube. Aparece um', 'clube e 5 craques: quem nunca jogou lá?'] },
      { head: 'Jogo novo: Mata-Mata', lines: ['Mande: abrir mata-mata. Cada um ganha um', 'clube; o pior valor da rodada é eliminado.'] },
      { head: 'Jogo novo: Palavra Proibida', lines: ['Mande: abrir palavra proibida. Explique a', 'palavra sem dizer nenhuma das proibidas.'] },
      { head: 'Jogo novo: Maria vai com as Outras', lines: ['Mande: abrir maria. Responda no privado', 'igual à maioria; quem fica sozinho é ovelha.'] },
      { head: 'Mais conteúdo em todos os jogos', lines: ['Centenas de perguntas, listas e nomes', 'novos, com e sem futebol.'] },
      { head: 'Impostor com mais nomes', lines: ['Quase 200 segredos novos: apps, festas,', 'brincadeiras, roupas, lances e mais.'], games: ['impostor'] },
      { head: 'A Sexta-Feira comenta', lines: ['Vitórias seguidas, marcos e azarão: ela', 'aparece depois das partidas.'], games: ['impostor'] },
    ],
  },
  {
    id: '2026-12-10',
    date: '10/12',
    pose: 'comemorando',
    line: 'Dois jogos novos na pista, galera. E agora eu respondo quando me marcam. Prometo.',
    items: [
      { head: 'Jogo novo: Corrida de Craques', lines: ['Mande: abrir corrida. Cada um recebe um', 'craque; acelera, segura ou nitro por rodada.'] },
      { head: 'Jogo novo: Caô', lines: ['Mande: abrir caô. Invente uma mentira no', 'privado e ache a verdade entre os caôs.'] },
      { head: 'A Sexta-Feira atende', lines: ['Marque o bot no grupo e ela responde.', 'Marque e escreva: @bot ajuda.'], games: ['impostor'] },
    ],
  },
  {
    id: '2026-12-09b',
    date: '09/12',
    pose: 'tchau',
    line: 'Prazer, eu sou a Sexta-Feira, a assistente do grupo. Me marca que eu apareço.',
    items: [
      { head: 'Conheça a Sexta-Feira', lines: ['A assistente do grupo agora tem rosto.', 'Ela apresenta as novidades do bot.'], games: ['impostor'] },
      { head: 'Marque o bot', lines: ['Marque o número do bot no grupo e a', 'Sexta-Feira responde. Uma vez por minuto.'], games: ['impostor'] },
      { head: 'Marcou e pediu?', lines: ['Marque o bot e escreva o comando:', '@bot ajuda funciona como ajuda.'], games: ['impostor'] },
      { head: 'Avisos no privado', lines: ['O bot avisa no privado na hora marcada.', 'Para não receber: mande parar avisos.'] },
    ],
  },
  {
    id: '2026-12-09',
    date: '09/12',
    items: [
      { head: 'Avisos no privado', lines: ['O admin marca um horário e o bot avisa no', 'privado: na hora, 5 min antes e quando começar.'] },
      { head: 'Não quer receber?', lines: ['Mande parar avisos no privado do bot.', 'Para voltar: voltar avisos.'] },
    ],
  },
  {
    // Ajuste do G12 no mesmo dia: repete os itens da 07/12 (pode não ter chegado a todos os grupos).
    id: '2026-12-07b',
    date: '07/12',
    items: [
      { head: 'Brasileirão equilibrado: só o G12', lines: ['Guerra de Clubes brasileirão e Brasileirão do', 'Grupo agora sorteiam só os 12 grandes.'] },
      { head: 'Jogo novo: Brasileirão do Grupo', lines: ['Mande: abrir brasileirão. Cada um ganha um', 'clube do G12 e joga pontos corridos.'] },
      { head: 'Jogo novo: Batata Quente', lines: ['Mande: abrir batata quente. Resposta certa', 'passa a batata; o pavio é secreto. Não segure!'] },
      { head: 'Jogo de trios: Telefone sem Fio', lines: ['Mande: abrir telefone sem fio. A dica passa', 'de mão em mão no privado; o 3º chuta.'] },
      { head: 'Top 100: 5 listas novas', lines: ['Filmes (AFI e Abraccine), discos brasileiros,', 'bilheterias do Brasil e Pokémon 101 a 200.'] },
      { head: 'Muito mais conteúdo geral', lines: ['Quiz, Fato ou Fake, Emoji, Linha do Tempo,', 'Chute e mais: +400 perguntas sem futebol.'] },
    ],
  },
  {
    id: '2026-12-07',
    date: '07/12',
    items: [
      { head: 'Jogo novo: Batata Quente', lines: ['Mande: abrir batata quente. Resposta certa', 'passa a batata; o pavio é secreto. Não segure!'] },
      { head: 'Jogo de trios: Telefone sem Fio', lines: ['Mande: abrir telefone sem fio. A dica passa', 'de mão em mão no privado; o 3º chuta.'] },
      { head: 'Jogo novo: Brasileirão do Grupo', lines: ['Mande: abrir brasileirão. Cada um ganha um', 'clube e joga um campeonato de pontos corridos.'] },
      { head: 'Top 100: 5 listas novas', lines: ['Filmes (AFI e Abraccine), discos brasileiros,', 'bilheterias do Brasil e Pokémon 101 a 200.'] },
      { head: 'Muito mais conteúdo geral', lines: ['Quiz, Fato ou Fake, Emoji, Linha do Tempo,', 'Chute e mais: +400 perguntas sem futebol.'] },
    ],
  },
  {
    id: '2026-12-06',
    date: '06/12',
    items: [
      {
        head: 'Impostor Interrogatório',
        lines: ['Mande: abrir impostor interrogatório. Todos', 'respondem 3 perguntas; o impostor blefa.'],
        games: ['impostor'],
      },
      {
        head: 'Impostor: perguntas da IA',
        lines: ['Ex.: quantas Bolas de Ouro ele terá até 2030?', 'Responda no privado; aparecem todas juntas.'],
        games: ['impostor'],
      },
      { head: 'Jogo novo: Trajetória', lines: ['Mande: abrir trajetória. Os clubes do craque', 'saem um por vez; quanto antes, mais pontos.'] },
      { head: 'Trajetória Brasileirão e Difícil', lines: ['abrir trajetória brasileirão: só quem jogou', 'aqui. abrir trajetória difícil: menos famosos.'] },
      { head: 'Stop com 34 categorias', lines: ['Novas: roupa, transporte, videogame, app,', 'famoso da TV, competição, gíria do futebol...'] },
      { head: 'Muito mais conteúdo', lines: ['Conexões (+16), Sobrevivente (+23) e Chute', 'Certo (+54): tudo novo de futebol.'] },
    ],
  },
  {
    id: '2026-12-05',
    date: '05/12',
    items: [
      { head: 'Duplas: dica de 1 palavra', lines: ['Quem dá a dica manda uma palavra só', 'por rodada. Mais difícil, mais graça.'] },
      { head: 'Melhores do Ano no site', lines: ['A votação vai ser numa página, 1 voto por', 'pessoa. O link chega aqui no grupo.'] },
      { head: 'Link da votação', lines: ['Quando a votação abrir, mande votação', 'para receber o link de novo.'] },
    ],
  },
  {
    // Rodadas 21 e 22 sobem juntas: uma entrada só.
    id: '2026-11-29c',
    date: '29/11',
    items: [
      { head: 'Jogo novo: Duplas', lines: ['Mande: abrir duplas. Um da dupla recebe o', 'segredo no privado e dá a dica; o outro chuta.'] },
      { head: 'Impostor da Pergunta', lines: ['Mande: abrir impostor pergunta. O impostor', 'recebe outra pergunta e nem sabe.'] },
      { head: 'Responda no privado', lines: ['No Impostor da Pergunta, a resposta vai no', 'privado do bot; aparecem todas juntas.'] },
      { head: 'Carreira Invertida', lines: ['Mande: abrir carreira invertida. Os clubes', 'viram os rivais: Flamengo vira Fluminense.'] },
      { head: 'Leilão com temas', lines: ['abrir leilão artilheiros, mais jogos,', 'convocados, gols pela seleção, gigantes...'] },
      { head: 'Muito mais conteúdo', lines: ['250 perguntas no Impostor da Pergunta, 61', 'temas na Maleta e Duplas com tema (filmes...).'] },
    ],
  },
  {
    // Ajustes do mesmo dia; repete os jogos novos, porque a versão anterior ficou no ar poucos minutos.
    id: '2026-11-29b',
    date: '29/11',
    items: [
      { head: 'Jogo novo: Guerra de Clubes', lines: ['Mande: abrir guerra de clubes. Cada um', 'recebe um clube; melhor de 5 temas.'] },
      { head: 'Guerra de Seleções e Clássicos', lines: ['abrir guerra de seleções: um país para cada um.', 'abrir guerra de clubes clássicos: Fla-Flu...'] },
      { head: 'Jogo novo: Jogo da Maleta', lines: ['Mande: abrir maleta (ou maleta brasil,', 'maleta gringa). 48 temas, time de 6.'] },
      { head: 'Ok ou trocar? Você decide', lines: ['A faixa (lenda, bom, fria) só aparece no fim', 'da rodada: vale o seu conhecimento.'] },
      { head: 'Maleta: no mínimo 5 maletas', lines: ['Com 2 jogadores, 5 maletas por rodada.', 'Vence a maior soma de notas.'] },
      { head: 'Mensagens mais limpas', lines: ['Guerra e Maleta com menos emoji e', 'menos mensagens por rodada.'] },
    ],
  },
  {
    // Rodadas 19 e 20 sobem juntas (a 19 não chegou a ser publicada): uma entrada só.
    id: '2026-11-29',
    date: '29/11',
    items: [
      { head: 'Jogo novo: Guerra de Clubes', lines: ['Mande: abrir guerra de clubes. Cada um', 'recebe um clube; melhor de 5 temas.'] },
      { head: 'Defenda o seu clube', lines: ['18 temas: Raiz, Artilheiros, Convocados,', 'Rei da Falta... O melhor valor leva.'] },
      { head: 'Guerra de Seleções e Clássicos', lines: ['abrir guerra de seleções: um país para cada um.', 'abrir guerra de clubes clássicos: Fla-Flu...'] },
      { head: 'Jogo novo: Jogo da Maleta', lines: ['Mande: abrir maleta. Abra maletas com', 'lendas, bons e frias e monte o time.'] },
      { head: 'Ok ou trocar?', lines: ['Na maleta: ok fica, trocar abre outra', '(só uma vez). Vence a maior soma.'] },
      { head: 'Maleta: 48 temas', lines: ['abrir maleta brasil ou abrir maleta gringa:', 'goleiros do Rio, atacantes da Premier...'] },
    ],
  },
  {
    // Repete a Cravada de 27/11: a versão anterior durou pouco e quase nenhum grupo viu.
    id: '2026-11-27b',
    date: '27/11',
    items: [
      { head: 'Jogo novo: Cravada', lines: ['Mande: abrir cravada. O bot dá um ranking', 'e pede uma posição: quem é o 35º?'] },
      { head: 'Cravada com imagens', lines: ['Pergunta, revelação com a régua da lista,', 'o palpite de cada um e os temas.'] },
      { head: 'Como pontua', lines: ['1 palpite por pessoa. Cravou: 100; perto', 'vale mais; fora da lista: 0.'] },
      { head: 'Escolha o tema', lines: ['abrir cravada artilheiros, premier,', 'brasileirão... (temas da cravada).'] },
    ],
  },
  {
    id: '2026-11-27',
    date: '27/11',
    items: [
      { head: 'Jogo novo: Cravada', lines: ['Mande: abrir cravada. O bot dá um ranking', 'e pede uma posição: quem é o 35º?'] },
      { head: 'Como pontua', lines: ['1 palpite por pessoa. Cravou: 100; perto', 'vale mais; fora da lista: 0.'] },
      { head: 'Cravada: 98 listas', lines: ['Artilheiros, Bola de Ouro 2026, tabelas', 'de 2025/26, seleções e transferências.'] },
      { head: 'Escolha o tema', lines: ['abrir cravada artilheiros, premier,', 'brasileirão... (temas da cravada).'] },
    ],
  },
  {
    // Repete os itens de 26/11d: com os jogos pausados, quase nenhum grupo viu.
    id: '2026-11-26e',
    date: '26/11',
    items: [
      { head: 'Goleiro com número', lines: ['Garçons e Artilheiros: goleiro sem dado', 'conta 0 em vez de travar a rodada.'] },
      { head: 'Rosto Borrado: fotos novas', lines: ['O admin põe e tira fotos pela página;', 'as novas já entram no sorteio.'] },
      { head: 'Números da carreira com fonte', lines: ['Jogos e gols pela Wikipédia (clubes +', 'seleção), atualizados até novembro de 2026.'] },
      { head: 'O número não muda mais', lines: ['O mesmo jogador tem o mesmo número', 'em todas as partidas.'] },
      { head: 'FICHA mostra a fonte', lines: ['Mande: ficha Messi', 'e veja de onde vem cada número.'] },
    ],
  },
  {
    id: '2026-11-26d',
    date: '26/11',
    items: [
      { head: 'Números da carreira com fonte', lines: ['Jogos e gols pela Wikipédia (clubes +', 'seleção), atualizados até novembro de 2026.'] },
      { head: 'O número não muda mais', lines: ['O mesmo jogador tem o mesmo número', 'em todas as partidas.'] },
      { head: 'FICHA mostra a fonte', lines: ['Mande: ficha Messi', 'e veja de onde vem cada número.'] },
    ],
  },
  {
    id: '2026-11-26c',
    date: '26/11',
    items: [
      { head: 'Menos "não achei a carreira"', lines: ['Jogador conhecido pelo apelido (ex.: Egídio)', 'agora é achado no Wikidata e na Wikipédia.'] },
      { head: 'Fonte fora do ar não trava', lines: ['Se o Wikidata não responder, vale o jogador', 'que a IA reconhece.'] },
      { head: 'Anagrama: tema Copa 2026', lines: ['Mande: abrir anagrama copa 2026.'] },
      { head: 'Impostor: tema Copa 2026', lines: ['Mande: abrir impostor copa 2026.', 'Sedes, mascotes, craques e estreantes.'], games: ['impostor'] },
      { head: 'Mais Copa 2026 nos jogos', lines: ['Mascotes, bola, sedes, estreantes, show', 'da final e seleção do torneio.'] },
      { head: 'Quem é: 3 fichas novas', lines: ['Cubarsí, Olise e Bellingham.'] },
    ],
  },
  {
    id: '2026-11-26b',
    date: '26/11',
    items: [
      { head: 'Jogador fora da base: Wikidata', lines: ['Quem a base não tem é buscado na hora.', 'Ex.: Leônidas da Silva já entra conferido.'] },
      { head: 'Seleção pela Wikipédia', lines: ['Temas 7 e 8: jogos e gols pela seleção', 'vêm da Wikipédia, não mais da IA.'] },
      { head: 'Posição conferida', lines: ['Se o Wikidata não tem a posição da rodada,', 'a Wikipédia confirma (ex.: Havertz no ataque).'] },
      { head: 'Que Time: +11 e 3 correções', lines: ['Chelsea 2025, Real 2022 e 2024, Bayern 2013...', 'City 2023, Galo 2013 e Botafogo 2024 corrigidos.'] },
      { head: 'Listas novas', lines: ['Top 10: mais jogos e mais gols por seleção.', 'Sobrevivente +6 e Conexões +4.'] },
      { head: 'Quem é sem cola', lines: ['Dica que trazia a resposta foi reescrita;', 'apelido citado na dica não vale sozinho.'] },
    ],
  },
  {
    id: '2026-11-26',
    date: '26/11',
    items: [
      { head: 'Clube conferido em 2 fontes', lines: ['Wikidata e, se faltar, a Wikipédia.', 'Ex.: Fábio no Fluminense agora vale.'] },
      { head: 'Passagem inventada não vale', lines: ['Ficha que só a IA tinha é conferida.', 'Ex.: Domingos da Guia no Milan não vale.'] },
      { head: 'Seleção não é clube', lines: ['A seleção saiu da lista de clubes', 'que aparece na recusa e na FICHA.'] },
      { head: 'Sem fonte: não gasta tentativa', lines: ['Carreira que não dá para conferir:', 'o bot avisa e você manda outro.'] },
      { head: 'Conteúdo de 2025/26', lines: ['Finais da Champions, Liga Europa,', 'Conference e Libertadores; janela de 2026.'] },
      { head: 'Que Time: 3 escalações novas', lines: ['Espanha 2026, Flamengo 2025 e Palace 2026.'] },
    ],
  },
  {
    id: '2026-11-25',
    date: '25/11',
    items: [
      {
        head: 'Escalação mais justa',
        lines: ['Clube conferido no Wikidata, na hora.', 'Quem nunca jogou lá não vale.', 'A recusa mostra os clubes do jogador.'],
      },
      { head: '3 tentativas por vez', lines: ['Nome inventado, repetido ou errado gasta 1.', 'Errou 3: fica com o pior valor do tema.'] },
      { head: 'Temas novos: 20, 21 e 22', lines: ['Rei da Falta: gols de falta.', 'Decisivo: gols em finais.', 'Dono da Marca: gols de pênalti.'] },
      { head: 'Ligas', lines: ['Mande LIGAS: as 7 ligas do filtro', 'e os clubes de cada uma.'] },
      { head: 'Impostor: detetive', lines: ['Com 2 impostores, um inocente é o detetive.', 'Voto de minerva 1 vez: decide sozinho.'], games: ['impostor'] },
      {
        head: 'Impostor: 2 impostores',
        lines: ['Com 7 ou mais: o anfitrião manda 2 IMPOSTORES.', 'O grupo só vence pegando os dois.'],
        games: ['impostor'],
      },
    ],
  },
];

export const NEWS_COMMAND = /^(novidades|o que mudou|o que tem de novo|atualizacoes|atualizacao|changelog)$/;
export const NEWS_SEEN_KIND = 'novidades';

/** Itens que valem para o grupo (só de Impostor: só os do Impostor). */
export function newsFor(news: News, onlyImpostor: boolean): NewsItem[] {
  return news.items.filter((i) => (onlyImpostor ? i.games?.includes('impostor') : true));
}

/** Versão mais nova com algo para o grupo (o grupo só de Impostor pula as que não mexem no Impostor). */
export function latestNewsFor(onlyImpostor: boolean): News | null {
  return NEWS.find((n) => newsFor(n, onlyImpostor).length > 0) ?? null;
}

export function newsOutgoing(news: News, onlyImpostor: boolean): Outgoing | null {
  const items = newsFor(news, onlyImpostor);
  if (!items.length) return null;
  return {
    type: 'image',
    image: {
      kind: 'sexta',
      pose: news.pose ?? 'microfone',
      text: news.line ?? NEWS_LINE,
      title: 'Novidades',
      tag: `Atualização de ${news.date}`,
      rows: items.map((i) => ({ head: i.head, lines: i.lines })),
      footer: 'Mande NOVIDADES para ver de novo',
    },
    caption: `🆕 *Novidades de ${news.date}*\n${items.map((i) => `• *${i.head}*: ${i.lines.join(' ')}`).join('\n')}`,
  };
}
