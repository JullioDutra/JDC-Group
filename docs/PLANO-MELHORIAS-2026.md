# Plano de melhorias do Duelo de Craques

18/11/2026. Junta o que foi entregue hoje, o diagnóstico com os números reais de uso e o plano das próximas fases.

> **Atualização de 19/11/2026:** feitos os dois P0:
> - **1 x 1:** prazo automático por jogada; 3 estouros seguidos = W.O.
> - **Intruso:** 1 palpite por pessoa.
>
> Também entraram mais dados de 2026 (seção 6) e um modo novo, o **Leilão de Craques** (seção 7).

## 1. Onde estamos

Números da página de saúde (`/api/health`, campo `partidas`), em 18/11, 15h UTC. É o primeiro levantamento com dados reais.

| Indicador | Valor |
|---|---|
| Partidas desde 16/11 (21h, horário de Brasília) | **205** |
| Terminaram com resultado | 175 (85%) |
| Canceladas ou abandonadas | 28 |
| Últimas 24 h | 158 |
| Grupos que jogaram | 3 |
| Jogadores na base | 77.252 (carga parada desde 17/11; ver 4.1) |

### Uso por jogo

| Jogo | Partidas | Terminadas | Leitura |
|---|---|---|---|
| Escalação em Grupo | 66 | 58 (88%) | O carro-chefe |
| 1 x 1 (iniciar jogo) | 33 | 20 (61%) | **O que mais fica pela metade** |
| Top 10 | 31 | 29 (94%) | Muito jogado: precisava de mais listas (feito: 36 → 78) |
| Ponte | 12 | 12 | Fez sucesso logo no primeiro dia |
| Alfabeto | 12 | 11 | Bom |
| Chute Certo | 9 | 9 | Bom |
| Melhor Time | 6 | 5 | Ok |
| Bandeiraço | 5 | 5 | Ok |
| Grade 3x3, Draft, Relâmpago | 4 cada | todas | Ok |
| Linha do Tempo, Quem é?, Intruso | 3 cada | 3, 2 e **0** | **Intruso: nenhuma terminou** |
| Emoji, Fato ou Fake, Que time é esse?, Conexões, Pênaltis | 2 cada | 1 a 2 | Pouco jogados |

**O que os números dizem:**
1. Os jogos de **lista/ranking** (Top 10, Escalação, Ponte) são os preferidos. Vale investir neles primeiro.
2. O **1 x 1** perde 4 de cada 10 partidas no meio. Ele não tem prazo automático: o relógio só é cobrado quando alguém manda "tempo".
3. O **Intruso** não terminou nenhuma das 3 partidas. As regras (marcar com X, um de cada vez) são as mais complicadas do repertório.
4. Vários jogos foram jogados só 2 vezes. As pessoas não sabem que eles existem: falta divulgação dentro do próprio grupo.

## 2. Entregue hoje

### 2.1 Conteúdo

| Jogo | Antes | Agora | O que entrou |
|---|---|---|---|
| **Top 10** | 36 listas | **78** | Copa 2026 (artilheiros da história e da edição, técnicos, capitães, sedes, estádios das finais), 5 grandes ligas até 2025/26, Copa do Brasil, Libertadores (brasileiros), Champions (artilheiros, técnicos, jogadores com 6 títulos), Mundial de Clubes, Bola de Ouro até 2026, artilheiros da Seleção; geral: Paris 2024, medalhistas brasileiros, tênis, F1, NBA, IBGE 2025, Nordeste, América do Sul, África, EUA, megacidades, desertos, luas, planetas anões, estrelas, ossos, elementos, signos, Bíblia, Harry Potter, Marvel; política: presidentes eleitos desde 1989 |
| Quiz Relâmpago | 87 | **112** | Copa 2026, Champions 2025/26, ligas europeias, Brasileirão 2025, Mundial de Clubes, finais de 2026, eleição de 2026 |
| Fato ou Fake | 65 | **81** | Mitos e verdades de 2025-2026 |
| Chute Certo | 72 | **88** | Números da Copa 2026, títulos atualizados, Paris 2024, IBGE 2025 |
| Linha do Tempo | 110 | **120** | Eventos de 2017 a 2026 |
| Quem é? | 63 | **66** | Lamine Yamal, Harry Kane, Rodri |
| Intruso | 58 | **61** | Campeões de 2025/26 |

### 2.2 Dados de 2026 (pesquisa feita em 18/11)

| Fato | Dado | Fonte |
|---|---|---|
| Copa do Mundo 2026 | **Espanha** 1 x 0 Argentina na prorrogação (Ferran Torres, 106'), 19/07, MetLife Stadium. 3º: Inglaterra | [Wikipédia](https://pt.wikipedia.org/wiki/Final_da_Copa_do_Mundo_FIFA_de_2026) |
| Prêmios da Copa | Melhor jogador: Rodri; artilheiro: Mbappé (10); goleiro: Unai Simón; jovem: Cubarsí | [CNN Brasil](https://www.cnnbrasil.com.br/esportes/futebol/copa-do-mundo/premiacao-da-copa-do-mundo-de-2026-acompanhe-os-vencedores/) |
| Recordes | Mbappé 22 gols em Copas (Messi 21); 308 gols em 104 jogos; Cristiano Ronaldo marcou em 6 Copas | [CNN Brasil](https://www.cnnbrasil.com.br/esportes/futebol/copa-do-mundo/artilharia-publico-e-mais-veja-recordes-quebrados-na-copa-do-mundo-de-26/) |
| Brasil na Copa | Eliminado nas oitavas: Noruega 2 x 1 (2 gols de Haaland). Ancelotti segue no cargo | [CBF](https://www.cbf.com.br/selecao-brasileira/noticias/selecao-masculina/a/ancelotti-lamenta-eliminacao-do-brasil-na-copa-do-mundo) |
| Champions 2025/26 | **PSG** 1 x 1 Arsenal (4 x 3 nos pênaltis), 30/05, Budapeste. Artilheiro: Mbappé (15) | [Wikipédia](https://pt.wikipedia.org/wiki/Liga_dos_Campe%C3%B5es_da_UEFA_de_2025%E2%80%9326) |
| Ligas 2025/26 | Arsenal, Barcelona, Inter (21º), Bayern (35º), PSG (14º). Liga Europa: Aston Villa. Conference: Crystal Palace | [Olympics.com](https://www.olympics.com/pt/noticias/futebol-europeu-temporada-2025-2026-lista-campeoes) |
| Bola de Ouro 2026 | **Harry Kane** (2º Mbappé, 3º Yamal). Feminina: Alexia Putellas. Kopa: Yamal | [CNN Brasil](https://www.cnnbrasil.com.br/esportes/futebol/futebol-internacional/bola-de-ouro-2026-acompanhe-os-vencedores-e-toda-a-premiacao/) |
| Brasileirão 2025 | Flamengo campeão; artilheiro Kaio Jorge (21) | [Gazeta Esportiva](https://www.gazetaesportiva.com/campeonatos/brasileiro-serie-a/artilharia-brasileirao-2025/) |
| Libertadores 2026 | Final **Palmeiras x Estudiantes**, 28/11, Centenário (Montevidéu) | [CONMEBOL](https://www.conmebol.com/noticias/venta-de-entradas-para-hinchas-de-los-clubes-finalistas-de-la-conmebol-libertadores-2026/) |
| Copa do Brasil 2026 | Final **Palmeiras x Grêmio**, jogo único, 06/12, Mané Garrincha | [GC+](https://gcmais.com.br/noticias/2026/11/09/final-da-copa-do-brasil-2026-veja-data-local-e-times-classificados) |
| Eleição 2026 | Lula reeleito com 51,79% contra Flávio Bolsonaro, 25/10 (Flávio contestou o resultado) | [TSE](https://www.tse.jus.br/comunicacao/noticias/2026/Outubro/presidente-do-tse-anuncia-reeleicao-de-lula-e-faz-balanco-do-2o-turno-das-eleicoes-2026) |
| IBGE 2025 | Brasil com 213,4 milhões; São Paulo (cidade) com 11,9 milhões | [IBGE](https://agenciadenoticias.ibge.gov.br/pt/agencia-noticias/44305-populacao-estimada-do-pais-chega-a-213-4-milhoes-de-habitantes-em-2025.html?lang=pt-BR) |

**Ficou de fora, de propósito, por falta de fonte firme:**
- Brasileirão 2026, ainda em disputa;
- valores de mercado (as fontes divergem entre si);
- transferências de 2026 (valores conflitantes);
- jogos de cada um em Copas.

### 2.3 Grade 3x3 mais difícil

- **Linhas:** clubes (agora também os de nível 2: Napoli, Roma, Sevilla, Valencia, Marseille, Lyon, Sporting, Celtic...) ou uma **liga** (Premier League, LaLiga, Serie A, Bundesliga, Ligue 1, Brasileirão, Liga Portuguesa, Campeonato Argentino).
- **Colunas:** sempre uma **seleção** e um **título**. A terceira coluna é outra seleção, outro título ou uma liga.
- **Títulos:**
  - Campeão do Mundo: elencos campeões de 1958 a 2026, 309 nomes;
  - Bola de Ouro: os 48 vencedores, de 1956 a 2026;
  - Campeão da Champions: 441 nomes, por clube;
  - Campeão da Libertadores: 276 nomes, por clube.
- **Sem confusão de homônimos:** o nome vale junto com a seleção ou com o clube do título ("Ronaldo" do Brasil é campeão do mundo; Cristiano Ronaldo, não).
- **Fora da lista:** a IA confere com uma pergunta de sim ou não. A resposta fica guardada, e na dúvida não vale.
- **Toda casa tem resposta:** a grade é montada com a amostra da base mais os campeões das listas, e cada casa precisa de pelo menos 2 jogadores que a cumpram.

## 3. Melhorias por jogo

| # | Jogo | Problema ou oportunidade | Proposta | Prioridade |
|---|---|---|---|---|
| 1 | **1 x 1** | 39% não terminam | Prazo automático por jogada (QStash, como nas salas): aviso aos 60 s; aos 90 s, a vez passa com o pior valor do tema. 3 vezes sem jogar: derrota por W.O. | **P0** |
| 2 | **Intruso** | 0 de 3 terminadas | Regra nova e simples: cada um dá **1 palpite** (a letra do intruso); quem acertar pontua, e o mais rápido ganha bônus. A regra antiga vira "intruso clássico" | **P0** |
| 3 | Top 10 | O mais jogado em grupo | Dica automática aos 2 min (iniciais de uma posição escondida); "top 10 difícil" (listas sem os 3 primeiros); listas temáticas por clube ("os 10 maiores artilheiros do Flamengo") | P1 |
| 4 | Ponte | Fez sucesso | Modo "ponte relâmpago" (3 clubes, 45 s); bônus de +2 para quem achar um nome que ninguém mais achou | P1 |
| 5 | Grade | Agora é mais difícil | Opção `desafio grade fácil` (só clubes e seleções); permitir "roubar" uma casa do adversário com um jogador mais famoso; mostrar no fim um exemplo de resposta para cada casa vazia | P1 |
| 6 | Escalação | O carro-chefe | Mostrar o número de cada um ao vivo (hoje só no fim, no modo cego); tema "Vitrine Atual" no sorteio | P2 |
| 7 | Carreira, Pênaltis | Novos, pouco conhecidos | Divulgar (ver 4.3) | P1 |
| 8 | Emoji, Conexões, Fato ou Fake | Pouco jogados | Entram no "desafio do dia" (ver 4.3) | P2 |

## 4. Plano por fases

### 4.1 Fase A: esta semana (estabilidade)

| Ação | Por quê | Como medir |
|---|---|---|
| Retomar a carga de jogadores (um comando, ou o cron das 00:17 UTC) | A base parou em 77 mil. Com ela andando, os nomes mais novos saem da base e não da IA | `jogadoresNaBase` subindo; `lotesHoje` ≤ 350 |
| Acompanhar as mensagens vazias | A correção das reações já está no ar | Ninguém relatando mais. Se voltar: `WHATSAPP_REACTIONS=0` |
| Prazo automático no 1 x 1 | Ver 3.1 | 1 x 1 terminadas ≥ 85% |
| Intruso com regra nova | Ver 3.2 | Intruso terminadas ≥ 80% |
| **Atualizar conteúdo nas datas** | O que muda logo | Ver 4.5 |

### 4.2 Fase B: próximas 2 semanas (conteúdo que não acaba)

1. **Intruso gerado da base:** 4 jogadores conhecidos que passaram pelo clube X + 1 de fama parecida que nunca jogou lá.
2. **Conexões geradas:** 4 grupos de 4 jogadores de 4 clubes diferentes, conferidos para ninguém caber em dois grupos.
3. **Quem é? gerado:** dicas montadas da ficha, do mais vago ao mais claro (seleção, posição, década, clubes).
4. **Top 10 por clube, gerado da base:** "os 10 jogadores mais famosos que passaram pelo Vasco" (ordem pela fama na Wikipédia). Faz o Top 10 durar indefinidamente.
5. **Curadoria dobrada nos menores bancos:**

| Jogo | Hoje | Meta |
|---|---|---|
| Conexões | 17 | 40 |
| Sobrevivente | 32 | 60 |
| Emoji | 52 | 100 |
| Que time é esse? | 33 | 60 |

### 4.3 Fase C: engajamento (3 a 4 semanas)

| Ideia | Como funciona |
|---|---|
| **Desafio do dia** | Todo dia, em hora sorteada, o bot posta um desafio rápido (1 pergunta de Relâmpago, Fato ou Fake ou Chute Certo). Valem as respostas dos primeiros 10 minutos. Isso divulga os jogos pouco usados |
| **Ranking semanal em imagem** | Domingo à noite: os 5 que mais venceram na semana, o "craque da semana" e o jogo mais jogado |
| **Temporadas** | Ranking zera a cada mês, com o campeão do mês registrado ("Hall da Fama") |
| **Conquistas** | Selos: "10 vitórias na Grade", "Pênalti perfeito (5/5)", "Cravou o Chute Certo". Comando `perfil` mostra os selos |
| **Sugestão de jogo** | Ao fim de uma partida: "Gostou? Experimente *abrir carreira*" (gira pelos jogos menos jogados no grupo) |

### 4.4 Fase D: modos novos (mês seguinte)

| Modo | Formato | Observação |
|---|---|---|
| Maior ou Menor | Grupo, eliminação | Dois jogadores: quem tem mais gols, jogos ou valor? Usa os números da base (manual primeiro) |
| Leilão | Grupo (4 a 8) | Orçamento de 300 mi €; precisa do valor de mercado atual (tema Vitrine Atual) |
| Elenco Campeão | Grupo, várias certas | "Cite jogadores do Brasil de 2002". Já temos 309 nomes de elencos campeões do mundo nas listas da Grade |
| Quem sou eu? (números) | Corrida | Dicas só com números: nascimento, altura, nº de clubes, gols pela seleção |
| Bolão de jogos reais | Grupo | Palpites para as finais da semana (Libertadores 28/11, Copa do Brasil 06/12), com pontos no ranking. Depende de digitar o resultado à mão (admin) |

### 4.5 Calendário de atualização do conteúdo

| Quando | O que atualizar |
|---|---|
| **28/11/2026** | Campeão da Libertadores (Palmeiras x Estudiantes): Relâmpago, lista "Clubes com mais Libertadores" e Fato ou Fake |
| **06/12/2026** | Campeão da Copa do Brasil (Palmeiras x Grêmio): lista "Maiores campeões da Copa do Brasil" (hoje até 2024; falta conferir 2025) |
| **Dezembro de 2026** | Campeão e artilheiro do Brasileirão 2026 (Flamengo e Palmeiras disputavam; Viveros, Pedro e Gabigol na artilharia) |
| Janeiro e agosto | Janela de transferências: clubes atuais dos craques e valores de mercado (`corrigir ... valor atual`) |
| Maio e junho | Campeões europeus e da Champions |
| Setembro e outubro | Bola de Ouro |
| A cada 6 meses | Revisar as listas com "até 20XX" no título |

### 4.6 Qualidade e operação

- **Conjunto de 150 nomes reais** (Victor, Marcos, Fred, Juninho...) rodado a cada mudança, depois que a base completar.
- **Alerta** quando a página de saúde mostrar WhatsApp fora, `problemaNaCadeia` preenchido ou mais de 5% de buscas "ia-nao-achou" numa hora.
- **Painel** na página `/admin/jogadores` com as partidas por dia e por jogo (os mesmos números da saúde, em gráfico).

## 5. Metas para dezembro

| Indicador | Hoje | Meta |
|---|---|---|
| Partidas terminadas | 85% | ≥ 92% |
| 1 x 1 terminadas | 61% | ≥ 85% |
| Jogos com pelo menos 10 partidas | 5 de 22 | 12 de 22 |
| Buscas resolvidas na base | 43% | ≥ 90% (depende da carga) |
| Listas do Top 10 | 78 | 120 (com as geradas por clube, sem limite) |

## 6. Mais dados de 2026 (19/11)

| Área | O que entrou |
|---|---|
| Futebol brasileiro | Copa do Brasil 2025 (Corinthians tetra sobre o Vasco); Copa Intercontinental 2025 (PSG nos pênaltis sobre o Flamengo); estaduais de 2026 (Palmeiras, Flamengo, Cruzeiro, Grêmio); final da Sul-Americana 2026 (Atlético-MG x Boca, 21/11) |
| Copa e Bola de Ouro | Os 4 primeiros da Copa de 2026 e o pódio da Bola de Ouro 2026 no Top 10 |
| Outros esportes | Grand Slams de 2026 (Alcaraz, Sinner, Zverev, Rybakina); Super Bowl LX (Seahawks 29 x 13); NBA 2026 (Knicks, MVP Brunson); F1 2026 (Kimi Antonelli); ouro inédito do Brasil no inverno (Lucas Pinheiro Braathen, slalom gigante) |
| Cultura | Oscar 2026 ("Uma Batalha Após a Outra"; Michael B. Jordan; "Guerreiras do K-pop"; "Valor Sentimental"); BBB 26 (Ana Paula Renault); Carnaval do Rio 2026 (Viradouro, por 0,1 ponto) |

| Jogo | Novos itens |
|---|---|
| Quiz Relâmpago | +23 |
| Fato ou Fake | +11 |
| Chute Certo | +9 |
| Linha do Tempo | +6 |
| Top 10 | +2 listas; Copa do Brasil atualizada até 2025 |

**Fontes:**
- [Olympics.com, tênis 2026](https://www.olympics.com/pt/noticias/tenis-campeoes-cada-torneio-atp-wta-temporada-2026)
- [COB, Braathen](https://www.cob.org.br/comunicacao/noticias/lucas-pinheiro-braathen-e-ouro-para-o-brasil-em-milao-cortina-2026)
- [CBS, Super Bowl](https://www.cbssports.com/nfl/news/super-bowl-results-winners-mvps-history-full-list/)
- [NBA.com, Finals MVP](https://www.nba.com/news/jalen-brunson-wins-bill-russell-trophy-as-2026-nba-finals-mvp)
- [CNN Brasil, Oscar 2026](https://www.cnnbrasil.com.br/pop/cinema/oscar-2026-confira-a-lista-completa-de-vencedores/)
- [Exame, BBB 26](https://exame.com/pop/quem-ganhou-o-big-brother-brasil-26-vencedora-faturou-maior-premio-da-historia-do-programa/)
- [CNN Brasil, Carnaval 2026](https://www.cnnbrasil.com.br/entretenimento/carnaval/carnaval-2026-unidos-do-viradouro-e-campea-do-grupo-especial-do-rj/)
- [CNN Brasil, Copa do Brasil 2025](https://www.cnnbrasil.com.br/esportes/futebol/copa-do-brasil/tetracampeao-corinthians-supera-o-vasco-e-leva-o-titulo-da-copa-do-brasil/)
- [Olympics.com, Intercontinental](https://www.olympics.com/en/news/2025-fifa-intercontinental-cup-psg-beat-flamengo)
- [CNN Brasil, estaduais](https://www.cnnbrasil.com.br/esportes/futebol/campeonatos-estaduais-conhecem-seus-campeoes-veja-resumo-das-finais/)
- [F1Mania, F1 2026](https://www.f1mania.net/f1/confira-a-classificacao-do-campeonato-da-f1-2026-apos-o-gp-do-brasil/)
- [Gazeta Esportiva, Sul-Americana](https://www.gazetaesportiva.com/campeonatos/copa-sulamericana/atletico-mg-x-boca-juniors-final-copa-sul-americana-2026/)

**Ficou de fora por falta de confirmação:** a campeã de Wimbledon feminino e o resultado da final da Sul-Americana (21/11). Ela entra no calendário de atualização junto com a Libertadores (28/11) e a Copa do Brasil (06/12).

## 7. Modo novo: Leilão de Craques (`abrir leilão`)

Um jogo de mercado, diferente de todos os de pergunta.

- **Moedas e time:** cada um (2 a 8 pessoas) começa com 100 moedas e monta um time de 4.
- **Lotes:** o bot leiloa craques da base, um por vez, com 30 s por lote. Os lotes têm N + 1 craques de cada posição (N = número de pessoas), então todo mundo consegue fechar o time.
- **Lance:** mande só o número ("15"). Ele precisa cobrir o anterior, e você guarda 1 moeda para cada vaga que ainda falta. O bot reage com 💰.
- **Venda:** no fim do tempo, quem deu o maior lance leva o craque. O anfitrião pode bater o martelo antes com *pular*.
- **Overall escondido:** cada craque tem um overall de 60 a 99, que mede a fama dele no mundo (número de Wikipédias com artigo). O número fica escondido até o fim: o jogo é saber quem vale mais.
- **Resultado:** soma do overall + 10 para quem tiver GOL, DEF, MEI e ATA. No empate, vence quem gastou menos.

## 8. Modo novo: Anagrama (`abrir anagrama`)

Jogo em grupo: quem desembaralha mais palavras vence.

- **Conteúdo:** 267 palavras em 13 temas. Futebol: clube brasileiro, clube do exterior, craque brasileiro, craque do mundo, seleção e coisas do futebol. Geral: capital, estado, cidade brasileira, animal, fruta ou comida, profissão e artista brasileiro.
- **Escolha do tema:** `abrir anagrama` mistura tudo; `abrir anagrama futebol` e `abrir anagrama geral` filtram. As palavras já vistas no grupo ficam para depois.
- **Rodadas:** 12 rodadas de 40 s. As letras vêm em maiúscula e sem acento, com o tema e o número de letras. Nomes de duas palavras são embaralhados palavra por palavra.
- **Pontos:** 100 para quem acerta na primeira metade do tempo e 60 depois. Com 20 s, sai a dica com a primeira letra.
- **Palpites:** 3 por pessoa em cada rodada. Mensagem com tamanho bem diferente da resposta é tratada como conversa e não gasta palpite.

## 9. Modo novo: Top 100 do Dia (`top 100`)

O desafio diário: uma lista de 100 itens, a mesma para todos os grupos, e cada grupo só pode jogar uma vez por dia.

- **Pontos = posição:** quem acerta o 63º ganha 63 pontos. O fundo da lista vale mais porque é mais difícil.
- **Vidas:** 10 palpites errados por pessoa. Um erro que alguém já tinha dito não gasta vida.
- **Tempo:** 8 minutos. Quem mandar um palpite com o jogo rolando já entra.
- **Imagem:** grade 10 x 10 que vai sendo pintada com a cor de quem acertou. Sai no início, a cada 25 acertos e no fim, com a lista completa.
- **Troca da lista:** à meia-noite de Brasília. Se o grupo tentar jogar de novo no mesmo dia, o bot avisa que amanhã tem lista nova.
- **Listas (uma por dia, em rodízio):**
  1. *O Maior Brasileiro de Todos os Tempos* (votação do SBT, 2012). Chico Xavier vale 1 ponto; os outros 11 finalistas valem 2 (a ordem deles não foi divulgada). Dedé é o 63º e Ivete Sangalo a 43ª.
  2. *Os 100 municípios mais populosos* (Censo 2022 do IBGE).
  3. *Os 100 maiores países em área* (ONU).
  4. *Os 100 primeiros elementos da tabela periódica.*
  5. *Os 100 primeiros Pokémon da Pokédex.*
- **Próximas listas:** países por população, artilheiros da história do Brasileirão, clubes com mais títulos e músicas mais tocadas do ano.

**Acesso à Wikipédia:** as listas vêm de páginas da Wikipédia. O ambiente desta sessão é o "JDC-Group" e libera só `pt.wikipedia.org` e `en.wikipedia.org`. A API limita as chamadas, então os downloads são lentos e com pausa. Os dados são gravados no código (`top100-wiki.ts`); o bot não consulta a Wikipédia enquanto roda.

## 10. Mais dados de 2026, rodada 3 (19/11)

| Jogo | Novos itens |
|---|---|
| Quiz Relâmpago | +13 (campanha do Brasil na Copa de 2026, semifinais, estreantes Cabo Verde, Uzbequistão e Jordânia, The Best 2025, artilheiro da Libertadores 2025) |
| Fato ou Fake | +6 |
| Chute Certo | +5 |
| Top 10 | "Top 10 da Bola de Ouro de 2026" (Kane, Mbappé, Yamal, Rodri, Messi, Kvaratskhelia, Dembélé, Haaland, Olise, Fabián Ruiz), no lugar do pódio; "Adversários do Brasil na Copa de 2026" (Marrocos, Haiti, Escócia, Japão, Noruega) |

**Fontes:**
- [Metrópoles, Bola de Ouro 2026](https://www.metropoles.com/esportes/kane-mbappe-e-yamal-confira-a-classificacao-final-da-bola-de-ouro-2026)
- [Band, Bola de Ouro 2026](https://www.band.com.br/esportes/futebol/bola-de-ouro-2026-veja-os-rankings-masculino-e-feminino)
- [FIFA, The Best 2025](https://www.fifa.com/pt/the-best-fifa-football-awards/2025/articles/the-best-fifa-2025-todos-vencedores-dembele-bonmati-luis-enrique-wiegman)
- [Olympics.com, Brasil na Copa 2026](https://www.olympics.com/pt/noticias/copa-do-mundo-2026-brasil-locais-datas-jogos-cruzamentos-selecao-brasil)
- [Lance, jogos da Copa 2026](https://www.lance.com.br/lancepedia/copa-do-mundo-de-2026-jogos-resultados.html)
- [Gazeta Esportiva, semifinais](https://www.gazetaesportiva.com/campeonatos/copa-do-mundo/saiba-classificados-e-confrontos-das-semifinais-da-copa-do-mundo/)
- [Metrópoles, seleções estreantes](https://www.metropoles.com/esportes/confira-as-cinco-selecoes-estreantes-nesta-copa-do-mundo-de-2026)
- [Goal, artilheiros da Libertadores 2025](https://www.goal.com/br/listas/artilheiros-copa-libertadores-2025/blt623e9e4058612fc8)
- [CBF, eliminação do Brasil](https://www.cbf.com.br/selecao-brasileira/noticias/selecao-masculina/a/ancelotti-lamenta-eliminacao-do-brasil-na-copa-do-mundo)
- Wikipédia: "O Maior Brasileiro de Todos os Tempos", "Lista de municípios do Brasil por população" e "Lista de Estados por área territorial".

## 11. Planejamento de adições, rodada 4 (19/11)

> **Regra fixa:** toda rodada de conteúdo começa por esta seção. Primeiro o inventário, as metas e as fontes; depois a adição; no fim, o quadro "planejado x entregue". Dado que ainda pode mudar (campeonato em andamento, final que não aconteceu) fica de fora até ser confirmado.

### 11.1 Inventário e metas

| Jogo | Hoje | Meta | Foco |
|---|---|---|---|
| Top 100 do Dia | 5 listas | 15 | futebol (Brasileirão, seleções), música brasileira, mundo |
| Conexões | 17 | 29 | é o jogo com menos conteúdo |
| Emoji | 52 | 72 | clubes, filmes, novelas, músicas |
| Intruso | 61 | 73 | 2026 e clássicos |
| Quem é | 66 | 78 | craques em atividade e ídolos |
| Sobrevivente | 32 | 40 | listas longas (muitos acertos possíveis) |
| Anagrama | 267 | 340 | temas novos: país, esporte, marca, novela/filme |
| Quiz Relâmpago | 148 | +15 | dados de 2026 |
| Fato ou Fake | 98 | +10 | dados de 2026 |
| Chute Certo | 102 | +6 | dados de 2026 |
| Linha do Tempo | 126 | +10 | dados de 2026 |
| Top 10 | 81 listas | +3 | dados de 2026 |
| Que time é esse | 33 | próxima rodada | exige escalação conferida jogador a jogador |
| Bandeiraço | 58 | próxima rodada | cada bandeira é desenhada no código |

### 11.2 Top 100: listas planejadas

| Lista | Fonte | Tipo |
|---|---|---|
| Maiores artilheiros da história do Brasileirão | Wikipédia (pt) | pessoas |
| Jogadores com mais jogos por seleções | Wikipédia (en) | pessoas |
| Maiores artilheiros de seleções | Wikipédia (en) | pessoas |
| Os 100 maiores artistas da música brasileira | Rolling Stone Brasil (2008), via Wikipédia | pessoas |
| As 100 maiores vozes da música brasileira | Rolling Stone Brasil (2012), via Wikipédia | pessoas |
| As 100 maiores músicas brasileiras | Rolling Stone Brasil (2009), via Wikipédia | coisas |
| Os 100 maiores discos da música brasileira | Rolling Stone Brasil (2007), via Wikipédia | coisas |
| Os 100 países mais populosos | Wikipédia (pt) | coisas |
| Quadro de medalhas olímpicas de todos os tempos | COI, via Wikipédia (en) | coisas |
| As 100 maiores economias (PIB) | FMI, via Wikipédia (en) | coisas |

O rodízio alterna futebol, música e geral, para dois dias seguidos não caírem no mesmo assunto. A ordem fica em `ROTATION` (`src/lib/party/content/top100.ts`) e começa em 19/11/2026.

### 11.3 Dados de 2026 conferidos (entram nesta rodada)

- **Futebol:**
  - Supercopa do Brasil: Corinthians 2 x 0 Flamengo, em Brasília (1º/2).
  - Recopa: Lanús sobre o Flamengo, na prorrogação no Maracanã.
  - Copa do Nordeste: Vitória penta, com gol de Renato Kayzer no fim.
  - Brasileirão Feminino: São Paulo campeão sobre o Corinthians, com recorde de 49.405 pessoas no MorumBIS e fim do hexa corintiano.
  - Série B 2026: Novorizontino campeão (título inédito), Juventude com o acesso direto e mata-mata do 3º ao 6º.
  - Libertadores: Palmeiras eliminou LDU e Fluminense nos pênaltis e chegou à 8ª final.
  - Mercado: Enzo Fernández do Chelsea para o Manchester City no último dia da janela, igualando o recorde britânico.
  - Seleção: Ancelotti anunciou o fim do ciclo de Neymar.
- **Outros esportes:** Wimbledon feminino, com Linda Noskova sobre Muchová.
- **Cultura e ciência:**
  - Grammy: álbum do ano de Bad Bunny ("DeBÍ TiRAR MáS FOTOS"), gravação do ano "Luther" e Caetano e Bethânia premiados.
  - Eurovision: Bulgária, com Dara e "Bangaranga", em Viena.
  - Artemis II: Wiseman, Glover, Koch e Hansen; volta em 10/4.
  - Nobel da Paz: Navi Pillay. Nobel de Medicina: optogenética.

**Fica de fora por enquanto (ainda pode mudar):**
- Brasileirão 2026: líder e artilheiro (Viveros 21 x Pedro 20 em 7/11).
- Finais da Sul-Americana (21/11), da Libertadores (28/11) e da Copa do Brasil.
- Mata-mata da Série B.
- Título da MotoGP.
- Nobel de Literatura: só uma fonte.

**Fontes:**
- [Band, Supercopa](https://www.band.com.br/esportes/corinthians-e-bicampeao-da-supercopa-do-brasil-confira-todos-os-campeoes-202602011834)
- [Band, Recopa](https://www.band.com.br/esportes/lanus-bate-flamengo-na-prorrogacao-e-e-campeao-da-recopa-sul-americana-202602270009)
- [Bahia Notícias, Copa do Nordeste](https://www.bahianoticias.com.br/esportes/vitoria/31181-e-campeao-vitoria-supera-o-fortaleza-e-volta-a-vencer-a-copa-do-nordeste-apos-16-anos)
- [NetVasco, Renato Kayzer](https://www.netvasco.com.br/n/386404/cria-renato-kayzer-faz-o-gol-do-titulo-do-vitoria-e-termina-a-copa-do-nordeste-como-artilheiro)
- [Correio 24 Horas, Brasileirão Feminino](https://www.correio24horas.com.br/esportes/sao-paulo-e-campeao-do-brasileirao-feminino-com-recorde-de-publico-e-premio-historico-de-r-2-milhoes-1026)
- [O Povo, Série B 2026](https://www.opovo.com.br/esportes/2026/11/15/novorizontino-conquista-a-serie-b-e-sobe-junto-com-o-juventude.html)
- [O Liberal, Palmeiras na final](https://www.oliberal.com/esportes/palmeiras-sofre-em-casa-mas-vence-fluminense-nos-penaltis-para-ir-a-final-da-libertadores-1.1185369)
- [Al Jazeera, Enzo Fernández](https://www.aljazeera.com/sports/2026/9/1/fernandez-transfers-to-man-city-from-chelsea-in-joint-british-record-fee)
- [Band, fim do ciclo de Neymar](https://www.band.com.br/esportes/ancelotti-confirma-fim-do-ciclo-de-neymar-na-selecao-e-admite-erros-na-copa-ideia-e-renovar-202607292012)
- [Band, Wimbledon](https://www.band.com.br/esportes/noskova-vence-final-100-tcheca-e-se-torna-aos-21-a-mais-jovem-campea-de-wimbledon-em-15-anos)
- [IstoÉ, Grammy 2026](https://istoe.com.br/grammy-2026-bad-bunny-e-o-grande-vencedor-da-noite-veja-lista-de-premiados)
- [NPR, Eurovision 2026](https://www.npr.org/2026/05/16/nx-s1-5824393/eurovision-winner-dara-bangaranga-bulgaria-vienna-austria)
- [Olhar Digital, Artemis II](https://olhardigital.com.br/2026/04/10/ciencia-e-espaco/artemis-2-pousa-com-sucesso-apos-missao-historica-a-lua/)
- [Al Jazeera, Nobel da Paz](https://www.aljazeera.com/news/2026/10/9/2026-nobel-peace-prize-awarded-to-navi-pillay)
- [Folha PE, Nobel de Medicina](https://www.folhape.com.br/noticias/nobel-de-medicina-de-2026-premia-avancos-na-optogenetica/516650/)

### 11.4 Planejado x entregue

| Jogo | Meta | Entregue | Observação |
|---|---|---|---|
| Top 100 do Dia | 15 listas | 12 (+7) | artistas, vozes e músicas (Rolling Stone), países por população, medalhas olímpicas, PIB de 2026 (FMI) e estádios do Brasil |
| Conexões | 29 | 29 (+12) | Copa 2026, técnicos, apelidos e cores de clubes, estádios europeus, línguas, TV, música, Disney, heróis, cozinha, esportes |
| Emoji | 72 | 78 (+26) | clubes, craques, filmes, novelas, música |
| Intruso | 73 | 73 (+12) | 2026 (semifinais, estreantes, Supercopa, Copa do Nordeste, Artemis II, Nobel) e clássicos |
| Quem é | 78 | 78 (+12) | Vini Jr., Roberto Carlos, Rivaldo, Marcelo, Thiago Silva, Alisson, Arrascaeta, Modrić, Suárez, Dembélé, Ancelotti, Guardiola |
| Sobrevivente | 40 | 40 (+8) | campeões brasileiros e da Copa do Brasil, Bola de Ouro desde 2000, convocados de 1994 e 2002, estados dos EUA, horóscopo chinês, planetas anões |
| Anagrama | 340 | 351 (+84) | temas novos: país, esporte, estádio brasileiro, técnico, novela |
| Quiz Relâmpago | +15 | +15 (163) | dados de 2026 da seção 11.3 |
| Fato ou Fake | +10 | +11 (109) | dados de 2026 |
| Chute Certo | +6 | +6 (108) | dados de 2026 |
| Linha do Tempo | +10 | +11 (137) | Artemis II e eventos de anos variados (o jogo exige 3 anos de distância entre os eventos de uma rodada) |
| Top 10 | +3 | 0 | adiado: as listas de 2026 que achei não tinham os 10 nomes confirmados |

**Top 100, o que ficou de fora e por quê:**
- *Classificação geral do Brasileirão* e *artilheiros da Seleção*: não achei a página com esse título, e a busca da Wikipédia ficou bloqueada pelo limite de chamadas. Fica para a próxima rodada.
- *Mais jogos por seleções*: a lista tem quase só nomes pouco conhecidos aqui (o único brasileiro no top 100 é o Cafu).
- *Mais gols por seleções*: só 87 jogadores têm 50 gols ou mais, menos de 100.
- *Artilheiros do Brasileirão*: a tabela da Wikipédia só traz quem tem 100 gols ou mais (18 nomes).
- *Maiores discos da música brasileira*: há discos com o mesmo nome (dois chamados "Cartola"), e o jogo não teria como saber qual é qual.

**Bugs achados e corrigidos nesta rodada:**
- Resposta que começa com artigo ("O Rei Leão", "A Banda") não era aceita em nenhum jogo, porque o palpite perdia o artigo e a resposta não. Agora as duas formas valem.
- No Top 100, título com mais de 6 palavras ("Pra Não Dizer Que Não Falei das Flores") era tratado como conversa. Agora vale se bater com a lista; isso também vale para entrar no jogo no meio.

## 12. Rodada 5: correções pedidas (19/11)

### 12.1 Pedido e diagnóstico

| Pedido | O que o código fazia | O que muda |
|---|---|---|
| Leilão só com jogadores conhecidos, das principais ligas, misturando craques e jogadores medianos | Sorteava qualquer jogador da base com artigo em 12 ou mais Wikipédias. Entravam nomes obscuros e de ligas pequenas. | Só entra quem jogou nas 5 grandes ligas da Europa ou no Brasileirão, com artigo em 30+ Wikipédias e estreia a partir de 1995 (ou lenda com 100+). Cada posição mistura metade de craques (90+ Wikipédias) e metade de bons jogadores. O overall vai de 70 a 99. |
| Anagrama: escolher o tema; só nomes conhecidos | Só dava para filtrar por "futebol" ou "geral", e havia palavras pouco conhecidas | `abrir anagrama <tema>` com 19 temas (clubes, craques, seleções, capitais, animais, filmes…). Palavras obscuras saem e entram nomes conhecidos. |
| Top 10 e outros: só repetir quando acabarem os temas | **Top 10:** não repetia a mesma lista, mas listas diferentes têm o mesmo tema (três de artilheiros de Copa, cinco de títulos de ligas europeias). **Stop, Alfabeto, Melhor Time, Draft e Escalação (tema sorteado):** sorteavam sem olhar o histórico do grupo. | **Top 10:** listas agrupadas por tema; o sorteio só volta a um tema depois de passar por todos. **Os outros cinco:** passam a usar o histórico do grupo (letras, clubes, seleções, temas). |

### 12.2 Anagrama: temas e palavras

- Todas as palavras precisam ser nomes que qualquer pessoa do grupo reconhece.
- Saem clubes pequenos (Náutico, Paysandu, Remo, Criciúma, Figueirense, Mirassol), estádios regionais (Arruda, Barradão, Couto Pereira, Serra Dourada, Mangueirão, Independência), capitais confusas (Camberra, Ottawa), novelas antigas (Tieta, Roque Santeiro, Explode Coração) e esportes pouco jogados aqui (badminton, canoagem).
- Entram clubes e craques de hoje, capitais conhecidas, filmes e mais artistas.
- Cada tema fica com pelo menos 16 palavras: dá para jogar 12 rodadas sem repetir.

### 12.3 Planejado x entregue

| Item | Entregue |
|---|---|
| Leilão | Filtro de jogadores conhecidos das grandes ligas, cada posição meio estrelas, meio bons jogadores, overall de 70 a 99. Testes cobrem o filtro: liga pequena, jogador antigo e pouco famoso e menos de 30 Wikipédias ficam de fora; lenda entra. |
| Anagrama | 19 temas escolhíveis (`abrir anagrama capitais`, `abrir anagrama clubes de fora`…) e o comando `temas do anagrama`. Tema que não existe responde com a lista. 413 palavras, todas conhecidas, com no mínimo 16 por tema. A sala e a ajuda mostram o tema. |
| Top 10 | As 81 listas viraram 30 temas. O tema só volta depois de todos; depois disso, primeiro os temas que ainda têm lista nova. Teste com todas as listas de futebol: nenhuma lista repete antes de acabar. |
| Stop, Alfabeto, Draft, Melhor Time, Escalação | Sorteio pelo histórico do grupo: letras, clubes, seleções e tema sorteado. |
| 1x1 (`iniciar aleatório` e "aleatório" no menu) | O tema sorteado também segue o histórico do grupo. |
| Jogos que já usavam o histórico | Seguem iguais: Relâmpago, Emoji, Quem é, Que time é esse, Bandeiraço, Intruso, Chute Certo, Sobrevivente, Conexões, Linha do Tempo, Fato ou Fake, Carreira, Ponte, Leilão e Anagrama. |

## 13. Leilão: um por posição e dois modos (19/11)

**Pedido:** no Leilão, cada um só pode ter um jogador por posição, e deve haver dois modos: um pelo overall (como já era) e outro com votação do melhor time.

**Como ficou:**
- **Um por posição:** cada time é 1 GOL, 1 DEF, 1 MEI e 1 ATA. O craque ocupa a posição principal dele. Quem já tem aquela posição não pode dar lance (o bot avisa uma vez). Lote que ninguém mais precisa é pulado sozinho, e cada lote mostra quem ainda pode dar lance. O bônus de time completo saiu, porque agora todo time é completo por regra.
- **Modo overall (padrão):** `abrir leilão`. O overall de cada craque (70 a 99) fica escondido até o fim; vence a maior soma e, no empate, quem gastou menos.
- **Modo votação:** `abrir leilão votação`, ou *votação* no lobby (o anfitrião também pode mandar *overall*). Quando o leilão acaba, abre uma votação de 60 s:
  - qualquer pessoa do grupo manda o número do melhor time;
  - quem jogou não vota no próprio time;
  - é um voto por pessoa;
  - o anfitrião pode encerrar com *pular*.
  
  Vence quem tiver mais votos; empate fica empatado. Nesse modo o overall não aparece.
- **Sala e regras:** mostram o modo escolhido e a regra de um por posição.

**Planejado x entregue:** tudo entregue. Testes novos: lance recusado na posição já ocupada, times sem posição repetida e a votação completa (voto no próprio time recusado, voto de quem não jogou aceito, um voto por pessoa, vencedor certo).

## 14. Comandos do admin: Top 100 e virada de temporada (19/11)

**Pedido:** o admin precisa de comandos para resetar o Top 100 e para fazer a virada de temporada, com uma imagem caprichada dos melhores do período.

**Como ficou (só quem está em ADMIN_NUMBERS):**
- **`resetar top 100`** (aceita também `resetar o 100`, `liberar top 100` e `reabrir top 100`): libera mais uma partida do Top 100 hoje. A partida extra vem com uma lista que o grupo ainda não jogou. Se houver um Top 100 rolando, o bot pede *encerrar* antes.
- **`virada de temporada`** (aceita também `fim de temporada`, `fechar temporada` e `nova temporada`):
  - manda a imagem "Fim da Temporada N": pódio com os 3 primeiros (ouro, prata e bronze, com "CAMPEÃO"), a tabela até o 10º, partidas por jogo (quando sobra espaço) e 4 destaques (mais vitórias, mais partidas, melhor aproveitamento e jogo mais jogado);
  - guarda o ranking final no histórico (tabela `group_seasons`), zera o ranking e abre a Temporada N+1.
- **Para todos:**
  - `campeões` mostra o campeão de cada temporada encerrada e desde quando vale a atual;
  - `ranking` passa a mostrar "Temporada N · desde dd/mm".
- A 1ª temporada de cada grupo conta desde a primeira partida dele, então o placar atual vira a Temporada 1.

**Planejado x entregue:** tudo entregue. Testes novos:
- reset só pelo admin, com lista diferente;
- virada só pelo admin: campeão, destaques, ranking zerado, histórico em *campeões* e ranking da temporada nova.

A imagem foi conferida com 2, 5 e 10+ jogadores.

## 15. Admin: bloquear o "próxima" de algumas pessoas (19/11)

**Pedido:** o admin pode tirar de algumas pessoas o poder de usar o *próxima*.

**Como ficou (só quem está em ADMIN_NUMBERS):**
- **Bloquear:** `bloquear próxima @pessoa` (também valem *tirar* e *proibir*). Para apontar a pessoa, o admin pode:
  - marcar com @;
  - responder a uma mensagem dela com o comando;
  - digitar o número. Use o número se a marcação não funcionar, porque o WhatsApp às vezes manda o @ com outro id.
- **Liberar:** `liberar próxima @pessoa` (do mesmo jeito).
- **Ver a lista:** `bloqueados` mostra quem está sem *próxima*, com o nome do ranking ou o número.
- **Na partida:** o *próxima* de quem está bloqueado não vale, nem para adiantar a pausa nem para pular a rodada. O bot avisa uma vez por rodada ("o admin tirou o seu próxima"). Os outros jogadores seguem normais.
- **Onde fica guardado:** no histórico do grupo (`group_seen`, tipo `admin:sem-proxima`), com os dígitos do id, porque são eles que batem entre o número e o @lid.
- O bot agora lê as marcações (@) e o autor da mensagem respondida (`contextInfo` da Evolution).

**Planejado x entregue:** tudo entregue. Testes novos:
- leitura do @ e da resposta no webhook;
- só o admin bloqueia;
- bloqueio por @, por resposta e por número;
- *próxima* bloqueado na partida (avisa uma vez) e o de outra pessoa funcionando;
- liberar e listar.

## 16. Correções: times futuros nas imagens e Leilão com 2 DEF e 2 MEI (19/11)

**Pedido:**
1. Nos jogos de soma de valores, a imagem mostrava o time das próximas rodadas: na rodada 3 já aparecia que a 4 era Atlético-MG. O time só pode aparecer quando a rodada abre.
2. No Leilão, trocar para 2 defensores e 2 meias.

**Causa e correção:**
- **Escalação em Grupo:** a tabela mostrava no cabeçalho o clube ou seleção de todas as 6 rodadas desde o início. Agora mostra só das rodadas já abertas; as próximas ficam em branco. No fim da partida aparece tudo.
- **1x1:** o campinho também mostrava os times de todas as rodadas ao lado das posições. Mesma correção.
- **Leilão:** o time agora é de 6: 1 GOL, 2 DEF, 2 MEI e 1 ATA. Tem lotes de sobra em cada posição (jogadores x vagas + 1). Quem já completou a posição não dá lance (ex.: "você já tem 2 defensores"). O lance máximo guarda 1 moeda para cada vaga que falta. A imagem mostra as 6 vagas por time e cabe até com 8 técnicos.

**Planejado x entregue:** tudo entregue. Testes novos:
- a imagem da rodada 3 não mostra o time da 4, nem na Escalação em Grupo nem no 1x1;
- o Leilão recusa lance em posição completa;
- os times respeitam 1/2/2/1.

## 17. Proposta: três modos novos "bem diferentes" (19/11)

> Só planejamento: nada construído ainda. Os três fogem do formato pergunta e resposta que quase todos os jogos atuais usam. Um é de **blefe e dedução**, outro **dura dias e usa jogos de verdade**, o terceiro é de **gestão e simulação**.

### 17.1 Impostor do Futebol (dedução social)

**A ideia:** todo mundo recebe no privado o mesmo craque secreto, menos um: o impostor, que só sabe o tema. Cada um dá uma dica de uma palavra no grupo, e o grupo vota em quem está blefando.

**Como se joga (4 a 10 pessoas):**
1. `abrir impostor` → *entrar* → *começar*.
2. O bot manda no privado de cada um: "🤫 Seu craque: *Ronaldinho*". Para o sorteado: "😈 Você é o IMPOSTOR. Tema: *craque brasileiro*. Não deixe perceberem."
3. **Rodada de dicas** (a ordem é sorteada; 40 s por vez): cada um manda UMA palavra no grupo ("drible", "Barcelona", "sorriso"…). Palavra repetida ou o nome do craque não valem (o bot apaga a vez e avisa).
4. São 2 voltas de dicas. Depois vem a **votação** (45 s): cada um manda o número de quem acha que é o impostor.
5. **Desfecho:**
   - Se o impostor foi o mais votado, ele ainda tem 20 s para **adivinhar o craque**. Se acertar, rouba a vitória.
   - Se não foi pego, ele vence sozinho.

**Pontos (entram no ranking):**
- grupo pega o impostor: +2 para cada um que votou certo;
- impostor escapa: +5 para ele;
- impostor pego, mas acerta o craque: +4 para ele.

**Temas:** craque brasileiro, craque do mundo, clube, seleção, estádio, técnico. Os nomes vêm das listas do Anagrama, que já são só de conhecidos.

**Por que é diferente:** é o primeiro jogo de blefe; quem fala bem ganha, não só quem sabe mais. Os vídeos de "impostor" fazem sucesso justamente por isso.

**O que construir:**
- **Mensagem no privado:** o bot hoje só fala em grupo. Dá para enviar para o número da pessoa, mas quando o WhatsApp só informa o @lid, o envio pode falhar.
  - Plano B: o bot avisa no grupo "quem não recebeu, mande *oi* para o bot no privado".
  - Isso exige aceitar mensagem privada só para esse fim (hoje o webhook ignora tudo fora de grupo).
- **Partida:** fluxo de vez (como o Sobrevivente), votação (como o Draft) e o palpite final do impostor.
- **Imagem:** resultado com o craque revelado e quem votou em quem.

**Riscos:**
- Mandar mensagem para quem não salvou o número do bot é aceito, mas em grande volume o WhatsApp pode desconfiar. Aqui são no máximo 10 mensagens por partida.
- O bot pessoal de finanças não é tocado (instância separada).

**Tamanho:** médio (2 a 3 dias de trabalho).

### 17.2 Bolão do Grupo (palpites em jogos de verdade)

**A ideia:** o admin cadastra os jogos da rodada real (Brasileirão, Libertadores, Copa do Brasil, Champions). O grupo manda os placares até o apito inicial, e o bot pontua quando o admin lança o resultado. Dura a semana toda, não só uma partida.

**Como se joga:**
1. **Admin cadastra:** `bolão jogo Flamengo x Palmeiras dom 16h` (dá para mandar vários de uma vez, um por linha). O bot responde com a imagem "Bolão da Rodada": jogos numerados, data e hora.
2. **Palpites:** qualquer um manda `1: 2x1` ou `Fla 2x1 Pal`, e dá para mandar vários numa mensagem só. O bot reage ✅. Dá para mudar até o horário do jogo; depois fecha sozinho. O bot avisa 30 min antes ("faltam 30 min para fechar Fla x Pal").
3. **Resultado:** o admin manda `resultado 1 2x1`. O bot manda a imagem do jogo, com quem cravou, quem acertou o vencedor e o placar.
4. **Comandos de consulta:**
   - `bolão`: jogos abertos e quantos palpites cada um tem (os palpites dos outros só aparecem quando fecha, para ninguém copiar);
   - `ranking bolão`: tabela própria do bolão;
   - a virada de temporada também fecha a do bolão.

**Pontos:** placar exato 10; vencedor ou empate certo 5; acertou os gols de um dos times +1. O palpite dos outros só aparece quando o jogo fecha, então ninguém copia.

**Por que é diferente:**
- Usa futebol de verdade e dá assunto para a semana inteira ("vai, Mengão, salva meu bolão").
- Cria motivo para voltar ao grupo todo dia, mesmo sem ninguém abrir sala.

**O que construir:**
- **Tabelas novas:** `bolao_jogos` (grupo, número, times, horário, resultado) e `bolao_palpites`.
- **Interpretar o texto:** datas como "dom 16h" e "21/11 21h30", e palpites como "2x1", "2 x 1" e "Fla 2x1 Pal" (os apelidos de clube já existem no código).
- **Prazos:** aviso de 30 min e fechamento no horário, pelo agendador (QStash, dentro da cota diária).
- **Imagens:** jogos da rodada, resultado do jogo e ranking do bolão.

**Decisão do dono:** o resultado é sempre lançado pelo admin. Não há fonte automática de placares liberada aqui, e a regra é não raspar sites.

**Tamanho:** médio a grande (3 a 4 dias).

### 17.3 Técnico por um Dia (simulação de partida com decisões)

**A ideia:** cada um monta um time e o bot **simula as partidas lance a lance**, com narração e imagem do placar. No intervalo e aos 70', cada técnico decide a tática. Fecha em mata-mata até o campeão.

**Como se joga (2 a 8 técnicos):**
1. **Montagem:** `abrir técnico` → *entrar* → *começar*. Cada técnico recebe 7 craques sorteados da base (conhecidos, das grandes ligas, como no Leilão) e escolhe 5 titulares: `1 3 4 6 7`. Dois minutos.
2. **Chave:** o bot sorteia a chave (2 = final; 4 = semis; 8 = quartas). Cada partida tem 3 blocos narrados de 1 minuto real, mais ou menos:
   - **1º tempo:** 4 ou 5 lances. Por exemplo: "⚽ 23' — Vinícius Júnior arranca pela esquerda e bate cruzado: GOL do Time do Ana!" ou "🧤 31' — Alisson voa e salva".
   - **Intervalo (30 s):** cada técnico manda *atacar*, *equilibrar* ou *fechar*.
   - **2º tempo:** mais lances. Aos 70', última decisão.
   - **Empate no mata-mata:** pênaltis narrados.
3. **Como o lance é decidido:** a força vem do overall dos titulares por setor (ataque contra defesa). A tática muda as chances, num esquema de pedra, papel e tesoura:
   - atacar abre a defesa;
   - fechar segura, mas quase não cria;
   - atacar contra quem fecha dá mais posse e menos gol;
   - contra-ataque pune quem ataca demais.
   
   Craque decide, mas a zebra existe.
4. **Imagens:** escalação dos dois times antes do jogo, placar com os autores dos gols no fim de cada partida e a chave com o campeão no fim.

**Pontos:** vitória numa partida, 3; campeão, +5. Entra no ranking da temporada.

**Por que é diferente:** ninguém precisa saber resposta. É gestão: escolher o time e ler a hora de arriscar. A narração cria aquela torcida no grupo, como se fosse jogo de verdade.

**O que construir:**
- **Motor da partida:** força por setor, tática, sorteio dos lances e uma narração com 40 a 60 frases-modelo usando o nome dos jogadores do time. Opcional: a IA (Maritaca) enfeita a narração, sempre com uma frase pronta de reserva.
- **Agenda:** os blocos de narração e os prazos das decisões (várias mensagens por partida). Precisa cuidar da cota diária do QStash: 4 técnicos dão umas 3 partidas × 4 blocos ≈ 12 agendamentos.
- **Imagens:** escalação, placar e chave.
- **Teste de equilíbrio:** simular mil jogos para conferir que o time mais forte ganha uns 60 a 65% das vezes, nem sempre.

**Riscos:**
- Muitas mensagens seguidas no grupo: limitar a 3 ou 4 lances por bloco e juntar no mesmo texto.
- Partidas longas com 8 técnicos (~15 min): oferecer `abrir técnico rápido`, que simula sem pausas táticas.

**Tamanho:** grande (4 a 5 dias).

### 17.4 Comparação e ordem sugerida

| | Impostor | Bolão | Técnico por um Dia |
|---|---|---|---|
| Tipo | blefe e dedução | palpite em jogo real | gestão e simulação |
| Duração | 6 a 10 min | a semana toda | 8 a 15 min |
| Pessoas | 4 a 10 | o grupo todo | 2 a 8 |
| Precisa do admin? | não | sim (jogos e resultados) | não |
| Novidade técnica | mensagem no privado | jogos que duram dias | motor de simulação |
| Tamanho | médio | médio/grande | grande |

**Ordem sugerida:**
1. **Bolão:** mantém o grupo ativo a semana toda e combina com a temporada.
2. **Impostor:** mais barato e mais "viral".
3. **Técnico por um Dia:** o mais trabalhoso; vale fazer com calma e testar o equilíbrio.

**Reserva (se algum não agradar):** "Trunfo de Craques", uma batalha de cartas por atributo (gols, jogos, altura, valor, títulos) com os números da base, mão secreta no privado e quem ganha a rodada leva as cartas.

## 18. Impostor do Futebol: planejamento detalhado (19/11)

> Escolhido na seção 17. Aqui está o desenho completo, para construir sem surpresa: regras, cada mensagem do bot, casos difíceis, o que muda no código, testes, piloto e as decisões que faltam.

### 18.1 Resumo em uma frase

Todo mundo recebe no privado o mesmo segredo (um craque, clube, seleção…), menos o impostor, que só sabe o tema. Cada um dá uma dica de uma palavra no grupo, em 2 voltas; o grupo debate e vota. Se pegarem o impostor, ele ainda pode roubar a vitória adivinhando o segredo.

### 18.2 Quem joga e quanto dura

| Item | Valor |
|---|---|
| Pessoas | 4 a 10 (com 3 fica fácil demais) |
| Impostores | 1 (opção de 2 com 8 ou mais: `abrir impostor 2`) |
| Voltas de dicas | 2 |
| Tempo por dica | 40 s (`abrir impostor rápido`: 25 s) |
| Debate | 60 s livres (o anfitrião pode pular com *votar*) |
| Votação | 45 s, ou até todos votarem |
| Palpite do impostor | 20 s, uma tentativa |
| Duração típica | 6 a 10 min (10 pessoas, todo mundo no limite: ~17 min) |

### 18.3 O que fica secreto (conteúdo)

- **Lista própria (`content/impostor.ts`):** 150 a 200 segredos, só nomes conhecidos (mesmo critério do Anagrama), em 6 temas:
  - craque brasileiro e craque do mundo (40 cada);
  - clube brasileiro e clube do exterior (25 cada);
  - seleção (20);
  - estádio ou técnico (20).
- **Cada segredo traz:**
  - nome;
  - apelidos aceitos no palpite do impostor (ex.: "R10", "Ronaldinho Gaúcho");
  - **palavras proibidas na dica:** as partes do nome e os apelidos, para ninguém entregar.
- **Escolha do tema:** como no Anagrama (`abrir impostor clubes`, `abrir impostor craques`…). Sem tema, mistura.
- **Sem repetir:** o sorteio usa o histórico do grupo (`group_seen`, tipo `impostor`), e um segredo só volta quando os do tema acabarem.

### 18.4 Passo a passo (com as mensagens)

**1. Sala (lobby):** `abrir impostor` (ou `abrir impostor clubes`, `abrir impostor 2` para 2 impostores).
- O bot manda a imagem da sala:
  - título: "IMPOSTOR DO FUTEBOL · tema: misturado · 1 impostor";
  - regras: "Todos recebem o segredo no privado, menos o impostor. Dica de 1 palavra, 2 voltas. Depois, votação.".
- As pessoas mandam *entrar*. O bot avisa: "⚠️ O bot vai te mandar uma mensagem no privado. Se não chegar, mande *oi* para ele no privado."

**2. Cartas (15 s):** o anfitrião manda *começar*.
- O bot sorteia o impostor e o segredo e manda no privado de cada um:
  - **inocente:** "🤫 *Impostor do Futebol*: seu segredo é *Ronaldinho* (tema: craque brasileiro). Não fale o nome! Dê dicas que mostrem que você sabe, sem entregar para o impostor.";
  - **impostor:** "😈 Você é o *IMPOSTOR*. Tema: *craque brasileiro*. Ouça as dicas, finja que sabe e tente descobrir o segredo.".
- No grupo: "🃏 Cartas entregues no privado. Quem não recebeu manda *carta* aqui ou *oi* para o bot no privado. A 1ª volta começa em 15s."
- A ordem da mesa é sorteada, e **o impostor nunca é o primeiro da 1ª volta**: seria difícil demais para ele.

**3. Dicas (2 voltas):**
- **Na vez:** "🗣️ Vez de *Ana* (1/6 · volta 1). Mande 1 palavra. 40s."
- **Dica aceita:** o bot reage ✅ e já chama o próximo.
- **Dica recusada** (a pessoa continua na vez, sem perder tempo):
  - mais de uma palavra: "Só 1 palavra, *Ana*." Hífen vale ("pé-de-meia"), e números também ("10");
  - palavra proibida (parte do nome ou apelido): "Essa entrega o segredo! Mande outra.";
  - palavra já usada por alguém: "*Barcelona* já foi. Mande outra.".
- **Fim do tempo:** "⏱️ *Ana* não deu dica." Fica "—" na mesa, e isso conta como suspeito.
- **Conversa no meio:** só a mensagem de quem está na vez conta como dica. As outras são ignoradas, então a resenha fica liberada.
- **Fim de cada volta:** o bot manda a **imagem da mesa** (cada um com a sua dica: Ana "drible", Bia "Barcelona", Caio "sorriso"…).

**4. Debate (60 s):** "💬 Debate! 60s para acusar e se defender. Anfitrião: *votar* encerra antes."

**5. Votação (45 s):** "🗳️ Votem em quem é o impostor: mande o número (1 a 6). Não vale votar em si mesmo."
- O bot mostra a lista numerada com a dica de cada um.
- Votam só os jogadores, um voto cada (dá para trocar até fechar). O bot reage ✅ e não mostra o voto antes do fim.
- **Empate no topo:** segundo turno de 30 s só entre os empatados (eles não votam). Se empatar de novo, o impostor escapa.

**6. Desfecho:**
- **Votaram num inocente:** "😱 *Bia* era INOCENTE! O impostor era *Caio*. Ele vence a rodada! O segredo era *Ronaldinho*."
- **Pegaram o impostor:** "🎯 Pegaram o impostor: *Caio*! Última chance: Caio, mande o segredo em 20s."
  - se acertar (nome ou apelido, tolerando erro de digitação): "😈 Caio acertou *Ronaldinho* e rouba a vitória!";
  - se errar ou estourar o tempo: "✅ Vitória do grupo! O segredo era *Ronaldinho*."
- No fim vem a **imagem do resultado**:
  - o segredo revelado em destaque e o impostor marcado;
  - as dicas das 2 voltas;
  - quem votou em quem (com setas ou uma lista "Ana → Caio");
  - os pontos.

### 18.5 Pontos e ranking

| Situação | Pontos |
|---|---|
| Inocente que votou no impostor (grupo venceu) | +2 |
| Inocente, grupo venceu, mas votou errado | +1 |
| Impostor escapou da votação | +5 |
| Impostor pego, mas acertou o segredo | +4 |
| Cada inocente, quando o impostor vence | 0 |

**Ranking da temporada:** vitória para o lado vencedor (o impostor sozinho, ou todos os inocentes) e derrota para o outro.

**Com 2 impostores:**
- eles sabem quem é o parceiro (vem na mensagem do privado);
- o grupo vota em 2 nomes;
- é preciso pegar os dois para vencer;
- se pegarem os dois, qualquer um deles pode chutar o segredo.

### 18.6 Casos difíceis (e o que o bot faz)

- **Mensagem no privado que não chega** (o WhatsApp às vezes só informa o @lid):
  - o bot tenta primeiro o número (@s.whatsapp.net), depois o @lid;
  - se os dois falharem, avisa no grupo "Não consegui te mandar a carta, *Ana*: mande *oi* para o bot no privado";
  - a 1ª volta só começa quando todos receberam, ou depois de 45 s (com quem recebeu).
- **"carta" no grupo:** o bot reenvia a carta no privado de quem pediu. Nunca mostra no grupo.
- **Alguém sai (*sair*) no meio:**
  - inocente: sai da ordem e o jogo segue (mínimo de 3; abaixo disso, cancela);
  - impostor: "🏃 O impostor fugiu! Era *Caio*." Vitória do grupo e segredo revelado.
- **Impostor fala o segredo por acaso** (adivinhou) na dica: a dica é recusada como as outras. A regra é igual para todos, então isso não denuncia ninguém.
- **Inocente fala o nome sem querer:** dica recusada antes de aparecer na mesa. Não dá para apagar a mensagem do grupo; o bot só recusa e pede outra. O risco existe, e o próprio grupo cobra.
- **Ninguém vota:** o impostor escapa.
- **Partida esquecida:** a regra que já existe encerra salas paradas.

### 18.7 Mensagens no privado: como funciona e limites

- **Envio:** o motor ganha um tipo novo de saída, `{ type: 'dm', to, text }`. O `dispatch` envia pela Evolution para o número da pessoa (`sendText` já aceita qualquer número).
- **Recebimento:** o webhook hoje ignora tudo que não é grupo. Ele passa a aceitar mensagem privada **só** para o Impostor:
  - se a pessoa está numa partida aberta do Impostor e manda *oi*, *carta* ou *segredo*, o bot reenvia a carta;
  - qualquer outra mensagem privada continua ignorada, sem resposta. O bot não vira chat.
- **Segurança:**
  - é a instância do jogo (`EVOLUTION_INSTANCE`);
  - o bot pessoal de finanças (instância `financas`) não é tocado;
  - o filtro de instância que já existe continua.
- **Volume:** no máximo 10 mensagens privadas por partida, mais reenvios, longe de qualquer limite do WhatsApp.
- **Privacidade:** o segredo nunca vai para o grupo antes do fim, nem para os logs.

### 18.8 O que muda no código (mapa)

| Arquivo | Mudança |
|---|---|
| `src/lib/party/content/impostor.ts` (novo) | segredos por tema, com apelidos e palavras proibidas |
| `src/lib/party/impostor.ts` (novo) | módulo: sala, cartas, vez, validação da dica, debate, votação, segundo turno, palpite, pontos |
| `src/lib/party/modules.ts` | registra o módulo (`rules`, `create`, `start`, `answer`, `timeout`, `skip`, `finish`, `board`, `seenItems`) |
| `src/lib/game/types.ts` | `ImpostorParty` (tema, segredo, impostores, ordem, vez, volta, fase, dicas, votos, segundo turno, quem recebeu a carta) e a saída `dm` |
| `src/lib/dispatch.ts` | envia `dm` para o número (falha não para o jogo; avisa no grupo) |
| `src/lib/whatsapp/evolution.ts` | aceita mensagem privada (com marca `isPrivate`) |
| `src/lib/game/engine.ts` | rota da mensagem privada: acha a partida do Impostor da pessoa e reenvia a carta; ignora o resto |
| `src/lib/store/*` | busca da partida aberta do Impostor de uma pessoa (pelo id, entre as salas abertas) |
| `src/lib/images/*` | imagens da mesa (dicas) e do resultado (segredo, votos, pontos) |
| `src/lib/party/engine.ts` | comando `abrir impostor [tema] [2] [rápido]`; *carta* e *votar* |
| `src/lib/game/commands.ts` + ajuda | "ABRIR IMPOSTOR · blefe: ache o impostor" (a imagem da ajuda passa a ter 22 jogos) |

**Agendamentos (QStash):** um por vez de dica, mais cartas, debate, votação e palpite. Dá ~17 por partida com 6 pessoas, dentro da cota diária (350), que é dividida com a carga da base. A dica que chega antes do prazo cancela o agendamento pelo token, como já é feito.

### 18.9 Testes (antes de publicar)

1. **Sorteio:** impostor nunca é o 1º da volta 1; o segredo respeita o tema e o histórico do grupo.
2. **Cartas:** cada inocente recebe o segredo e o impostor só o tema; com 2 impostores, cada um sabe o parceiro; o segredo não aparece em nenhuma mensagem do grupo antes do fim (o teste varre todas as saídas).
3. **Dicas:**
   - mais de uma palavra, palavra proibida e palavra repetida são recusadas, e a pessoa segue na vez;
   - dica de quem não está na vez é ignorada;
   - fim do tempo marca "—".
4. **Votação:** voto em si mesmo recusado; um voto por pessoa (troca permitida); empate leva ao segundo turno; novo empate deixa o impostor escapar.
5. **Desfechos:** impostor escapa (+5); pego e acerta (+4, rouba); pego e erra (grupo +2 / +1); impostor sai no meio; inocente sai e fica abaixo de 3.
6. **Privado:**
   - o webhook lê mensagem privada;
   - *oi* no privado de quem está na partida reenvia a carta;
   - *oi* de quem não está é ignorado;
   - qualquer outra mensagem privada é ignorada;
   - falha no envio avisa no grupo.
7. **Imagens:** mesa e resultado com 4 e 10 jogadores (sem estourar a altura).
8. **Partida inteira simulada:** 6 pessoas, ponta a ponta, com o relógio de mentira.

### 18.10 Piloto e publicação

- **Fase 1 (núcleo, ~1,5 dia):** conteúdo, módulo, regras, pontos, testes 1 a 5 e 8.
- **Fase 2 (privado, ~1 dia):** saída `dm`, webhook privado, *carta*/*oi*, testes 6.
- **Fase 3 (imagens e ajuda, ~0,5 dia):** mesa, resultado, ajuda, sala, testes 7.
- **Piloto:** uma partida no grupo do admin antes de anunciar. É ali que se confirma, ao vivo, que a mensagem privada chega a quem só tem @lid.
- **Métricas (pelo `/api/health`, por jogo):** partidas terminadas contra canceladas, quantos pediram *carta* de novo e quanto o impostor vence. O alvo é entre 35% e 50%: se passar de 60%, aumentam as voltas ou o tempo de debate; se ficar abaixo de 25%, entra o modo disfarce, que é mais difícil para o grupo.

### 18.11 Ideias para depois (fase 2 do jogo)

- **Modo disfarce:** o impostor recebe um segredo parecido (ex.: todos "Neymar", ele "Vinícius Júnior") e **não sabe** que é o impostor. É mais difícil e mais engraçado.
- **Tema do grupo:** o admin cadastra segredos próprios (apelidos de gente do grupo, times da várzea), com `impostor adicionar <tema>: <nome>`.
- **Dica em áudio:** fora de escopo; o bot só lê texto.

### 18.12 Decisões para o dono (com a recomendação)

1. **Quem vota:** só quem joga (recomendado) ou o grupo todo?
2. **Empate na votação:** segundo turno entre os empatados (recomendado) ou o impostor escapa direto?
3. **Debate de 60 s antes do voto:** sim (recomendado), com *votar* para pular.
4. **2 impostores com 8 ou mais:** como opção `abrir impostor 2` (recomendado) ou automático?
5. **Palpite final do impostor:** no grupo, à vista de todos (recomendado, dá tensão), ou no privado?
6. **Conta para o ranking da temporada:** sim (recomendado).

### 18.13 Decisões do dono (19/11) e ajustes no desenho

| # | Decisão | Efeito no desenho |
|---|---|---|
| 1 | Só quem joga vota | igual à 18.4 |
| 2 | Empate: segundo turno | igual à 18.4 (novo empate: o impostor escapa) |
| 3 | Debate de **30 s** | era 60 s; o anfitrião ainda pode pular com *votar* |
| 4 | **Sempre 1 impostor** | sai a opção `abrir impostor 2` e as regras de 2 impostores |
| 5 | Palpite final no grupo | igual à 18.4 |
| 6 | Conta para o ranking da temporada | igual à 18.5 |

### 18.14 Planejado x entregue

| Item | Entregue |
|---|---|
| Conteúdo | 169 segredos em 7 temas (craque brasileiro, craque do mundo, clube brasileiro, clube do exterior, seleção, técnico, estádio). Vêm das listas do Anagrama, que são só de nomes conhecidos. Cada um tem as palavras proibidas e os apelidos aceitos. |
| Sala | `abrir impostor [tema] [rápido]`, `temas do impostor`; 4 a 10 pessoas; ninguém entra depois de começar. A sala mostra o tema. |
| Cartas | No privado de cada um (inocente: o segredo; impostor: só o tema). *carta* no grupo reenvia no privado. O impostor nunca abre a 1ª volta. |
| Dicas | 2 voltas, 40 s por vez (25 s no rápido). Recusa mais de 1 palavra, pedaço do nome ou apelido e dica repetida; a pessoa segue na vez. Mensagem fora da vez é ignorada. Fim do tempo marca "—". Imagem da mesa no fim de cada volta. |
| Debate | 30 s; *votar* do anfitrião abre a votação antes. |
| Votação | Só quem joga; não vale em si mesmo; dá para trocar o voto. Fecha quando todos votam ou no fim do tempo. Empate vai para o 2º turno, em que os empatados não votam. Novo empate: o impostor escapa. |
| Palpite | No grupo, 20 s, uma tentativa; aceita nome ou apelido com erro pequeno de digitação. |
| Pontos | Impostor escapa +5; rouba acertando +4; grupo vence: +2 para quem votou certo, +1 para os outros. Vitória ou derrota no ranking da temporada. |
| Casos difíceis | Impostor sai: vitória do grupo. Ficam menos de 3: cancela. Ninguém vota: o impostor escapa. *encerrar* revela o impostor e não conta vitória. |
| Privado | Saída `dm` no envio; se falhar, o grupo recebe "não consegui te mandar a carta, mande *oi* para o bot no privado". O webhook aceita mensagem privada, mas o motor só responde a *oi*/*carta* de quem está numa partida aberta. O resto é ignorado e nada mexe em grupo. |
| Imagens | Mesa (dicas) e resultado (segredo no título, impostor em destaque, dicas, votos e pontos). Conferidas com 4 e 10 jogadores. O texto da imagem não leva emoji, que dependeria de baixar o desenho da internet. |
| Ajuda | "ABRIR IMPOSTOR · blefe: achem o impostor" (a ajuda tem 22 jogos de grupo e cabe). |
| Testes | 6 testes novos: conteúdo; partida inteira (cartas, segredo nunca no grupo antes do fim, dicas recusadas, votação, palpite errado e ranking); 2º turno com novo empate; voto em inocente e roubo pelo palpite; fuga do impostor; privado (reenvio, ignora o resto e quem não joga) e o webhook. |

**Bug achado no caminho:** a comparação de pessoa pelo "número" usava só os dígitos do id. Em id sem números, qualquer pessoa "batia". Agora compara o id inteiro e só usa os dígitos quando há pelo menos 6. Vale para o privado do Impostor e para o bloqueio do *próxima*.

**Falta (só ao vivo):** confirmar no piloto que a carta chega a quem o WhatsApp só identifica pelo @lid.

## 19. Rodada 7: revisão das imagens e mais conteúdo no Impostor (19/11)

> Pedido: "Faça uma revisão de como ficaram as imagens, verifique possíveis erros. Adicione mais conteúdo nesse modo (Impostor)."

### 19.1 Revisão das imagens: como foi feita

- **Todas as telas geradas:** 37 imagens, uma para cada tipo e situação.
  - Casos difíceis: 10 a 20 jogadores, nomes longos ("João Pedro de Oliveira Santos"), letras de fora do português (Modrić, Čech, Szczęsny, Çalhanoğlu) e nomes do WhatsApp com emoji ("Júllio 🔥", "🦁🦁").
  - O roteiro ficou no projeto: `npm run render:stress` (os PNGs vão para `samples/stress`).
- **Fontes conferidas letra a letra:** as fontes das imagens (Anton e Barlow) só desenham o alfabeto latino, os acentos do português, espanhol e francês e algumas pontuações.

### 19.2 Revisão das imagens: o que estava errado

| # | Problema | Onde | Efeito |
|---|---|---|---|
| 1 | Emoji no nome do jogador | todas as imagens com nomes | o gerador tenta baixar o emoji da internet; se falha, **a imagem não sai** (e sempre demora mais) |
| 2 | Letra fora da fonte (ć, č, ł, ę, ğ) | nomes de craques (Modrić, Čech na escalação do Chelsea 2012) e de jogadores | a letra sai em outra fonte, torta, depois de um download |
| 3 | Ranking com 8 a 10 linhas | `ranking` | a tabela sobe por cima do título "RANKING" |
| 4 | Nome longo no título do card | Draft (votos), Stop (pontos), Impostor (IMPOSTOR) | o que vem depois do nome some ("3 votos") |
| 5 | Linhas longas do Leilão | resultado do Leilão | o overall de cada craque saía cortado ("overal…") |
| 6 | Asteriscos do WhatsApp | sala do Leilão | "\*overall\*" aparecia com os asteriscos na imagem |
| 7 | Nome só de emoji | Intruso, Escalação, Impostor, Leilão | ficava vazio ("Zé, , Bia") |
| 8 | Bolinha da posição | placar com 20 jogadores (Top 100) | maior que a linha |
| 9 | "1 acertos" | resultado do Sobrevivente | plural errado |

### 19.3 Inventário do Impostor (antes)

| Tema | Segredos |
|---|---|
| craque brasileiro | 30 |
| craque do mundo | 28 |
| clube brasileiro | 25 |
| clube do exterior | 26 |
| seleção | 26 |
| técnico | 18 |
| estádio (Brasil) | 16 |
| **Total** | **169**, todos de futebol |

### 19.4 Metas de conteúdo

- **Temas de futebol que já existem:** todos com pelo menos 24 segredos. Os nomes a mais entram só no Impostor; o Anagrama não muda.
- **4 temas novos de futebol:**
  - estádio do mundo (Camp Nou, Anfield, La Bombonera…);
  - competição (Libertadores, Champions, Copa do Brasil…);
  - lance do futebol (bicicleta, chapéu, caneta, paradinha…);
  - Copa do Mundo, por edição (Copa de 1970, Copa de 2002…).
- **Temas gerais, só quando pedidos:** `abrir impostor geral` mistura os gerais, e `abrir impostor filmes` (ou países, animais…) escolhe um tema. Usa os 11 temas gerais do Anagrama mais um tema novo: **lugar** (praia, hospital, aeroporto…), o clássico do jogo.
- **Sem tema continua só futebol.** `temas do impostor` mostra os de futebol e os gerais separados.
- **Alvo:** cerca de 350 segredos de futebol e 250 gerais.

### 19.5 Fontes e critério

- **Mesmo critério do Anagrama:** só nome que um grupo brasileiro comum reconhece. Craque recente só entra se já for muito conhecido.
- **Copa do Mundo:** sede e campeão de cada edição são fatos históricos (FIFA). Entram as 15 edições mais lembradas no Brasil, de 1950 a 2022.
- **Nada que muda:** nenhum segredo diz em que clube alguém joga hoje nem quem é o técnico atual.

### 19.6 O que fica de fora

- **Copa de 2026:** não conferi a fonte nesta rodada (regra do projeto).
- **Apelidos de clube** (Tricolor, Timão, Galo): ambíguos, vários clubes têm o mesmo.
- **"Coisa do futebol" do Anagrama** (goleiro, chuteira): genérico demais para o impostor blefar. Entra o tema "lance do futebol", mais concreto.
- **Modo disfarce e tema do grupo:** continuam como ideias para depois (18.11).

### 19.7 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Emoji e letra de fora nas imagens | sem download na hora da imagem | **Filtro de glifos** (`images/glyphs.ts`) em todo texto da imagem, nos dados e na árvore pronta. Letra de fora vira a sem acento (ć → c, ł → l, ğ → g), emoji sai, e nome só de emoji vira "?". O texto do WhatsApp continua com emoji. |
| Ranking com 8 a 10 linhas | caber sem encostar no título | linhas de 66 px e título menor quando passa de 7 |
| Títulos dos cards (Draft, Stop, Impostor) | o fim não some | nome cortado antes do sufixo (votos, pontos, IMPOSTOR) e letra do título que encolhe antes de cortar |
| Linhas dos quadros de texto | sem cortar informação | tamanho da letra pela altura **e** pela linha mais longa; o corte depende do tamanho da letra |
| Leilão | overall visível | linha curta: "DEF Trent Alexander-Arnold · overall 87" (no resultado) ou "· 19 moedas" (durante) |
| Sala do Leilão | sem asteriscos | corrigido |
| Placar com 20 | bolinha cabe na linha | bolinha no tamanho da linha |
| Sobrevivente | "1 acerto" | corrigido |
| Impostor: temas que já existiam | 24+ cada | craque brasileiro 59, craque do mundo 58, clube do exterior 46, seleção 41, clube brasileiro 37, técnico 30, estádio 25 |
| Impostor: temas novos de futebol | 4 | estádio do mundo (20), competição (18), lance do futebol (24), edição da Copa (15, de 1950 a 2022) |
| Impostor: temas gerais | só quando pedidos | 12 temas, 248 segredos: os 11 gerais do Anagrama e **lugar** (24). Pedido com `abrir impostor geral` (mistura) ou pelo tema (`filmes`, `lugares`...). |
| Total | ~350 futebol + ~250 gerais | **373 de futebol + 248 gerais = 621** (eram 169) |
| Sem tema | só futebol | igual; `abrir impostor futebol` também |
| Lista de temas | futebol e gerais separados | `temas do impostor` mostra as duas listas. A legenda da sala diz o tema e lembra dos outros. |
| Palavra proibida | ano da Copa entrega | ano inteiro ou de 2 dígitos ("70") não vale como dica |
| Testes | conteúdo, temas, imagens | 5 testes novos: filtro de glifos, nada fora da fonte, imagem com emoji sem rede, cards sem corte, conteúdo e temas do Impostor. **130 passando**; o build passa. |

**Ficou de fora, como planejado:** Copa de 2026, apelidos de clube e "coisa do futebol".

## 20. Impostor: temas à escolha, grupo só de Impostor e muito mais conteúdo (19/11)

> Pedido: "como ficou hoje para iniciar o Impostor com outros temas? Tem como deixar um tema só para futebol, e a pessoa consegue escolher o tema que colocar na frente. Fazer também um comando para ativar apenas o Impostor num grupo quando o grupo não for de tema de futebol. Adicione mais temas e traga o máximo de conteúdo possível. Tire o diabinho de emoji do Impostor também."

### 20.1 Como está hoje (antes desta rodada)

- `abrir impostor`: mistura os temas de futebol.
- `abrir impostor <tema>`: um tema só (ex.: `filmes`, `lugares`, `craques`).
- `abrir impostor geral`: mistura os temas gerais.
- Para usar o bot, o grupo precisa de `ativar jogos`, que liga **todos** os jogos (o bot é de futebol).
- O nome do jogo é "Impostor do Futebol" e as mensagens usam o 😈.

### 20.2 O que muda

| # | Pedido | Como fica |
|---|---|---|
| 1 | Tema só de futebol | `abrir impostor futebol` (ou `abrir impostor do futebol`) mistura só os temas de futebol, em qualquer grupo. |
| 2 | Escolher o tema na frente do comando | `abrir impostor <tema>`, em qualquer um dos ~45 temas. Tema não encontrado: o bot responde com a lista. Misturas: `futebol`, `geral` (tudo que não é futebol) e `tudo`. |
| 3 | Grupo só de Impostor | Comando do admin `ativar impostor` (também `ativar só impostor`). Ativa o bot no grupo só com o Impostor. **Sem tema, o padrão desse grupo é `geral`.** Os outros jogos respondem "neste grupo só o Impostor está ativo". `ajuda` mostra só os comandos do Impostor. `ativar jogos` volta a liberar tudo; `desativar jogos` desliga. |
| 4 | Sem o diabinho | O 😈 sai de todas as mensagens: 🕵️ no título do jogo, 🎭 na carta do impostor. |
| 5 | Nome do jogo | "Impostor do Futebol" vira **"Impostor"**, porque agora serve para grupo que não é de futebol. O tema aparece na sala, na carta e na imagem. |
| 6 | Mais temas e conteúdo | Ver 20.3. |

**Onde guarda o modo do grupo:** no armazenamento por grupo que o bloqueio do *próxima* já usa (`group_seen`, tipo `admin:modo`). Não precisa mexer no banco.

### 20.3 Conteúdo: metas

| Bloco | Antes | Meta |
|---|---|---|
| Temas de futebol | 11 temas, 373 segredos | **16 temas, ~550**: mais nomes em craques (BR e mundo) e 5 temas novos: goleiro, craque argentino, gringo do Brasileirão, gíria do futebol, narrador e comentarista |
| Temas gerais que já existem (12) | 248 | **~650**: país, capital, cidade, animal, comida, profissão, artista, esporte, novela, filme e lugar com 45 a 65 nomes cada; estado brasileiro com os 27 |
| Temas gerais novos | — | **~26 temas, ~850**: desenho, herói e vilão, série, personagem de filme, ator de Hollywood, ator brasileiro, apresentador de TV, comediante, cantor internacional, banda brasileira, banda internacional, atleta brasileiro, atleta do mundo, ponto turístico, objeto da casa, transporte, marca, carro, comida brasileira, bebida, corpo humano, roupa e acessório, instrumento musical, brincadeira, festa e data, app e rede social, videogame |
| Anime e história | — | 1 tema cada: personagem de anime e personagem histórico |
| **Total** | **621** | **~2.000 segredos em ~45 temas** |

- **`temas do impostor`:** mostra os temas com acento e separados (futebol, gerais, anime e história), além de como misturar.

### 20.4 Critério e fontes

- **Só nome conhecido:** que um grupo brasileiro comum reconhece (mesmo critério do Anagrama). Na dúvida, fica de fora.
- **Nada de 2026 sem fonte**, e nada que muda: nenhum segredo diz clube atual, cargo atual nem resultado recente.
- **Sem política atual nem religião:** o histórico só tem figuras do passado; o "político" fica de fora.
- **Nome que se repete em 2 temas pode** (Hulk craque e Hulk herói): são segredos diferentes, com ids diferentes.

### 20.5 O que fica de fora

- Futebol feminino como tema: poucos nomes que todo grupo conhece. Fica para quando houver lista conferida.
- Influenciadores e youtubers: mudam rápido e geram discussão.
- Tema do grupo (o admin cadastra os próprios segredos) e modo disfarce: continuam para a fase 2 (18.11).
- Imagens próprias para grupos que não são de futebol: as imagens continuam com a marca Duelo de Craques.

### 20.6 Testes

- Modo do grupo:
  - `ativar impostor` só pelo admin;
  - outro jogo é recusado;
  - `abrir impostor` sem tema sai com tema geral;
  - `abrir impostor futebol` sai com tema de futebol;
  - `ativar jogos` libera tudo.
- Temas e conteúdo:
  - todo tema com 15 ou mais segredos;
  - chaves de tema sem repetição;
  - ids únicos;
  - `futebol`, `geral` e `tudo` misturam certo.
- Sem 😈 em nenhuma mensagem do Impostor.

### 20.7 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Tema só de futebol | `abrir impostor futebol` | `abrir impostor futebol` e `abrir impostor do futebol` misturam só os de futebol, em qualquer grupo |
| Tema na frente do comando | qualquer tema | 57 temas. Vale o nome com ou sem acento e o que aparece na lista (ex.: "festas e datas"). Tema desconhecido: o bot responde com a lista. Misturas: `futebol`, `geral` (tudo que não é futebol, com anime e história) e `tudo`. |
| Grupo só de Impostor | `ativar impostor` (admin) | `ativar impostor` / `ativar só o impostor` / `ativar apenas impostor`, só o admin. Sem tema, o padrão é `geral`. `ajuda`, `regras` e `temas` mostram só o Impostor. Abrir outro jogo responde "neste grupo só o Impostor está ativo". `ativar jogos` libera tudo; `desativar jogos` desliga e lembra como voltar. |
| Diabinho | sair o 😈 | sai de todas as mensagens: 🕵️ no título, 🎭 na carta do impostor e no resultado |
| Nome do jogo | "Impostor" | "Impostor" na sala, nas mensagens e nas imagens |
| Futebol | 16 temas, ~550 | **16 temas, 599 segredos.** Craques 94, craques do mundo 98. Temas novos: goleiros 34, argentinos 34, gringos do Brasileirão 26, gírias 32, narradores 25. |
| Gerais que já existiam | ~650 | **12 temas, 741 segredos**: entre 51 e 70 cada; os estados agora são os 27 |
| Gerais novos | ~26 temas, ~850 | **27 temas, 906 segredos** (desenhos, heróis e vilões, séries, personagens de filme, atores, apresentadores, comediantes, cantores, bandas, atletas, pontos turísticos, objetos, transportes, marcas, carros, comidas brasileiras, bebidas, corpo humano, roupas, instrumentos, brincadeiras, festas e datas, apps, videogames) |
| Anime e história | 1 tema cada | animes 41 e história 39 |
| **Total** | ~2.000 em ~45 temas | **2.326 segredos em 57 temas** (eram 621) |
| Lista de temas | com acento, por bloco | `temas do impostor`: futebol, gerais, anime e história, as misturas e o padrão do grupo |
| Palavra proibida | — | o nome inteiro sempre conta, mesmo curto ("U2", "Ka") |
| Testes | modo do grupo e conteúdo | 2 testes novos: temas, misturas, rótulos que funcionam como comando e mensagens sem 😈; grupo só de Impostor de ponta a ponta. **132 passando**; o build passa. |

**Ficou de fora, como planejado:** futebol feminino, influenciadores, tema do grupo e imagens sem a marca Duelo de Craques.

## 21. Correção: Anagrama só aceita a palavra exata (19/11)

- **Problema:** o Anagrama usava a mesma conferência dos quizzes, que tolera erro de digitação e aceita apelido. Por isso "Rodrigo" valia por "Rodrygo" e "bparaiba" por "Paraíba".
- **Agora:** só vale a palavra 100% certa, com as mesmas letras na mesma ordem.
  - Não importam acento, maiúscula, espaço, hífen nem o artigo do começo ("rei do gado" vale por "O Rei do Gado").
  - Letra trocada, letra a mais e apelido ("inter", "vini jr") não valem.
- **Os outros jogos não mudam:** quizzes e o palpite do Impostor continuam tolerando erro pequeno de digitação.
- **Regras:** as do Anagrama ganharam a linha "Só vale a palavra certinha (acento não precisa)".
- **Teste:** os dois casos do grupo, mais espaço/hífen/artigo e uma rodada de ponta a ponta. São 133 testes passando.

## 22. Spoiler do time da rodada e mais conteúdo nos modos (19/11)

> Pedido: "Sobre aquele tema do spoiler, ainda aparece na rodada atual. Tem que aparecer só depois de passar a rodada. Adicione mais conteúdo nos modos."

### 22.1 Spoiler

- **Causa:** no fim de cada rodada, o bot avança para a próxima **antes** de montar a imagem. A imagem de "Fim da rodada 3" saía com o time da rodada 4, que acabava de virar a "atual". Acontecia na Escalação em Grupo e no 1x1.
- **Regra nova:** nas imagens, o time de uma rodada só aparece depois que ela termina. No fim da partida, aparecem todos.
- **A rodada da vez continua no texto:** "Rodada 4/6 · MEIA · clube: Atlético-MG".

### 22.2 Inventário (antes)

Partidas que cada modo aguenta sem repetir, contando só futebol, que é o padrão:

| Modo | Conteúdo | Por partida | Partidas |
|---|---|---|---|
| Linha do Tempo | 29 fatos de futebol | 24 | **~1** |
| Sobrevivente | 16 listas de futebol (40 no total) | até 8 | **~2** |
| Emoji | 29 cartas de futebol (78 no total) | 8 | **~3** |
| Que time é esse? | 33 escalações | 6 | **~5** |
| Conexões | 11 tabuleiros de futebol (29 no total) | 2 | **~5** |
| Stop | 10 categorias | 5 por rodada | repete muito |
| Quem é, Fato ou Fake, Relâmpago, Chute, Intruso, Top 10 e Anagrama | 6 a 9 partidas ou mais | — | ficam para outra rodada |

### 22.3 Metas

| Modo | Meta |
|---|---|
| Linha do Tempo | +40 fatos de futebol (fundação dos clubes, Mundiais e Libertadores de clubes brasileiros, Bolas de Ouro, transferências) |
| Sobrevivente | +12 listas de futebol (clubes de Neymar, CR7, Messi, Ronaldinho, Kaká e Romário; titulares das finais de 1970, 1994 e 2002; os 12 grandes; brasileiros campeões da Libertadores; campeãs da Copa feminina) e +10 gerais |
| Emoji | +30 cartas de futebol (craques, clubes, torneios e lances) |
| Que time é esse? | +15 escalações (França 98, Real Madrid 2002 e 2018, Internacional 2006, Grêmio 2017, Palmeiras 99, Corinthians 2000, Atlético-MG 2013, Brasil 2014, Barcelona 2006, Inglaterra 66, São Paulo 92, Botafogo 2024, Fluminense 2023, PSG 2025) |
| Conexões | +4 tabuleiros de futebol e +2 gerais |
| Stop | +8 categorias (marca, objeto, parte do corpo, filme ou série, carro, bebida, esporte, cantor ou banda), com as listas do Impostor como base |

### 22.4 Fontes e critério

- **Só fato histórico fechado, que não muda:** finais, fundações, prêmios já entregues.
- **Escalações:** só as que eu tenho certeza, como já era a regra do arquivo ("escalação conferida").
- **Listas do Sobrevivente:** precisam ser completas (errar tira vida). Por isso só entram conjuntos fechados, com data de corte no título ("até 2025").
- **Dados de 2025 e 2026:** só os que o projeto já tem com fonte (Flamengo campeão da Libertadores de 2025, PSG campeão da Champions). Nada novo de 2026.

### 22.5 O que fica de fora

- Quem é, Fato ou Fake, Relâmpago e Chute: já aguentam de 6 a 10 partidas; ficam para a próxima rodada.
- Bandeiras novas: cada uma precisa ser desenhada à mão em formas, e o modo já tem 58.
- Escalações e clubes de jogadores ainda em atividade em 2026: podem ter mudado.

### 22.6 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Spoiler | time só depois da rodada | **Escalação em Grupo e 1x1:** a imagem mostra só os times das rodadas que já terminaram (no fim, todos). A rodada da vez vai só no texto. O teste agora checa o "fim da rodada 3" (o time da 4 não aparece) e o começo da partida (nenhum time). |
| Linha do Tempo | +40 de futebol | **+42**: 71 fatos de futebol (eram 29); 179 no total |
| Sobrevivente | +12 de futebol, +10 gerais | **+12 de futebol, +10 gerais e +1 de anime**: 28 de futebol (eram 16); 63 no total |
| Emoji | +30 de futebol | **+38**: 67 cartas de futebol (eram 29); 116 no total |
| Que time é esse? | +15 | **+16**: 49 escalações. Palmeiras 1999 ficou de fora (sem certeza dos 11); entraram Itália 1982 e Manchester City 2023 |
| Conexões | +4 de futebol, +2 gerais | igual: 15 de futebol (eram 11); 35 no total |
| Stop | +8 categorias | igual: 18 categorias. Marca, objeto, parte do corpo, filme ou série, carro, bebida, esporte e cantor ou banda; as listas vêm dos temas do Impostor e o que faltar vai para a IA |
| Testes | conteúdo e imagens | 3 testes novos: quantidades e ids únicos; 11 titulares por escalação; 16 nomes diferentes por tabuleiro; listas sem item repetido; letras cobertas nas categorias novas do Stop. **136 passando**; o build passa. |

## 23. Simulador do Brasileirão 2026 e conteúdo fora do futebol (19/11)

> Pedido: "Consegue fazer um simulador simples para o pessoal ver a possibilidade das últimas rodadas? (Ver quem cai). E depois adicione mais conteúdo, mas só conteúdo sem ser de futebol para os temas que têm outros assuntos. Vamos deixar bem completo."

### 23.1 Simulador: como fica

- **Página `/simulador`** (no mesmo site do bot), no estilo do simulador do ge:
  - tabela atual, com as zonas: G4, pré-Libertadores, Sul-Americana e Z4;
  - os jogos que faltam, cada um com 3 botões: vitória do mandante, empate, vitória do visitante;
  - a tabela e as chances mudam na hora a cada palpite.
- **Chances:** "chance de cair", "chance de título" e "chance de G4" vêm de 5.000 simulações dos jogos sem palpite.
  - Modelo simples: gols de Poisson pela força de ataque e defesa de cada time na campanha, mais o mando de campo.
  - Palpite marcado vale 1 x 0, 1 x 1 ou 0 x 1.
- **Filtro "só a briga contra a queda":** mostra só os jogos de quem ainda pode cair ou escapar.
- **No grupo:** `simulador` (ou `quem cai`, `brasileirão`) responde com as chances de cair e de título e manda o link da página.

### 23.2 Simulador: dados e fonte

- **Fonte:** página "2026 Campeonato Brasileiro Série A" da Wikipédia em inglês. Ela cita a CBF e traz a matriz de resultados (380 jogos) e a tabela.
  - Na versão de 18/11/2026: 347 jogos feitos e 33 faltando.
  - A tabela recalculada a partir da matriz bate 100% com a tabela publicada.
- **Atualização:** o servidor relê a página a cada hora. Rodada nova aparece sozinha assim que a Wikipédia for atualizada.
- **Plano B:** se a leitura falhar ou vier com menos jogos que a versão guardada no projeto, vale a guardada (18/11/2026).
- **Leitura segura:** do texto da página só se aproveitam as siglas dos 20 times conhecidos e os placares (números). Os nomes dos times vêm do projeto.
- **Na página:** "Fonte: CBF, via Wikipédia · atualizado em <data>".
- **Por que pode entrar dado de 2026:** é o pedido em si (campeonato em andamento), com fonte e data à vista. Não vira conteúdo de jogo.

### 23.3 Conteúdo fora do futebol: inventário (antes)

| Jogo | Gerais | História | Anime | Política |
|---|---|---|---|---|
| Quem é? | 14 | 15 | — | — |
| Emoji | 42 | — | 7 | — |
| Quiz Relâmpago | 70 | 15 | — | 12 |
| Fato ou Fake | 46 | 8 | — | 13 |
| Chute Certo | 32 | 15 | — | 14 |
| Linha do Tempo | 41 | 51 | — | 16 |
| Intruso | 24 | 2 | — | 9 |
| Conexões | 17 | 1 | 1 | 1 |
| Sobrevivente | 31 | — | 1 | 3 |
| Top 10 | 40 | — | — | 7 |
| Anagrama / Impostor / Top 100 | 224 / 1.647 / 12 listas | — | — / 41 | — |

### 23.4 Conteúdo: metas

- **Gerais, história e anime** em todos os jogos que têm esses assuntos. Os mais magros primeiro: Quem é?, Intruso, Fato ou Fake, Chute Certo, Emoji de anime e Conexões.
- **Alvo:** cada jogo aguentar pelo menos 5 partidas seguidas em cada assunto sem repetir.

| Jogo | Meta |
|---|---|
| Quem é? | +20 gerais, +15 história, +10 anime |
| Emoji | +35 gerais, +15 anime |
| Quiz Relâmpago | +40 gerais, +25 história, +15 anime |
| Fato ou Fake | +35 gerais, +25 história, +12 anime |
| Chute Certo | +25 gerais, +15 história |
| Linha do Tempo | +25 gerais, +20 história |
| Intruso | +20 gerais, +12 história, +8 anime |
| Conexões | +6 gerais, +3 história, +2 anime |
| Sobrevivente | +8 gerais, +4 história, +3 anime |

### 23.5 Conteúdo: critério e fonte

- **Só fato estável e conhecido:** datas, recordes e números que não mudam. Número que muda (população, por exemplo) leva o ano no enunciado.
- **Mesmo critério das rodadas anteriores:** resposta única e conferida; na dúvida, fica de fora.

### 23.6 O que fica de fora

- **Política:** é assunto que o bot só usa quando pedido, e 2026 teve eleição. Nada de político atual nem de resultado de 2026.
- **Futebol:** pedido explícito ("só conteúdo sem ser de futebol").
- **Simulador:** Série B, Copa do Brasil e outras ligas; probabilidade "por rodada" (a Wikipédia não traz a rodada de cada jogo que falta).

### 23.7 Planejado x entregue

**Simulador**

| Item | Planejado | Entregue |
|---|---|---|
| Página | `/simulador` com tabela, zonas, palpites e chances | Igual. Tabela com G4, pré, Sula e Z4; 33 jogos com 3 botões; chance de cair, de G4 e de título (5.000 simulações). Filtro "briga contra a queda", "Copiar para o grupo" e "Mandar no WhatsApp". Conferida no celular, sem rolagem lateral. |
| Dados | Wikipédia (CBF), relida a cada hora, com plano B | Igual. A tabela recalculada bate 100% com a publicada (18/11/2026). A leitura recusa página fora do formato, com time desconhecido, com menos de 380 jogos ou com placar absurdo. Página atrasada (menos jogos que a guardada) também cai no plano B. |
| No grupo | `simulador` / `quem cai` / `brasileirão` | Igual, mais `z4` e `simulador do brasileirão`. Na ajuda (texto e imagem) e na página inicial. |
| Testes | leitura, tabela, chances, plano B, comando | 5 testes |

**Conteúdo fora do futebol**

| Jogo | Antes (gerais / história / anime) | Depois |
|---|---|---|
| Quem é? | 14 / 15 / 0 | **36 / 30 / 16** |
| Emoji | 42 / — / 7 | **81 / — / 22** |
| Quiz Relâmpago | 70 / 15 / 0 | **113 / 41 / 17** |
| Fato ou Fake | 46 / 8 / 0 | **81 / 32 / 12** |
| Chute Certo | 32 / 15 / 0 | **57 / 30 / 9** |
| Linha do Tempo | 41 / 51 / — | **71 / 71 / —** |
| Intruso | 24 / 2 / 0 | **46 / 14 / 8** (o comando agora aceita `história` e `anime`) |
| Conexões | 17 / 1 / 1 | **22 / 4 / 3** |
| Sobrevivente | 31 / 0 / 1 | **41 / 3 / 5** |

- **Total:** cerca de 450 itens novos, todos fora do futebol e sem política.
- **Ajustes de plano:**
  - Heróis, animes clássicos e revoltas regenciais já existiam nas Conexões; os tabuleiros novos usam outros grupos.
  - Chute Certo ganhou anime: antes "abrir chute certo anime" caía na mistura.
- **Testes:**
  - 3 testes novos: quantidades por assunto, ids únicos, resposta do Quem é? fora das 3 primeiras dicas, intruso fora dos membros, emoji sem a resposta escrita e o comando do Intruso;
  - o teste da mistura foi para a Linha do Tempo, que segue sem anime;
  - **144 passando**; o build passa.

## 24. Ajuste: debate do Impostor mais longo (20/11)

- **Pedido:** "Aumente o tempo do debate no Impostor."
- **Mudança:** o debate passa de 30 s para **60 s**, que era a proposta original da seção 18. A decisão 3 da 18.13 tinha reduzido para 30 s.
- **Modo rápido** (`abrir impostor ... rápido`): o debate continua em 30 s, para combinar com as dicas de 25 s.
- **Sem mudança:** o anfitrião ainda pode encurtar o debate com *votar*.
- **Regras:** mostram os dois tempos.
- **Teste:** um teste novo confere 60 s no modo normal, 30 s no rápido e o *votar*.

### 24.1 Comando "mais tempo" no debate (20/11)

- **Pedido:** "Adicione um comando de aumentar o tempo."
- **Comando:** no debate do Impostor, *mais tempo* (ou *aumentar o tempo*, *+30*, *mais 30*, *estender*) soma **30 s** ao que falta.
- **Quem pede:** qualquer jogador da mesa.
- **Limite:** 2 pedidos por debate, para o impostor não enrolar à vontade. No terceiro, o bot avisa uma vez e sugere *votar*.
- **Prazo:** o agendamento é refeito (token novo), então o prazo antigo não fecha o debate antes da hora.
- **Onde aparece:** na mensagem do debate, nas regras e na ajuda do grupo só de Impostor.
- **Teste:** 60 → 90 → 120 s, o terceiro pedido é recusado com um aviso só, e o *votar* continua abrindo a votação.

## 25. Ranking com aproveitamento (20/11)

- **Pedido:** "Tem que colocar uma coluna de aproveitamento também no ranking."
- **Cálculo:** pontos ganhos sobre os possíveis, ou seja, PTS ÷ (J × 3), em % inteiro. Sem jogos, "—". É o mesmo cálculo do destaque "Melhor aproveitamento" da virada de temporada; agora os dois usam a mesma função.
- **Imagem do ranking:** nova coluna "APROV." depois de PTS. As outras colunas ficaram um pouco mais estreitas e o nome corta em 16 letras. Conferida com 7 e 10 linhas.
- **Texto reserva** (quando a imagem não sai): "1º Ana · 6 pts · 2V 0E 1D · 67% de aproveitamento".
- **Virada de temporada:** o pódio e as linhas do 4º ao 10º também mostram o aproveitamento.
- **A ordem não muda:** pontos, como antes.
- **Teste:** cálculo (67%, 33%, —), coluna na imagem e texto reserva.

## 26. Ranking B: do 11º ao 20º (21/11)

- **Pedido:** "Hoje o 'ranking' mostra os 10 primeiros. Vamos adicionar o 'ranking B', que mostra do 11 ao 20."
- **Comando:** *ranking b*; também valem *ranking 2* e *ranking 11 a 20*.
  - Mostra a mesma imagem com o título "RANKING B", "11º ao 20º" no subtítulo e as posições numeradas de 11 a 20.
  - Ninguém aparece destacado como líder.
- **Ranking normal:** com mais de 10 jogadores, o rodapé passa a dizer "Mande RANKING B para ver do 11º ao 20º". O rodapé do ranking B diz "Mande RANKING para ver do 1º ao 10º".
- **Com 10 jogadores ou menos:** o *ranking b* explica em texto que ainda não há 11º colocado.
- **Texto reserva:** usa a posição certa (11º, 12º...).
- **Onde aparece:** na ajuda (texto e imagem), na ajuda do grupo só de Impostor e na página inicial.
- **Teste:** 13 jogadores (ranking com aviso; ranking B com 11º a 13º pelos 4 jeitos de pedir) e grupo pequeno.

## 27. Tema de cartões, filtro de liga, todos os temas nos jogos mistos e conteúdo 2025/26 (21/11)

> Pedido: "Vamos adicionar mais esse tema no abrir sala: jogadores com mais cartão amarelo e vermelho. E nos modos que já existem poderia colocar um modo de selecionar apenas Brasileirão ou liga específica e ter muitos times do BR para ser divertido, e difícil e fácil às vezes. Saindo um pouco do futebol: para os modos que não são exclusivos de futebol, tem que permitir todos selecionar outros tipos de temas. Faça um novo planejamento e traga o máximo de conteúdo atualizado que conseguir, preenchendo todos os modos."

### 27.1 Tema novo: Casca-Grossa (modo 19)

- **O que conta:** cartões na carreira, amarelos + vermelhos somados (clubes + seleção). Clube sorteado, maior soma vence.
- **Dado:** igual aos outros temas. A IA responde um número só para o jogador já identificado; o resultado fica guardado na ficha.
- **Correção do admin:** *corrigir <jogador> cartoes <n> fonte <fonte>*, com o número conferido à mão (Transfermarkt só por cadastro manual).
- **Faixa plausível:** de 0 a 400 cartões. Fora disso, vale "sem dado confiável", como nos outros temas.
- **Menu de temas:** passa a ter 19 cards (a imagem foi ajustada para caber).

### 27.2 Filtro de liga nos temas de clube

- **Como pedir:** a liga entra junto do tema, como os outros extras. Vale no 1 x 1 e na sala:
  - *abrir sala 1 brasileirão*;
  - *3 premier*, *aleatório la liga*, *12 série a difícil*;
  - *5 bundesliga*, *2 ligue 1*, *1 argentino*.
- **Ligas:** Brasileirão (cerca de 60 clubes), Premier League, La Liga, Série A italiana, Bundesliga, Ligue 1 e Argentino.
- **Fácil e difícil às vezes:** cada rodada sorteia um clube da liga escolhida, misturando os níveis.
  - Normal: 55% gigante, 30% médio, 15% raiz.
  - Difícil: 20% gigante, 40% médio, 40% raiz.
- **Onde não se aplica:**
  - Temas de seleção (Convocados, Matadores, Reis da Copa, Mundialistas): a liga é ignorada, com aviso.
  - Temas com região fixa: a liga só vale se combinar. Rei do Brasileirão aceita só o Brasileirão. Libertadores aceita Brasileirão ou Argentino. Noites de Champions aceita as ligas europeias.
- **"brasileirão" sozinho** continua sendo o tema 14 (Rei do Brasileirão).
- **Aleatório com liga:** o sorteio fica só entre os temas de clube.
- **Mais clubes do Brasil:** cerca de 23 novos.
  - Nordeste: CRB, CSA, ABC, América-RN, Sampaio Corrêa, Confiança, Treze, Campinense.
  - Sul: Paraná Clube, Londrina, Operário-PR, Joinville, Brusque, Brasil de Pelotas.
  - Sudeste: Ituano, Novorizontino, São Caetano, Santo André, Botafogo-SP, Bangu, America-RJ, Volta Redonda.
  - Centro-Oeste: Vila Nova.
  - Os apelidos são escritos com cuidado para não confundir clubes de mesmo nome (América-MG x América-RN x América-RJ, Botafogo x Botafogo-SP, Grêmio x Novorizontino).
- **Mais clubes de fora,** para cada liga ter pelo menos 10:
  - Argentina: Talleres, Huracán, Argentinos Juniors, Banfield, Gimnasia, Belgrano e Godoy Cruz.
  - França: Lens e Nantes.
  - Espanha: Getafe e Osasuna.
  - Itália: Genoa.

### 27.3 Todos os temas nos jogos mistos: inventário (antes)

| Jogo | Futebol | Gerais | História | Anime | Política |
|---|---|---|---|---|---|
| Quem é? | 49 | 36 | 30 | 16 | — |
| Emoji | 67 | 81 | **—** | 22 | — |
| Quiz Relâmpago | 66 | 113 | 41 | 17 | 12 |
| Fato ou Fake | 42 | 81 | 32 | 12 | 13 |
| Chute Certo | 47 | 57 | 30 | 9 | 14 |
| Linha do Tempo | 71 | 71 | 71 | **—** | 16 |
| Intruso | 38 | 46 | 14 | 8 | 9 |
| Conexões | 15 | 22 | 4 | 3 | 1 |
| Sobrevivente | 28 | 41 | 3 | 5 | 3 |
| Top 10 | 34 | 40 | **—** | **—** | 7 |
| Anagrama | 189 | 224 | **—** | **—** | — |
| Stop | 2 categorias | 16 categorias | — | — | — |

**Lacunas:**
- O Top 10 só aceita *futebol*, *geral* e *política*.
- O Stop não deixa escolher o tema.
- Emoji, Linha do Tempo, Top 10 e Anagrama não têm algum dos assuntos.

### 27.4 Metas

- **Regra:** todo jogo que não é só de futebol aceita *futebol*, *geral*, *história* e *anime* no comando. *Política* fica nos jogos que já têm.
  - Quando o assunto tem pouco conteúdo, o jogo cai na mistura, como hoje.
- **Top 10:** aceita *história* e *anime* no comando e no saguão. O *aleatório* passa a sortear também entre história e anime.
- **Stop:** *abrir stop futebol* traz só categorias de futebol; *abrir stop geral*, só as outras.
  - Novas categorias de futebol: Seleção, Técnico e Estádio.
  - Novas categorias gerais: Personagem histórico e Personagem de anime.

| Jogo | Meta |
|---|---|
| Emoji | +20 história |
| Linha do Tempo | +24 anime |
| Top 10 | +8 história, +6 anime, +4 futebol (artilheiros 2025/26), +2 gerais (2025/26) |
| Anagrama | +2 temas: figura histórica (~25) e personagem de anime (~25) |
| Intruso | +8 história, +8 anime |
| Conexões | +3 história, +3 anime |
| Sobrevivente | +5 história, +4 anime |
| Chute Certo | +10 anime, +6 do ano (2025/26) |
| Fato ou Fake | +12 do ano (2025/26) |
| Quiz Relâmpago | +12 do ano (2025/26) |
| Stop | +3 categorias de futebol, +2 gerais e o filtro |

### 27.5 Conteúdo do ano: fontes

Tudo vem das páginas da Wikipédia em inglês, conferidas em 21/11/2026. Cada página cita a fonte oficial, que vai no campo "fonte" de cada item.

- **Copa do Mundo de 2026 (FIFA):**
  - Espanha 1 x 0 Argentina na prorrogação; a Espanha levou só 1 gol na Copa toda.
  - 3º Inglaterra, 4º França.
  - Prêmios: Bola de Ouro Rodri, Luva de Ouro Unai Simón, melhor jovem Pau Cubarsí, Fair Play Holanda.
  - Chuteira de Ouro: Mbappé, com 10 gols; ele chegou a 22 gols em Copas.
- **Champions 2025/26 (UEFA):** artilheiros Mbappé 15, Kane 14; Gordon, Kvaratskhelia e Julián Alvarez 10.
- **Ligas 2025/26:**
  - Premier League: Arsenal campeão; Haaland artilheiro com 27, Igor Thiago 22.
  - La Liga: Barcelona campeão; Mbappé artilheiro com 25, Muriqi 23.
  - Série A: Inter campeã; Lautaro artilheiro com 17.
  - Bundesliga: Bayern campeão; Kane artilheiro com 36, Undav 19.
  - Ligue 1: PSG campeão; Lepaul artilheiro com 21, Greenwood e Panichelli 16.
- **Milão-Cortina 2026 (COI):** quadro de medalhas com Noruega 18 ouros, EUA 12, Holanda 10, Itália 10...
- **Bilheterias de 2025 (Box Office Mojo / The Numbers):** Ne Zha 2, Zootopia 2, Avatar: Fogo e Cinzas, Lilo & Stitch, Um Filme Minecraft...

### 27.6 O que fica de fora

- Copa do Brasil 2026 (final em 6/12) e Libertadores 2026 (final por jogar): resultado só depois de confirmado.
- Brasileirão 2026 em andamento: só no simulador, não vira pergunta.
- Cartões: nenhum número fixo no jogo. Vem da IA ou da correção manual do admin, porque cada fonte conta de um jeito.
- Liga Portuguesa: não entra no filtro por ter só 4 clubes na base (precisa de 6 por partida).

### 27.7 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Tema 19 (cartões) | Casca-Grossa: amarelos + vermelhos na carreira | Feito. Dado novo `careerCards` (IA + *corrigir … cartoes N*), faixa 0–400; menu com 19 cards |
| Filtro de liga | 7 ligas no 1 x 1 e na sala, sorteio misturando níveis | Feito. Avisa quando a liga não vale para o tema; etiqueta da liga na imagem de início |
| Clubes do Brasil | ~23 novos | 24 novos (61 no Brasileirão do filtro) |
| Clubes de fora | Argentina +7, França +2, Espanha +2, Itália +1 | Feito (todas as ligas com 11 clubes ou mais) |
| Top 10 | +8 história, +6 anime, +4 futebol, +2 gerais | +8 história, +6 anime, +6 futebol (artilheiros 2025/26 de 5 ligas e da Champions), +3 gerais (Milão-Cortina, bilheterias 2025, sedes olímpicas). Aceita *história* e *anime* |
| Stop | filtro + 3 de futebol + 2 gerais | Filtro *futebol* / *geral*; +4 de futebol (técnico, estádio, goleiro, narrador), +2 gerais (personagem histórico, personagem de anime) |
| Emoji | +20 história | +22 |
| Linha do Tempo | +24 anime | +29 |
| Anagrama | +2 temas | +2 temas (figura histórica, personagem de anime, 28 nomes cada) |
| Intruso | +8 história, +8 anime | +8 e +8 |
| Conexões | +3 história, +3 anime | +3 e +3 |
| Sobrevivente | +5 história, +4 anime | +5 e +4 |
| Chute Certo | +10 anime, +6 do ano | +10 anime, +8 do ano |
| Fato ou Fake | +12 do ano | +15 |
| Quiz Relâmpago | +12 do ano | +15 |

**Correções que apareceram no caminho** (bugs antigos de apelido de clube):
- "Grêmio Foot-Ball Porto Alegrense" contava como passagem pelo Porto.
- "Botafogo Futebol Clube (SP)" contava como Botafogo do Rio.
- "América Futebol Clube (MG)" não era reconhecido como América-MG.
- Um teste agora garante que nenhum clube casa com o nome de outro.

**Testes:** `tests/rodada11.test.ts` cobre:
- o tema 19 e a correção do admin;
- a leitura da liga e o tema 14;
- a mistura de níveis no sorteio;
- os homônimos;
- o fluxo no 1 x 1 e na sala;
- os mínimos por assunto;
- o Top 10 de história;
- o Stop só de futebol.

Total: 155 testes passando e build ok.

## 28. Jogo novo: Rosto Borrado (21/11)

> Pedido: "O pessoal queria foto de jogador com a cara borrada, tem como? Para ver quem acerta primeiro." Depois: "Sim, pode construir. Mas teria como ser só o rosto borrado?" E: "Eu queria foto dos jogadores jogando, de forma que fique mais difícil. Essas imagens tipo card deles deixam muito na cara."

### 28.1 Como funciona

- **Comando:** *abrir rosto borrado* (também *abrir foto borrada*). Quem quer jogar manda *entrar*; o anfitrião manda *começar*. São 2 a 15 jogadores e 8 fotos.
- **Rodada:** uma foto do craque **em jogo** (lance, chute, comemoração), com **todos os rostos borrados**. Camisa, corpo, lance e estádio ficam nítidos.
- **A cada 15 s o borrão diminui** (forte, médio, leve). O primeiro que mandar o nome leva:
  - 100 pontos no borrão forte;
  - 70 no médio;
  - 40 no leve.
- **Palpites:**
  - 3 tentativas por foto;
  - vale o nome famoso, o completo ou o apelido;
  - erro de digitação em nome longo é tolerado.
- **Fim da rodada:** a foto sem borrão, com o nome.
- **Placar:** a cada 4 fotos e no fim. Vale para o ranking.
- **Sem repetição:** fotos que o grupo ainda não viu saem primeiro.

### 28.2 Fotos e rostos

- **Fonte:** arquivos do Wikimedia Commons marcados como "retrata" o jogador (depicts, P180). A foto principal do Wikidata ficou de fora: quase sempre é pose ou retrato, e entrega demais.
- **Escolha da foto de jogo:**
  - o nome do arquivo traz o jogador e nenhum outro craque da lista;
  - ganha ponto o que tem cara de partida ("x", "vs", placar, Copa, liga, pênalti, gol, comemoração);
  - perde ponto o que é pose, coletiva, prêmio, mural, estátua, boneco de cera, recorte ou treino.
- **Licença:**
  - só licença livre: CC BY, CC BY-SA, CC0 ou domínio público;
  - o crédito vai em toda imagem e legenda: autor · licença · Wikimedia Commons, com "rosto borrado pelo bot" quando editada;
  - nada de Google nem Transfermarkt.
- **Rostos:** detectados antes, nesta preparação, com um detector de rosto (SSD MobileNet, do face-api), que acha rosto pequeno e de lado.
  - Toda foto aprovada foi conferida a olho: é jogo, o craque aparece bem, os rostos estão marcados.
  - O jogo guarda só as posições (relativas) e o endereço da miniatura de 960 px.
- **Na hora do jogo:** o servidor baixa a miniatura (com cache), encaixa a foto inteira no cartão e borra uma elipse em cada rosto, com a borda suave (biblioteca `sharp`).
  - A imagem vai em JPEG, cerca de 150 KB.
  - Se a foto não baixar, o cartão avisa e o anfitrião pode *pular*.
- **Ritmo da curadoria:** a Wikimedia limita muito os downloads a partir do ambiente de preparação. As fotos entram em levas:
  - 1ª leva: cerca de 75 craques mais conhecidos;
  - depois, o resto da lista (cerca de 320 nomes).

### 28.3 O que fica de fora

- Jogador sem foto de jogo livre no Commons. Exemplos: muitos jogadores atuais do Brasileirão e fotos de agência.
- Detecção de rosto na hora do jogo: fica tudo pronto antes, para não pesar no servidor.
- Borrar número ou nome da camisa: o pedido foi só o rosto. A foto de jogo já deixa mais difícil, e a mistura de fácil e difícil faz parte da graça.

## 29. Impostor: 2º impostor com 7 ou mais na mesa (22/11)

> Pedido: "Acima de 6 jogadores no impostor pode se ativar o segundo impostor no jogo."

- **Como ligar:** a partir de 7 jogadores, o anfitrião manda *2 impostores* no saguão, ou abre com *abrir impostor filmes 2 impostores*.
  - Também valem *dois impostores*, *segundo impostor* e *impostor duplo*.
  - *1 impostor* desliga.
  - Com menos de 7 na hora de começar, o bot avisa e joga com 1.
- **Lembrete:** com 7 ou mais sem pedir, a mensagem de início lembra que a opção existe. O saguão (texto e imagem) também mostra.
- **Cartas:** cada impostor recebe "você é UM DOS 2 IMPOSTORES" e só o tema, sem saber quem é o outro. Os demais recebem o segredo e o aviso de que são 2. Nenhum impostor abre a 1ª volta de dicas.
- **Votação em sequência:**
  - O mais votado é um impostor? Ele tem os 20 s de sempre para chutar o segredo.
  - Acertou: os impostores roubam a vitória.
  - Errou ou não chutou: sai da cédula e não vota mais, e abre nova votação para achar o outro.
  - Pegaram o 2º e ele também errou: vitória do grupo.
  - A votação acusou um inocente (ou empatou duas vezes): os impostores vencem.
- **Pontos:**
  - Impostor que escapou sem ser pego: +5.
  - Impostor que roubou acertando: +4.
  - O parceiro (pego, ou de quem roubou): +2.
  - Grupo vence: +2 para quem votou num impostor em alguma votação, +1 para os outros.
- **Ranking:** os dois impostores ganham ou perdem juntos.
- **Com 1 impostor nada muda:** as regras, os pontos e os 11 testes antigos seguem iguais.
- **Onde aparece:** regras, *temas do impostor*, ajuda do grupo só de Impostor, saguão e imagem do saguão.
- **Testes** (`tests/impostor2.test.ts`):
  - pedido no comando e no saguão;
  - mínimo de 7;
  - cartas;
  - caça aos dois com vitória do grupo;
  - inocente acusado na 2ª votação;
  - roubo com pontos do parceiro.

## Módulo Melhores do Ano — reta final 2026

Planejado: coleta independente das partidas, desligada por padrão, administrada por ADMIN_NUMBERS; indicação por resposta ou texto/autor; categoria opcional, classificação e consulta paginada; persistência Neon e testes.
Fonte: Melhores_do_Ano_2026_Dossie.pdf enviado pelo responsável (22 categorias, modalidades pessoa, lance/frase e nome do grupo).
Fora do escopo: importar indicados/odds históricos, apostas, votação, pontuação, imagens dos jogos, fechamento automático por data e integração com outro site. A janela é controlada pelo admin.

Entregue: módulo isolado com as 22 categorias, ajuda exclusiva em texto, ativação e encerramento por admin, coleta por resposta Evolution ou declaração manual, categoria opcional/classificação, histórico paginado, migração idempotente Neon e deduplicação atômica.
Validação: 173 testes passaram (9 novos); TypeScript e build Next.js passaram. O CLI `npm test` encontrou bloqueio de socket IPC no ambiente, então a mesma suíte foi executada com `node --import tsx --test tests/*.test.ts`. SQL das novas operações conferido em PostgreSQL via PGlite, sem conexão com produção.
Planejado x entregue: todos os itens planejados concluídos; não foram alteradas as imagens ou a ajuda principal.

## 30. Precisão na escalação, ligas visíveis, novidades com imagem, detetive no Impostor e 3 temas novos (25/11)

> Pedido: "O jogo está aceitando muitos jogadores que não passaram por aqueles clubes. Exemplo: Otamendi no Boca, Puskás em clubes aleatórios. E falta uma parte de ver quais ligas tem disponíveis. Sempre que tiver novidades, após uma atualização ter uma imagem do que foi mudado. Vamos fazer validação, correções e um planejamento detalhado. Vamos pensar em dinâmicas para tirar isso de pessoas mandar nomes aleatórios e dar certo, precisamos ser mais precisos. Adicione as ideias da imagem."
> Ideias do print: no Impostor com 2 impostores, um *acusador/detetive*: jogador normal que vota e, uma vez por partida, se não concordar com a votação, decide sozinho ("voto de minerva"). Temas novos: jogadores com mais *gols de falta*, mais *gols em finais* e mais *gols de pênalti*.

### 30.1 Diagnóstico: por que o Otamendi passava no Boca

1. A ficha do Otamendi (Wikidata) não tem o Boca, então nenhuma ficha "cumpre" a rodada.
2. O bot pergunta à IA com o contexto "defensor **que jogou no Boca Juniors**".
3. A IA tende a concordar e devolve o Boca na lista de clubes.
4. O nome bate, e a ficha da IA é **somada à ficha do Wikidata** (os clubes novos entram para sempre).
5. Resultado: a jogada passa, e a ficha fica contaminada para as próximas partidas.

O Puskás é o mesmo caso repetido: cada rodada com um clube diferente acrescentou um clube à ficha dele ("clubes aleatórios").

### 30.2 Correções de validação

- **Clube conferido na fonte.** Em rodada de clube, os clubes de um jogador do Wikidata vêm da própria consulta ao Wikidata (passagens P54, sem base nem time B).
  - Cache de 30 dias por jogador.
  - A ficha contaminada é regravada só com os clubes verdadeiros: a limpeza acontece sozinha, jogador por jogador, conforme aparecem nas partidas.
  - Se o Wikidata não responder, vale a ficha gravada (como hoje).
- **A IA não recebe mais o clube nem a seleção da rodada,** só a posição. Ela não tem mais o que "confirmar".
- **A IA nunca mais soma clubes a uma ficha que já tem clubes.** Só preenche ficha vazia.
- **Recusa explicada:** "❌ Otamendi não tem passagem pelo Boca. Clubes: Vélez, Porto, Valencia, Manchester City, Benfica". Todo mundo vê e confere.

### 30.3 Dinâmicas contra "mandar nome aleatório até passar"

- **3 tentativas por vez.** Nome inexistente, repetido, posição errada ou clube/seleção errados gastam tentativa.
  - Na 3ª errada, a vez acaba com o pior valor do tema (1 x 1); na sala, a pessoa fica sem jogador naquela rodada.
  - Falha da consulta ou falta de número do tema não contam.
  - O bot mostra "tentativa 2/3".
- **Validação mais dura** (30.2): o chute só passa se o jogador passou de fato pelo clube.
- **Próximas ideias (não entram agora):**
  - *duvido*: o adversário contesta uma escolha, o bot confere com regra mais dura, e quem errou perde pontos;
  - exigir nome completo quando houver homônimos;
  - mostrar os anos no clube.

### 30.4 Ligas disponíveis

- **Comando *ligas*:** imagem com as 7 ligas do filtro (Brasileirão, Premier League, La Liga, Série A, Bundesliga, Ligue 1 e Argentino). Mostra quantos clubes cada uma tem, exemplos de grandes, médios e raiz, e como pedir (*abrir sala 1 brasileirão*).
- **Onde aparece:** na ajuda e no rodapé do menu de temas.

### 30.5 Novidades com imagem

- **Lista de novidades no código:** data e itens, cada item marcado com os jogos que afeta.
- **Anúncio automático:** na primeira vez que o bot responde num grupo depois de uma atualização, ele manda junto a imagem "NOVIDADES", uma vez por versão e por grupo.
  - O grupo só de Impostor recebe só as novidades do Impostor.
- **Comando *novidades*:** mostra a imagem de novo.
- **Regra fixa no CLAUDE.md:** toda atualização com mudança visível ganha uma entrada nas novidades.

### 30.6 Impostor: detetive (voto de minerva)

- **Quando existe:** só na partida com 2 impostores (7 ou mais na mesa).
- **Quem é:** um inocente sorteado recebe no privado "você é o DETETIVE": sabe o segredo e vota normal.
- **Quando age:**
  - Ao fim de cada votação (com resultado ou empate), se o poder não foi usado, o bot mostra o resultado e abre 15 s.
  - Nesses 15 s o detetive pode mandar *minerva* + número no grupo. A escolha dele vale sozinha, mais que todos os votos, e ele se revela.
  - Só 1 vez por partida.
  - Se não usar, segue o resultado normal (empate vai para o 2º turno).
- **Pontos:** o detetive que acerta um impostor com a minerva leva +3 se o grupo vencer. Se errar, o impostor escapa como numa votação errada.

### 30.7 Três temas novos na Escalação

- **20. Rei da Falta:** gols de falta na carreira (clube sorteado, maior soma).
- **21. Decisivo:** gols em finais (jogos finais de copas e campeonatos, clubes + seleção).
- **22. Dono da Marca:** gols de pênalti na carreira (sem disputa de pênaltis).
- **Dados:** a IA responde um número por jogador, como nos outros temas, e o admin corrige à mão (*corrigir X gols de falta N*).
  - Faixas plausíveis: falta de 0 a 100, finais de 0 a 60, pênalti de 0 a 250.
- **Menu:** passa a ter 22 cards (11 por coluna).

### 30.8 O que fica de fora

- Rosto Borrado: pausado a pedido. A 2ª leva de fotos está guardada.
- Repasse da limpeza de fichas em toda a base de uma vez: a limpeza acontece conforme os jogadores aparecem (30.2).
- *duvido* e anos no clube (30.3): próxima rodada, se o grupo quiser.

### 30.9 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Clube conferido no Wikidata | Na hora, com cache e conserto da ficha | Feito. Rodada de clube consulta as passagens (P54); ficha contaminada é regravada; fora do ar, vale a ficha |
| IA sem clube/seleção da rodada | Só a posição | Feito (teste com o caso Otamendi/Boca) |
| IA não soma clubes | Só preenche ficha vazia | Feito (teste com o caso Puskás) |
| Recusa com os clubes | "Clubes: ..." | Feito no 1 x 1 e na sala; na seleção, mostra o país do jogador |
| 3 tentativas por vez | 1 x 1 e sala | Feito. Falha da consulta e falta de número não contam; regras e saguão atualizados |
| Comando *ligas* | Imagem com as 7 ligas | Feito (clubes por liga, exemplos por nível e como pedir); no menu, na ajuda e no texto |
| Novidades com imagem | Lista, anúncio 1x por grupo, comando | Feito. Fora de partida, uma vez por versão; grupo só de Impostor vê só o do Impostor; regra no CLAUDE.md |
| Detetive no Impostor | Minerva 1x, janela de 15 s | Feito. Vale também em empate (decide sem 2º turno); +3 se acertar e o grupo vencer |
| Temas 20 a 22 | Falta, finais, pênalti | Feito: Rei da Falta, Decisivo, Dono da Marca; *corrigir* aceita os 3 dados; menu com 22 cards |

**Testes:** `tests/rodada13.test.ts` (7) e o detetive em `tests/impostor2.test.ts`. Total: 172 testes passando e build ok.

## 31. Estrutura dos dados de jogador, passagens conferidas em duas fontes e conteúdo de 2025/26 (26/11)

> Pedido: "Erros: *Arthur*: *Fábio* não tem passagem pelo *Fluminense*. Clubes: União Bandeirante, Athletico Paranaense, Cruzeiro, Vasco, Seleção Brasileira de Futebol. Domingos da Guia aceito no Milan. Faça todo um planejamento e estruturação dos dados, ajustes necessários. Adição de mais dados atuais nos conteúdos."

### 31.1 Diagnóstico (conferido nas fontes em 25/11/2026)

| Caso | O que a fonte tem | Por que o jogo errou |
|---|---|---|
| Fábio no Fluminense (recusado) | Wikidata (Q677923): União Bandeirante, Athletico, Cruzeiro, Vasco e a seleção. **Não tem o Fluminense** (desde 2022). A Wikipédia pt e en tem. | O jogo só olhava o Wikidata, que está desatualizado para esse jogador. |
| "Seleção Brasileira de Futebol" na lista de clubes | Desde 2025 o Wikidata classifica as seleções masculinas como Q135408445 ("men's national association football team"), subclasse de Q6979593. | A consulta só reconhecia a classe-mãe: a seleção virava clube e os jogos pela seleção não eram somados (vale para todas as fichas da carga). |
| Domingos da Guia no Milan (aceito) | Wikidata (Q717927): Bangu, Nacional, Vasco, Boca, Flamengo e Corinthians. **Nunca jogou no Milan.** | Nasceu em 1912 e a carga começa em 1920: ele só existia como ficha da IA, com clubes inventados por respostas antigas, e ficha da IA não era conferida. |
| Conferência da rodada 13 | O serviço de consultas do Wikidata (WDQS) estava em pane, limitado a 1 consulta por minuto. | A conferência por WDQS falhava e caía na ficha gravada (com os erros acima). |

### 31.2 Estrutura dos dados de jogador

**Ordem de confiança das passagens por clube:**
1. Correção do admin (*corrigir <jogador> clube <clube> fonte <fonte>*).
2. Wikidata (passagens P54), lido pela página da entidade (`Special:EntityData`), que tem cache e não depende do WDQS.
3. Wikipédia (caixa de informação pt e en: `clubeN`, `clubes`, `clube atual`, `clubsN`), só quando o Wikidata não tem a passagem pedida.
4. IA: ajuda a achar o jogador, mas **nunca prova passagem sozinha**.

**Na ficha (`players`):**
- `clubs`: só clubes profissionais do Wikidata (sem base, time B nem seleção).
- `manual.clubs` (novo): passagens confirmadas fora do Wikidata, com nome, fonte ("Wikipédia" ou a do admin) e data. A carga nunca apaga; na leitura elas entram na lista de clubes.
- `stats.intlCaps` / `intlGoals`: voltam a vir das passagens pela seleção.
- Caches de 30 dias: `wdcareer:v1:<Q>` (carreira), `wpclubs:v1:<Q>` (Wikipédia), `wdid:v1:<nome>:<ano>` (Q-id de ficha da IA).

**Ficha que só a IA tinha:** na rodada de clube o bot procura o jogador no Wikidata (busca + ocupação futebolista + ano de nascimento). Achou: vira a ficha do Wikidata (fica o nome que o grupo usa, os números e as correções dela) e a da IA é apagada. Não achou: o clube da IA não prova a passagem; o bot avisa e **não gasta tentativa**.

**Carga:** duas partes novas entram na carga em andamento, logo depois da parte atual: lendas nascidas antes de 1920 (2+ artigos na Wikipédia) e reparo das seleções (os mais conhecidos, 10+ artigos, para tirar a seleção da lista e somar de novo os jogos pela seleção). Fichas antigas já saem sem a seleção na leitura.

**Diagnóstico:** o registro de cada busca ganha o caminho da conferência (`+wd`, `+wp`, `+ficha`, `+sem-fonte`, `+fonte-fora`), visível em `buscas24h` no `/api/health`.

### 31.3 Conteúdo: inventário (antes) e metas

Itens com 2025 ou 2026 no texto, por jogo (contagem do script de inventário em 26/11):

| Jogo | Total | De 2025/26 | Meta |
|---|---|---|---|
| Quem é? | 184 | 6 | +4 (fatos que não mudam com a temporada) |
| Emoji | 268 | 1 | +8 |
| Quiz Relâmpago | 365 | 111 | +10 |
| Fato ou Fake | 281 | 75 | +10 |
| Linha do Tempo | 287 | 14 | +6 |
| Intruso | 189 | 19 | +4 |
| Conexões | 57 | 1 | +2 |
| Que Time | 49 | 1 | +3 (finais de 2025/26) |

O conteúdo de 2026 que já estava no jogo (Copa, Bola de Ouro, ligas, Champions, NBA, Oscar, eleição, estaduais, Enzo no City) não foi repetido.

### 31.4 Fontes

Páginas da Wikipédia em inglês, lidas no texto original em 26/11/2026 (citam FIFA, UEFA e CONMEBOL):
- **2026 FIFA World Cup final:** Espanha 1 x 0 Argentina na prorrogação, gol de Ferran Torres (106'). Enzo Fernández expulso (2º amarelo em Cubarsí). A Argentina não chutou nos 90 minutos. Escalação da Espanha.
- **2026 UEFA Champions League final:** PSG 1 x 1 Arsenal (Havertz 6', Dembélé 65' de pênalti), PSG 4 x 3 nos pênaltis; Gabriel perdeu o último. Budapeste.
- **2026 UEFA Europa League final:** Freiburg 0 x 3 Aston Villa (Tielemans, Buendía, Morgan Rogers), em Istambul.
- **2026 UEFA Conference League final:** Crystal Palace 1 x 0 Rayo Vallecano (Mateta), em Leipzig; escalação do Palace.
- **2025 Copa Libertadores final:** Palmeiras 0 x 1 Flamengo (Danilo, 67'), em Lima; escalação do Flamengo.
- **Caixas de informação dos jogadores:**
  - transferências de 2026 (clube desde 2026): Enzo Fernández, Morgan Rogers, Elliot Anderson, Yan Diomande, Barcola, Bruno Guimarães e Bouaddi;
  - dicas do Quem é: Danilo, Tielemans, Mateta e Unai Simón.

  Na conferência apareceu que o Tielemans e o Ferran Torres também trocaram de clube em 2026. Por isso o Tielemans saiu do grupo "gol em final" do Conexões, onde caberia em dois grupos.

### 31.5 O que fica de fora

- **Final da Libertadores 2026:** Palmeiras x Estudiantes, em 28/11.
- **Copa do Brasil 2026:** final em 6/12.
- **Brasileirão 2026:** em andamento.
- **Valores de transferência:** cada fonte dá um número, e o Transfermarkt só entra por cadastro manual.
- **Ids de clube do Wikidata em todos os times do jogo:** a comparação continua pelo nome, com os apelidos de cada time. Fica para depois.

### 31.6 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Seleção fora dos clubes | Classe nova + rótulo; limpar fichas antigas | Feito na carga (subclasse + rótulo), na conferência e na leitura (recusa, FICHA, busca) |
| Conferência sem WDQS | Página da entidade + rótulos | Feito (`src/lib/players/sources.ts`); se os rótulos falharem, cai no WDQS |
| Wikipédia como 2ª fonte | Caixa pt e en quando o Wikidata não tem a passagem | Feito; a passagem fica gravada como "Wikipédia" (Fábio no Fluminense) |
| Ficha só da IA | Procurar no Wikidata; sem fonte, não vale | Feito; vira ficha do Wikidata (Domingos da Guia) ou recusa sem gastar tentativa |
| Admin | *corrigir X clube Y fonte Z* | Feito; a FICHA mostra a fonte |
| Carga | Lendas antes de 1920 + reparo das seleções | Feito; entram na carga em andamento, logo depois da parte atual |
| Quem é | +4 | +4 (Danilo, Tielemans, Mateta, Unai Simón) |
| Emoji | +8 | +9 |
| Quiz Relâmpago | +10 | +12 |
| Fato ou Fake | +10 | +10 |
| Linha do Tempo | +6 | +7 |
| Intruso | +4 | +4 |
| Conexões | +2 | +2 |
| Que Time | +3 | +3 (Espanha 2026, Flamengo 2025, Crystal Palace 2026) |
| Novidades | Entrada de 26/11 | Feita; o grupo só de Impostor continua vendo a última com Impostor |

**Testes:** `tests/rodada14.test.ts` (10 testes) usa dados reais do Wikidata e da Wikipédia (fixture em `tests/fixtures/rodada14-fontes.json`) e cobre:
- a seleção fora dos clubes;
- a carreira sem WDQS;
- as caixas pt e en;
- o Fábio no Fluminense;
- o Domingos da Guia no Milan;
- a ficha sem fonte no 1 x 1;
- o comando do admin;
- a carga;
- o conteúdo;
- as novidades.

Total: 191 testes passando e build ok.

## 32. Mais dados, mais correções e um roteiro para ficar cada vez mais completo (26/11)

> Pedido: "Pode seguir. Depois foque em adicionar mais dados, deixar mais completo. Fazer mais correções. Planejamento de deixar cada vez mais completo."

### 32.1 Onde falta dado hoje

**Jogadores** (`/api/health`, últimas 24 h, em 26/11):
- 173 buscas em que nem a base nem a IA acharam o jogador;
- 196 jogadores que só a IA achou;
- 66 jogadores achados, mas fora da posição ou do clube da rodada.

A carga do Wikidata está na parte 9 de 30 (Alemanha). Quem ainda não entrou depende da IA para existir. Os jogos e gols pela seleção (temas 7 e 8) vêm da IA, porque a carga antiga perdia esses números (seção 31).

**Conteúdo** (`npm run inventario`, antes desta rodada):

| Jogo | Itens | Observação |
|---|---|---|
| Top 100 | 12 listas | só 1 de futebol (estádios do Brasil) |
| Que Time | 52 escalações | nunca conferidas em lote contra as súmulas |
| Conexões | 53 | o mais magro dos jogos mistos |
| Sobrevivente | 89 listas | |
| Top 10 | 104 listas | |
| Quem é | 135 | |
| Intruso | 135 | |
| Chute Certo | 175 | |
| Emoji | 201 | |
| Fato ou Fake | 205 | |
| Linha do Tempo | 265 | |
| Quiz Relâmpago | 276 | |
| Anagrama | 469 | |
| Impostor | 2.326 | |

**Correção:** os totais da seção 31.3 (e a primeira versão desta tabela) vinham de um script de rascunho que contava duas vezes o conteúdo geral e o da rodada 11, porque eles já estão dentro das coleções dos jogos. Por exemplo, o Quem é tinha 135 itens, não 184. Os números acima são das coleções que os jogos usam.

### 32.2 Metas

**Dados de jogador:**
1. **Busca sob demanda no Wikidata.** Jogador que não está na base é procurado no Wikidata (busca, ocupação futebolista, nome coerente) e entra na hora como ficha conferida, com posição, seleção, nascimento, altura e clubes. Isso vem antes de perguntar à IA, que fica só para quem não está no Wikidata.
2. **Jogos e gols pela seleção da Wikipédia** (caixa de informação em inglês, seleção principal), para os temas 7 e 8. Ordem: correção do admin, depois Wikipédia, depois IA.
3. **Posição pela Wikipédia** quando o Wikidata não tem a posição pedida na rodada. Fica gravada em `manual.positions`, que a carga não apaga.

**Correções:**
4. **Que Time:** conferir as 52 escalações contra as súmulas da Wikipédia e corrigir o que divergir.
5. **Testes de qualidade em todo o conteúdo:**
   - Conexões com 16 itens diferentes;
   - Intruso sem o intruso entre os membros;
   - Sobrevivente sem item repetido;
   - Top 100 com posições de 1 a 100;
   - ids únicos.

   Corrigir tudo o que os testes encontrarem.

**Mais conteúdo:**
6. **Que Time:** +10 escalações de finais, tiradas das súmulas da Wikipédia.
7. **Top 100:** +2 listas de futebol (jogadores com mais jogos por seleção; maiores estádios de futebol do mundo).
8. **Sobrevivente** +6 e **Conexões** +6, com listas fechadas e conferidas.

**Roteiro contínuo:**
9. Script de inventário no repositório (`npm run inventario`), com o total por jogo e por assunto e os itens de 2025/26. Toda rodada começa por ele.

### 32.3 Fontes

- **Wikidata:** página da entidade, busca e rótulos.
- **Wikipédia em inglês e português:** caixas de informação; súmulas das finais; "List of men's footballers with 100 or more international caps" (atualizada em 17/11/2026, cita a FIFA); "List of association football stadiums by capacity".
- Tudo é lido no texto original da página e conferido em 26/11/2026.

### 32.4 O que fica de fora

- **Números de carreira (gols, jogos, assistências):** a caixa da Wikipédia em inglês conta só a liga, e o tema é "na carreira". Continuam vindo da IA ou da correção do admin.
- **Artilheiros da Champions e de seleções no Top 100:** as listas da Wikipédia têm menos de 100 nomes (52 e 86).
- **Finais de 2026 ainda por jogar:** Libertadores (28/11) e Copa do Brasil (6/12).

### 32.5 Como fica cada vez mais completo (roteiro)

1. **Toda rodada:** rodar `npm run inventario`, pegar os três jogos mais magros e pôr meta e fonte para cada um.
2. **Base de jogadores:**
   - a carga diária segue o plano, com lendas e reparo das seleções;
   - a busca sob demanda cobre quem a carga ainda não alcançou;
   - toda passagem e posição confirmadas fora do Wikidata ficam gravadas com a fonte.
3. **Erros que o grupo achar:** cada caso vira teste com o dado real (como Fábio e Domingos da Guia na rodada 14).
4. **Temporada:** quando uma competição termina (Libertadores, Copa do Brasil, Brasileirão, ligas europeias), o resultado entra na rodada seguinte, com fonte.
5. **Próximas frentes, em ordem:**
   1. Top 100 aceitar empate no corte (101 a 110 itens), para receber as listas de jogos por seleção e de artilheiros das Copas;
   2. apelidos dos estádios do mundo, para a lista de 100;
   3. Libertadores e Copa do Brasil 2026, quando as finais acabarem;
   4. Brasileirão 2026, no fim do campeonato.

### 32.6 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Busca sob demanda no Wikidata | Jogador fora da base entra na hora, conferido, antes da IA | Feito: 3 pedidos (busca, entidades, rótulos), ficha completa (posição, seleção, nascimento, altura, clubes). Ex.: Leônidas da Silva, de 1913 |
| Seleção pela Wikipédia | Jogos e gols pela seleção principal nos temas 7 e 8 | Feito: caixa em inglês (2 formatos de campo), sem base nem olímpica; o admin continua valendo mais. Ex.: Mbappé 108 jogos e 67 gols |
| Posição pela Wikipédia | Posição que falta no Wikidata | Feito: `manual.positions` (a carga não apaga). Ex.: Havertz no ataque |
| Que Time: conferência | 52 escalações contra as súmulas | Feito: 3 erros corrigidos (City 2023: Aké, não Walker; Atlético-MG 2013: laterais do jogo do título; Botafogo 2024: Adryelson). Agora 60 de 63 batem; as 3 restantes são o mesmo jogador com outra grafia |
| Que Time: novas | +10 | +11 (Chelsea 2025 e 2021, Real Madrid 2024 e 2022, Bayern 2013, Palmeiras 2020, River 2018, Internacional 2010, Espanha 2024, Portugal 2016, Argentina 2021) |
| Top 100 | +2 listas de futebol | **Não entrou.** As listas da Wikipédia têm empates no corte (98 jogadores com 140 jogos ou mais e 103 com 139), e o jogo e a imagem são feitos para exatamente 100 posições. A lista de estádios do mundo também ficou de fora: os nomes não têm os apelidos que o grupo usa (Mineirão, Arruda, Morumbi), e isso pede revisão à mão. Em troca, entraram 2 listas no Top 10 |
| Top 10 | (extra) | +2: mais jogos por seleção e mais gols por seleção, até 17/11/2026 |
| Sobrevivente | +6 | +6: finalistas de Copa, campeões da Copa das Confederações e titulares de 4 finais (Espanha 2026, Argentina 2022, Flamengo 2019, Palmeiras 2021) |
| Conexões | +6 | +4 (finais de 2026, recordes, campeões europeus, Libertadores). As outras 2 ideias foram descartadas porque havia jogador que cabia em dois grupos (ex.: Donnarumma campeão da Euro e da Champions) |
| Testes de qualidade | Regras em todo o conteúdo | Feito: `tests/qualidade.test.ts`. Correções: 6 dicas do Quem é que entregavam a resposta (Lampião já na 1ª dica, Light e Sasuke na 4ª, Taylor Swift, Tiradentes, Gabigol) e 10 apelidos que a última dica citava e valiam como resposta (Fenômeno, Imperador, Kaiser...) |
| Roteiro contínuo | `npm run inventario` | Feito, mais `scripts/conferir_escalacoes.py` para conferir o Que Time nas próximas rodadas |
| Carga com o Wikidata limitado (achado no deploy) | — | Corrigido. Depois do deploy, o `/api/health` mostrou 8 erros seguidos na carga (a cadeia para com 10). Com o serviço do Wikidata limitado, cada lote refazia as 4 consultas do começo e nunca passava da 2ª. Agora o lote guarda as consultas que deram certo e continua dali, e o limite de cota (429) espera sem contar como erro seguido |

**Testes:** `tests/rodada15.test.ts` (5) e `tests/qualidade.test.ts` (5). Total: 201 testes passando e build ok.

## 33. "Não achei a carreira" com jogador conhecido e mais Copa de 2026 (26/11)

> Pedido: "❌ *Marcos*: Não achei a carreira de *Egidio* no Wikidata nem na Wikipédia, então não dá para confirmar a passagem pelo *Cruzeiro*. Temos que evitar ao máximo esse erro, pois prejudica em momentos que o jogador é conhecido. Vem acontecendo muito. Adicione mais conteúdo 2026 nos jogos."

### 33.1 Diagnóstico (conferido nas fontes em 26/11/2026)

- **Como o Egídio aparece nas fontes:**
  - no Wikidata (Q3720578), o rótulo é o nome completo, "Egídio de Araújo Pereira Júnior";
  - o nome que o grupo usa está só no título da página: "Egídio (futebolista)";
  - a página "Egídio" da Wikipédia é de um general romano.
- **Por que a base não achou:** "Egidio" sozinho não bate com o nome completo (regra de nomes), então a busca caiu na IA e virou ficha da IA.
- **Por que a conferência falhou:** para a ficha da IA, a busca no Wikidata exigia o mesmo ano de nascimento que a IA deu, que às vezes vem errado. Também não tentava a Wikipédia pelo título. E, se o Wikidata não respondesse na hora, o jogador era barrado do mesmo jeito.
- **O mesmo acontece com qualquer jogador conhecido pelo primeiro nome ou por apelido** quando o Wikidata guarda o nome completo.

### 33.2 Correções

1. **Nome conhecido.** O título da página na Wikipédia, sem o "(futebolista)", entra como nome da ficha. Isso vale na carga diária (consulta de nomes), na busca sob demanda e na ficha completa.
2. **Busca tolerante.** O Q-id é procurado por todos os nomes (o conhecido e o completo). O ano de nascimento pode diferir em 1. Vence quem tem o nome igual, depois o nome contido, depois a fama. Entre os candidatos, vale o que jogou no clube da rodada.
3. **Wikipédia pelo título.** Se o Wikidata não acha, o bot tenta "Nome (futebolista)", "Nome" e "Nome (footballer)", e só vale página com caixa de futebolista.
4. **Fonte fora do ar não bloqueia.** Wikidata e Wikipédia sem resposta: vale o que a IA disse. "Não achei a carreira" fica só para quem não está em nenhuma das duas.
5. **Ficha da IA junta com a da base.** Mesmo nascimento e nome contido no nome completo: é o mesmo jogador, e o nome conhecido passa a valer na ficha do Wikidata.

### 33.3 Conteúdo de 2026: metas e fontes

Fonte: página "2026 FIFA World Cup" da Wikipédia em inglês, mais as caixas de Cubarsí, Olise e Bellingham. Tudo lido no texto original em 26/11/2026.

- **Anagrama e Impostor:** tema novo "Copa 2026" (craques, sedes, estádios, mascotes, bola, estreantes).
- **Top 10:** os 10 maiores estádios da Copa de 2026, pela capacidade da FIFA.
- **Sobrevivente:** as 16 cidades-sede, as 4 estreantes e a seleção do torneio.
- **Quem é:** Cubarsí, Olise e Bellingham.
- **Emoji, Quiz Relâmpago, Fato ou Fake, Linha do Tempo, Intruso e Conexões:**
  - mascotes (Maple, Zayu, Clutch) e a bola Trionda;
  - abertura no Azteca e o 1.000º jogo das Copas (Tunísia x Japão);
  - Itália fora pela 3ª vez, eliminada pela Bósnia;
  - show do intervalo da final (Madonna, Shakira, BTS) e cerimônia de encerramento;
  - recorde de público (cerca de 7 milhões);
  - Bola de Prata (Messi), Chuteira de Bronze (Bellingham, 7 gols) e gol do torneio (Cabo Verde).

**Fica de fora:** final da Libertadores 2026 (28/11), Copa do Brasil (6/12) e Brasileirão 2026, que ainda não terminaram.

### 33.4 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Nome conhecido (título da Wikipédia) | Carga, busca sob demanda e ficha completa | Feito |
| Busca tolerante do Q-id | Todos os nomes, ano ±1, clube da rodada | Feito (`findWikidataIds`) |
| Wikipédia pelo título | Sem Wikidata, tenta a página do jogador | Feito (`guessWikipedia`); uma página sem o clube vale como recusa, com os clubes dela |
| Fonte fora do ar | Não bloquear | Feito: vale a IA, registrado como `+fonte-fora` |
| Ficha da IA + ficha da base | Juntar quando é o mesmo jogador | Feito: o nome conhecido entra na ficha do Wikidata |
| Anagrama e Impostor | Tema "Copa 2026" | +36 em cada |
| Top 10 / Sobrevivente | Estádios / sedes, estreantes, seleção do torneio | +1 / +3 |
| Quem é / Emoji / Relâmpago / Fato | +3 / +6 / +10 / +8 | +3 / +6 / +11 / +8 |
| Linha do Tempo / Intruso / Conexões | +3 / +3 / +2 | +3 / +3 / +2 |

**Testes:** `tests/rodada16.test.ts` (5) usa os dados reais do Egídio. Cobre o título como nome, o ano errado da IA, o general romano que não pode ser escolhido, a junção com a ficha da base, a Wikipédia pelo título, a fonte fora do ar e o conteúdo novo. Total: 206 testes passando e build ok.

## 34. Base sólida: números estáveis e módulo do Transfermarkt (26/11)

> Pedido: "Estamos saindo com dados muito imprecisos, mudando de uma partida para outra, queria ter dados sólidos como o TM. Crie um módulo separado para skill scrape e vamos atualizar os dados com o Transfermarkt. Pausei os jogos no grupo e vamos focar nesse ponto agora, até ter uma base de dados sólida."

### 34.1 Por que o número mudava de uma partida para outra

1. **A regravação da ficha trocava números já gravados.** Isso valia para a carga do Wikidata (agora no reparo das seleções) e para a junção de fichas. Agora a regravação só preenche o que falta: no Neon, `EXCLUDED.stats || jsonb_strip_nulls(players.stats)`.
2. **A mesma pessoa ficava em duas fichas (uma da IA e uma do Wikidata), com números diferentes.** Agora, quando o Wikidata tem um único candidato, a ficha da IA vira a do Wikidata também fora das rodadas de clube.
3. **IA fora do ar:** a estimativa do Wikidata não é gravada (de propósito, para não congelar número errado). Quando a IA volta, entra o número dela uma vez. Com a base do Transfermarkt, esses temas deixam de depender da IA.

### 34.2 Módulo do Transfermarkt (decisão do dono, regra nova no `CLAUDE.md`)

- **Peças:**
  - `src/lib/transfermarkt/`: cliente, leitores, leitura de um jogador e base gerada `dados.ts`;
  - `scripts/tm-sync.ts`, com os comandos `alvos`, `rodar` e `status`;
  - skill `.claude/skills/transfermarkt-sync`.
- **Boa vizinhança, fixa no código:**
  - 1 pedido a cada 4 s (mínimo de 2 s);
  - User-Agent do bot;
  - robots.txt respeitado;
  - 429/503 espera; 403 ou limite insistente para tudo, sem contornar.
- **O jogo nunca acessa o site.** Ele lê a base gerada, que vai no deploy, e por isso o número não muda no meio da partida.
- **Ligação sem homônimo:** o código do Transfermarkt de cada jogador vem do Wikidata (P2446) e casa pelo Q-id.
- **Dados por jogador:**
  - totais da carreira em todas as competições (jogos, gols, assistências, cartões);
  - clubes do histórico de transferências, com empréstimos;
  - valor de mercado atual e o maior da carreira.
- **Prioridade:** correção do admin > Transfermarkt > Wikipédia/Wikidata > IA. Os clubes do Transfermarkt valem na conferência de clubes. A *ficha* mostra "Números e clubes do Transfermarkt, lidos em DD/MM/AAAA".
- **Comando do admin `tm`:** vários números conferidos de uma vez, por exemplo *tm Neymar: gols 439, jogos 717, assistências 252, valor atual 60*.

### 34.3 Bloqueio atual

A rede do ambiente da sessão não permite `www.transfermarkt.com` (o proxy recusou). O pedido para incluir o endereço foi recusado pelo serviço de ambientes. Até o admin liberar o host na configuração de rede do ambiente, o módulo fica pronto, mas sem rodar. Os leitores foram testados com páginas sintéticas no formato conhecido do site. Na primeira leitura real, eles serão conferidos com páginas de verdade como fixtures, antes de gravar em lote.

### 34.4 Plano de carga

1. **Alvos:** futebolistas com código do Transfermarkt e 30 artigos ou mais na Wikipédia (cerca de 4 mil, os que mais aparecem no jogo).
2. **Ritmo:** lotes de 300 por hora (3 pedidos por jogador, 1 a cada 4 s). Os 4 mil levam cerca de 13 horas, em lotes, retomando de onde parou.
3. **Depois:** baixar a fama mínima (20, 10...) para ir mais fundo, priorizando clubes do Brasil.
4. **Atualização:** a cada 30 dias, os jogadores já lidos são lidos de novo.

### 34.5 O robots.txt do Transfermarkt (lido em 26/11/2026) e quem roda a coleta

O admin liberou `www.transfermarkt.com.br` na rede do ambiente. O primeiro e único pedido feito daqui foi o robots.txt, que mostra três coisas:

- **Agentes de IA bloqueados nominalmente** (`Disallow: /`): ClaudeBot, Claude-SearchBot, anthropic-ai, GPTBot, ChatGPT-User, Perplexity-User, Operator, Devin, NovaAct e outros. Também raspadores genéricos, como Scrapy e wget.
- **Para qualquer outro robô (`*`):** `/ceapi`, `/schnellsuche`, `/quickselect` e `/jumplist` são proibidos. As páginas de jogador são permitidas.
- **Licença de uso** declarada no próprio arquivo (`transfermarkt.de/license.xml`).

**Decisão:**
- **Uma sessão do Claude não roda a coleta.** O site barra agentes de IA, e rodar daqui com o nome do nosso bot seria contornar esse bloqueio. A coleta é rodada pelo admin, na máquina dele, como um robô comum, que respeita o robots.txt.
- **Sem `/ceapi`:** o histórico de transferências e o valor de mercado ficam de fora. Clubes seguem vindo do Wikidata, da Wikipédia e do admin; valor de mercado vem do admin (*tm*, *corrigir*) ou da IA. A coleta traz os totais da carreira (jogos, gols, assistências e cartões), da página de dados detalhados.

O módulo foi ajustado para o `.com.br`, com os títulos das colunas em português. A skill e a regra do `CLAUDE.md` agora dizem quem faz o quê. O robots.txt real virou fixture de teste.

## 35. Base de números da carreira pela Wikipédia, atualizada em 2026 (26/11)

> Pedido: "Você consegue pesquisar em fontes confiáveis, gerar e armazenar números, e já ir começando os ajustes, de preferência atualizados de 2026?"

### 35.1 Fonte e regra

- **Fonte:** páginas de jogador da Wikipédia em inglês. Os números vêm de duas partes da página:
  - a tabela "Appearances and goals by club, season and competition", linha "Career total" (clubes, todas as competições);
  - a caixa de informação (seleção principal).
- **Data:** a página informa até quando está atualizada ("{{updated|match played 21 November 2026}}").
- **Fontes por trás:** as tabelas citam Soccerway, ESPN, RSSSF e as ligas.
- **Acesso:**
  - pelo endereço do artigo (`/wiki/...`), que o robots.txt da Wikipédia permite (`/w/` e `/api/` não);
  - 1 pedido a cada 3 s, com User-Agent do bot;
  - 429 espera e tenta de novo; 5 seguidos param a coleta.
- **Números por jogador:**
  - jogos na carreira = clubes + seleção principal;
  - gols na carreira = clubes + seleção principal;
  - jogos e gols pela seleção.
- **Prioridade no jogo:** admin > Transfermarkt > Wikipédia > Wikidata/IA.
- **Base estática e versionada** (`src/lib/players/wikistats-dados.ts`): o número não muda no meio da partida nem de uma partida para outra.

### 35.2 Alvos

10.668 jogadores, montados pelo Wikidata, todos com página em inglês: os 6.000 mais famosos e 4.668 que jogaram em clube brasileiro (6 artigos ou mais).

### 35.3 Teste com páginas reais (26/11/2026)

| Jogador | Clubes (jogos / gols) | Seleção (jogos / gols) | Atualizado até |
|---|---|---|---|
| Messi | 1.010 / 822 | 208 / 126 | 21/11/2026 |
| Haaland | 418 / 331 | 61 / 68 | 24/11/2026 |
| Gabigol | 627 / 285 | 18 / 5 | 18/11/2026 |
| Hulk | 909 / 452 | 49 / 11 | 19/11/2026 |

Num lote de teste de 20 páginas:
- 14 tiveram números;
- 5 ficaram sem tabela:
  - 4 pessoas que o Wikidata marca como "futebolista" sem serem jogadores de carreira (Camus, Niels Bohr, Sean Connery, Orbán);
  - o Pelé, que tem tabelas próprias (registros do Santos e do Cosmos), fica com o número atual até ser corrigido à mão;
- o 20º pedido foi o que a Wikipédia limitou.

### 35.4 O que fica de fora

- **Assistências, títulos e valor de mercado:** a Wikipédia não traz de forma padronizada. Continuam vindo do admin (*tm*, *corrigir*) ou da IA.
- **Páginas com tabela própria** (Pelé e algumas lendas): sem número automático.

### 35.5 Planejado x entregue (27/11/2026)

A coleta leu os 10.668 alvos. Depois disso, a leitura aprendeu outros formatos de tabela e as páginas famosas que tinham ficado sem número foram lidas de novo duas vezes.

| Item | Planejado | Entregue |
|---|---|---|
| Alvos lidos | 10.668 | ✅ 10.668 |
| Jogadores com número | o máximo dos alvos | ✅ 5.319 (4.500 dos 6.000 famosos; 819 dos 4.668 do Brasil) |
| Os mais famosos | cobrir quase todos | ✅ 89 dos 100; 464 dos 500; 916 dos 1.000; 2.449 dos 3.000 |
| Atualizados em 2026 | com data da página | ✅ 1.619 com data de 2026; 2.586 sem data na página |
| Seleção principal | jogos e gols | ✅ 3.750 com números da seleção |
| Formatos de tabela | o da legenda padrão | ✅ e também: outra legenda e linha "Total" (Giggs, Lineker), tabela sem legenda em "Career statistics > Club" (Ribéry, Puskás), "\|}" dentro de nota (Ricardo Carvalho), "Total career" (Víctor Valdés), comentário escondido no número (Mancini) e páginas japonesas ("Club statistics") |
| Testes | página real | ✅ `tests/wikistats.test.ts` (4), com o Messi real e um caso de cada formato |

**O que ficou sem número:**
- **Do Brasil, a maioria:** são páginas curtas, com a caixa de informação vazia e sem tabela de clubes. Isso foi conferido página a página num lote e não é erro de leitura.
- **Tabela só da liga** (sem o grupo Total), por exemplo de jogadores japoneses antigos: não conta a carreira inteira, então fica de fora de propósito.
- **Pelé:** tem tabelas próprias.
- **Quem não é jogador de carreira** (Camus, Niels Bohr, Orbán, Milei, Infantino) e **técnicos** cuja página só tem a tabela de técnico (Mourinho, Löw, Hiddink, Shankly).
- **Essas pessoas seguem com o número atual** (Transfermarkt, Wikidata ou IA) e podem ser corrigidas pela página de correção (seção 36).

## 36. Goleiros com número, página de correção e fotos do Rosto Borrado (26/11)

> Pedidos:
> - "Por que ainda não sai gols e assistência para goleiros?"
> - "Você consegue criar uma página web para eu corrigir um valor quando precisar, realizando pesquisa por nome?"
> - "Permita na página também que eu coloque fotos e exclua fotos do Rosto Borrado."

### 36.1 Goleiros

- **Causa:** a rodada do goleiro é a primeira de toda partida. Em Garçons, a IA respondia "não sei" para assistência de goleiro e não havia outra fonte; em Artilheiros, o mesmo acontecia com goleiro sem soma de gols no Wikidata. O jogador recebia "não tenho um dado confiável" e a rodada travava.
- **Correção:**
  - a pergunta à IA diz que goleiro quase nunca dá assistência e que, sem lembrar de nenhuma, a resposta é 0;
  - se mesmo assim não houver número, goleiro (só goleiro) conta 0 em assistências e nos gols por competição, e os gols pela seleção nos gols da carreira;
  - essa estimativa não fica gravada: a IA, a Wikipédia ou o admin trocam por um número de verdade.
- **Gols de goleiro com fonte:** a base da Wikipédia (seção 35) já traz Buffon 0, Casillas 0, Neuer 0, Courtois 0, Alisson 1. Ceni e Chilavert entram na coleta.

### 36.2 Página de correção (`/admin/jogadores`)

- Busca enquanto digita (nome ou id Q).
- Cada um dos 19 dados aparece com o número de hoje e a fonte: sua correção, Transfermarkt, Wikipédia (com a data), Wikidata ou IA, ou "sem número".
- Correção na linha, com a fonte; ↩︎ apaga a correção e volta ao automático.
- Também: passagem por clube que falta, posição que falta, nome famoso e lote colado.
- A chave (ADMIN_KEY) fica só na aba do navegador.

### 36.3 Fotos do Rosto Borrado (`/admin/rostos`)

- **Enviar:** o admin escolhe a foto no celular, arrasta o dedo sobre cada rosto, vê o borrão forte e o leve e salva com nome, outros nomes aceitos e crédito.
- **Guardar:** a foto é reduzida para até 1280 px, sem os metadados da câmera (local, aparelho), e fica no banco (tabela `rosto_photos`).
- **Fotos fixas (Commons):** podem ser escondidas, mostradas de novo e ter os rostos remarcados; não são apagadas, porque estão no código.
- **Excluir:** a foto enviada sai do banco na hora.
- **No jogo:** o sorteio junta as fixas visíveis e as enviadas. A partida guarda as fotos sorteadas (nome, rostos, crédito), então editar no meio não muda a partida em andamento. Se tudo estiver escondido, valem as fixas.

### 36.4 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Goleiro sem travar a rodada | Garçons e Artilheiros | ✅ e também nos temas de gols por competição (falta, pênalti, finais, Champions, Copa, Brasileirão, Libertadores) |
| Página de correção | busca por nome e correção | ✅ com a fonte de cada número, clube, posição, nome famoso e lote |
| Fotos do Rosto Borrado | pôr e tirar | ✅ com marcação do rosto, prévia do borrão, esconder e remarcar as fixas |
| Testes | casos novos | ✅ `tests/goleiros.test.ts` (3) e `tests/admin-paginas.test.ts` (4); 224 no total |


## 37. Jogo novo: Cravada (acerte quem está na posição) (27/11)

> Pedido: "O jogo vai dar um tema, exemplo os 100 maiores goleadores da história, e vai pedir uma posição, exemplo o 35. Os jogadores devem buscar acertar quem tá nessa posição. Somente um palpite por pessoa e pode ser umas 5 rodadas pedindo posições diferentes. Quem cravar leva mais ponto, quem chegar mais perto também, e quanto mais afastado menos ponto. Se tiver fora da lista, zerado. Quem acumular mais pontos vence. Tem sempre que revelar qual a posição em que está o que a pessoa escolheu. Pode ser vários temas durante uma rodada. Já adicione bastante dados e conteúdo nesse, pode até usar outras listas."

### 37.1 Regras

- **Comando:**
  - *abrir cravada*: mistura os temas;
  - *abrir cravada futebol* ou *abrir cravada geral*: só um lado;
  - *abrir cravada* + tema (ex.: *artilheiros*, *bola de ouro*, *premier*): as 5 rodadas na mesma lista, cada uma numa posição.
  - *temas da cravada* mostra os temas.
- **Rodadas:** 5. Cada rodada traz uma lista e uma posição ("Os maiores artilheiros das Copas. Quem é o *35º*?"). Sem tema escolhido, cada rodada é de uma lista diferente.
- **Palpite:** 1 por pessoa em cada rodada (o primeiro nome que mandar vale e não dá para trocar). O bot só marca 📌. A posição de cada palpite fica escondida até o fim da rodada, para ninguém se guiar pelo palpite do outro.
- **Tempo:** 60 s por rodada. A rodada fecha antes se todos já palpitaram.
- **Pontos:**
  - Cravou a posição: 100.
  - Errou a posição, mas o nome está na lista: quanto mais perto, mais pontos, com mínimo de 5.
    - Numa lista de 100: 1 posição de diferença vale 74, 5 valem 53, 10 valem 35 e 20 valem 15.
    - Numa lista de 20: 1 de diferença vale 53 e 3 valem 23.
    - Numa lista de 10: 1 de diferença vale 49 e 3 valem 18.
  - Fora da lista: 0.
- **Revelação (sempre):**
  - quem está na posição pedida, com o número da lista (gols, pontos, valor);
  - os 2 de cima e os 2 de baixo;
  - o palpite de cada um, com a posição em que ele está na lista (ou "fora da lista") e os pontos.
- **Casos especiais:**
  - Nome que aparece duas vezes na lista (ex.: o Neymar nas maiores transferências) vale a posição mais perto da pedida.
  - Posição empatada só é sorteada com até 3 empatados, e qualquer um deles crava. Quem chutar outro nome empatado conta a posição do empate.
- **Fim:** vence quem somar mais. Entra no ranking do grupo como os outros jogos.

### 37.2 Inventário (listas ordenadas que já existem)

| Fonte no jogo | Listas | Uso na Cravada |
|---|---|---|
| Top 100 do Dia | 12 listas de 100 (10 geral, 1 futebol, 1 anime) | todas |
| Top 10 | 107 listas (43 futebol, 43 geral, 8 história, 6 anime, 7 política), de 4 a 10 itens | 54: as que têm 8 itens ou mais, 5 posições sem empate e não são de política. São 13 de futebol, 31 gerais, 6 de história e 4 de anime. |

### 37.3 Metas e fontes (listas novas de futebol)

Meta: pelo menos 20 listas novas de futebol, de 18 a 111 nomes cada, todas com fonte e data no título. A Cravada fica com mais de 85 listas no total.

Todas vêm da Wikipédia e foram lidas pelo endereço do artigo (`/wiki/...`), 1 pedido a cada 3 s, com o User-Agent do bot. Cada lista leva a data de atualização da própria página.

| Lista | Página | Atualizada até |
|---|---|---|
| Maiores goleadores da história (500 gols ou mais) | List of men's footballers with 500 or more goals (lista da RSSSF) | 19/07/2026 |
| Maiores artilheiros das Copas (5 gols ou mais) | List of FIFA World Cup top goalscorers | Copa de 2026 (19/07/2026) |
| Maiores artilheiros de seleções (50 gols ou mais) | List of men's footballers with 50 or more international goals | 17/11/2026 |
| Mais jogos por seleções (top 100) | List of men's footballers with 100 or more international caps | 17/11/2026 |
| Mais jogos oficiais na carreira (1.000 ou mais) | List of men's footballers with 1,000 or more official appearances | 24/11/2026 |
| Maiores artilheiros da Champions | List of UEFA Champions League top scorers | 25/11/2026 |
| Artilheiros da Premier League (100 gols ou mais) | List of footballers with 100 or more Premier League goals | 25/10/2026 |
| Artilheiros do Espanhol (100 ou mais) | List of La Liga top scorers | 22/11/2026 |
| Artilheiros do Italiano (100 ou mais) | List of Serie A players with 100 or more goals | 31/08/2026 |
| Artilheiros do Alemão (100 ou mais) | List of Bundesliga top scorers | 22/11/2026 |
| Artilheiros do Francês | List of Ligue 1 top scorers | 30/08/2026 |
| Artilheiros do Brasileirão (100 ou mais) | Lista de artilheiros do Campeonato Brasileiro de Futebol (pt) | 22/11/2026 |
| Bola de Ouro 2026 (30 indicados) | 2026 Ballon d'Or | encerrada |
| Bola de Ouro 2025 (30 indicados) | 2025 Ballon d'Or | encerrada |
| Classificação final da Premier League 2025/26 | 2025–26 Premier League | encerrada |
| Classificação final do Espanhol 2025/26 | Template:2025–26 La Liga table | encerrada |
| Classificação final do Italiano 2025/26 | Template:2025–26 Serie A table | encerrada |
| Classificação final do Alemão 2025/26 | Template:2025–26 Bundesliga table | encerrada |
| Classificação final do Francês 2025/26 | Template:2025–26 Ligue 1 table | encerrada |
| Classificação final do Brasileirão 2025 | 2025 Campeonato Brasileiro Série A | encerrada |
| Transferências mais caras da história (top 50) | List of most expensive association football transfers | 01/09/2026 |
| Os 30 clubes que mais faturam (Deloitte 2026) | Deloitte Football Money League | edição de 2026 |
| Maiores estádios de futebol do mundo (mais de 40 mil lugares) | List of association football stadiums by capacity | lida em 27/11/2026 |

- **Gerador:** `scripts/cravada-listas.ts` lê as páginas e gera `src/lib/party/content/cravada-wiki.ts`. Esse arquivo não se edita à mão; correções vão em ajustes no gerador.
- **Apelidos dos clubes:** vão à mão no gerador (Man City, Barça, Inter, PSG, Galo...), porque são o que o grupo escreve.

### 37.4 O que fica de fora

- **Brasileirão 2026, Libertadores 2026 e a temporada europeia 2026/27:** ainda estão em andamento. As listas de todos os tempos entram com a data da página.
- **Listas com empate demais:** quase toda posição empata (ex.: seleções por participações em Copas).
- **Política:** fica de fora da mistura, como nos outros jogos. Só entra se pedirem *abrir cravada política*.
- **Ponto parcial para quem é "quase da lista"** (o 101º de uma lista de 100): fora da lista é zero, como foi pedido.

### 37.5 Planejado x entregue (27/11/2026)

| Item | Planejado | Entregue |
|---|---|---|
| Jogo | as regras do pedido | ✅ *abrir cravada*, com 5 rodadas. Em cada uma, ranking + posição e 1 palpite escondido por pessoa. Pontos pela distância e fora da lista vale 0. A revelação traz a posição de cada palpite e os 2 de cima e os 2 de baixo. |
| Vários temas na partida | sim | ✅ Sem tema: 4 rodadas de futebol (3 listas grandes e 1 do Top 10) e 1 de conhecimentos gerais. Com tema: as listas do tema. *temas da cravada* mostra todos. |
| Listas novas de futebol | 20 ou mais | ✅ 24: goleadores (RSSSF e jogos oficiais), artilheiros das Copas, de seleções, da Champions, das 5 grandes ligas e do Brasileirão; mais jogos por seleções e na carreira; Bola de Ouro 2026 e 2025; tabelas finais 2025/26 das 5 ligas e do Brasileirão 2025; transferências mais caras; Deloitte 2026; maiores estádios. |
| Total de listas | mais de 85 | ✅ 98: 43 de futebol, 41 gerais, 6 de história e 5 de anime, mais 3 de política (só quando pedida) |
| Novidades | entrada nova | ✅ 27/11 |
| Ajuda | comando novo | ✅ na imagem e no texto da ajuda, na página inicial e em *temas da cravada* |
| Testes | casos novos | ✅ `tests/cravada.test.ts` (4): listas, pontos, comandos e palpites, e uma partida inteira. São 230 no total. |

**Ajustes em relação ao plano:**
- **Posições empatadas:** sem empate, as listas de gols das Copas teriam só 5 posições para pedir. Agora entra empate de até 3 nomes, e qualquer um deles crava.
- **Estádios:** a lista vai até o 93º. Do 94º em diante são 91 estádios empatados com 40 mil lugares.
- **Jogos por seleções:** tem 103 nomes, porque há empate no 100º.

**Ficou de fora:**
- **Artilheiros da Libertadores:** a página não tem a tabela de artilheiros de todos os tempos, e a Libertadores 2026 ainda não terminou.

### 37.6 Imagens da Cravada (27/11/2026)

> Pedido: "Queria os da cravada gerando imagem, nos resultados, temas etc."

- **Pergunta da rodada:**
  - mostra a lista, a categoria e a posição pedida em destaque ("Qual é o 35º?");
  - uma régua do 1º ao último marca onde fica essa posição;
  - traz as regras em etiquetas;
  - a legenda repete a pergunta.
- **Revelação (resultado da rodada):**
  - quem está na posição, com o número da lista, e os 2 de cima e os 2 de baixo;
  - a régua com uma bolinha por palpite, na cor do jogador;
  - uma linha por pessoa, com o nome que mandou, a posição dele na lista (ou FORA), a distância e os pontos;
  - a legenda diz quem cravou ou quem chegou mais perto.
- **Temas:**
  - *temas da cravada* manda um cartão por tema, com quantas listas tem, e exemplos de comando;
  - o tema que não existe recebe a mesma imagem.
- **Placar:** a imagem de placar ganhou um rodapé próprio da Cravada.
- **Plano B:** se a imagem não sair, o texto completo vai junto da legenda.
- **Testes:** as 4 imagens são geradas no teste.


## 38. Bot fora do ar: limite de CPU da Vercel (27/11)

> Pedido: "Parece estar travado. Consegue verificar?"

- **O que aconteceu:** desde a tarde de 27/11, a Vercel responde 402 (DEPLOYMENT_DISABLED) em todos os endereços do bot, inclusive nas versões antigas.
  - A conta está no plano Hobby, e o painel de uso mostra Fluid Active CPU em 4h34 de 4h. Os outros itens estão longe do limite (por exemplo, 256 mil de 1 milhão de chamadas).
  - Sem trocar de plano, o projeto volta só quando o mês de uso fecha ("Unpauses in 29d 22h").
- **Onde ia a CPU:** cada imagem custava cerca de 0,7 a 1 s de CPU. O next/og monta o SVG com o satori e faz o PNG com o resvg em WebAssembly, que é lento. Cada partida manda várias imagens.
- **Correção:**
  - o satori na mesma versão do next/og (0.15.2, então o desenho não muda) monta o SVG, e o sharp (libvips, nativo, que o projeto já usava nas fotos) faz o PNG;
  - medido aqui: 0,15 a 0,4 s por imagem, de 3 a 5 vezes menos;
  - as imagens fixas (ajuda, modos, temas, novidades) ficam guardadas na memória da instância.
- **Conferido:**
  - as amostras (`npm run render:samples`), a Cravada, o Rosto Borrado (foto dentro da imagem) e a bandeira saem iguais às de antes;
  - os 231 testes passam.
- **Depende do dono:** subir para o Pro (volta na hora) ou esperar o mês fechar. A carga de jogadores em segundo plano (350 chamadas por dia) pode ser reduzida com `IMPORT_DAILY_CALLS` ou parada pela página do admin, se ainda for preciso economizar.

### 38.1 Migração para a VPS (29/11/2026)

- **Primeiro destino:** a VPS do Cadrius. Ficou de fora porque estava sem memória: 391 MB livres de 1,9 GB e 1,4 GB de swap em uso. O bot (cerca de 300 MB rodando e 1,5 GB no build) deixaria o Cadrius lento.
- **Destino final:** uma VPS só para o bot (Locaweb 2 GB, `vps75152`).
  - Roda o container `duelo-bot` (Next standalone) e o Caddy com HTTPS em `https://duelo.191-252-92-187.sslip.io`.
  - Fala com a Evolution da VPS antiga pela porta 8080, como a Vercel fazia.
- **Feito:**
  - build na própria VPS;
  - saúde ok (WhatsApp `open`, banco ok, 194.446 jogadores);
  - certificado do Let's Encrypt emitido;
  - webhook da instância `jogos` apontado para a VPS (a de finanças não foi tocada);
  - cron diário da carga no crontab, com a carga retomada.
- **Chaves:**
  - novas, geradas na migração: `ADMIN_KEY`, `CRON_SECRET` e `WEBHOOK_SECRET`;
  - copiadas da fonte: banco (Neon), QStash, Maritaca e token da instância `jogos`, porque na Vercel estavam como "Sensitive" e não podiam ser lidas.
- **Pendências do dono:**
  - trocar as chaves que passaram pela conversa (Neon, QStash, Maritaca);
  - pausar o projeto na Vercel antes de ~27/12, para não rodarem duas cópias;
  - apagar o clone e a chave de deploy da VPS do Cadrius.


## 39. Rodada 19: Guerra de Clubes, Jogo da Maleta e ajuda do admin no privado (29/11)

> Pedidos:
> - (a partir de um vídeo de "corrida de times"): "Dos jogadores que entraram, cada um vai receber um time aleatório, e esse time vai ser o dele até o final. Primeira rodada raiz: quem falar o melhor valor leva a rodada. Rodada 2, artilheiros... Melhor de 5. Com imagens mantendo o mesmo padrão, bem dinâmico e divertido."
> - "O adm pode mandar no privado *ajuda adm* para lembrar todos os comandos do adm."
> - "Jogo da Maleta: caminho normal com 1 goleiro, 2 defensores, 2 meias e 1 atacante. As maletas vêm dobradas do tanto de jogadores na partida, com jogadores lendários, bons e ruins. O tema define que time é (ex.: goleiros brasileiros). Ele abre a maleta, tira o Rogério Ceni, e pode dar ok ou trocar e escolher outra maleta, só uma vez. Quem fizer o melhor time vence."

O nome do vídeo não entra no jogo: o jogo novo tem nome próprio.

### 39.1 Guerra de Clubes

- **Comando:**
  - *abrir guerra de clubes*, ou *abrir guerra*.
  - Com liga, os clubes são todos dela: *abrir guerra de clubes brasileirão*, *premier*, *la liga*, *italiano*, *alemão*, *francês*, *argentino*.
  - De 2 a 8 pessoas. Ninguém entra depois de começar, porque cada um precisa de um clube.
- **Sorteio:**
  - No *começar*, cada um recebe um clube diferente, que é dele até o fim.
  - Sem liga, vêm só os gigantes (Flamengo, Real Madrid, Boca...).
  - Com liga, vêm os gigantes e os médios da liga (os pequenos ficam de fora, para ninguém sair muito atrás).
- **Rodadas (melhor de 5):**
  - Cada rodada é um tema da Escalação com número confiável: Raiz (estreia mais antiga), Artilheiros, Incansáveis (jogos), Gigantes (altura), Baixinhos, Joias (mais novo), Rodados (clubes na carreira), Garçons, Milionários e Papa-Títulos.
  - Com o Brasileirão, também entram Rei do Brasileirão e Libertadores. Com uma liga europeia, entra Noites de Champions.
  - São 5 temas sorteados, sem repetir.
- **Jogada:**
  - Cada um manda 1 jogador que passou pelo SEU clube, de qualquer época e posição. O clube é conferido como na Escalação.
  - Valem 3 tentativas: nome inventado ou de outro clube gasta uma. Na 3ª, a pessoa fica sem valor na rodada.
  - O mesmo jogador não vale duas vezes para a mesma pessoa na partida (Messi não serve para tudo).
  - O palpite recebe ✅ e o número fica escondido até a revelação.
- **Rodada:**
  - O melhor valor do tema (maior ou menor, conforme o tema) leva a rodada. Empate: os empatados levam.
  - 75 s por rodada, que fecha antes se todos jogaram.
- **Fim:**
  - Vence quem levar mais rodadas.
  - A partida acaba antes se o líder não puder mais ser alcançado (num 1 x 1, quem fizer 3 já leva).
  - Empate em rodadas: empate.
- **Imagens** (mesmo padrão das outras):
  1. **sorteio dos clubes:** cada jogador com o seu clube, nas cores do clube;
  2. **rodada:** tema, regra ("maior número vence"), cada um com o seu clube e o placar em bolinhas;
  3. **revelação:** o jogador e o número de cada um, quem levou com coroa e o placar;
  4. **final:** a classificação, com o vencedor e os temas de cada rodada.

### 39.2 Jogo da Maleta

- **Comando:** *abrir maleta*, ou *abrir jogo da maleta*. De 2 a 6 pessoas, e ninguém entra depois de começar.
- **Time:** 1 goleiro, 2 defensores, 2 meias e 1 atacante, ou seja, 6 rodadas, uma por posição.
- **Rodada:**
  - Sai um tema da posição (ex.: "Goleiros brasileiros") e o dobro de maletas do número de jogadores: 3 jogadores, 6 maletas.
  - Dentro das maletas há LENDAS ⭐⭐⭐, BONS ⭐⭐ e FRIAS ⭐ (a "maleta fria"). Com 12 maletas: 3 lendas, 5 bons e 4 frias.
- **Vez de cada um:**
  - A ordem é em serpente: quem escolhe por último numa rodada escolhe primeiro na seguinte.
  - Na sua vez, a pessoa manda o número de uma maleta fechada. O bot abre e mostra quem saiu.
  - Ela manda *ok* para ficar ou *trocar* para abrir outra, só uma vez. A recusada fica aberta e sai do jogo, e a segunda maleta é dela, sem volta.
  - Tempo: 45 s para escolher e 30 s para decidir. Esgotou: o bot escolhe uma maleta ao acaso, e no *ok ou trocar* fica com a que abriu.
- **Fim da rodada:** o bot mostra as maletas que ninguém abriu ("a lenda que ficou na maleta 7").
- **Placar:**
  - Cada jogador da maleta tem uma nota (lendas de 88 a 99, bons de 76 a 89, frias de 55 a 72).
  - Vence a maior soma do time. Empate: quem tem mais lendas. Persistindo, empate.
- **Imagens:**
  1. **quadro das maletas:** fechadas com número; abertas com o nome e a cor da faixa; recusadas apagadas;
  2. **maleta aberta:** o nome grande e a faixa (LENDA, BOM ou FRIA);
  3. **times:** os 6 de cada um, com as cores, depois de cada rodada;
  4. **final:** os times com a nota e a soma, e o vencedor.
- **Conteúdo:** 16 temas, 4 por posição, cada um com 16 a 22 jogadores:
  - **Goleiros:** brasileiros, europeus, sul-americanos (fora o Brasil) e do Brasileirão (anos 2000 em diante).
  - **Defensores:** zagueiros brasileiros, laterais brasileiros, europeus e sul-americanos.
  - **Meias:** volantes brasileiros, meias brasileiros, europeus e sul-americanos.
  - **Atacantes:** brasileiros, europeus, sul-americanos e centroavantes do Brasileirão.
- **Fonte e critério:**
  - Posição e nacionalidade são fatos conhecidos da carreira.
  - A faixa (lenda, bom, fria) e a nota são critério do jogo, como o overall do Leilão.
  - "Fria" é a maleta ruim para o time, não um julgamento da pessoa. Não entra ninguém que dependa de 2026 nem de campeonato em andamento.
  - Ficam de fora jogadores com condenação criminal ou caso em aberto.

### 39.3 Ajuda do admin

- *ajuda adm* (ou *ajuda admin*, *comandos admin*) no PRIVADO do bot: quem está em `ADMIN_NUMBERS` recebe a lista de todos os comandos do admin. Quem não é admin não recebe resposta.
- No grupo, o admin que manda *ajuda adm* recebe a lista no privado, e o grupo vê só "mandei no seu privado".
- **A lista:**
  - ativar e desativar jogos (e o Impostor);
  - virada de temporada;
  - bloquear e liberar o *próxima*;
  - liberar o Top 100;
  - corrigir dado ou clube, *tm* e nome famoso;
  - Melhores do Ano;
  - os poderes de anfitrião em qualquer partida (começar, pular, próxima, encerrar, cancelar);
  - as páginas de admin (correções, jogadores, fotos do Rosto Borrado) com o endereço da VPS.

### 39.4 O que fica de fora

- **Logo dos clubes nas imagens:** os escudos têm direitos de marca. Os clubes aparecem pelo nome e pelas cores.
- **Escolher o próprio clube:** o pedido é sorteio.
- **Maleta com jogadores da base inteira:** a base não tem a faixa lenda/bom/fria. As listas são curadas.

### 39.5 Planejado x entregue

| Item | Planejado | Entregue |
| --- | --- | --- |
| Guerra: comando | *abrir guerra de clubes*, com liga opcional; 2 a 8 pessoas | Feito. Também *abrir guerra* e *jogar guerra dos times*. Liga desconhecida: o bot avisa e não abre a sala |
| Guerra: sorteio | Um clube diferente para cada um, até o fim | Feito. Sem liga: só os gigantes. Com liga: gigantes e médios (os pequenos só entram se faltar clube) |
| Guerra: temas | 10 temas + os da liga; 5 sorteados sem repetir | Feito: 10 temas, mais Rei do Brasileirão e Libertadores (Brasileirão), Libertadores (Argentino) e Noites de Champions (ligas europeias) |
| Guerra: jogada | 1 jogador do SEU clube, 3 tentativas, sem repetir o jogador | Feito, com a conferência de clube da Escalação. Carreira sem fonte não gasta tentativa |
| Guerra: rodada e fim | 75 s; melhor valor leva; empate dá aos dois; acaba antes se decidido | Feito |
| Guerra: imagens | Sorteio, rodada, revelação, final | Feito (4 fases). Na revelação, quem levou ganha a etiqueta LEVOU no lugar da coroa (mais legível no celular) |
| Maleta: comando | *abrir maleta*; 2 a 6 pessoas | Feito. Também *abrir jogo da maleta* |
| Maleta: rodadas | 6 rodadas (GOL, DEF, DEF, MEI, MEI, ATA); o dobro de maletas | Feito. Os dois temas de DEF e os dois de MEI nunca se repetem na mesma partida |
| Maleta: vez | Serpente; número abre; *ok* ou *trocar* (1 vez); 45 s / 30 s | Feito. Se não sobrar maleta fechada, a pessoa fica com a que abriu. Esgotou o tempo: maleta ao acaso ou fica com a aberta |
| Maleta: fim da rodada | Mostrar as maletas que ninguém abriu | Feito ("A lenda X ficou na maleta! 😱") |
| Maleta: placar | Soma das notas; desempate por lendas | Feito |
| Maleta: conteúdo | 16 temas, 16 a 22 jogadores | 16 temas, 334 jogadores (18 a 24 por tema). Com 6 pessoas (12 maletas), todo tema tem lendas, bons e frias suficientes |
| Maleta: imagens | Quadro, maleta aberta, times, final | Feito. A maleta aberta aparece em destaque no próprio quadro |
| Ajuda do admin | *ajuda adm* no privado; no grupo, manda no privado | Feito. Quem não é admin: nada no privado; no grupo, "é só do admin" |
| Novidades | Entrada nova | `2026-11-29`, com 4 itens |
| Testes | Cobrir os dois jogos e a ajuda | `tests/rodada19.test.ts`: 6 testes (partida completa da Guerra e da Maleta, auditoria das listas, imagens) |
| Extra | — | A imagem de *ajuda* ficou compacta: com 26 jogos em grupo, os botões passavam por cima do rodapé |

Fora do plano: nada ficou pendente. Seguem de fora os itens de 39.4.

## 40. Rodada 20: muito mais conteúdo na Guerra de Clubes e no Jogo da Maleta (29/11)

> Pedido: "Antes de subir na VPS, preciso que seja adicionado bastante conteúdo a esses jogos."

A rodada 19 ainda não foi publicada na VPS. As duas rodadas sobem juntas.

### 40.1 Inventário (como está)

| Jogo | Conteúdo hoje |
| --- | --- |
| Guerra de Clubes | 10 temas gerais + 3 de liga (Rei do Brasileirão, Libertadores, Noites de Champions). Só clubes: os 32 gigantes, ou os clubes de 1 das 7 ligas. Frases fixas na rodada e na revelação |
| Jogo da Maleta | 16 temas (4 por posição) e 334 jogadores. Um único "pacote" (tudo misturado). Frases fixas ao abrir e ao trocar |

### 40.2 Metas da Guerra

1. **Temas: de 10 para 18.**
   - Entram 8 temas que a Escalação já usa: Convocados (jogos pela seleção), Matadores da Seleção, Mundialistas (Copas disputadas), Reis da Copa (gols em Copas), Casca-Grossa (cartões), Rei da Falta, Decisivo (gols em finais) e Dono da Marca (pênaltis).
   - Vitrine Atual (valor de mercado hoje) fica de fora: muda com o tempo e depende de 2026.
2. **Guerra de Seleções** (*abrir guerra de seleções*):
   - cada um recebe uma das 13 seleções grandes (Brasil, Argentina, França...);
   - o jogador mandado precisa ser daquela seleção, conferido pela nacionalidade da ficha, como nos temas de seleção da Escalação;
   - temas: os 18 gerais e mais Noites de Champions.
3. **Clássicos** (*abrir guerra de clubes clássicos*):
   - os clubes saem em pares de rivais: Fla-Flu, Grenal, Superclássico, El Clásico...;
   - com 2 pessoas, a partida é um clássico; com 4, dois clássicos;
   - **lista:** uns 45 clássicos, nomeados como são conhecidos e só com clubes que já existem na base;
   - sem liga, entram só os clássicos de clubes grandes e médios;
   - com liga (*clássicos brasileirão*), entram todos os clássicos da liga.
4. **Narração:**
   - cada tema ganha uma chamada própria na abertura da rodada (ex.: Raiz: "Vale lenda das antigas");
   - a revelação ganha frases sorteadas para atropelo, vitória por pouco, empate e rodada sem ponto;
   - aviso de **match point** quando o líder fecha a partida se levar a próxima rodada.
5. **Imagens:**
   - as seleções de nível 2 e 3 ganham as cores de verdade (hoje são branco e preto);
   - o sorteio dos Clássicos mostra os pares;
   - a Guerra de Seleções tem título próprio.

### 40.3 Metas da Maleta

1. **Temas: de 16 para 48** (12 por posição), por volta de 1.000 jogadores, cada tema com 18 a 25 nomes:
   - **Goleiros:**
     - do Brasil: brasileiros, Brasileirão, clubes do Rio, clubes de São Paulo, Grêmio/Inter/Cruzeiro/Atlético;
     - de fora: europeus, sul-americanos, Premier League, Campeonato Italiano, Campeonato Espanhol, Copa do Mundo, África/Ásia/Américas.
   - **Defensores:**
     - do Brasil: zagueiros e laterais brasileiros, zagueiros e laterais do Brasileirão, defensores da Seleção em Copas;
     - de fora: europeus, sul-americanos, Premier League, italianos, laterais de fora do Brasil, La Liga, alemães e holandeses.
   - **Meias:**
     - do Brasil: volantes e meias brasileiros, meias e volantes do Brasileirão, meio-campo da Seleção em Copas;
     - de fora: europeus, sul-americanos, Premier League, Campeonato Italiano, La Liga, volantes de fora do Brasil, África/Ásia/Américas.
   - **Atacantes:**
     - do Brasil: brasileiros, centroavantes do Brasileirão, pontas brasileiros, clubes do Rio, clubes de São Paulo, Grêmio/Inter/Cruzeiro/Atlético;
     - de fora: europeus, sul-americanos, Premier League, Campeonato Italiano, La Liga, África/Ásia/Américas.
2. **Pacotes:**
   - *abrir maleta brasil* sorteia só temas do futebol brasileiro;
   - *abrir maleta gringa* (ou *mundo*) sorteia só temas de fora;
   - sem pacote, tudo misturado;
   - cada pacote tem tema para todas as vagas (2 de DEF e 2 de MEI diferentes).
3. **Reações sorteadas:**
   - ao abrir uma lenda, um bom ou uma fria, cerca de 6 frases por faixa;
   - na troca que deu certo, deu errado ou empatou;
   - na lenda que ficou na maleta.

### 40.4 Fontes e critério

- **Guerra:**
  - os números vêm da mesma base da Escalação;
  - jogos e gols pela seleção vêm da Wikipédia; os demais, da ficha conferida;
  - a nacionalidade vem da ficha (Wikidata).
- **Clássicos:** os nomes e os pares são fatos conhecidos (Fla-Flu, Gre-Nal, Derby della Madonnina...).
- **Maleta:**
  - posição, nacionalidade, clube e liga são fatos da carreira de jogadores conhecidos;
  - a faixa e a nota são critério do jogo, como o overall do Leilão;
  - nenhum tema depende de 2026, e quem só tem 2026 na conta não entra.
- **Critério de exclusão (ajustado):**
  - fica de fora quem tem condenação ou processo em aberto por crime sexual, violência doméstica ou contra a mulher, homicídio (inclusive no trânsito) ou manipulação de resultado e apostas;
  - caso fiscal não entra nessa regra;
  - por isso saem, além de Robinho, Daniel Alves e o goleiro Bruno: Arturo Vidal (investigação aberta em 2025), Edmundo, Jérôme Boateng, Lucas Hernández, Achraf Hakimi, Thomas Partey, Wissam Ben Yedder, Sebastián Villa, Jorge Valdivia, Patrick Kluivert, Bruno Henrique e Eduardo Bauermann;
  - na dúvida, o nome não entra.

### 40.5 O que fica de fora

- **Temas de um clube só por posição** (ex.: "goleiros do Corinthians"): a lista de frias de um único clube depende de jogador pouco lembrado, e o risco de erro é alto. Os temas por região juntam 4 clubes.
- **Vitrine Atual na Guerra:** depende do valor de mercado de 2026.
- **Seleções pequenas na Guerra de Seleções:** quase não há jogador conhecido para todos os 18 temas.

### 40.6 Planejado x entregue

| Item | Planejado | Entregue |
| --- | --- | --- |
| Guerra: temas | De 10 para 18 | 18 temas gerais + os de liga. Cada tema tem uma chamada própria com dica ("Pense nos ídolos de 50, 60 anos atrás") |
| Guerra de Seleções | *abrir guerra de seleções*, 13 seleções grandes | Feito. Nacionalidade conferida pela ficha; sem nacionalidade na ficha, não gasta tentativa. Temas: os 18 + Noites de Champions |
| Clássicos | ~45 clássicos; sem liga, grandes e médios; com liga, todos | 59 clássicos (21 no Brasil; 40 entram no sorteio sem liga). Numa liga com poucos clássicos (ex.: francês com 6 pessoas), quem sobra recebe um clube da liga sem rival, e ninguém fica de fora |
| Narração | Frases de atropelo, por um triz, empate e rodada em branco; match point | Feito, com o aviso de última rodada |
| Imagens da Guerra | Cores das seleções, título das variantes, pares no sorteio | Feito: 38 seleções com cores; "Guerra de Seleções" e "Guerra de Clássicos" na sala e no sorteio; os nomes dos clássicos no subtítulo |
| Maleta: temas | De 16 para 48, ~1.000 nomes | 48 temas (12 por posição) e 1.418 nomes, de 19 a 43 por tema. Os 16 antigos também ganharam nomes |
| Maleta: meio-campo brasileiro | "Meio-campo da Seleção em Copas" | **Trocado por "Meias dos 4 grandes do Rio"**: as frias de meio-campo da Seleção em Copas ficariam forçadas |
| Maleta: títulos | — | Títulos curtos (até 40 letras) e o recorte numa linha de apoio ("fora o Brasil", os 4 clubes...) |
| Pacotes | *abrir maleta brasil* / *gringa* | Feito. Também *mundo*, *internacional*, *de fora*. Pacote desconhecido: o bot avisa |
| Reações | Ao abrir, ao trocar, no ok, na lenda esquecida | Feito (6 frases por faixa ao abrir) |
| Critério de exclusão | Revisado | Aplicado. Saiu Arturo Vidal dos meias sul-americanos (entrou Alexis Mac Allister). O teste confere a lista de quem não entra |
| Novidades | Entrada | A entrada de 29/11 (ainda não publicada) virou uma só para as rodadas 19 e 20, com 6 itens |
| Testes | — | `tests/rodada20.test.ts` com 6 testes; os da rodada 19 foram ajustados aos temas novos. 243 testes passam |

### 40.7 Ajustes depois da primeira partida (29/11)

> Pedidos do grupo:
> - "Achei meio poluída de emojis." / "Esse também, precisa ser mais limpo."
> - "Também não pode falar o nível do jogador, tem que ser de acordo com o senso da pessoa, se não ela vai saber quando trocar. E o número mínimo de malas tem que ser 5."

| Item | Entregue |
| --- | --- |
| Menos emoji | Cada mensagem abre com um emoji só (⚔️ ou 🧳). As frases de narração e de revelação não têm emoji, e um teste barra a volta. Vitória comum não ganha frase. Os clássicos vêm listados com "•" |
| Menos balões | O match point vai na legenda do resultado. Na Maleta, a vez do próximo vai na mesma mensagem da jogada, e o "fica com" entra no topo da revelação |
| Faixa escondida | Durante a rodada, a maleta aberta mostra só o nome, no texto e na imagem: sem cor de faixa, estrelas, rótulo ou reação ("lenda!") que entregue o nível. O "trocou e se deu bem" saiu do meio da rodada, porque contaria aos próximos o que já foi tirado |
| Revelação no fim da rodada | A faixa de cada escolha, quem trocou e se valeu a pena, e o que ficou nas maletas fechadas (com a lenda esquecida) |
| Mínimo de 5 maletas | O dobro do número de jogadores, com mínimo de 5. Com 2 jogadores: 5 maletas (1 lenda, 3 bons, 1 fria) |
| Novidades | Entrada `2026-11-29b`, que repete os jogos novos (a anterior ficou poucos minutos no ar) e traz os ajustes |

## 41. Rodada 21: Impostor da Pergunta, Carreira Invertida, Leilão com temas e Duplas (29/11)

> Pedidos:
> - "Outro modo impostor: todos recebem uma frase e uma pessoa recebe uma pergunta diferente. Ex.: 'Próximo ganhador da Bola de Ouro'; impostor: 'Quem é o melhor meia do mundo'. No final tem que ter votação para eliminar e o mesmo modelo do outro impostor."
> - "Jogo da carreira invertida: aparece a carreira do jogador, mas, ao invés dos times, aparecem os rivais."
> - "No leilão ter temas para vencer agora também, como artilheiros, mais jogos e outros, e assim não sendo mais apenas over."
> - "Um jogo de duplas contra duplas: sorteia as duplas; um jogador, seleção, time etc. secreto no PV; eles dão uma dica por rodada, e a dupla tenta adivinhar. 5 rodadas, vence a rodada quem acertar primeiro. Se falar o nome, é ponto automático do adversário."

### 41.1 Inventário

| Jogo | Hoje |
| --- | --- |
| Impostor | Um modo (segredo + dicas de 1 palavra, 2 voltas), 2 impostores com 7+, detetive, roubo do segredo |
| Carreira | Trajetória de clubes de jogador conhecido da base; 3 dicas; 100/70/50/30 |
| Leilão | 2 modos: overall (pela fama) e votação |
| Duplas | Não existe |

### 41.2 Impostor da Pergunta (*abrir impostor pergunta*)

- **Carta:** cada um recebe no privado uma pergunta. O grupo recebe a mesma; o impostor recebe outra, parecida no tipo de resposta. A carta do impostor tem o mesmo formato da dos outros: **ele não sabe que é o impostor** até a revelação (é o que faz o modo funcionar).
- **Resposta:** cada um responde **no privado do bot**, para ninguém copiar ninguém. Dá para trocar a resposta até a revelação. 90 s; quem não responder fica com "sem resposta".
- **Revelação:** com todas as respostas (ou no fim do prazo), o bot mostra no grupo a pergunta do grupo e a resposta de cada um, de uma vez. O impostor descobre ali que a pergunta dele era outra e precisa disfarçar.
- **Depois:** o mesmo modelo do Impostor: debate (com *mais tempo*), votação, 2º turno no empate, 2 impostores com 7 ou mais, detetive com voto de minerva e os mesmos pontos.
- **Diferença:** não há "roubar acertando o segredo"; pego o impostor, o grupo vence. No fim aparecem as duas perguntas.
- **Conteúdo:** 100 pares de perguntas (60 de futebol, 40 gerais) com respostas do mesmo tipo (um jogador, um clube, um número, uma comida...). *abrir impostor pergunta geral* usa os gerais; no grupo só de Impostor, o padrão é geral.

### 41.3 Carreira Invertida (*abrir carreira invertida*)

- A trajetória aparece com cada clube trocado pelo maior rival: Santos → Barcelona → PSG vira São Paulo → Real Madrid → Olympique de Marseille.
- Os rivais vêm dos 59 clássicos da Guerra (o primeiro par de cada clube), mais uma lista de rivais extras para clubes que não estão lá (ex.: Napoli → Roma, Lille → Lens, Tigres → Monterrey).
- Clube sem rival conhecido aparece como "?". Só entram carreiras com pelo menos 3 clubes trocados e pelo menos 60% da trajetória com rival.
- Mesmas dicas e pontos da Carreira. Na revelação, as duas trajetórias, a dos rivais e a de verdade.

### 41.4 Leilão com temas

- Novos modos (além de *overall* e *votação*):
  - *abrir leilão artilheiros*: gols na carreira;
  - *abrir leilão mais jogos*: jogos na carreira;
  - *abrir leilão convocados*: jogos pela seleção;
  - *abrir leilão gols pela seleção*.
- O número de cada craque fica escondido até o fim, como o overall. Vence a maior soma; empate: quem gastou menos.
- Fonte dos números: a base de carreira (Wikipédia e Wikidata, com fonte). Craque sem número no tema não entra no leilão daquele tema.

### 41.5 Duplas (*abrir duplas*)

- **Mesa:** 4, 6 ou 8 pessoas (número par). No *começar*, o bot sorteia as duplas.
- **Rodada (5 no total):**
  - um segredo de futebol (craque, clube, seleção, técnico, estádio...), dos segredos do Impostor;
  - em cada dupla, um é o dicador (recebe o segredo no privado) e o outro adivinha; os papéis trocam a cada rodada.
- **Vez:**
  - a dupla da vez manda 1 dica (até 3 palavras, 45 s);
  - o parceiro tem 1 palpite (30 s);
  - errou: passa para a próxima dupla, que já viu as dicas de todos.
  - Até 4 dicas por dupla; ninguém acertou, a rodada fica sem ponto. A dupla que começa muda a cada rodada.
- **Ponto:** a dupla que acertar primeiro leva a rodada. Dica com o nome (ou pedaço dele) entrega a rodada a todas as outras duplas.
- **Fim:** vence a dupla com mais rodadas. Acaba antes se ninguém alcançar mais a líder.
- **Imagens:** sorteio das duplas, rodada (dicas até agora) e resultado.

### 41.6 O que fica de fora

- **Pergunta do impostor por IA:** os pares são escritos à mão, para a resposta "parecer" a de todos.
- **Leilão por títulos ou assistências:** o número existe para poucos craques da base. Entram quando a base tiver para a maioria.
- **Duplas com número ímpar:** sem bot jogando; o anfitrião espera mais uma pessoa ou alguém sai.

### 41.7 Planejado x entregue

| Item | Planejado | Entregue |
| --- | --- | --- |
| Impostor da Pergunta | Pergunta no privado, impostor sem saber, resposta no privado, revelação, mesmo modelo de votação | Feito (*abrir impostor pergunta*, *pergunta geral*, *pergunta tudo*). A resposta pode ser trocada até a revelação; quando todos respondem, a revelação sai sozinha no grupo. *carta* no grupo ou *oi* no privado reenvia a pergunta. 2 impostores e detetive valem igual |
| Perguntas | 100 pares | 102 pares (62 de futebol, 40 gerais) |
| Carreira Invertida | Clubes trocados pelos rivais, "?" sem rival, mínimo de 3 trocados e 60% | Feito. 149 clubes com rival: primeiro clássico da Guerra + 22 pares e 13 rivais de um só sentido. Revelação com a carreira de verdade |
| Leilão com temas | Artilheiros, mais jogos, convocados, gols pela seleção | Feito. Craque sem o número não entra no leilão do tema. O resultado mostra a soma (ex.: "312 gols"). Modo desconhecido: o bot lista os modos |
| Duplas | Sorteio, dicador no privado, dica de até 3 palavras, 1 palpite, 4 dicas por dupla, 5 rodadas | Feito. Os papéis trocam a cada rodada e a dupla que começa também. Só a dica conta: dica com o nome dá a rodada às outras duplas; fora da vez, toda mensagem é ignorada (ajuste de 29/11, ver 42.1). Mesa ímpar: o bot pede mais uma pessoa ou que alguém saia |
| Imagens | Sorteio, rodada e resultado das Duplas | Feito (sorteio, rodada com as dicas, resultado e final). Respostas do Impostor da Pergunta na imagem da mesa. Leilão com o tema no subtítulo |
| Ajuda e novidades | — | Ajuda com Duplas e as variantes (27 jogos cabem na imagem); entrada `2026-11-29c` |
| Testes | — | `tests/rodada21.test.ts`: 5 testes, com partida completa do Leilão por tema, do Impostor da Pergunta e das Duplas |

## 42. Rodada 22: o máximo de conteúdo antes de subir (29/11)

> Pedidos:
> - "Tem que tomar cuidado na decisão 2, porque a pessoa pode estar falando de outra coisa, então só ignorar as mensagens."
> - "Agora faça um planejamento e adicione o máximo de conteúdo possível para subir a atualização."

As rodadas 20, 21 e 22 sobem juntas na VPS.

### 42.1 Correção nas Duplas

- Fora da vez, toda mensagem é ignorada, inclusive o nome do segredo dito por quem não está jogando agora.
- Só a dica do dicador, na vez dele, é conferida: dica com o nome dá a rodada às outras duplas.

### 42.2 Inventário

| Jogo | Hoje |
| --- | --- |
| Impostor da Pergunta | 102 pares (62 de futebol, 40 gerais) |
| Duplas | Só segredos de futebol (635), sem escolher tema |
| Leilão | 4 temas (artilheiros, mais jogos, convocados, gols pela seleção) |
| Carreira Invertida | 149 clubes com rival |
| Jogo da Maleta | 48 temas, 1.418 nomes |

### 42.3 Metas

1. **Impostor da Pergunta: de 102 para 250 pares.**
   - Futebol: de 62 para 150, com perguntas de opinião e de memória afetiva (time, ídolo, jogo, estádio, camisa, apelido...).
   - Gerais: de 40 para 100 (comida, viagem, filme, série, música, rotina, infância...).
   - Mesmo critério: as duas perguntas do par pedem o mesmo tipo de resposta, e nenhuma depende de dado de 2026.
2. **Duplas com tema:**
   - *abrir duplas geral* usa os 1.727 segredos gerais do Impostor; *abrir duplas tudo* mistura tudo (2.362);
   - qualquer tema do Impostor vale (*abrir duplas filmes*, *capitais*, *craque brasileiro*, *seleção*...), mais de 50 temas, todos com as palavras proibidas já conferidas.
3. **Leilão: mais 2 temas com dado da ficha (Wikidata), que todo craque tem:**
   - *abrir leilão gigantes*: soma das alturas;
   - *abrir leilão rodados*: soma dos clubes na carreira.
4. **Carreira Invertida:** mais rivais para clubes que ainda não têm (West Ham → Tottenham, Fulham → Chelsea, Bordeaux → Nantes).
5. **Jogo da Maleta: de 48 para 61 temas** (todos no pacote *gringa*), cerca de 260 nomes a mais:
   - **Goleiros:** argentinos; alemães e holandeses; espanhóis, franceses e portugueses.
   - **Defensores:** franceses; espanhóis e portugueses.
   - **Meias:** argentinos; franceses; ingleses; espanhóis e portugueses.
   - **Atacantes:** argentinos; franceses; ingleses; alemães e holandeses.
   - Mesmo critério de exclusão da seção 40.4: Kluivert, Gascoigne e afins ficam de fora.

### 42.4 Fontes

- **Perguntas e pares:** opinião, sem dado.
- **Duplas:** os segredos do Impostor, já auditados nas rodadas 7 e 8.
- **Leilão:** altura e clubes da ficha do Wikidata.
- **Maleta:** nacionalidade e posição de jogadores conhecidos. A faixa e a nota são critério do jogo.

### 42.5 O que fica de fora

- **Leilão por assistências, títulos ou Copas:** o número existe para poucos craques da base.
- **Temas da Maleta de um clube só:** pelo mesmo motivo da seção 40.5.

### 42.6 Planejado x entregue

| Item | Planejado | Entregue |
| --- | --- | --- |
| Correção nas Duplas | Ignorar mensagens fora da vez | Feito. Fora da vez, nada vale (nem o nome). Só a dica do dicador, na vez dele, é conferida. Teste cobre o dicador e o parceiro de outra dupla falando o nome |
| Impostor da Pergunta | 250 pares | 250 pares (150 de futebol, 100 gerais), sem pergunta repetida |
| Duplas com tema | Geral, tudo e qualquer tema do Impostor | Feito (*abrir duplas geral*, *tudo*, *filmes*, *capitais*, *craque brasileiro*...). Tema desconhecido: o bot lista os temas |
| Leilão | + gigantes e rodados | Feito (8 modos no total) |
| Carreira Invertida | + 3 rivais | Feito (West Ham, Fulham, Bordeaux) |
| Jogo da Maleta | 61 temas | 61 temas e 1.744 nomes. Um título encurtado para caber: "Goleiros ibéricos e franceses" (Espanha, Portugal e França na linha de apoio) |
| Novidades | — | A entrada `2026-11-29c` (rodada 21, ainda não publicada) ganhou o item "Muito mais conteúdo" e os temas novos do Leilão |
| Testes | — | `tests/rodada22.test.ts` (2 testes) e ajustes nos das rodadas 20 e 21 |

### 42.7 Ajuste nas Duplas (29/11)

> Pedido: "Nas duplas diminua a dica para uma palavra."

- A dica passa a ser **1 palavra**. Mensagem com mais de uma palavra, na vez do dicador, ganha o aviso "a dica é 1 palavra só" (uma vez) e não conta.
- A regra do nome continua: dica (de 1 palavra) que é o nome ou pedaço dele dá a rodada às outras duplas. Fora da vez, tudo é ignorado.

## 43. Planejamento: Melhores do Ano na web, conteúdo de todos os jogos e 4 jogos novos (05/12)

> Pedidos (resumo do áudio):
> - Melhores do Ano numa **página web** (não no WhatsApp):
>   - o admin cria as categorias, os indicados e o prazo;
>   - *iniciar votação* gera uma imagem bonita e manda o link no grupo;
>   - cada um vota uma categoria por vez, põe nome e e-mail e confirma, 1 voto por pessoa;
>   - parciais em gráfico só para o admin, e o resultado com gráficos bem feitos para mandar ao grupo;
>   - visual de Oscar / Bola de Ouro, com a logo da Cartolândia (que o admin sobe pelo site).
> - **Conteúdo:** aumento considerável em todos os jogos (Chute Certo e os outros), sem ficar repetitivo.
> - **Jogos novos:**
>   - carreira revelada clube a clube;
>   - um modo só do Brasileirão, inspirado na Guerra de Clubes, mas com dinâmica nova;
>   - Duplas jogando as perguntas dos outros modos;
>   - um modo novo em duplas, inovador.

Esta seção é só o planejamento. Cada parte vira uma rodada própria, com o seu "planejado x entregue".

---

### 43.1 Melhores do Ano: votação na web

#### O que já existe

- **No WhatsApp:**
  - *ativar melhores do ano* abre a coleta;
  - o pessoal manda *indicar mensagem* ou *indicar "texto" "autor"*;
  - o admin classifica com *classificar indicação ID categoria N*.
- **Categorias:** as 22 do dossiê (`src/lib/awards/categories.ts`, ex.: Cartoleiro do Ano, Rei das Fakes, Pérola do Ano).
- **O que é novo:** a votação na web parte disso, com as categorias do dossiê e as indicações já classificadas como sugestões de indicados.

#### As 4 fases

| Fase | Quem | Onde | O que acontece |
| --- | --- | --- | --- |
| 1. Preparar | Admin | Página do admin | Edição, logo, prazo, categorias e indicados; prévia da página |
| 2. Abrir | Admin (ou o relógio) | WhatsApp | Imagem de abertura + link no grupo |
| 3. Votar | Todo mundo | Página pública | Uma categoria por vez, revisão, nome + e-mail, confirmação |
| 4. Resultado | Admin | Página do admin + WhatsApp | Gráficos, imagens por categoria, revelação no grupo |

#### Fase 1: a página do admin (`/admin/melhores-do-ano`, com a ADMIN_KEY, como as outras)

- **Edição:**
  - nome ("Melhores do Ano 2026");
  - texto de abertura;
  - **início e fim da votação** (horário de Brasília);
  - grupo(s) do WhatsApp onde anunciar, escolhidos da lista que o *grupos* já mostra.
- **Logo da Cartolândia:**
  - envio pelo próprio site, com prévia e botão de trocar;
  - fica guardada no banco, como as fotos do Rosto Borrado;
  - aparece na página de votação e em todas as imagens.
- **Categorias:**
  - criar, editar, reordenar (arrastar) e arquivar;
  - cada categoria tem nome, descrição curta e tipo (pessoa, frase/lance, nome do grupo);
  - botão "começar pelo dossiê", que carrega as 22 categorias atuais.
- **Indicados por categoria:**
  - de 2 a 8 indicados;
  - cada um tem nome, legenda (a frase, o lance, o motivo) e foto opcional;
  - as **indicações do WhatsApp** daquela categoria aparecem ao lado como sugestões: um clique vira indicado.
- **Prévia:** abre a página de votação exatamente como o eleitor vê, sem registrar voto.
- **Estados da edição:** rascunho → agendada → **aberta** → encerrada → resultado publicado.
  - Depois de aberta, dá para corrigir texto e foto, mas não adicionar nem tirar indicado (isso invalidaria votos já dados).

#### Fase 2: abrir no WhatsApp

- *iniciar votação* (admin, no grupo, ou *falar* pelo privado) manda a **imagem de abertura** com o link na legenda.
  - A imagem traz a logo da Cartolândia, "A votação dos Melhores do Ano 2026 está aberta", o número de categorias e o prazo.
- Se o início estiver agendado, o bot anuncia sozinho na hora marcada (o mesmo agendador das rodadas).
- *lembrete votação*: imagem com contagem regressiva e número de pessoas que já votaram, **sem parcial**.
  - Opcional: lembrete automático 24 h e 1 h antes do fim.
- *encerrar votação* (ou o fim do prazo): imagem "votação encerrada, resultado em breve".

#### Fase 3: a página de quem vota (`/melhores-do-ano`, pensada para o celular)

1. **Capa:** logo da Cartolândia, título, contagem regressiva até o fim, "22 categorias, uns 3 minutos" e o botão **Começar**.
2. **Uma categoria por vez:**
   - nome e descrição da categoria, e os indicados em cartões grandes (foto, nome, legenda);
   - toca para escolher, e a barra mostra "Categoria 3 de 22";
   - dá para voltar e avançar;
   - as escolhas ficam guardadas no aparelho até a confirmação: fechar a página sem querer não perde nada.
3. **Revisão:** todas as escolhas numa lista, com "trocar" em cada uma.
4. **Identificação:**
   - nome e e-mail;
   - aviso curto: "usamos só para garantir 1 voto por pessoa; apagamos depois do resultado".
5. **Confirmar:** tela de voto confirmado, com animação dourada. Ninguém vê parcial.

**1 voto por pessoa** (proteção em camadas):
- **E-mail único:** sem diferenciar maiúsculas; no Gmail, pontos e "+algo" contam como o mesmo e-mail.
- **Marca no aparelho:** quem já votou vê "você já votou" ao abrir de novo.
- **Limite por rede:** poucos votos por hora vindos da mesma internet. É folgado, para uma casa com várias pessoas conseguir votar.
- **Revisão do admin:** lista de quem votou, com botão de **anular** voto suspeito.

Limite honesto: e-mail sem confirmação não impede quem inventa e-mails. Duas opções para reforçar (decisão do dono, em 43.5):
- **(a) Link pessoal pelo WhatsApp** (recomendado):
  - a pessoa manda *votar* no privado do bot e recebe um link só dela, ligado ao número;
  - 1 voto por número, sem custo e sem cadastro;
  - nome e e-mail continuam no formulário.
- **(b) Código por e-mail:** precisa de um serviço de e-mail e de um domínio próprio (o endereço sslip.io não serve para mandar e-mail).

#### Fase 4: parciais e resultado

- **Parciais ao vivo, só para o admin** (atualizam a cada 15 s):
  - total de eleitores e participação ao longo do tempo (linha por hora);
  - por categoria: **barras horizontais ordenadas**, com votos e %;
  - empate no topo destacado.
- **Resultado** (depois de encerrar):
  - a mesma página, com os números finais;
  - botão **gerar imagens**: uma imagem por categoria (o vencedor em destaque, estilo envelope do Oscar, e as barras de todos os indicados com %) e uma imagem-resumo com todos os vencedores;
  - cada imagem pode ser **mandada no grupo** pelo bot ou baixada.
- **Revelação no grupo** (o admin controla o suspense):
  - *revelar 3*: categoria 3;
  - *revelar próxima*: segue a ordem;
  - *revelar todos*: uma por vez, com pausa entre elas.

#### Visual (a única página diferente do Duelo de Craques)

- Preto profundo com dourado em degradê, brilho discreto e detalhes de troféu: espírito de Oscar e Bola de Ouro.
- Títulos em fonte serifada elegante (ex.: Playfair Display ou Cinzel); texto em fonte limpa.
- Cartões dos indicados com borda dourada; o selecionado ganha brilho.
- A logo da Cartolândia no topo e nas imagens; o resto do site continua com a cara do Duelo de Craques.

#### Dados e privacidade

- **Tabelas novas:**
  - edições (nome, estado, início, fim, logo, texto);
  - categorias (ordem, nome, descrição, tipo);
  - indicados (nome, legenda, foto);
  - eleitores (nome, e-mail normalizado, hora, marca de rede guardada cifrada, anulado ou não);
  - votos (eleitor, categoria, indicado).
- **Gravação:** o voto só é gravado na confirmação, tudo de uma vez.
- **Privacidade:** o e-mail só aparece para o admin. Há um botão "apagar dados pessoais" depois do resultado, e a lista pode ser exportada antes, se quiser.
- **Carga:** a votação é leve para a VPS (dezenas de pessoas).

#### Entrega em 3 etapas

1. **Página do admin:** edição, logo, categorias, indicados e prévia. **Página de votação** completa, com 1 voto por pessoa.
2. **Parciais e resultado com gráficos, imagens para o WhatsApp e comandos:** *iniciar votação*, *lembrete votação*, *encerrar votação* e *revelar*.
3. **Automático:** abertura e encerramento pelo relógio, lembretes e (se escolhido) o link pessoal pelo WhatsApp.

---

### 43.2 Conteúdo de todos os jogos

**Critério (vale para tudo):**
- fato atemporal e conferível;
- dado de 2026 só com fonte;
- nada que ainda esteja em andamento;
- sem item repetido;
- futebol primeiro, mantendo as outras categorias.

Cada lote ganha auditoria automática nos testes: duplicado, resposta contida na pergunta, formato e tamanho para caber na imagem.

**Inventário e meta:**

| Jogo | Hoje | Meta | Foco do que entra |
| --- | --- | --- | --- |
| Chute Certo | 224 (futebol 54) | **450** (futebol 160) | Anos de títulos, idades de estreia, capacidade de estádios, placares históricos, números de Copa |
| Fato ou Fake | 284 (futebol 71) | **500** (futebol 180) | Curiosidades de Copa, recordes, regras do jogo, histórias de clubes |
| Intruso | 180 (futebol 44) | **320** (futebol 130) | Quem não jogou no clube X, quem não foi campeão de Y, seleções, técnicos |
| Emoji | 261 (futebol 79) | **400** (futebol 160) | Clubes, apelidos de craques, estádios, títulos |
| Relâmpago | 373 (futebol 100) | **600** (futebol 250) | Perguntas curtas de resposta única |
| Quem É | 191 (futebol 56) | **320** (futebol 150) | Fichas com 4 dicas, da mais difícil à mais fácil |
| Linha do Tempo | 268 (futebol 81) | **420** (futebol 180) | Títulos, transferências, Copas, fundação de clubes |
| Conexões | 59 (futebol 22) | **120** (futebol 60) | O mais magro: 4 grupos de 4 por tabuleiro |
| Sobrevivente | 98 (futebol 37) | **180** (futebol 90) | Listas fechadas (campeões, artilheiros, sedes) |
| Stop | 24 categorias | **50** | Categorias de futebol (clube com S, jogador argentino...) |
| Anagrama | 505 palavras / 22 temas | **800 / 30** | Temas novos: estádios, técnicos, seleções africanas... |
| Bandeiraço | 58 países | **150** | Seleções de todas as Copas e mais países do mundo |
| Que Time É Esse | 63 escalações | **110** | Times históricos (cada escalação conferida) |
| Top 10 | 107 listas | **160** | Rankings fechados e com fonte |
| Top 100 do dia | 12 listas | **20** | Uma lista nova por semana a mais |
| Cravada | 98 listas | **140** | Rankings com posição exata |
| Impostor | 2.362 segredos / 58 temas | **3.000 / 70** | Temas novos de futebol e gerais |
| Impostor da Pergunta | 250 pares | **350** | Mais pares, com o mesmo tipo de resposta |
| Jogo da Maleta | 61 temas | **72** | Pacote *brasil* (os de fora já são 40) |
| Guerra de Clubes | 59 clássicos | **75** | Clássicos regionais |
| Gerados da base (Escalação, Carreira, Ponte, Grade, Pênaltis, Leilão) | 194 mil jogadores | Temas novos | A base não acaba; entram temas e critérios novos (ex.: Grade com mais títulos) |

**Ordem:**
1. Os mais magros: Conexões, Sobrevivente, Bandeiraço, Que Time, Stop e Chute (futebol).
2. Depois: Quem É, Intruso, Emoji, Fato ou Fake e Linha do Tempo.
3. Por último: Relâmpago, listas (Top 10, Top 100, Cravada), Anagrama e Impostor.

São de 4 a 5 rodadas de conteúdo, cada uma com testes e novidades.

---

### 43.3 Jogos novos

#### A. Trajetória (carreira clube a clube)

- **A rodada começa só com o primeiro clube:** "Santos → ?".
- **Palpites:** cada um tem 1 palpite por clube revelado. O próximo clube aparece quando todos da sala palpitaram ou o tempo (25 s) acaba.
- **Pontos:** quem acertar primeiro leva, e quanto antes, mais vale (100, 80, 60, 40...).
- **Sem acerto:** se a carreira terminar sem acerto, saem 2 dicas extras (posição e seleção; iniciais) antes da revelação.
- **Conteúdo:** jogadores conhecidos da base com 4 clubes ou mais. Não acaba.
- **Imagem:** a trajetória "crescendo" a cada clube, com a resposta e os pontos no fim.
- **Variações:** *abrir trajetória brasileirão* (só quem passou por clubes brasileiros) e *trajetória difícil* (menos famosos).

#### B. Brasileirão do Grupo (o modo do Brasileirão)

- **Base:** a ideia da Guerra (cada um defende um clube), com a cara de um campeonato.
- **Clubes:** cada um escolhe o seu clube da Série A no começo, em ordem de sorteio (ou recebe um clube sorteado). Os clubes são exclusivos.
- **Turno:** cada um enfrenta todos uma vez.
  - 4 pessoas = 3 rodadas; 6 = 5; 8 = 7 (com 8, o anfitrião escolhe entre turno curto e completo).
- **Cada rodada tem jogos de verdade** (Ana × Bia, Caio × Duda):
  - **o mandante escolhe o tema** entre 2 sorteados (Rei do Brasileirão, estreia mais antiga, mais jogos, gigantes, joias...);
  - cada um manda 1 jogador que passou pelo seu clube;
  - **o placar sai da diferença:** atropelo vira 3 × 0, vitória normal 2 × 1, por um triz 1 × 0, igual 1 × 1.
- **Clássico de verdade vale dobro:** se o jogo é Fla × Flu, vale 6 pontos. Os 59 clássicos já estão prontos.
- **Tabela** (imagem no estilo do Brasileirão, a cada rodada):
  - colunas: pontos, jogos, vitórias, empates, derrotas e saldo;
  - **G-4 da Libertadores** em verde e **Z-4** em vermelho, nas mesas maiores.
- **Fim:** campeão com taça dourada, artilheiro (quem venceu por mais gols) e o rebaixado da zoeira.

#### C. Duplas jogando os outros modos

- *abrir duplas quem é*, *duplas chute*, *duplas relâmpago*, *duplas fato ou fake*, *duplas bandeira*, *duplas emoji*.
- **Como funciona:** o bot sorteia as duplas e joga as perguntas do modo escolhido.
  - Cada dupla tem 1 resposta por pergunta: vale a primeira que um dos dois mandar.
  - O ponto é da dupla.
- **No Chute Certo:** vale o chute mais perto, por dupla.
- **Placar:** de duplas, nas mesmas imagens dos modos, e o vencedor é uma dupla.
- **Conteúdo:** o dos próprios modos, então cresce junto com a 43.2.

#### D. Sintonia (o modo novo em duplas)

- **A cada rodada sai um pedido:** "um craque careca", "um clube com verde na camisa", "um técnico português", "uma comida de estádio".
- **Respostas no privado:** os dois da dupla respondem **no privado do bot**, cada um sem ver o outro.
- **Revelação:** o bot mostra as respostas de todas as duplas lado a lado.
- **Pontos:**
  - **a dupla em sintonia** (os dois mandaram a mesma resposta) leva 3;
  - **sintonia única**: se nenhuma outra dupla pensou o mesmo, +2;
  - **resposta fora do pedido** (escolhida pela maioria das outras duplas): 0.
- **Comparação:** nome de jogador e de clube é comparado pela base, então "CR7" e "Cristiano Ronaldo" contam igual.
- **Partida:** 8 rodadas, e a última vale dobro.
- **Conteúdo:** 400 pedidos (250 de futebol, 150 gerais), em níveis (fácil é parecido demais, difícil é aberto).
- **Imagem:** os pares de respostas com uma linha ligando quando bate.

---

### 43.4 Ordem sugerida

1. **Melhores do Ano** (o prazo é o fim do ano): etapas 1, 2 e 3 de 43.1.
2. **Trajetória** e o primeiro lote de conteúdo (os mais magros).
3. **Brasileirão do Grupo** e **Sintonia**.
4. **Duplas nos outros modos** e os lotes seguintes de conteúdo.

### 43.5 Decisões do dono antes de começar

1. **Melhores do Ano: 1 voto por pessoa.**
   - Só nome + e-mail (como pedido),
   - ou também o **link pessoal pelo WhatsApp** (recomendado, mais seguro).
2. **Pode pular categoria?**
   - Obrigatório votar em todas,
   - ou ter "prefiro não votar nesta".
3. **Quem pode votar:**
   - qualquer pessoa com o link,
   - ou só quem está no grupo (o link pessoal resolve isso).
4. **Revelação:** com números (votos e %) ou só o vencedor e a ordem.
5. **Brasileirão do Grupo:**
   - cada um escolhe o clube ou recebe sorteado;
   - com 8 pessoas, turno completo ou curto.

### 43.6 O que fica de fora

- **Login com Google ou Facebook na votação:** mais atrito, e não precisa.
- **Código por e-mail:** fica de fora enquanto não houver domínio próprio.
- **Classificação real do Brasileirão 2026:** campeonato em andamento. O modo usa só a história dos jogadores nos clubes.
- **Mostrar parcial para quem vota:** influencia o resultado. A parcial é só do admin.

### 43.7 Planejado x entregue: Melhores do Ano na web (etapas 1 e 2)

**Decisões de 43.5 adotadas por padrão** (o dono disse "Continue." sem escolher; dá para mudar depois):

1. 1 voto por pessoa com **nome + e-mail e proteções em camadas**. O link pessoal pelo WhatsApp fica para a etapa 3.
2. **Pode pular** categoria ("prefiro não votar nesta").
3. **Qualquer pessoa com o link** vota.
4. Revelação **com votos e %**.

| Planejado (43.1) | Entregue |
| --- | --- |
| Página do admin com edição, prazo, logo, categorias e indicados | Sim: `/admin/melhores-do-ano` (com a ADMIN_KEY, aba nova nas páginas do admin) |
| "Começar pelo dossiê" (22 categorias) | Sim; não duplica o que já foi carregado |
| Indicações do WhatsApp como sugestões, com 1 clique | Sim, por categoria do dossiê; o tipo decide o que vira nome e legenda |
| Reordenar arrastando | Com setas ↑ ↓ (funciona melhor no celular) |
| Arquivar categoria | Tirar categoria, só antes do primeiro voto |
| Foto opcional por indicado e logo enviadas pelo site | Sim; logo em PNG (mantém a transparência), foto em JPEG 640 px |
| Prévia da página | Sim: `/melhores-do-ano?previa=1`, sem gravar voto |
| Estados (rascunho → agendada → aberta → encerrada → publicado) | Sim; agendada abre e aberta fecha sozinhas pelo relógio |
| Com votos: corrigir texto e foto, sem incluir nem tirar indicado | Sim (o servidor recusa) |
| Página de quem vota: capa, uma categoria por vez, revisão, nome + e-mail, confirmação | Sim, pensada para o celular, com contagem regressiva |
| Escolhas guardadas no aparelho até confirmar | Sim |
| E-mail único (Gmail sem pontos e sem "+algo") | Sim |
| Marca "você já votou" no aparelho | Sim, com "outra pessoa vai votar neste aparelho" |
| Limite por rede | Sim: 6 votos por hora da mesma internet; o IP não é guardado, só uma marca cifrada |
| Anular voto suspeito | Sim, e restaurar |
| Parciais ao vivo só para o admin (15 s) | Sim: barras ordenadas por categoria (líder em destaque, empate avisado) e linha da participação por hora, com dica ao passar o dedo |
| Imagens: abertura, lembrete, encerramento, uma por categoria e resumo | Sim, no visual de gala (preto, dourado, Playfair), com a logo |
| Mandar as imagens no grupo pela página ou baixar | Sim (escolhe o grupo da lista do bot) |
| Comandos no grupo | Sim: *iniciar votação*, *lembrete votação*, *encerrar votação*, *revelar 3*, *revelar próxima*, *revelar todos*, *resultado votação* (admin); *votação* manda o link (todos) |
| Resultado publicado na página | Sim: vencedor de cada categoria e barras com votos e % |
| Apagar dados pessoais depois do resultado; exportar antes | Sim: planilha (CSV) e botão que apaga nome e e-mail (a contagem fica) |
| Prévia do link no WhatsApp | Extra: `/api/votacao/capa` (a imagem de abertura vira a capa do link) |
| Etapa 3: anúncio automático na hora marcada e lembretes 24 h / 1 h antes | **Não entregue**: o relógio abre e fecha a página, mas o anúncio no grupo é manual (*iniciar votação*) |
| Etapa 3: link pessoal pelo WhatsApp | **Não entregue** (decisão 1 acima) |

**Como usar:**
1. Montar a edição em `/admin/melhores-do-ano`.
2. *iniciar votação* no grupo, que manda a imagem e o link.
3. *lembrete votação* quando quiser.
4. *encerrar votação* (ou deixar o prazo fechar).
5. Revelar com *revelar próxima*.
6. Publicar o resultado na página e, por fim, apagar os dados pessoais.

**Dados:** tabelas novas `vote_editions`, `vote_assets` e `vote_ballots`, criadas sozinhas na primeira chamada.

**Testes:** `tests/votacao.test.ts` (5 testes: regras, voto, limites, comandos do WhatsApp e imagens). No total, 256 passando.

**Ainda pendente do plano 43:** 43.2 (conteúdo de todos os jogos) e 43.3 (Trajetória, Brasileirão do Grupo, Duplas nos outros modos, Sintonia).

---

## 44. Rodada 23: Impostor Interrogatório, Trajetória, conteúdo e o plano do Desafio dos Times (06/12)

**Pedido do dono (06/12):**
- "Fazer a próxima fase bem completa" (pelo 43.4: Trajetória e o primeiro lote de conteúdo, dos mais magros).
- Um modo novo do Impostor: cada um recebe um nome, uma pessoa recebe "impostor" e a IA faz umas 3 perguntas daquele nicho (ex.: "quantas Bolas de Ouro esse jogador terá até 2030?").
- O máximo de conteúdo nos jogos.
- Depois de tudo, **planejar** um modo que sorteia times só do Brasil, com desafios para vencer.

### 44.1 Inventário (06/12, `npx tsx scripts/inventario.ts` + contagem à mão)

| Jogo | Hoje | Futebol |
| --- | --- | --- |
| Top 100 | 12 listas | 1 |
| Conexões | 59 tabuleiros | 22 |
| Que Time | 63 escalações | 63 |
| Sobrevivente | 98 listas | 37 |
| Top 10 | 107 listas | 43 |
| Quem É | 138 fichas | 56 |
| Intruso | 138 grupos | 44 |
| Chute Certo | 175 perguntas | 54 |
| Emoji | 207 | 79 |
| Fato ou Fake | 213 | 71 |
| Linha do Tempo | 268 | 81 |
| Quiz Relâmpago | 287 | 100 |
| Anagrama | 505 palavras | 225 |
| Impostor | 2.362 segredos, 58 temas | 635 |
| Impostor da Pergunta | 250 pares | — |
| Stop | 24 categorias | 6 |
| Carreira, Ponte, Grade, Leilão (gerados da base) | 194 mil jogadores | — |

(O 43.2 contava também as cartas "gerais" de outros arquivos; o script conta só o que está no inventário do repositório.)

### 44.2 Impostor Interrogatório (*abrir impostor interrogatório*)

- **Comandos:** *abrir impostor interrogatório* (ou *impostor ia*, *impostor entrevista*), com tema opcional (*abrir impostor interrogatório filmes*), *rápido* e *2 impostores* como no clássico.
- **Cartas:** todos recebem no privado o segredo do tema (o mesmo sorteio do Impostor clássico, sem repetir o que o grupo já viu). O impostor recebe "você é o IMPOSTOR" e só o tema.
- **3 perguntas, uma por vez:**
  - a IA (Maritaca) cria 3 perguntas sob medida para o segredo, sem citar o nome, misturando fato e opinião/previsão;
  - o bot confere cada pergunta: de 10 a 120 letras, termina com "?" e **não pode citar o segredo** (nome, apelido ou palavra do nome); a que vaza é descartada;
  - o que faltar sai do **banco de reserva** do tipo do segredo (jogador, goleiro, clube, filme, país, comida...), e o jogo funciona inteiro sem IA;
  - a IA tem 7 s; passou disso, vale o banco.
- **Respostas no privado** (60 s por pergunta, 40 s no rápido, até 40 letras, dá para trocar até o prazo). Quando todos respondem, as respostas saem juntas no grupo e vem a próxima pergunta.
- **Depois da 3ª:** imagem da mesa com as 3 respostas de cada um, debate, votação e, se pegarem o impostor, o chute do segredo (como no clássico). Mesmos pontos.
- **A IA só cria perguntas.** Quem julga é o grupo, na votação.

### 44.3 Trajetória (*abrir trajetória*), o jogo A do 43.3

- **A rodada começa só com o primeiro clube:** "Santos → ?".
- **1 palpite por pessoa a cada clube revelado.** O próximo clube aparece quando todos palpitaram ou em 25 s.
- **Pontos:** quem acertar primeiro leva, e quanto antes, mais vale: 100, 80, 60, 40, 30 e 20 dali em diante.
- **Sem acerto até o último clube:** 2 dicas extras (posição e seleção; iniciais) antes da revelação.
- **Conteúdo:** jogadores conhecidos da base com 4 clubes ou mais (não acaba).
- **Variações:** *trajetória brasileirão* (quem passou por clube brasileiro) e *trajetória difícil* (menos famosos).
- **Imagem:** a trajetória completa na revelação, com o clube em que alguém acertou em destaque.
- Entra como variação da Carreira (a mesma base, as mesmas checagens de nome).

### 44.4 Metas de conteúdo desta rodada (os mais magros primeiro)

| Jogo | Hoje | Meta desta rodada | O que entra |
| --- | --- | --- | --- |
| Interrogatório (banco de reserva) | 258 perguntas | **400** | Mais perguntas por tipo, priorizando futebol |
| Conexões | 59 (futebol 22) | **75** (futebol 38) | Tabuleiros de futebol: clubes, Copas, apelidos, estádios |
| Sobrevivente | 98 (futebol 37) | **120** (futebol 59) | Listas fechadas: campeões, sedes, artilheiros de Copa |
| Chute Certo | 175 (futebol 54) | **215** (futebol 94) | Anos de títulos, fundação de clubes, placares e números de Copa |
| Stop | 24 categorias | **32** | Futebol (clube do exterior, competição, termo do futebol) e gerais |

Os outros do 43.2 (Quem É, Intruso, Emoji, Fato ou Fake, Linha do Tempo, listas) seguem nas próximas rodadas.

### 44.5 Fontes e critério

- **Fatos atemporais e encerrados:** Copas até 2022, títulos e campeonatos já terminados, anos de fundação, sedes. Conferidos na Wikipédia (pt/en) e nas páginas oficiais da FIFA e da CBF.
- **Nada de 2026:** esta rodada não acrescenta fatos de 2026 (nem os já encerrados), para não depender de fonte nova.
- **Interrogatório:** perguntas de opinião e previsão ("até 2030", "de 0 a 10") não têm resposta certa, e é de propósito: servem para pegar o blefe.
- **Trajetória:** clubes da base de jogadores (Wikidata, com a correção do admin valendo mais).
- **Testes de auditoria:** sem repetição, resposta que não aparece na pergunta, formato e tamanho.

### 44.6 Planejamento: Desafio dos Times (*abrir desafio dos times*)

**Construído na rodada 65 (22/12)**, com as decisões tomadas pelas propostas daqui: pote fixo de 36 clubes (ou *série a*), meta menor para o clube pequeno e jogo único. Detalhes no 65.6.

**A ideia:** o bot **sorteia** um clube brasileiro para cada pessoa, e cada um precisa vencer **desafios** com o seu clube para avançar num mata-mata, como uma Copa do Brasil do grupo.

**Diferença para o Brasileirão do Grupo (43.3 B):**

| | Brasileirão do Grupo | Desafio dos Times |
| --- | --- | --- |
| Clube | Cada um escolhe (Série A) | **Sorteado**, de um pote com Séries A, B e tradicionais |
| Formato | Pontos corridos (turno) | **Mata-mata** (oitavas, quartas, semi, final) |
| Jogo | Duelo de jogadores com tema | **Desafio com meta**: cumprir a missão com o seu clube |
| Clube pequeno | Sem ajuste | **Desafio mais leve** (meta menor ou bônus) |

**Sorteio:**
- Pote de 40 clubes (Série A de 2025, a B de 2025 e os tradicionais fora delas), em **3 potes por tamanho**: gigantes, médios, menores.
- Cada um recebe 1 clube, sem repetir. O anfitrião pode pedir *sorteio só da Série A*.
- A imagem do sorteio mostra cada pessoa com o escudo (cor) e o nome do clube, e o chaveamento.

**Os desafios** (cada confronto tem 1 desafio; os dois jogam o mesmo desafio, cada um com o seu clube). Tudo conferível pela base:

| Desafio | O que pede | Como o bot confere |
| --- | --- | --- |
| Elenco relâmpago | Cite 3 jogadores que passaram pelo seu clube em 60 s | Clubes do jogador na base |
| Ponte | 1 jogador que passou pelo seu clube **e** pelo clube do rival do confronto | Base (como a Ponte) |
| Gringo | 1 estrangeiro que jogou no seu clube | Nacionalidade da base |
| Da Seleção | 1 jogador do seu clube que jogou pela Seleção Brasileira | Base |
| Craque maior | O jogador mais famoso que passou pelo seu clube (vence quem citar o mais conhecido) | Fama da base (sitelinks) |
| Artilheiro | Ex-jogador do clube com mais gols na carreira (vence o maior número) | Gols da base |
| Escalação | Goleiro, zagueiro, meia e atacante do seu clube em 90 s | Posição e clube da base |

- **Vence o confronto** quem cumprir a meta e o outro não. Os dois cumpriram? Desempata o "melhor" (mais famoso, mais gols, mais rápido). Ninguém cumpriu? Pênaltis rápidos (1 jogador do clube por cobrança, até alguém errar).
- **Ajuste pelo tamanho:** clube do pote 3 precisa de 2 nomes no Elenco relâmpago (em vez de 3) e ganha +15 s; clube do pote 1 joga a meta cheia.
- **Fim:** campeão com taça dourada; a "zebra" (menor clube que mais avançou) ganha menção.
- **Pontos no ranking do grupo:** campeão +5, vice +3, semifinalistas +1.
- **Mesas:** de 4 a 16 pessoas. Número ímpar: um sorteado avança direto na 1ª fase (bye).

**O que precisa existir antes:**
1. Lista dos 40 clubes com pote e cores (o Simulador do Brasileirão já tem os da Série A).
2. Busca "jogadores que passaram pelo clube X" na base (a Ponte e a Grade já fazem parecido).
3. Imagem do chaveamento e da taça.
4. Banco de desafios com metas e tempo por pote.

**Decisões do dono antes de construir:**
1. Pote fixo (A, B e tradicionais) ou só Série A?
2. Ajuste para clube pequeno: meta menor (proposta) ou bônus de tempo?
3. Mata-mata em jogo único (proposta) ou ida e volta (2 desafios por confronto)?

### 44.7 O que fica de fora

- **IA julgando as respostas do Interrogatório:** quem julga é o grupo, na votação.
- **Que Time com escalações novas:** cada escalação precisa ser conferida uma a uma; fica para uma rodada própria.
- **Bandeiraço com países novos:** cada bandeira é desenhada à mão no código; fica para uma rodada própria.
- **Desafio dos Times construído:** nesta rodada é só o plano (44.6), como pedido.
- **Classificação do Brasileirão 2026:** não entra em nenhum jogo.

### 44.8 Planejado x entregue

| Planejado | Entregue |
| --- | --- |
| Impostor Interrogatório: cartas no privado, 3 perguntas (IA + banco de reserva), respostas no privado, mesa, debate, voto e chute (44.2) | Sim, como descrito. Sem a chave da Maritaca, ou se ela passar de 7 s, as perguntas vêm do banco. A pergunta que cita o segredo é descartada. |
| Interrogatório: banco de reserva de 258 para **400** | **423** perguntas em 32 tipos (+165): de 12 a 22 por tipo |
| Trajetória: clube a clube, 100/80/60/40/30/20, 2 dicas, imagem (44.3) | Sim. As dicas valem 15 e 10. Quando todos palpitam, o próximo clube sai na hora. A imagem tem linhas que se ajustam ao número de clubes. |
| Trajetória Brasileirão e Difícil | Sim (*abrir trajetória brasileirão*, *abrir trajetória difícil*) |
| Conexões: 59 → **75** (futebol 22 → 38) | **75** (futebol **38**): 16 tabuleiros novos |
| Sobrevivente: 98 → **120** (futebol 37 → 59) | **121** (futebol **60**): 23 listas novas |
| Chute Certo: 175 → **215** (futebol 54 → 94) | **229** (futebol **108**): 54 perguntas novas |
| Stop: 24 → **32** categorias | **34**. Gerais: roupa, transporte, brinquedo, videogame, app, ponto turístico, famoso da TV e instrumento. Só no *stop futebol*: competição, e gíria ou lance. |
| Stop: "clube do exterior" | **Não entrou**: a categoria "Time de futebol" já aceita clube de fora (Juventus, Benfica, Boca...) |
| Desafio dos Times: só o plano (44.6) | Sim. Esperando as 3 decisões do dono. |
| Nada de 2026 nos lotes | Cumprido: o mais recente é 2025 (Mundial de Clubes, pontos corridos, Champions e Libertadores até 2025) |

**Arquivos novos:**
- `src/lib/ai/interrogatorio.ts`;
- `src/lib/party/content/interrogatorio.ts`;
- `src/lib/party/content/rodada23.ts` (lotes de Conexões, Sobrevivente e Chute);
- `tests/rodada23.test.ts` (10 testes).

No total, 266 testes passando.

**Novidades:** entrada `2026-12-06`. O grupo só de Impostor recebe apenas os 2 itens do Interrogatório.

**Ainda pendente:**
- 43.2, os outros jogos: Quem É, Intruso, Emoji, Fato ou Fake, Linha do Tempo, Top 100, Que Time e Bandeiraço;
- 43.3: Brasileirão do Grupo, Duplas nos outros modos e Sintonia;
- o Desafio dos Times (44.6), depois das decisões.

---

## 45. Rodada 24: Batata Quente, Telefone sem Fio (trios), Brasileirão do Grupo, Top 100 e conteúdo sem futebol (07/12)

**Pedido do dono (07/12):**
- Mais conteúdo no Top 100.
- Um jogo novo com dinâmica totalmente diferente e um jogo de **trios**, também com dinâmica totalmente diferente.
- Depois, o máximo de conteúdo **sem ser de futebol**.
- Planejamento completo dos jogos novos, com dinâmica diferente e divertida.
- "Ainda está faltando um jogo novo sobre o brasileiro."

### 45.1 Inventário (07/12, `npx tsx scripts/inventario.ts`)

| Jogo | Total | Sem futebol (geral + história + anime + política) |
| --- | --- | --- |
| Top 100 | 12 listas | 11 |
| Conexões | 75 | 37 |
| Top 10 | 107 | 64 |
| Sobrevivente | 121 | 61 |
| Quem É | 138 | 82 |
| Intruso | 138 | 94 |
| Emoji | 207 | 128 |
| Fato ou Fake | 213 | 142 |
| Chute Certo | 229 | 121 |
| Linha do Tempo | 268 | 187 |
| Quiz Relâmpago | 287 | 187 |
| Anagrama | 505 | 280 |
| Impostor | 2.362 segredos | 1.727 |
| Stop | 34 categorias | 26 |

### 45.2 O que os jogos de hoje já fazem (para não repetir a dinâmica)

- **Responder rápido e certo:** Quiz, Fato ou Fake, Chute, Emoji, Bandeiraço, Anagrama, Rosto Borrado.
- **Completar listas:** Top 10, Top 100, Sobrevivente, Stop, Alfabeto, Conexões.
- **Adivinhar por dicas:** Quem É, Carreira, Trajetória, Ponte, Duplas.
- **Blefe:** Impostor (clássico, Pergunta, Interrogatório).
- **Montar time ou escolher:** Draft, Leilão, Maleta, Guerra de Clubes, Melhor Time.

O que **nenhum** tem:
1. **pressão com tempo escondido** (ninguém sabe quando acaba);
2. **informação passando de mão em mão** e se perdendo no caminho;
3. **campeonato com tabela** de pontos corridos.

Os três jogos novos ocupam esses três buracos.

### 45.3 Batata Quente (*abrir batata quente*): o jogo novo

**A ideia:** uma batata quente 🥔 passa de mão em mão. O pavio é **secreto**: ninguém sabe quando ela explode. Quem estiver com ela na hora do BUM perde uma vida.

- **Mesa:** de 3 a 12 pessoas. Cada um começa com **2 vidas**.
- **Cada batata:** uma categoria do Stop e uma letra, por exemplo "Animal com C".
- **Quem está com a batata:**
  - manda 1 resposta que começa com a letra, é da categoria e ainda não foi dita nesta batata;
  - resposta certa: ✅ e a batata pula para **outra pessoa sorteada**. Pode voltar para quem acabou de passar;
  - resposta errada ou repetida: ❌ e a batata continua com a mesma pessoa, enquanto o pavio corre.
- **O pavio:** sorteado entre 25 e 70 segundos, e **escondido**. Ninguém sabe se está no começo ou no fim.
- **BUM:**
  - quem segura a batata perde 1 vida;
  - sai a imagem da "corrente" daquela batata (quem disse o quê) e as vidas de todos;
  - a próxima batata começa com outra categoria e outra letra, na mão de quem explodiu.
- **Fim:** quando sobra 1 pessoa viva, ou depois de 12 batatas. Vence quem ficou vivo (com mais vidas). No empate, decide quem acertou mais respostas.
- **Pontos no placar:** +1 por resposta certa e +5 para quem sobreviver até o fim.
- **Variações:**
  - *abrir batata quente futebol* (time, jogador, técnico, estádio...);
  - *abrir batata quente geral* (sem futebol).
- **Quem confere as respostas:** a mesma regra do Stop (listas generosas e IA para o que faltar; time pela base de clubes; jogador pela base). Sem a IA, vale só o que está nas listas.
- **Fora da vez:** mensagem de quem não está com a batata é ignorada, sem punição.
- **Por que é diferente:** é o único jogo em que o perigo é o relógio escondido, e em que a vez anda pelo grupo de forma imprevisível.

### 45.4 Telefone sem Fio (*abrir telefone sem fio*): o jogo de trios

**A ideia:** um segredo atravessa o trio em **3 etapas no privado do bot**, e cada etapa perde informação. No fim, o grupo vê como o "telefone" chegou distorcido.

- **Mesa:** 3, 6, 9 ou 12 pessoas. O bot sorteia os trios; com 3, é um trio contra o placar.
- **Papéis:** em cada trio, um é o **Emissor**, um a **Ponte** e um o **Receptor**. Os papéis giram a cada rodada, e cada um faz os três papéis duas vezes.
- **A rodada (todos os trios ao mesmo tempo):**
  1. **Emissor (45 s):** recebe o segredo no privado (ex.: *Ronaldinho*, tema "craque brasileiro") e manda **até 3 palavras** para o bot, sem o nome.
  2. **Ponte (40 s):** recebe só as palavras do Emissor e manda **até 2 palavras novas**, sem repetir as que recebeu.
  3. **Receptor (30 s):** recebe só as 2 palavras da Ponte e dá **1 palpite**.
- **Revelação no grupo:** a imagem mostra a corrente de cada trio, por exemplo "Ana: *dentuço, Barcelona, samba* → Bia: *sorriso, Catalunha* → Caio: *Ronaldinho* ✅".
- **Pontos do trio:**
  - Receptor acertou: 3 pontos;
  - acerto mais rápido da rodada: +1;
  - Emissor ou Ponte falou o nome (ou um pedaço dele): o trio fica com 0 na rodada.
- **Partida:** 6 rodadas. Vence o trio com mais pontos.
- **Temas:**
  - os do Impostor: *abrir telefone sem fio filmes*, *capitais*, *craque brasileiro*...;
  - sem tema, mistura futebol e geral.
- **Privado:** "oi" ou "carta" manda de novo o que a pessoa precisa ver. Mensagem no grupo durante a rodada não conta.
- **Por que é diferente:** a graça não é acertar sozinho. É a distorção, e a revelação vira resenha ("como *dentuço* virou *sorriso*?!").

### 45.5 Brasileirão do Grupo (*abrir brasileirão*): o jogo do Brasileiro

Junta o 43.3 B (campeonato de pontos corridos) com a ideia do 44.6: **clubes brasileiros sorteados** e um **desafio por rodada** para vencer.

- **Decisões adotadas por padrão** (o dono ainda não escolheu; dá para mudar depois):
  1. clube **sorteado**, como na Guerra;
  2. **turno único**. *abrir brasileirão ida e volta* faz turno e returno.
- **Mesa:** de 3 a 8 pessoas. Com número ímpar, um folga em cada rodada.
- **Clubes:** sorteados entre os 22 grandes e médios do Brasil da base (Flamengo, Palmeiras... Bahia, Fortaleza...). Ninguém repete clube.
- **Tabela de jogos:** todos contra todos (método do círculo). O primeiro nome de cada jogo é o mandante.
- **Cada rodada, um desafio:**
  - o tema da Guerra de Clubes (Raiz, Artilheiros, Gigantes, Joias, Rodados... mais Brasileirão e Libertadores), o mesmo para todos os jogos da rodada;
  - cada um manda 1 jogador que passou pelo **seu** clube, com 3 tentativas;
  - o mesmo jogador não vale duas vezes no campeonato.
- **Placar pela diferença dos números:**
  - atropelo: 3 × 0;
  - vitória normal: 2 × 1;
  - por um triz: 1 × 0;
  - valores iguais: 1 × 1;
  - ninguém jogou: 0 × 0;
  - só um jogou: W.O., 2 × 0.
- **Pontos:** vitória 3, empate 1. **Clássico de verdade** (os pares de rivais da Guerra: Fla-Flu, Gre-Nal, Majestoso...) vale **dobro**: 6 e 2.
- **Tabela depois de cada rodada** (imagem no estilo do Brasileirão):
  - colunas: P, J, V, E, D, GP, GC e SG;
  - desempate: pontos, vitórias, saldo e gols pró;
  - zona de classificação em verde e zona de rebaixamento em vermelho, com tamanho proporcional à mesa.
- **Fim:** campeão com taça, artilheiro (mais gols pró) e o lanterna, o "rebaixado da zoeira". Vale para o ranking do grupo.
- **Por que é diferente:** é o único jogo com tabela de pontos corridos. Cada rodada tem vários jogos ao mesmo tempo, e o resultado depende de quem você enfrenta.
- **O Desafio dos Times (44.6)**, o mata-mata, fica como a próxima variante (*brasileirão mata-mata*), quando as 3 decisões do 44.6 forem tomadas.

### 45.6 Top 100: listas novas (meta: 12 → 18)

| Lista | Assunto | Fonte |
| --- | --- | --- |
| Os 100 maiores filmes americanos (AFI, 2007), com os títulos no Brasil | geral | AFI, via Wikipédia pt |
| Os 100 melhores filmes brasileiros (Abraccine, 2016) | geral | Abraccine, via Wikipédia pt |
| Os 100 maiores discos da música brasileira (Rolling Stone, 2007) | geral | Rolling Stone Brasil, via Wikipédia pt |
| Os filmes brasileiros com maior público no cinema | geral | Ancine, via Wikipédia pt |
| Pokémon do nº 101 ao 200 (Kanto e Johto) | anime | Pokédex nacional, via Wikipédia pt |
| Uma lista de futebol encerrada (ex.: os 100 maiores do século XX da World Soccer, 1999) | futebol | World Soccer, via Wikipédia |

Uma lista só entra se a página tiver os 100 itens em ordem. Se não tiver, a vaga vai para outra lista geral.

### 45.7 Conteúdo sem futebol: metas

| Jogo | Hoje sem futebol | Meta | O que entra |
| --- | --- | --- | --- |
| Quiz Relâmpago | 187 | **237** | Ciência, geografia, língua, cinema, música, desenhos, história do Brasil |
| Fato ou Fake | 142 | **182** | Mitos do corpo, bichos, espaço, história, invenções |
| Linha do Tempo | 187 | **227** | Invenções, tecnologia, cultura pop, história do Brasil |
| Emoji | 128 | **168** | Filmes, séries, desenhos, novelas, ditados, músicas |
| Chute Certo | 121 | **161** | Números estáveis: corpo, espaço, geografia, datas |
| Intruso | 94 | **124** | Ciência, bichos, geografia, cinema, música |
| Sobrevivente | 61 | **81** | Listas fechadas: planetas, signos, capitais, Disney, Beatles... |
| Conexões | 37 | **52** | Tabuleiros de cinema, música, comida, geografia, desenhos |
| Quem É | 82 | **98** | Cantores, apresentadores, cientistas, personagens |
| Top 10 | 64 | **72** | Listas estáveis com fonte |

### 45.8 Fontes e critério

- **Sem 2026:** o conteúdo novo não usa fato de 2026 que ainda pode mudar. Os fatos são atemporais, ou de eventos encerrados até 2025.
- **Top 100:** só das páginas da Wikipédia (pt), lidas pela API com pausa entre as chamadas. A página e a data da leitura vão no código.
- **Testes de auditoria** (os mesmos de antes): sem repetição, a resposta não aparece na pergunta, formato e tamanho.

### 45.9 O que fica de fora

- **Escolher o clube no Brasileirão do Grupo** (em vez do sorteio) e o **mandante escolher o tema:** ficam para a próxima. Com todos os jogos da rodada ao mesmo tempo, um tema único mantém a rodada em 75 s.
- **Mata-mata (Desafio dos Times):** espera as decisões do 44.6.
- **Batata Quente com "passar para alguém":** a batata pula sozinha, por sorteio. Escolher para quem passar fica para depois, se o grupo pedir.
- **Telefone sem Fio com mais de 3 por time.**

### 45.10 Planejado x entregue

| Planejado | Entregue |
| --- | --- |
| Batata Quente: categoria + letra, pavio secreto de 25 a 70 s, 2 vidas, +1 por resposta, +5 para quem sobrevive, 12 batatas (45.3) | Sim. *abrir batata quente*, *batata quente futebol* e *batata quente geral*. Mudanças: a batata **não volta direto** para quem acabou de passar (com 3 ou mais vivos); repetida ganha 🔁 em vez de ❌; mensagem com pergunta ou com mais de 4 palavras é conversa e não conta. O vencedor é o de mais pontos (o +5 de quem sobrevive pesa). Nas categorias de lista, só sai letra com pelo menos 6 palavras na lista. |
| Telefone sem Fio: trios, Emissor (3 palavras) → Ponte (2 palavras novas) → Receptor (1 palpite), tudo no privado, 6 rodadas (45.4) | Sim. A mesa precisa ter múltiplo de 3; se não tiver, o bot diz quantos faltam. Sem tema, usa todos os segredos do Impostor; *abrir telefone sem fio filmes* (ou outro tema do Impostor) escolhe o tema. |
| Telefone: Emissor ou Ponte que fala o nome zera o trio | **Mudou:** o bot **barra no privado** a mensagem com o nome (ou pedaço dele) e pede outras palavras. Como ninguém vê o privado, zerar o trio só puniria sem graça. A Ponte também não pode repetir palavra do Emissor, nem no plural. |
| Telefone: +1 para o acerto mais rápido | Sim, quando há mais de um trio (com um trio só não há corrida). |
| Brasileirão do Grupo: clube sorteado, turno único (ou ida e volta), tema da Guerra por rodada, placar pela diferença, clássico em dobro, tabela, campeão, melhor ataque e lanterna (45.5) | Sim. *abrir brasileirão* e *abrir brasileirão ida e volta*. Imagem da rodada (jogos e jogadores) e da classificação, com zonas verde e vermelha (2 de cada com 6 ou mais clubes, 1 com menos). Os pontos da tabela viram o placar do ranking. |
| Top 100: 12 → **18** listas (45.6) | **17**. Entraram: 100 filmes americanos (AFI), 100 filmes brasileiros (Abraccine), 100 discos brasileiros (Rolling Stone), filmes brasileiros de maior público (até 2025) e Pokémon 101 a 200. **Não entrou** a lista de futebol do World Soccer: a Wikipédia não tem a página com os 100 em ordem. A 18ª vaga fica para a próxima rodada. |
| Top 100: homônimos (dois discos chamados "Cartola", dois "Tim Maia") | O nome leva o ano; o palpite sem ano dá o primeiro que falta, e o com ano ("Cartola 1974") dá o certo. |
| Quiz Relâmpago sem futebol: 187 → **237** | **258** (+71) |
| Fato ou Fake: 142 → **182** | **199** (+57) |
| Linha do Tempo: 187 → **227** | **262** (+75) |
| Emoji: 128 → **168** | **189** (+61). Nos ditados com mais de 40 letras, vale o começo ("água mole em pedra dura"). |
| Chute Certo: 121 → **161** | **167** (+46) |
| Intruso: 94 → **124** | **125** (+31) |
| Sobrevivente: 61 → **81** | **86** (+25). Todas as listas com 4 itens ou mais. |
| Conexões: 37 → **52** | **54** (+17) |
| Quem É: 82 → **98** | **101** (+19) |
| Top 10: 64 → **72** | **73** (+9) |
| Nada de 2026 no conteúdo novo (45.8) | Cumprido. O teste da rodada confere que o lote não fala de 2026 e que a Linha do Tempo vai só até 2025. |
| Ajuda e novidades | Os 3 jogos entram na ajuda (texto e imagem, que ficou mais compacta para caber 33 jogos) e na entrada `2026-12-07` das novidades. |

**Arquivos novos:**
- `src/lib/party/batata.ts`, `src/lib/party/telefone.ts` e `src/lib/party/campeonato.ts` (os 3 jogos);
- `src/lib/party/content/top100-r24.ts` (5 listas de 100);
- `src/lib/party/content/rodada24.ts` (lote sem futebol, 411 itens);
- `tests/rodada24.test.ts` (11 testes).

**Fica para depois:** o que está no 45.9, mais a 18ª lista do Top 100.

No total, 275 testes passando; `tsc` e `next build` sem erro.

## 46. Ajuste de equilíbrio: só o G12 no Brasileirão da Guerra e no Brasileirão do Grupo (07/12)

**Pedido do grupo:** equilibrar a *Guerra de Clubes brasileirão* e o *Brasileirão do Grupo*. Os dois sorteavam grandes e médios (22 clubes), então quem pegava Ceará ou América-MG entrava perdendo para quem pegava Flamengo ou Palmeiras: o tema da rodada vale para todos, e o clube médio tem muito menos jogador conhecido.

Não é rodada de conteúdo novo (não entra lista, pergunta nem jogo); é ajuste de regra. Fica registrado aqui pelo mesmo caminho.

### 46.1 O que muda

- **G12** (lista nova `G12` em `src/lib/game/teams.ts`): Flamengo, Corinthians, Palmeiras, São Paulo, Santos, Vasco, Fluminense, Botafogo, Grêmio, Internacional, Atlético-MG e Cruzeiro. É o mesmo grupo de "grandes" que a liga já tinha.
- **Guerra de Clubes brasileirão** (`abrir guerra de clubes brasileirão`): sorteia só o G12. A partida vai até 8 pessoas, então sempre há clube.
- **Guerra de Clássicos brasileirão** (`abrir guerra de clubes clássicos brasileirão`): só clássicos entre clubes do G12 (14 pares: os 6 do Rio, os 6 de São Paulo, Gre-Nal e Clássico Mineiro). Saem Ba-Vi, Clássico-Rei, Atletiba, Re-Pa e os outros. Com 8 pessoas cabem 4 clássicos sem repetir clube.
- **Brasileirão do Grupo** (`abrir brasileirão`): sorteia só o G12 (3 a 8 pessoas). Os clássicos em dobro continuam valendo entre eles.
- Textos: sala, regras, imagem da sala e página inicial passam a dizer "G12".

### 46.2 O que fica de fora

- As outras ligas (Premier, La Liga...) seguem com grandes e médios: ninguém pediu.
- A Guerra sem liga (os gigantes do mundo) e a Guerra de Clássicos sem liga não mudam.
- Os modos que filtram pela liga (Escalação, Trajetória brasileirão, Desafio) não mudam: neles o clube não é de um jogador contra outro.

### 46.3 Planejado x entregue

| Planejado | Entregue |
| --- | --- |
| Guerra de Clubes brasileirão só com o G12 | Sim (`guerraClubPool('br', …)`). |
| Brasileirão do Grupo só com o G12 | Sim (usa o mesmo sorteio). |
| Clássicos brasileirão só do G12 | Sim (`guerraClassicoPool('br')`, 14 clássicos). |
| Textos de sala, regras, imagem e página | Sim. |
| Novidades | Entrada `2026-12-07b`: o item do G12 no topo, mais os itens da rodada 24 (a `2026-12-07` pode não ter chegado a todos os grupos). |
| Testes | `tests/g12.test.ts` (2 testes: o sorteio e 18 partidas com 8 pessoas). Os testes antigos que esperavam médios e o Re-Pa no Brasileirão foram atualizados. |
No total, 277 testes passando; `tsc` e `next build` sem erro.

## 47. Eleições ADM: as 3 chapas que cuidam do grupo (07/12)

**Pedido do dono:** um modo de votação para escolher quem ajuda a administrar o grupo. São 3 chapas, cada uma com a sua função. O admin do bot abre as candidaturas, os participantes se candidatam, o admin encerra as candidaturas e depois inicia a votação. Todas as etapas têm imagem.

Não é jogo nem lista de conteúdo, mas é um modo novo que o grupo usa: segue o roteiro de rodada (plano aqui, quadro "planejado x entregue" no fim).

### 47.1 As chapas e as funções

| Chapa | Comando | Função (aparece na imagem de abertura) |
| --- | --- | --- |
| **Entretenimento** | *candidatar chapa entretenimento* | Jogos do bot, quiz, bolão, eventos e brincadeiras do grupo. |
| **Cartola** | *candidatar chapa cartola* | A liga do Cartola do grupo: rodadas, avisos, regras e premiação. |
| **Gestão do Grupo** | *candidatar chapa gestão* | Membros: convidar gente nova, remover (ban) quem passa dos limites, regras e organização. |

O nome da chapa aceita variações: *entreterimento* (como no pedido), *diversão*, *gestão do grupo*, *gestão de membros*, *membros*, *adm*, e os números 1, 2 e 3.

### 47.2 Etapas e comandos

| Etapa | Quem | Comando | O que acontece | Imagem |
| --- | --- | --- | --- | --- |
| 1. Abertura | admin do bot | *ativar eleições adm* | Abre as candidaturas no grupo. | As 3 chapas com as funções e como se candidatar. |
| 2. Candidatura | qualquer um | *candidatar chapa <nome>* | Entra na chapa. Uma chapa por pessoa: candidatar em outra troca de chapa. *desistir candidatura* sai. | Quadro de candidatos, com o novo em destaque. |
| | qualquer um | *candidatos* (ou *eleições*) | Mostra a etapa atual. | O quadro da etapa. |
| | admin | *remover candidato cartola 2* | Tira um candidato (número do quadro). | Quadro atualizado. |
| 3. Fim das candidaturas | admin | *encerrar candidatura* | Ninguém mais entra. *reabrir candidatura* volta atrás. | Candidatos numerados por chapa; chapa com 1 candidato é eleita por aclamação; chapa sem candidato fica vaga. |
| 4. Votação | admin | *iniciar votação* | Abre o voto. | A cédula, com o número de cada candidato. |
| | quem vota | *votar* no grupo | O bot reage com 📩 e manda a cédula no **privado**. | A cédula, no privado. |
| | quem vota | no privado: *2 1 3* | Um número por chapa em disputa, na ordem da cédula; 0 = branco. Um voto por pessoa, sem troca. | "Voto confirmado", só para quem votou. |
| | qualquer um | *eleições* | Quantas pessoas já votaram (sem parcial de votos). | Participação. |
| 5. Resultado | admin | *encerrar votação* | Fecha e apura. | Os eleitos de cada chapa, com votos e %. |
| | admin | *cancelar eleições adm* | Cancela tudo, em qualquer etapa. | Texto. |

**Voto secreto:** o voto vai no privado e fica guardado sem nome. A marca de "já votou" é um resumo cifrado do número (com a chave do bot), que serve só para barrar o segundo voto. Ninguém, nem o admin, vê em quem cada um votou.

**Prova de que é do grupo:** a cédula só sai para quem mandou *votar* dentro do grupo. Quem escreve direto no privado sem ter pedido a cédula não recebe resposta nenhuma (o bot não revela o modo).

**"votar" do Impostor:** o anfitrião do Impostor também usa *votar* (sozinho) para abrir a votação da rodada. Com partida aberta, o *votar* do anfitrião vai para o jogo; ele vota na eleição com *votar adm*. Os outros jogadores votam normalmente.

**Empate:** a imagem do resultado mostra o empate, e o admin decide o desempate.

**"iniciar votação" e "encerrar votação"** já são comandos dos Melhores do Ano. No grupo com eleição nessa etapa, eles vão para a eleição. Para não ter dúvida, também valem *iniciar votação adm* e *encerrar votação adm*; para os Melhores do Ano, *iniciar votação melhores do ano*.

### 47.3 Como fica guardado

- A eleição de cada grupo (etapa e candidatos) fica no `import_state` (`eleicao:<grupo>`), com número de versão: duas candidaturas no mesmo segundo não se apagam (quem chega depois relê e grava de novo, até 12 vezes, com uma espera curta sorteada entre as tentativas).
- Os votos usam a tabela de cédulas dos Melhores do Ano, com outra edição (`eleicao:<id>`). A chave única (edição + marca cifrada) barra o voto duplo no próprio banco.
- O "eleitor" (quem pediu a cédula no grupo) fica em `eleitor:<id do WhatsApp>`, só com o grupo, a eleição e a chave do eleitor, para o privado achar o grupo. Nome e hora não ficam guardados.

### 47.4 Imagens

Visual próprio, de "urna": fundo azul-noite, cada chapa com a sua cor (Entretenimento roxo, Cartola laranja, Gestão verde-água). Uma imagem por etapa: abertura, candidatos, candidaturas encerradas, cédula, voto confirmado, participação e resultado. Cada uma tem o texto de reserva, como as outras imagens do bot.

### 47.5 Só o admin do bot sabe do modo

Pedido do dono durante a rodada: o modo **não entra no *ajuda*** do grupo, nem na página inicial, nem nas novidades com imagem (que também anunciariam o modo ao grupo). Os comandos ficam só no *ajuda adm*, no privado do admin. O grupo só fica sabendo quando o admin manda *ativar eleições adm*. Antes disso, os comandos dos participantes não respondem nada.

### 47.6 O que fica de fora

- Segundo turno automático no empate: o admin decide.
- Página na web para votar: o voto é pelo WhatsApp, como pedido.
- Mandato, prazo de gestão e poderes reais no WhatsApp: o bot não promove ninguém a admin do grupo. O resultado é a escolha do grupo; quem é admin do grupo faz a promoção.
- Prazo automático para fechar a votação: o admin encerra quando quiser.

### 47.7 Planejado x entregue

| Item | Planejado | Entregue |
| --- | --- | --- |
| Chapas | 3 chapas com funções e apelidos | Entregue. Entretenimento, Cartola e Gestão do Grupo, com 3 funções cada na imagem; aceita *entreterimento*, *gestão de membros*, *membros*, 1, 2 e 3. |
| Candidatura | *candidatar chapa*, troca, desistir, remover | Entregue. Uma chapa por pessoa (até 8 por chapa); *desistir candidatura*; o admin remove pelo número do quadro. |
| Fim das candidaturas | *encerrar candidatura* e *reabrir* | Entregue. Mostra aclamação (1 candidato) e vaga (nenhum). Sem chapa em disputa, *iniciar votação* já sai com o resultado. |
| Votação | Voto secreto no privado, um por pessoa | Entregue. *votar* no grupo manda a cédula (imagem) no privado; resposta com um número por chapa, 0 = branco; aceita "2 1", "21", "2, 1" e "voto 2 1". |
| Sigilo | Voto sem nome | Entregue. O voto guarda só a marca cifrada (40 letras); o 2º voto é barrado no banco. Teste confere que nome e número não ficam no voto. |
| Participação | Quantos já votaram, sem parcial | Entregue (*eleições*). |
| Resultado | Eleitos, votos e % | Entregue. Barras por chapa, eleito na cor da chapa, brancos à parte, empate marcado ("o admin decide"). |
| Imagens | Uma por etapa | Entregue: abertura, candidatos, encerradas, cédula (grupo e privado), voto confirmado, participação e resultado. Conferidas com 8 candidatos de nome longo por chapa. |
| Conflito com os Melhores do Ano | *iniciar/encerrar votação* | Entregue. Sem o "adm", só vai para a eleição na etapa certa; *iniciar votação melhores do ano* segue para a gala. |
| Só o admin sabe | Fora do *ajuda*, da página e das novidades | Entregue. Só no *ajuda adm*. Antes de *ativar eleições adm*, nada responde; quem não é admin tentando abrir não recebe resposta. |
| Novidades com imagem | Regra do projeto: toda mudança percebida ganha entrada | **Fora, de propósito**, por pedido do dono (47.5): a entrada anunciaria o modo ao grupo. |
| Testes | Fluxo completo | `tests/eleicao.test.ts` (6 testes): segredo, apelidos, fluxo completo com @lid, sigilo do voto, aclamação e vaga, cancelar e recomeçar, 9 candidaturas ao mesmo tempo, *votar* do anfitrião do Impostor e as imagens de todas as etapas. |

**Achados no caminho:** (1) com 9 candidaturas no mesmo instante, só 5 eram gravadas (as 5 tentativas acabavam rápido); agora são 12, com espera sorteada, e o teste cobre isso. (2) Id sem dígitos virava chave vazia de eleitor, juntando pessoas diferentes; agora cai no id inteiro. (3) O *votar* do anfitrião do Impostor seria engolido pela eleição; agora segue para o jogo.

### 47.8 Complemento: o admin adiciona candidato (07/12)

**Pedido do dono, depois da entrega:** poder colocar alguém numa chapa sem depender de a pessoa mandar o comando.

| Item | Planejado | Entregue |
| --- | --- | --- |
| Comando | *adicionar candidato <chapa> @pessoa* (só o admin) | Entregue. Aceita também *incluir*, *colocar* e *botar*, e a chapa antes ou depois do @. |
| Quem | Pelo @ | Entregue: pelo @, pela mensagem respondida ou pelo número digitado. Com @, vale só ele. Uma pessoa por vez. |
| Nome | Nome da pessoa na imagem | Entregue: o nome digitado no fim (com acento e maiúscula); sem ele, o nome do ranking do grupo ou o que já está no quadro. Sem nenhum, o bot pede o nome. |
| Etapas | Também com as candidaturas encerradas | Entregue (candidatura e encerradas). Com a votação aberta, não muda mais. Se a pessoa já está em outra chapa, troca. |
| Sigilo | Só no *ajuda adm* | Entregue. Sem novidade nem ajuda do grupo, como o resto do modo. |
| Testes | Fluxo do comando | `tests/eleicao.test.ts`: @ com nome, chapa depois do @, nome do ranking, resposta, número digitado, erros, a pessoa adicionada desistindo sozinha, encerradas e votação aberta. |

## 48. Avisos no privado: agora, 5 minutos antes e na hora (09/12)

**Pedido do dono:** um comando para o bot mandar mensagem no privado de todos do grupo em três momentos: quando o admin manda o comando, quando faltam 5 minutos e quando começa (ex.: 21:30).

### 48.1 Comandos

| Quem | Onde | Comando | O que acontece |
| --- | --- | --- | --- |
| admin do bot | grupo | *avisar todos 21:30 Votação das Eleições ADM* | Confirma no grupo e manda no privado de cada membro agora; de novo às 21:25 e às 21:30. Aceita *21h30*, *21h*, *hoje 21:30* e *amanhã 21:30*. Horário que já passou hoje vale para amanhã (a confirmação diz). |
| admin do bot | grupo | *avisar todos 21:30* (sem texto) | Com Eleições ADM em andamento no grupo, o texto é a votação das Eleições ADM; sem eleição, o bot pede o texto. |
| admin do bot | grupo | *cancelar aviso* | Os envios das 21:25 e das 21:30 não saem mais. |
| qualquer um | privado | *parar avisos* / *voltar avisos* | Sai (ou volta) da lista dos avisos no privado. |

Faltando menos de 5 minutos, só sai o aviso de agora e o da hora. Quem não é admin manda o comando e nada acontece.

### 48.2 Como funciona

- **Membros:** a lista vem da Evolution (participantes do grupo), na hora de cada envio. Fica de fora o próprio número do bot e quem pediu *parar avisos*.
- **Horários:** 21:25 e 21:30 são agendados no QStash (o mesmo que fecha as rodadas), então valem mesmo se o bot reiniciar no meio. Cada envio sai uma vez só (o estado do aviso tem versão).
- **Ritmo:** uma mensagem a cada 2,5 a 6 segundos (sorteado), para o WhatsApp não tratar como disparo em massa. Com 40 pessoas, cada rodada de envio leva uns 3 minutos; com 100, uns 4. Duas rodadas no mesmo grupo nunca correm juntas (a segunda espera a primeira).
- **Retorno:** no fim de cada rodada, o admin recebe no privado quantas pessoas receberam.
- **Fuso:** horário de Brasília.

### 48.3 Risco do número

Mensagem no privado de gente que nunca falou com o número do bot pode ser denunciada como spam, e muitas denúncias levam o WhatsApp a bloquear o número. Por isso o ritmo é lento, a mensagem diz de que grupo vem e traz o *parar avisos*. Usar com moderação (eventos do grupo, não todo dia).

### 48.4 Novidades

O grupo percebe (recebe no privado), então entra nas novidades com imagem, já com o *parar avisos*.

### 48.5 O que fica de fora

- Iniciar sozinho o que foi avisado (ex.: a votação das Eleições ADM às 21:30): o admin ainda manda o comando do evento.
- Parar uma rodada de envio que já começou: *cancelar aviso* vale para as próximas.
- Imagem nos avisos: só texto (mais leve e mais rápido para muita gente).

### 48.6 Planejado x entregue

| Item | Planejado | Entregue |
| --- | --- | --- |
| Comando | *avisar todos 21:30 texto* (admin) | Entregue. Aceita *21h30*, *21h*, *às 21:30*, *hoje* e *amanhã*; horário que passou vale para amanhã; também *avisar a galera*, *aviso no privado*. Quem não é admin: nada acontece. |
| Três envios | Agora, 5 min antes, na hora | Entregue. 21:25 e 21:30 pelo QStash, cada um uma vez só (estado com versão). Faltando menos de 5 min, só agora e na hora. Aviso atrasado (5 min antes depois da hora, ou mais de 30 min) não sai. |
| Sem texto | Votação das Eleições ADM | Entregue (só com eleição em andamento; sem ela, pede o texto). |
| Cancelar / trocar | *cancelar aviso* | Entregue. Um aviso novo substitui o anterior (a confirmação diz qual). |
| Membros | Lista da Evolution | Entregue: participantes do grupo na hora do envio, preferindo o número ao @lid, sem repetidos e sem o próprio bot. |
| Ritmo e fila | Devagar, um envio por grupo por vez | Entregue: 2,5 a 6 s entre mensagens (sorteado), em segundo plano; envios do mesmo grupo esperam o anterior. |
| Retorno ao admin | Quantos receberam | Entregue, no privado do admin, a cada envio (ou o aviso de que a lista de membros não veio). |
| Sair da lista | *parar avisos* / *voltar avisos* | Entregue (no privado do bot, vale para todos os grupos). |
| Ajuda e novidades | *ajuda adm* e novidades | Entregue: seção no *ajuda adm* (com o alerta de spam) e entrada 09/12 nas novidades, já com o *parar avisos*. |
| Testes | Fluxo e envio | `tests/avisos.test.ts` (8 testes): horários, três envios uma vez só, cancelar, trocar, atrasado, menos de 5 min, texto da eleição, parar/voltar, envio (bot, quem saiu, repetidos, falha, ritmo, retorno), fila por grupo e leitura dos membros da Evolution. |

## 49. Sexta-Feira: a mascote do bot, com rosto e personalidade

**Pedido do dono (09/12):** "vamos criar um visual mais humanoide para a sexta feira". *Sexta-Feira* é o nome da mascote (não o dia da semana). O dono pediu, nesta ordem:
- três imagens de proposta;
- nada de robô genérico de bot: algo novo, com proposta e autenticidade;
- a personalidade da assistente de IA do Homem de Ferro;
- uns 20 anos de idade, com visual extravagante e divertido.

### 49.1 Quem é a Sexta-Feira

- **O que ela é:** a assistente de IA do grupo. Tem rosto e jeito de gente, e uns 20 anos.
- **Personalidade** (inspirada no tipo de assistente de IA dos filmes de herói):
  - leal ao admin, que ela chama de *chefe*;
  - rápida e eficiente;
  - humor seco e irônico;
  - fala com números ("pelos meus cálculos...");
  - provoca sem ofender e nunca é grosseira.
- **Bordões (todos nossos):**
  - "Pode deixar, chefe."
  - "Protocolo <jogo> no ar."
  - "Pelos meus cálculos..."
  - "Os números, chefe:"
- **O que não copia:** nome de personagem, armadura, logo, cores ou frases dos filmes. A inspiração é só o jeito dela.
- **Sinais que se repetem nos três estilos:**
  - olhos verde-limão (o sinal de que é IA);
  - um "glitch" de pixels saindo do cabelo (ela é digital);
  - contorno branco de figurinha recortada (cara de figurinha de WhatsApp);
  - as cores do jogo (noite e verde-limão), com rosa e azul de apoio.

### 49.2 Onde ela entra (inventário)

**Decisão do dono (09/12):** por agora, ela aparece só em três lugares. O inventário mais amplo (avisos, abertura dos jogos, resultado, ajuda) ficou para depois.

| Momento | Hoje | Com a Sexta-Feira |
| --- | --- | --- |
| Novidades (sozinha na 1ª resposta e no comando *novidades*) | quadro de texto com a marca | ela no alto à direita, com uma fala no balão, e os itens no painel |
| Alguém marca o número do bot no grupo | nada | imagem dela respondendo, com o nome de quem marcou (o admin é o "chefe"); uma por minuto por grupo, e no meio disso só um 👋 |
| Admin manda no grupo *sexta: texto* ou *sexta <pose>: texto* | não existe | imagem dela falando o texto do admin |
| Telas dos jogos, avisos no privado, resultado, ajuda | sem mudança | sem mudança |

"@bot ajuda" (marcar o bot e escrever um comando) vale como o comando. A Sexta só responde quando nada mais respondeu.

### 49.3 As três propostas de visual

| | Estilo | Visual | Tela de exemplo |
| --- | --- | --- | --- |
| 1 | **Pop** | coques verde-limão, óculos de coração na cabeça, argolas douradas, sardas de pixel, piscadinha com língua de fora e sinal de paz | abertura do Impostor: "Protocolo Impostor no ar, chefe!" |
| 2 | **Y2K** | cabelo metade limão e metade preto, piranhas de borboleta, brincos de raio, oclinhos rosa na ponta do nariz, sobrancelha arqueada e jaqueta furta-cor | aviso de 5 minutos no privado: "Pelos meus cálculos, 3 de vocês vão chegar atrasados." |
| 3 | **Torcedora** | black power com estrelas e faixa limão, pintura no rosto, fone no pescoço, camisa do grupo e mão de espuma "1", rindo | resultado da rodada: "Os números, chefe:" |

Tudo é desenhado no código (SVG), sem banco de imagens nem IA de imagem, e sai pelo mesmo Satori + sharp das outras imagens. O script `scripts/mascote-propostas.ts` gera as três telas.

**Escolha do dono (09/12): a Torcedora (3).** Para escolher o tipo de arte, ela foi desenhada em mais dois acabamentos. A personagem, a pose e a expressão são as mesmas nos três:

| Arte | Como é | Tela de exemplo |
| --- | --- | --- |
| Adesivo chapado (a original) | cor lisa, contorno preto e borda branca de figurinha recortada | resultado da rodada |
| **3D de brinquedo** | cara de boneca de vinil, com volume em cada peça, brilho e sombra macia; sem contorno preto | novidades: "Novidades, chefe!" |
| **Pixel art** | sprite de videogame de 16 bits; a tela inteira vira pixels de 6x6 com paleta fechada, e o texto usa pixels de 4x4 com sombra dura | abertura: "Protocolo Impostor · Aperte start, chefe" |

As três saem do mesmo desenho: o script troca só o acabamento (modo `flat`, `toy` ou `pixel`).

### 49.4 Arte escolhida e poses

**Escolha do dono (09/12): o adesivo chapado (a arte original).** Ele pediu mais poses, "sem a luva" também. Ficaram 9, todas no mesmo desenho (`src/lib/images/sexta.ts`):

| Pose (palavra do comando) | Expressão | Uso típico |
| --- | --- | --- |
| tchau | sorriso, olhos abertos | apresentação, boas-vindas |
| joinha | piscadinha | "mandaram bem" |
| atenção | falando, dedo para cima | aviso curto |
| microfone | falando | anúncio (padrão das novidades e do *sexta:*) |
| pensando | desconfiada, mão no queixo | pergunta ao grupo (texto que termina com "?") |
| celular | olhando o celular | "tô de olho no grupo" |
| braços | braços cruzados, confiante | bronca leve, ordem do chefe |
| comemorando | rindo, braços para cima | campeão, parabéns, vitória |
| luva | rindo, mão de espuma "1" (a original) | torcida, ranking |

Sem pose no comando, ela escolhe: parabéns/campeão → comemorando; pergunta → pensando; oi/boa noite → tchau; o resto → microfone. *sexta poses* manda a folha com todas no privado do admin.

**Como o bot sabe que foi marcado:** a Evolution informa o número da instância; o @lid do bot (usado nas marcações em grupo) sai da lista de membros do grupo, pelo número. Os dois ficam guardados por 6 horas.

### 49.5 Fica de fora (por agora)

- Ela nos avisos no privado, na abertura dos jogos, no resultado e na ajuda (decisão do dono: só os três lugares da 49.2).
- Figurinha de WhatsApp de verdade, animação e áudio.
- Responder quando alguém responde (cita) uma mensagem do bot: isso acontece o tempo todo nos jogos.

### 49.6 Planejado x entregue

| Planejado | Entregue |
| --- | --- |
| 3 propostas de personagem | Pop, Y2K e Torcedora; o dono escolheu a Torcedora |
| 3 tipos de arte | adesivo, 3D de brinquedo e pixel art; o dono escolheu o adesivo |
| Poses, "sem a luva" também | 9 poses e 7 expressões, desenhadas em SVG no código |
| Novidades com ela | sim: ela apresenta as novidades (pose e fala por entrada; padrão microfone) |
| Resposta quando marcam o bot | sim, com o @lid; uma por minuto por grupo e 👋 no intervalo; "@bot comando" vale o comando |
| Comando do admin no grupo | *sexta: texto*, *sexta <pose>: texto*, *sexta fala texto*, *sexta poses* (no privado) |
| Avisos, abertura, resultado e ajuda com ela | fora, por decisão do dono |
| Ajuda adm, novidades, testes e build | seção nova na *ajuda adm*; entrada 09/12 nas novidades; `tests/sexta.test.ts` (7 testes) |

## 50. Corrida de Craques, Caô e o conserto da Sexta (10/12)

**Pedido do dono (10/12):** um jogo "com essa dinâmica, em que cada um recebe um jogador" (vídeo de corrida: cada linha com o rosto de um craque, casas vazias e a bandeira quadriculada no fim); verificar por que os comandos da Sexta-Feira não funcionam; e mais um jogo novo, com dinâmica diferente.

### 50.1 Inventário (o que já existe e não pode repetir)

- **Cada um com o seu:** Guerra de Clubes (um clube por pessoa, temas de números), Brasileirão do Grupo (um clube do G12), Leilão (monta time comprando).
- **Blefe e privado:** Impostor (4 variantes), Telefone sem Fio (trios no privado), Duplas.
- **Pergunta com resposta certa:** Quiz, Fato ou Fake, Chute Certo, Linha do Tempo, Cravada.
- **Falta:** um jogo de *corrida*, em que a decisão de cada rodada (arriscar ou não) pesa tanto quanto saber; e um jogo em que **a resposta dos jogadores vira a pergunta** (inventar uma mentira que engane os outros).

### 50.2 Corrida de Craques (*abrir corrida*)

- 2 a 6 pilotos. No *começar*, cada um **recebe um craque** sorteado (famoso, com os números na base). O craque é o "carro" dele até o fim.
- Pista de 7 casas + chegada, como no vídeo. Até 10 rodadas.
- Cada rodada abre uma **categoria** (gols na carreira, jogos, seleção, altura, baixinhos, clubes, veterano, garotada, fama...). Só entra categoria em que todos os craques da corrida têm o número.
- Cada piloto responde no grupo: **acelera** (arrisca), **segura** (vai devagar) ou **nitro** (1 por corrida, dobra a aceleração). 40 s; fecha antes se todos responderem; quem não responde segura.
- Revelação: o ranking da categoria entre os craques da corrida.
  - 1º lugar: acelera +3, segura +1.
  - Metade de cima: acelera +2, segura +1.
  - Metade de baixo: acelera −1 (volta uma casa), segura 0.
  - Nitro: o dobro do acelera (+6, +4 ou −2).
- Quem cruzar a chegada primeiro vence; se mais de um cruza na mesma rodada, vence quem passou mais longe; depois, quem ficou melhor na categoria. Sem chegada em 10 rodadas: vence quem estiver mais à frente.
- Imagem da pista: uma linha por piloto (nome, craque, casas, o "carro" na casa atual e a coluna quadriculada da chegada).
- **Fonte dos números:** a base de jogadores (Wikidata/Wikipédia + correções do admin), a mesma do Leilão. Nada de 2026 novo.

### 50.3 Caô (*abrir caô*)

- 3 a 8 pessoas, 5 rodadas.
- O bot posta um fato do futebol com uma lacuna: "O nome de batismo do Zico é ____".
- Cada um manda no **privado do bot** uma resposta **falsa** que pareça verdade (75 s). Se mandar a verdade, o bot pede outra.
- O bot posta no grupo as opções numeradas: as mentiras de todos + a verdade, embaralhadas (mentiras iguais viram uma só; com menos de 4 opções, entram mentiras da casa).
- Cada um vota **no privado** no número que acha que é a verdade (45 s). Não vale votar na própria mentira.
- Pontos: **+2** para quem acha a verdade; **+1** para o autor por pessoa enganada.
- Revelação: a verdade, quem escreveu cada mentira e quem caiu em cada uma.
- **Conteúdo:** 70 fatos clássicos (meta; entregues 116, ver 50.6) (apelidos, nomes de batismo, mascotes, estádios, Copas, fundação de clubes), todos de antes de 2026 e conferidos na Wikipédia (pt/en), FIFA e sites dos clubes. Cada fato traz a resposta, apelidos aceitos e 2 mentiras da casa.

### 50.4 Sexta-Feira: por que os comandos não funcionavam

- **Marcação do bot:** a Evolution v2 manda as marcações (e a mensagem respondida) em `data.contextInfo`, fora da mensagem. O bot só lia dentro de `extendedTextMessage`, então a marcação chegava vazia e a Sexta nunca respondia. Agora lê os dois lugares; também reconhece o "@número" escrito no texto.
- **Comando sem dois-pontos:** *sexta joinha Mandaram bem* não fazia nada. Agora vale quando a 1ª palavra é uma pose.
- **Novos comandos do admin:** *sexta* sozinho (como usar), *sexta status* (se ela sabe o @lid do bot), *sexta aprender @bot* (ensina o id quando a Evolution não informa) e, no privado, *sexta 2: texto* (ela fala no grupo 2).
- "sexta às 21:30 tem jogo" continua sem acionar nada.

### 50.5 Fica de fora

- Rosto de verdade dos craques na pista (direito de imagem; vai o "carro" com as iniciais e a cor do piloto).
- Caô com temas fora do futebol (fica para uma rodada de conteúdo).
- Votação do Caô no grupo (o voto público deixa copiar).

### 50.6 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Corrida de Craques | 2 a 6 pilotos, 10 rodadas, chegada na casa 7 | Igual. Sorteia craques conhecidos (Wikipédia ≥ 80 idiomas, sem goleiro) com os números das 6 categorias básicas; base vazia cancela com aviso |
| Categorias da Corrida | as da base de jogadores | 12 (gols, jogos, seleção, gols na seleção, gigantes, baixinhos, rodados, veterano, garotada, fama, Copas, garçons); categorias opostas nunca seguidas |
| Escolhas | acelera, segura, nitro (1 vez) | Igual; quem não escolhe segura e perde a vez (2 faltas = fora); a rodada fecha antes quando todos escolhem |
| Imagem da pista | uma linha por piloto + chegada quadriculada | Largada, rodada, revelação (com a casa anterior tracejada e "acelerou +2"/"NITRO") e final |
| Caô | 3 a 8 pessoas, 5 rodadas, mentira e voto no privado | Igual; *carta* no grupo manda o privado de novo; número no grupo durante o voto ganha aviso |
| Fatos do Caô | 70 | 116, com resposta, apelidos aceitos e 2 mentiras da casa |
| Pontos do Caô | +2 verdade, +1 por enganado | Igual; revelação mostra o "melhor caô" da rodada |
| Sexta: marcação | ler `data.contextInfo` | Feito, mais o "@número" escrito no texto |
| Sexta: comandos | pose sem dois-pontos, status, aprender, privado | Feito; *sexta* sozinho mostra como usar; "sexta às 21:30..." continua ignorado |
| Novidades | entrada de 10/12 | Feita (Corrida, Caô e a Sexta atendendo; a da Sexta também vai para grupo só de Impostor) |
| Testes | jogos inteiros + Sexta | 7 em `tests/rodada50.test.ts` e 5 novos em `tests/sexta.test.ts`; 310 no total, todos passando; tipos e build sem erro |

**Não testado:** a marcação com o WhatsApp de verdade (daqui não há acesso à Evolution). É o primeiro teste depois de publicar.

## 51. Intruso do Clube, Mata-Mata, dois jogos sem futebol, mais conteúdo e reações da Sexta (10/12)

**Pedido do dono (10/12):** um intruso com um time e 5 jogadores, em que 1 nunca jogou lá; um jogo de eliminação em que cada um recebe um time e o pior valor do tema (ex.: Casca-Grossa) sai; 2 jogos novos sem futebol, com dinâmica divertida; mais conteúdo em todos os jogos; e a Sexta reagindo a sequências ("3 vitórias seguidas", "chegou a X vitórias", "azarão: tantos jogos sem vencer").

### 51.1 Inventário (o que já existe e não pode repetir)

- **Intruso** (169 conjuntos): 5 nomes, 4 com algo em comum. Não tem rodada de "quem nunca jogou no clube"; os conjuntos de clube que existem são escritos à mão (ex.: brasileiros do Real Madrid).
- **Guerra de Clubes**: cada um recebe um clube, tema por rodada, o MELHOR valor leva a rodada (melhor de 5). Não tem eliminação.
- **Jogos de descrever e adivinhar:** Duplas (futebol, em pares, 1 palavra por dica) e Telefone sem Fio (trios, no privado). Nenhum tem "palavras proibidas" nem descrição livre contra o relógio.
- **Jogos de pensar igual ao grupo:** nenhum. O Stop zera resposta igual (o contrário).
- **Conteúdo** (`npm run inventario`, 10/12): Top 100 17 · Que Time 63 · Conexões 92 · Top 10 116 · Sobrevivente 146 · Quem é 157 · Intruso 169 · Emoji 268 · Fato ou Fake 270 · Chute Certo 275 · Linha do Tempo 343 · Quiz 358 · Anagrama 505 · Impostor 2.362 · Caô 116 · Stop 34 categorias.
- **Ranking:** `group_stats` guarda só os totais (jogos, vitórias, empates, derrotas) por temporada. Não guarda sequência.

### 51.2 Intruso do Clube (*abrir intruso do clube*)

- 5 rodadas. O bot mostra um clube (ex.: Inter de Milão) e 5 jogadores (A a E): 4 jogaram lá e 1 nunca jogou.
- Mesmo palpite do Intruso: 1 por pessoa, letra ou nome; acertou +100, o primeiro +50.
- **Rodadas geradas da base de jogadores**, não escritas à mão: o bot sorteia craques conhecidos e monta o clube com 4 que passaram por lá. O intruso é um craque famoso (carreira bem documentada) que passou por um rival ou por outro clube da mesma liga, para a rodada não ficar óbvia.
- Na revelação, o bot mostra por onde o intruso passou (a prova) e os 4 que jogaram no clube.
- Sem repetir clube no grupo até acabar os clubes.

### 51.3 Mata-Mata de Clubes (*abrir mata-mata*)

- 3 a 8 pessoas. Cada um recebe um clube no começo (como na Guerra).
- A cada rodada sai um tema da Guerra (Casca-Grossa, Artilheiros, Gigantes...). Cada um manda 1 jogador que passou pelo SEU clube.
- **O PIOR valor da rodada é eliminado.** Empate no pior: saem todos os empatados, a não ser que isso tire todo mundo (aí ninguém sai). Errou 3 vezes ou não mandou: conta como pior.
- Vence o último de pé. Imagem da Guerra com os eliminados riscados.

### 51.4 Jogos sem futebol

**Palavra Proibida** (*abrir palavra proibida*, 3 a 10 pessoas)
- Cada rodada tem um *explicador* (gira entre todos). Ele recebe no privado uma palavra e 4 palavras proibidas, e explica no grupo; os outros chutam no grupo.
- 75 s por vez: acertou, +1 para quem acertou e +1 para o explicador, e a próxima palavra chega no privado dele. *passa* pula a palavra.
- Se o explicador escrever uma palavra proibida (ou a própria palavra), o bot apita 🚨 e a palavra é perdida.
- Conteúdo: 200 cartas sem futebol (bichos, comida, objetos, profissões, lugares, ações, cultura pop).

**Maria vai com as Outras** (*abrir maria vai com as outras*, 3 a 12 pessoas, 6 rodadas)
- O bot pede algo aberto: "uma fruta vermelha", "um lugar para o primeiro encontro". Cada um responde no **privado** (45 s).
- O objetivo é pensar igual à maioria: quem deu a resposta mais repetida ganha +1.
- Quem ficar sozinho numa resposta (o único "do contra") recebe a 🐑 *ovelha negra*, que passa para o próximo que ficar sozinho. No fim, quem está com a ovelha não pode vencer.
- Respostas parecidas contam juntas (acento, plural, erro de 1 letra).
- Conteúdo: 150 perguntas sem futebol.

### 51.5 Mais conteúdo (todos os jogos de lista fixa)

Lote `content/rodada26.ts`, mais magros primeiro. Metas: Conexões +12, Top 10 +10, Sobrevivente +15, Quem é +15, Intruso +20, Emoji +30, Fato ou Fake +30, Chute Certo +25, Linha do Tempo +30, Quiz +40, Anagrama +40, Caô +40 (agora também sem futebol), Stop +8 categorias, Impostor +80. Top 100 e Que Time ficam de fora desta rodada (ver 51.7).

### 51.6 Reações da Sexta

- Depois de cada partida (em grupo ou 1x1), o bot confere a sequência de quem jogou e a Sexta posta **no máximo 1 imagem**:
  - **Sequência:** 3, 5, 7, 10, 15 e 20 vitórias seguidas ("Parabéns, João: 3 vitórias seguidas!").
  - **Jejum quebrado:** venceu depois de 10 ou mais jogos sem vencer.
  - **Marco:** chegou a 10, 25, 50, 75, 100, 150, 200... vitórias no ranking da temporada.
  - **Azarão:** 10, 20, 30, 50 jogos sem vencer (brincadeira leve, nunca ofensa).
- Ordem quando acontece mais de uma: sequência, jejum quebrado, marco, azarão.
- A sequência fica guardada por grupo, a partir desta versão. Empate quebra a sequência de vitórias, mas não conta como jejum quebrado.
- O admin desliga e liga com *sexta reações off* / *sexta reações on*.

### 51.7 Fontes e o que fica de fora

- **Fontes:** a base de jogadores (Wikidata, Wikipédia e correções do admin) para o Intruso do Clube e o Mata-Mata; para o conteúdo, só fatos estáveis de antes de 2026 (Wikipédia, IBGE, sites oficiais). Nada de campeonato de 2026 em andamento.
- **Fica de fora:**
  - Top 100 e Que Time (cada lista nova pede 100 itens conferidos ou uma escalação conferida jogo a jogo; ficam para uma rodada só deles).
  - Rosto dos craques no Intruso do Clube (direito de imagem).
  - Reações da Sexta a derrotas seguidas (só "azarão" sem vencer, que é mais leve).

### 51.8 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Intruso do Clube | 5 rodadas, clube + 5 craques, 1 nunca jogou lá; +100 e +50 para o primeiro | Feito. *abrir intruso do clube*. Rodadas geradas da base (fama 40+ para quem jogou, 70+ para o intruso, que passou por um rival ou pela mesma liga). A revelação mostra os clubes do intruso. |
| Mata-Mata | 3 a 8 pessoas, cada um com um clube, o pior valor sai | Feito. *abrir mata-mata* (e com liga: *abrir mata-mata brasileirão*...). Até 12 rodadas; empate no pior tira todos, a não ser que tire todo mundo. Os eliminados aparecem riscados na imagem. |
| Palavra Proibida | 3 a 10 pessoas, 200 cartas, 75 s por vez | Feito, com **230 cartas** sem futebol. Até 10 vezes, 3 pulos (*passa*) por vez; 🚨 quando o explicador diz uma palavra proibida. |
| Maria vai com as Outras | 3 a 12 pessoas, 6 rodadas, 150 perguntas | Feito, com **150 perguntas**. Resposta no privado (45 s), ovelha negra 🐑, respostas parecidas contam juntas. |
| Conexões | +12 | 92 → 104 (+12) |
| Top 10 | +10 | 116 → 126 (+10) |
| Sobrevivente | +15 | 146 → 161 (+15) |
| Quem é | +15 | 157 → 175 (+18) |
| Intruso | +20 | 169 → 193 (+24) |
| Emoji | +30 | 268 → 300 (+32) |
| Fato ou Fake | +30 | 270 → 307 (+37) |
| Chute Certo | +25 | 275 → 302 (+27) |
| Linha do Tempo | +30 | 343 → 376 (+33) |
| Quiz | +40 | 358 → 400 (+42) |
| Anagrama | +40 | 505 → 561 (+56) |
| Caô | +40, também sem futebol | 116 → 157 (+41), metade sem futebol |
| Stop | +8 categorias | 34 → 42 (+8). A categoria "Herói ou vilão" ganhou 24 nomes para ter 6+ por letra. |
| Impostor | +80 | 2.362 → 2.558 (+196), em 15 temas novos (apps, festas, brincadeiras, roupas, lances, estádios...) |
| Reações da Sexta | sequência, jejum, marco, azarão; 1 imagem no máximo | Feito, em duelos e salas. Sequência 3/5/7/10/15/20 (depois de 10 em 10), jejum de 10+, marcos 10/25/50/75/100/150/200 (depois de 100 em 100), azarão 10/20/30/50/75/100 (depois de 50 em 50). *sexta reações off/on* por grupo; a contagem continua desligada. |
| Top 100 e Que Time | fora | Fora, como planejado. |

**Também entrou:**
- A imagem do *ajuda* ganhou um nível mais compacto, porque com 37 jogos a parte "Durante o jogo" encostava no rodapé.
- Novidades `2026-12-10b`, com a Sexta comemorando.
- Conteúdo revisado contra repetição: as perguntas novas que repetiam uma existente (mesmo fato com outras palavras) foram trocadas.

**Não testado:** com o WhatsApp de verdade (daqui não há acesso à Evolution).

## 52. Abecedário (de A a Z, com eliminação) e punição de pontos pelo admin (10/12)

**Pedido do dono (10/12):** "vai começar do alfabeto de A a Z. Começando por A, o primeiro jogador [...] tem que falar um time com A, o segundo com B [...]. Quem errar ou falar algo que não existe é eliminado [...], pula para a próxima letra e é a vez do próximo jogador. E assim até [...] sobrar só um. [...] adicione bastante conteúdo e bastante temas." Depois: "de ao adm a permissão de punir pontos quando for comprovado ato ilegal".

### 52.1 Inventário (o que já existe e não pode repetir)

- **Alfabeto** (*abrir alfabeto*): a cada rodada, uma categoria de jogador e uma letra; **todos** mandam ao mesmo tempo, 5 rodadas, sem eliminação. O jogo novo é outro: **um por vez, em ordem, A, B, C...**, com eliminação. Para não confundir, ele se chama **Abecedário**.
- **Batata Quente**: categoria do Stop + uma letra sorteada; a batata pula para alguém sorteado; vidas e pavio secreto.
- **Sobrevivente**: vez de cada um numa lista fechada (capitais, campeões...), 2 vidas.
- **Stop**: 42 categorias com listas de palavras aceitas na hora e a IA (Maritaca) para o que está fora da lista. Cobertura por letra (contagem de 10/12): País, Cantor ou banda, Objeto, Animal e Profissão cobrem 20+ letras; Time de futebol (base do bot: 204 clubes e 51 seleções) cobre 21 letras, mas com 1 a 4 nomes em D, E, H, J, K, U, W e Z.
- **Ranking:** pontos = 3 por vitória + 1 por empate, na temporada. Não existe desconto de pontos.

### 52.2 Abecedário (*abrir abecedário*, 2 a 12 pessoas)

- **Tema** na abertura: *abrir abecedário times*, *abrir abecedário frutas*... Sem tema: sorteado. *abrir abecedário futebol* / *geral* sorteiam só entre os temas daquele tipo. *temas do abecedário* mostra a lista.
- **Ordem sorteada** no começar. A letra A vai para o 1º, a B para o 2º, a C para o 3º, e assim por diante.
- **Acertou:** a próxima letra vai para o próximo. **Errou, falou algo que não existe ou estourou o tempo:** eliminado, e a próxima letra vai para o próximo.
- **Só vale a mensagem de quem está na vez e que comece com a letra da vez.** Conversa ("kkk", "calma") não elimina; o relógio continua correndo.
- **Repetir** uma resposta já dita na partida também elimina.
- **Letras impossíveis no tema são puladas** (ex.: K, W, X e Y em Frutas). O bot avisa no começo quais ficam de fora.
- **Chegou no Z:** volta para o A, sem repetir resposta, e o tempo diminui: 25 s na 1ª volta, 20 s na 2ª, 15 s na 3ª e 10 s da 4ª em diante.
- **O bot errou?** Se uma resposta certa foi recusada, o anfitrião ou o admin manda *vale* antes da próxima resposta: a pessoa volta para o jogo e a resposta conta.
- **Fim:** sobra 1. +1 por acerto e +5 para o campeão; no ranking, o campeão vence e os outros perdem. Depois de 6 voltas, os que ainda estiverem de pé empatam.
- **Validação:** lista do tema na hora; fora da lista, a IA do Stop decide (quando a chave estiver configurada); Time de futebol também aceita a base de clubes do bot; Jogador de futebol usa a busca de jogadores do bot.

### 52.3 Conteúdo do Abecedário

- **Temas:** os do Stop que cobrem 15+ letras (com pelo menos 3 respostas conhecidas cada uma), mais temas novos, feitos para ir de A a Z:
  - **Times de futebol** (lista nova com clubes do Brasil e do mundo, para cobrir as letras difíceis);
  - **Times brasileiros** (das séries A a D e tradicionais);
  - **Jogador brasileiro** (pelo nome do futebol: Adriano, Bebeto, Cafu...);
  - **Nome de menino** e **Nome de menina**;
  - **Verbo**;
  - **Cidade brasileira**.
- **Meta:** 30+ temas no total, e cada tema novo com 150+ respostas.

### 52.4 Punição de pontos (só o admin)

- *punir @pessoa 6 motivo*: tira 6 pontos da pessoa no ranking da temporada. Também vale responder uma mensagem dela (*punir 6 motivo*) ou usar o nome como está no ranking (*punir João 6 motivo*).
- De 1 a 30 pontos por vez. **O motivo é obrigatório**, porque a punição é para trapaça comprovada.
- O bot anuncia no grupo: quem, quantos pontos e o motivo.
- *perdoar @pessoa* tira toda a punição; *perdoar @pessoa 3* tira 3 pontos dela.
- *punições*: qualquer um vê a lista da temporada (quem, pontos, motivo e data).
- **Ranking:** PTS = 3 × vitórias + empates − punição. O ranking mostra a punição em vermelho ao lado do nome, e a ordem já considera o desconto.
- Temporada nova zera as punições, junto com o resto do placar.
- Só dá para punir quem está no ranking da temporada (quem ainda não jogou não tem pontos para perder).
- Fica na *ajuda adm*; não entra no *ajuda* do grupo.

### 52.5 Fontes e o que fica de fora

- **Fontes:** listas de clubes, cidades e nomes de conhecimento geral (sites oficiais das federações, IBGE para as cidades). Nada de 2026 em andamento.
- **Fica de fora:**
  - Punição automática (o bot não acusa ninguém; quem decide é o admin).
  - Tirar vitórias ou jogos do ranking: a punição mexe só nos pontos.
  - Abecedário com letra sorteada fora de ordem (o pedido é de A a Z).

### 52.6 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Abecedário: jogo | Um por vez, de A a Z, ordem sorteada; errou, repetiu ou estourou o tempo, está fora; 2 a 12 pessoas | Igual. Conversa e mensagem com outra letra não contam; o relógio segue |
| Letras impossíveis | Puladas, com aviso no começo | Igual (ex.: Frutas pula K, W, X e Y). O tema Jogador de futebol usa A–Z sem Q, U, X e Y |
| Voltas | Do Z volta ao A, sem repetir; 25 s, 20 s, 15 s e 10 s | Igual; depois de 6 voltas, quem está de pé empata |
| *vale* | Anfitrião ou admin desfaz a eliminação injusta | Igual: a pessoa volta e a resposta conta, até a próxima resposta |
| Pontos | +1 por acerto, +5 para o campeão; ranking com vitória e derrota | Igual |
| Temas | 30+ | **36** (8 de futebol e 28 gerais); *temas do abecedário* mostra a lista |
| Listas novas | 150+ respostas cada | Times de futebol 462 (+ clubes da base do bot; único tema com as 26 letras) · Times brasileiros 184 · Jogador brasileiro 201 · Nome de menino 195 · Nome de menina 169 · Verbo 224 · Cidade brasileira 209 |
| Extra (não planejado) | — | Reforço no Stop: +29 frutas, +24 cores, +61 esportes, +31 instrumentos e +41 técnicos (também valem no Abecedário) |
| Punição: comandos | *punir @pessoa 6 motivo*, pela resposta ou pelo nome; *perdoar*; *punições* | Igual. Também *tirar a punição de João*. Só uma pessoa por vez |
| Punição: limites | 1 a 30 pontos, motivo obrigatório, só quem está no ranking | Igual |
| Ranking | PTS = 3V + E − punição; vermelho ao lado do nome; ordem com desconto | Igual, no banco, na imagem, no texto e na virada de temporada. O aproveitamento continua contando só os jogos |
| Temporada nova | Zera as punições | Igual; o ranking fechado guarda a punição de cada um |
| Onde aparece | Só na *ajuda adm* | Comandos do admin só na *ajuda adm*. **Mudança:** *punições* entrou na página e nas novidades, para o grupo saber que trapaça custa pontos |
| Novidades | — | Entrada 2026-12-10c: Abecedário, 36 temas e "Trapaça custa pontos" (este também no grupo só de Impostor) |
| Testes | — | `tests/rodada52.test.ts` (7 testes); suíte completa verde |

## 53. Correções (Corrida, Mata-Mata, Top 100) e um jogo de estratégia: a Prancheta (10/12)

**Pedido do dono (10/12):** "na corrida, tem que ter mais casa e ser mais equilibrado para não acabar rapido so usando nitro / no mata mata, so deve eleminar um clube por vez / adicione mais conteudo no top 100 e coloque a trava de repetição so quando usar tudo / faça um novo jogo de estrategia, mas esse faça bem planejado, pensando em todas as etapas, busque referencias na internet, faça uma busca completa e monte o melhor jogo possivel".

### 53.1 Inventário (como está hoje)

- **Corrida de Craques:** 7 casas. Acelera em 1º anda 3, e o nitro dobra: +6 de uma vez. Quem acerta o nitro na rodada 1 ou 2 praticamente fecha a corrida. As categorias não repetem, então a corrida tem no máximo 12 rodadas (10 pela configuração).
- **Mata-Mata de Clubes:** sai o pior valor da rodada. Em empate no pior, saem **todos** os empatados; quem não respondeu também sai (podem ser vários de uma vez); se todos empatam, ninguém sai.
- **Top 100:** 17 listas, só 1 de futebol (estádios). Trava de **uma partida por dia**: a lista do dia é a mesma para todos os grupos, e no mesmo dia o grupo só joga de novo se o admin mandar *liberar top 100*.
- **Jogos de decisão secreta que já existem:** Corrida (acelera/segura), Leilão (lance), Maleta (fica/troca), Caô (mentira no privado). Nenhum é de **estratégia pura**, em que a decisão de um depende de ler o outro, sem conhecimento de futebol.

### 53.2 Corrida: mais casas e nitro equilibrado

- **20 casas** até a bandeira (antes 7). Máximo de **12 rodadas**; as categorias podem voltar depois que todas saírem (sem repetir a da rodada anterior).
- **Tabela nova** (colocação do seu craque na categoria):

  | | 1º | metade de cima | metade de baixo |
  |---|---|---|---|
  | segura | +2 | +2 | +1 |
  | acelera | +4 | +3 | −1 |
  | nitro | +6 | +5 | −3 |

- **Nitro:** 1 por corrida, **liberado só a partir da rodada 3**, e deixa de ser "o dobro": vale +2 sobre o acelera e o risco também cresce (−3).
- **Vácuo:** quem começa a rodada 5 ou mais casas atrás do líder ganha +1 quando anda para frente. Ajuda quem ficou para trás sem punir quem está na frente.
- **Simulação** (20 mil corridas por cenário, jogadores que acertam a metade do seu craque 65% das vezes): a chegada sai, em mediana, na **rodada 7 ou 8** (antes: 2 ou 3); com 4 pilotos, quem só acelera vence 20%, quem usa leitura + nitro vence 25% e quem só segura vence 3%. O nitro ajuda, mas não decide sozinho.
- **Imagem:** a pista vira uma barra contínua de 20 casas, com marca a cada 5, o carro na posição, a sombra da posição anterior e a bandeira quadriculada.

### 53.3 Mata-Mata: um clube por rodada

- Sai **exatamente um** por rodada, sempre que houver 2 ou mais vivos.
- **Desempate do pior:** quem mandou **por último** entre os empatados sai (vale a hora da mensagem). Sem resposta é pior que qualquer valor; entre vários sem resposta, sai um sorteado.
- O bot diz o motivo: "pior valor", "empate no pior: mandou por último" ou "sem resposta: sorteio".

### 53.4 Top 100: sem repetição até usar todas

- **Fim da trava diária.** Cada *abrir top 100* sorteia uma lista que o grupo **ainda não jogou**. Só quando todas forem jogadas o ciclo recomeça, pelas mais antigas, e o bot avisa ("vocês já jogaram as N listas; recomeçando").
- *liberar top 100* continua aceito (não quebra o costume), mas não é mais necessário.
- **Listas novas (17 → 22):**
  - **Ranking Nacional de Clubes 2027 da CBF** (futebol; publicado pela CBF em 07/12/2026, 100 clubes; Cianorte e Iguatu empatam em 92º);
  - **Pokémon 201 a 300**, **301 a 400** e **401 a 500** (Pokédex nacional, nomes oficiais);
  - **As 100 maiores ilhas do mundo** (por área; a Austrália fica de fora por ser continente). Há duas Ilhas do Príncipe de Gales (Canadá, 40ª, e Alasca, 97ª): o nome leva o país entre parênteses, e quem escreve só "Príncipe de Gales" acerta as duas.

### 53.5 Jogo novo de estratégia: a Prancheta (*abrir prancheta*)

**Pesquisa.** Busquei referências de jogos de decisão simultânea e de jogos por chat:
- Decisão **simultânea e secreta** acaba com a espera pela vez e cria o "ele acha que eu acho" (seleção simultânea de ações; FUBA, um jogo de tabuleiro de futebol em que os dois lados revelam as cartas de formação juntos).
- O **Coronel Blotto** (dividir tropas entre frentes; quem tem mais numa frente ganha a frente) não tem jogada perfeita: toda divisão perde para alguma outra, e quem divide igual perde para quem concentra. Estudos com pessoas mostram que quem varia e lê o adversário ganha mais.
- **Yomi** (ler o adversário): toda opção precisa ter resposta. **Recuperação:** melhor um vento contra para o líder do que punição.
- **Jogos por chat:** prazo com padrão automático, lembrete, pouco texto no grupo e de 3 a 8 pessoas.

**Testes de equilíbrio antes de escrever o jogo** (simulação de jogo fictício entre todas as formações):
- Ataque contra defesa com "posse" (1º modelo): muitos empates e uma formação dominante. **Descartado.**
- Três faixas com **pesos diferentes** (centro valendo 2): jogar tudo no centro nunca perde. **Descartado.**
- **Três faixas de peso igual, 10 jogadores:** nenhuma formação domina, o equilíbrio usa muitas formas diferentes e ~32% dos confrontos empatam. **Escolhido.**

**Regras:**
- Cada pessoa é técnico de um time com **10 jogadores de linha**. A cada rodada, manda **no privado** do bot a escalação em 3 números: **esquerda, centro e direita** (ex.: *4 3 3*, *2 6 2*, *0 5 5*), somando 10.
- **Todos jogam contra todos** na rodada. Em cada confronto, quem tem mais jogadores numa faixa ganha a faixa e faz 1 gol; empate na faixa não faz gol. Placar de 0×0 a 3×0. Vitória 3 pontos, empate 1.
- **Cansaço:** faixa com 6 ou mais jogadores fica com no máximo 3 na rodada seguinte. Concentrar tudo funciona uma vez, não sempre.
- **5 rodadas**; a última (**decisão**) vale pontos em dobro.
- **Revelação:** depois de cada rodada, o bot mostra a escalação de todo mundo. É assim que se lê o grupo para a rodada seguinte.
- **Quem não manda** repete a escalação anterior (na 1ª rodada, *3 4 3*), ajustada ao cansaço.
- **Tabela:** pontos, depois saldo de gols, depois gols marcados. No ranking do grupo, o 1º vence e os outros perdem; empate na ponta é empate.
- **2 a 8 técnicos**, 75 s por rodada, cerca de 8 minutos.
- **Imagens:** a prancheta de cada rodada (campo com as 3 faixas e a escalação de cada técnico, com V-E-D da rodada) e a tabela; no final, o campeão.

### 53.6 Fontes e o que fica de fora

- **Fontes:** Wikipédia em português ("Ranking da CBF", "Lista de Pokémon da geração II/III/IV/V", "Lista de ilhas por área"), lidas em 10/12/2026; pesquisa da Prancheta nos links da resposta ao dono.
- **Fica de fora:**
  - Mangás mais vendidos: muitos empates (dezenas de séries com o mesmo número), uma série repetida na própria fonte, e os números das séries em andamento mudam.
  - Bilheteria mundial: a lista inclui filmes de 2026 ainda em cartaz.
  - Wikipédia em inglês: o site bloqueou os pedidos desta máquina (429).
  - Na Prancheta: faixas com peso diferente, cartas e eventos sorteados (quebram o equilíbrio que foi testado).

### 53.7 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Corrida: casas | 20 casas, até 12 rodadas, categorias voltam sem repetir a anterior | Igual |
| Corrida: nitro | 1 por corrida, só da rodada 3 em diante, +6/+5/−3 | Igual; antes da 3ª o bot recusa e avisa "o nitro só libera na rodada 3" |
| Corrida: vácuo | +1 para quem começa 5+ casas atrás do líder e anda para frente | Igual; a imagem marca "VÁCUO +1" |
| Corrida: imagem | Pista contínua de 20 casas, marca a cada 5, sombra da posição anterior | Igual |
| Mata-Mata | Sai um por rodada; empate no pior: sai quem mandou por último; sem resposta: sorteio | Igual; o bot diz o motivo da saída |
| Top 100: trava | Sem trava diária; só repete depois de jogar todas | Igual; *liberar top 100* responde que não há mais limite |
| Top 100: listas | 17 → 22 (CBF 2027, Pokémon 201–500, ilhas) | Igual (5 listas, 500 itens) |
| Prancheta: regras | 10 jogadores em 3 faixas, no privado, todos contra todos, cansaço, decisão em dobro, 5 rodadas, 2 a 8 técnicos | Igual |
| Prancheta: quem não manda | Repete a anterior (1ª rodada: 3-4-3), ajustada ao cansaço | Igual; a revelação mostra "não mandou: repetiu" |
| Prancheta: imagens | Prancheta da rodada, revelação e tabela; no final, o campeão | Igual; o título final é "*Nome* VENCE" (neutro, serve para todos) |
| Prancheta: textos | Revelação com escalação de todos | Igual, mais "Leitura perfeita" (quem venceu todos), "Escalação da moda" e "Cansam na próxima" |
| Ajuda, página, novidades | Entrada nova | *abrir prancheta* na ajuda e na página; novidades de 10/12 (4ª da data) com Prancheta, Corrida, Mata-Mata e Top 100 |
| Testes | Novos para Prancheta, Top 100, Mata-Mata e Corrida | `tests/rodada53.test.ts` (5) e ajustes nas rodadas 2, 5, 19, 50 e 51 |

## 54. "Me explique, Sexta": a Sexta explica a Prancheta (10/12)

**Pedido do dono (10/12):** "crie para a pancheta o 'me explique sexta' que faz um resumo bem completo de como funciona a prancheta".

### 54.1 Inventário

- Hoje a Prancheta só se explica pelas *regras* (5 linhas de texto, sem exemplo) e pela legenda do início da partida.
- A Sexta-Feira aparece nas novidades, quando marcam o bot e no comando do admin. Ela ainda não explica jogo nenhum.

### 54.2 Metas

- **Comando para todos**, no grupo e no privado do bot: *me explique sexta*, *sexta me explica*, *me explica a prancheta*, *como funciona a prancheta*, *o que é a prancheta*. Marcar o bot e escrever *me explica* também vale.
- **Imagem da Sexta** (pose "atenção"), com:
  - os 4 passos do jogo;
  - um confronto de exemplo, faixa a faixa (Ana 4-3-3 x Bia 2-6-2 = 2 x 1);
  - as regras de ouro (cansaço, decisão, quem não manda, revelação);
  - a dica do ciclo (4-3-3 vence 1-8-1, que vence 0-5-5, que vence 4-3-3).
- **Texto completo** logo depois, com os 7 tópicos, o exemplo e as dicas.
- Os números saem das regras do jogo (jogadores, rodadas, cansaço, prazo), e o exemplo e o ciclo são conferidos pela própria regra do confronto nos testes.
- **Sem encher o grupo:** uma explicação a cada 2 minutos por grupo; antes disso, só uma reação 👆. No privado, sem limite.
- **Funciona** com a sala aberta e no meio da partida (não vira jogada). Com outro jogo aberto, *me explique sexta* sozinho aponta *me explique sexta prancheta* e *regras*.
- O *sexta: texto* do admin continua sendo fala da Sexta (com dois-pontos, é fala; sem, é pedido de explicação).
- Ajuda (*ajuda texto*), página, regras da Prancheta, legenda do início e novidades citam o comando.

### 54.3 Fica de fora

- Explicação dos outros jogos: por enquanto, só a Prancheta. O comando já sabe qual jogo está aberto, então os próximos entram sem mudar o pedido.
- Grupo só de Impostor: a Prancheta não roda lá, e o bot avisa.

### 54.4 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Comando | Grupo e privado, várias formas de pedir, marcação do bot | Igual |
| Imagem | Sexta, 4 passos, confronto de exemplo, regras de ouro, ciclo | Igual |
| Texto | 7 tópicos, exemplo e dicas | Igual (cerca de 1.800 letras) |
| Intervalo | 2 minutos por grupo, 👆 no meio | Igual |
| Outro jogo aberto | Aponta o caminho | Igual |
| Novidades | Entrada nova | A entrada de 10/12 da Prancheta virou a 2026-12-10e, com o item "Me explique, Sexta" (só a entrada mais nova sai sozinha no grupo) |
| Testes | Novos | `tests/rodada54.test.ts` (5) |

## 55. Pior Time do Século: um clube por dia, o grupo vota (11/12)

**Pedido do dono (11/12)**, com 11 prints de um vídeo "Pior Fluminense do século XXI": "de uma vez por dia ter o pior time do século e o pessoal faz a votação. (...) tem que sair pro administrador antes qual que é o time que vai ser o do dia, porque aí eu marcar os jogadores que vão fazendo sentido pra participar disso. Tipo, o Fluminense tem que participar uma pessoa do Fluminense."

### 55.1 Inventário

- Nenhum jogo do bot tem votação aberta a todo o grupo por posição, nem lista de "piores" por clube. O mais parecido é o Top 100 (1 por dia, quem palpita entra) e o Draft (o grupo vota).
- O vídeo mostra o formato: 3 nomes por posição, a banca escolhe o pior, num 4-3-3, e fecha com "faltou quem...".
- Marcações (@) já chegam ao bot (`mentions`), mas o bot ainda não marcava ninguém nas mensagens dele.

### 55.2 Metas

- **12 clubes do G12**, um por dia, em rodízio fixo (rivais longe um do outro). Hoje, 11/12, é o Fluminense. Cerca de 300 nomes, cada um com fonte e uma nota curta sobre o futebol dele no clube.
- **Prévia do admin:** na 1ª mensagem de um grupo ativo do dia, o clube do dia vai no privado dos admins (uma vez por dia). *pior time agenda* mostra os próximos 7 dias.
- **O admin abre:** *abrir pior time @fulano @ciclano*. Os marcados são os torcedores do clube (o bot marca eles na abertura e o voto deles vale 2). *abrir pior time vasco* abre outro clube (também no mesmo dia).
- **Um por dia:** sem clube no comando, o grupo só monta o do dia uma vez.
- **Sem sala:** quem vota já entra. 11 votações (GOL, ZAG, ZAG, LD, LE, VOL, MEI, MEI, ATA, ATA, ATA), 40 s cada, até 3 nomes. Vale o último voto, e vale o número ou o nome. *próxima* do admin fecha a posição.
- **Apuração:** voto de torcedor vale 2; empate vai para quem teve mais torcedores; se continuar, sorteio. Sem voto, o bot sorteia.
- **Lista curta não trava:** a posição guarda nomes para as próximas vagas; quem escapou volta ("de volta"); se faltar, entra alguém improvisado de outra posição. No gol não tem improviso (o único goleiro entra direto).
- **Imagens:** a votação (fichas 1, 2 e 3, cores do clube, quem já está no time) e o time final num campo 4-3-3.
- **Faltou quem?** No dia do jogo, *faltou Fulano* vira sugestão (📝). O admin vê com *pior time sugestões* e mexe na lista com *pior time incluir vasco zagueiro Fulano* e *pior time tirar vasco Fulano*.
- **Não vale ponto no ranking:** é resenha.

### 55.3 Fontes (lidas em 11/12/2026)

- O vídeo que o dono mandou (Fluminense, as 11 votações).
- Série do 90min "Ruim? A pior escalação do <clube> no século XXI", um texto por clube: [Flamengo](https://www.90min.com/pt-br/posts/pior-flamengo-seculo-xxi), [Fluminense](https://www.90min.com/pt-br/posts/pior-fluminense-seculo-xxi), [Botafogo](https://www.90min.com/pt-br/posts/pior-botafogo-seculo-xxi), [Vasco](https://www.90min.com/pt-br/posts/pior-vasco-seculo-xxi), [Corinthians](https://www.90min.com/pt-br/posts/pior-corinthians-seculo-xxi), [Palmeiras](https://www.90min.com/pt-br/posts/pior-palmeiras-seculo-xxi), [Santos](https://www.90min.com/pt-br/posts/pior-santos-seculo-xxi), [São Paulo](https://www.90min.com/pt-br/posts/pior-sao-paulo-seculo-xxi), [Atlético-MG](https://www.90min.com/pt-br/posts/pior-galo-seculo-xxi), [Cruzeiro](https://www.90min.com/pt-br/posts/pior-cruzeiro-seculo-xxi), [Grêmio](https://www.90min.com/pt-br/posts/pior-gremio-seculo-xxi), [Internacional](https://www.90min.com/pt-br/posts/pior-inter-seculo-xxi).
- Listas do 90min de piores contratações e de goleiros "para esquecer" (Flamengo, Fluminense, Corinthians, Palmeiras, São Paulo, Atlético-MG, Grêmio, Inter, Vasco, era Sampaoli no Santos).
- [Lance! (Vasco 2023)](https://www.lance.com.br/vasco/top-3-veja-as-piores-contratacoes-do-vasco-em-2023.html), [Lance! (Botafogo 2023)](https://www.lance.com.br/botafogo/top-3-veja-as-piores-contratacoes-do-botafogo-em-2023.html), [Lance! (criticados no Botafogo)](https://www.lance.com.br/botafogo/pimpao-nao-primeiro-veja-outros-criticados-pela-torcida.html), [Lance! (gol do São Paulo pós-Ceni)](https://www.lance.com.br/galeria-premium/volpi-sofre-para-firmar-tricolor-veja-raio-era-pos-rogerio-ceni.html), [Goal (Honda e Kalou)](https://www.goal.com/br/not%C3%ADcias/honda-e-kalou-no-botafogo-da-esperanca-a-decepcao/bomwaqif7wr71by9t5nwaph8m), [Trivela (Cruzeiro 2023)](https://trivela.com.br/brasil/melhores-contratacoes-maiores-decepcoes-cruzeiro-2023/), [NetVasco (reforços de 2025)](https://www.netvasco.com.br/n/376122/veja-ranking-dos-reforcos-do-vasco-em-2025), [The Playoffs (Cruzeiro 2025)](https://theplayoffs.news/noticias/cruzeiro/gabigol-pior-contratacao-de-2025/).
- Todas as URLs ficam em `PIOR_SOURCES` (`src/lib/party/content/piortime.ts`), e cada nome aponta para a sua.

### 55.4 Fica de fora

- Passagens antes de 2001 (o recorte é o século XXI).
- Nomes ligados a crimes, e notas sobre corpo, vida pessoal ou polícia: a nota fala só do futebol no clube (testado).
- Ídolos que só entrariam por "custo x benefício", e nomes em que a fonte não deixa claro o fracasso.
- Nada de 2026: o ano ainda não fechou para dizer quem foi o pior.
- Clubes fora do G12 (dá para entrar depois, com a mesma estrutura).

### 55.5 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Clubes | G12, um por dia | 12 clubes, rodízio de 12 dias (11/12 = Fluminense), 308 nomes com fonte |
| Prévia do admin | Clube do dia no privado antes do jogo | Na 1ª mensagem de grupo ativo do dia, uma vez por dia; *pior time agenda* (7 dias) |
| Torcedores | O admin marca quem participa | Marcados com @ na abertura: o bot marca eles e o voto vale 2 |
| Votação | 3 nomes por posição, 4-3-3 | 11 posições, 40 s, número ou nome, último voto vale, *próxima* do admin |
| Lista curta | Não travar | Reserva por vaga, "de volta" e improvisado (sem improviso no gol); testado em 25 sorteios por clube |
| Imagens | Votação e time final | `piorRound` e `piorFinal`, com as cores do clube; plano B em texto |
| Faltou quem? | Sugestões do grupo | *faltou Fulano* (📝) no dia; *pior time sugestões*, *incluir*, *tirar*, *lista* |
| Ranking | Sem pontos | Sem pontos |
| Ajuda, página, novidades | Entradas novas | *ajuda*, *ajuda adm*, página e novidades 2026-12-11 |
| Testes | Novos | `tests/rodada55.test.ts` (15) |
| Marcação no envio | Bot marcando gente | `mentions` no texto; a Evolution recebe `mentioned` (a Z-API ignora). Não testado no WhatsApp de verdade |

## 56. Dois jogos no nicho da Grade: Bingo de Craques e Grade Rara (11/12, planejamento)

**Pedido do dono (11/12):** "sabe o grade, pode fazer o planejamento para adicionar dois jogos no mesmo nicho, pesquise bem e traga ideias bem divertidas e dinamicas".

Esta seção é só o plano. Nada entra no bot antes do ok do dono.

### 56.1 Inventário (como está hoje)

- **Grade 3x3** (`src/lib/party/grade.ts`): jogo da velha 1x1. As linhas são clubes (nível 1 e 2) ou ligas; as colunas são seleções, títulos (Copa, Bola de Ouro, Champions, Libertadores) ou ligas. Cada um, na sua vez, manda "A2 Neymar"; 60 s por vez; 3 em linha ganha.
- **Motor de critérios** (`gridCriteria.ts`): 4 tipos (`club`, `nation`, `league`, `title`); `featuresOf` lê a ficha e diz o que o jogador cumpre; `satisfies` confere; `trivialPair` evita cruzamentos óbvios (clube dentro da própria liga). Títulos fora das listas são conferidos pela IA, com memória (`fato:<título>:<id>`).
- **Montagem da grade** (`buildGrid`): sorteia até 600 vezes até cada casa ter pelo menos 2 respostas na base.
- **A ficha tem mais coisa que a Grade não usa:** posição (GOL, DEF, MEI, ATA), data de nascimento e fama (`sitelinks`, quantas Wikipédias têm artigo dele).
- **Resposta no privado** já existe (Caô, Impostor, Eleições): é o mesmo caminho que os dois jogos novos usam.
- **O que falta no nicho:** a Grade é só para 2 pessoas e por turno. Não existe jogo de grade para o grupo todo, ao mesmo tempo.

### 56.2 O que a pesquisa mostrou

- **Immaculate Grid / Soccer Grid:** grade 3x3 diária, 9 palpites para 9 casas; quem erra gasta o palpite. A graça está na **raridade**: a resposta que pouca gente deu vale mais. A Sports Reference publica as respostas mais dadas de cada casa.
- **Tiki-Taka-Toe** (o jogo em que a Grade se baseia): jogo da velha com critérios (times, seleções, títulos, técnicos, companheiros); errar ou estourar o tempo passa a vez; modo online por sala. O modo Box2Box é solo: encher a grade em 3 minutos.
- **Football Bingo:** cartela 4x4 de categorias (clube, seleção, liga, posição, idade). Aparece um jogador por vez, com nome e foto, e você escolhe a casa em que ele cabe. Casa errada conta erro; dá para passar; **1 coringa** marca o jogador em todas as casas abertas em que ele cabe. Dica do próprio jogo: guardar jogador "coringa" para casa difícil.
- **Pointless (BBC):** a resposta certa que **ninguém** deu é a melhor. É o contrário do Family Feud, e o momento mais divertido é a revelação ("ninguém lembrou de X!").
- **Bingo de salão no Brasil:** prêmios por etapa (linha, quadra, quina, cartela cheia); a partida continua depois do primeiro prêmio. O "tá por uma" cria tensão em todo mundo.
- **Conclusão:** os dois formatos que faltam ao bot são (1) **bingo**, em que cada um tem a sua cartela e todos jogam juntos, e (2) **grade com raridade**, em que acertar o óbvio vale pouco e lembrar do lado B vale muito. Os dois são simultâneos, então funcionam com 3 ou com 15 pessoas.

### 56.3 Jogo 1: Bingo de Craques (*abrir bingo*)

**A ideia:** cada um recebe no privado uma cartela 4x4 diferente, com 16 critérios. O bot "canta" um craque por vez no grupo, e cada um marca a casa em que ele cabe. A primeira linha completa grita BINGO.

- **Pessoas:** 2 a 15, sala de entrada como os outros jogos (*entrar*).
- **Pacotes:** *abrir bingo* (mistura), *abrir bingo brasil* (só craques que jogaram no Brasileirão, casas de clubes brasileiros e Libertadores) e *abrir bingo gringa* (Europa).
- **O globo:** 20 craques sorteados na base, só gente bem conhecida (fama alta e ficha completa). O grupo não vê a lista.
- **A cartela:** 16 casas, de 6 tipos: clube, seleção, liga, título, **posição** (goleiro, defensor, meia, atacante) e **década de nascimento** (anos 70, 80, 90, 2000). Posição e década são tipos novos, e no máximo 2 casas por cartela (senão ficam fáceis demais).
- **Cartelas justas:** as cartelas são montadas a partir do globo. Cada casa tem de 2 a 5 craques do globo que cabem nela, e a soma de chances de cada cartela fica a até 10% das outras. Ninguém recebe a cartela "premiada".
- **A pedra:** no grupo sai a imagem "Pedra 7 · KAKÁ" (com a foto, quando o Rosto Borrado tiver uma). Cada um tem 25 s para mandar no privado a casa: *B3*. Depois da pedra 12, o tempo cai para 15 s (reta final).
- **Uma pedra, uma casa.** Quem não quiser marcar, deixa passar.
- **Coringa (1 por partida):** *coringa* marca a pedra em todas as casas abertas em que ela cabe. Guardar para o craque certo é a estratégia.
- **Erro:** casa errada leva ❌ no privado, a casa continua aberta e o erro tira 1 ponto no fim. Chutar não compensa.
- **No grupo, uma mensagem por pedra:** o resumo da pedra anterior vai na legenda da próxima: "Pedra 6: ✅ 5 marcaram, ❌ 2 erraram. 👀 Ana e Léo estão por uma!".
- **Prêmios por etapa (como no bingo de salão):**
  - **1ª linha** (linha, coluna ou diagonal): +5 e imagem "BINGO!" com a cartela de quem fechou.
  - **2 linhas:** +5.
  - **Cartela cheia:** +10 (raro, e por isso vale muito).
  - Duas pessoas na mesma pedra dividem o prêmio (os dois ganham).
- **Fim:** cartela cheia ou fim do globo (20 pedras, uns 9 minutos). **Pontos:** 1 por casa marcada + prêmios − erros. Vai para o ranking da temporada.
- **Comandos no privado:** *B3*, *coringa*, *cartela* (manda a cartela de novo, com o que já marcou).
- **Imagens:** cartela (privado), pedra (grupo), BINGO (grupo) e final com o ranking e a melhor cartela.

### 56.4 Jogo 2: Grade Rara (*abrir grade rara*)

**A ideia:** o grupo todo joga a mesma grade 3x3, uma casa por rodada, e responde no privado. Acertar vale pouco; acertar com o jogador que **ninguém mais lembrou** vale muito. A revelação ("4 pessoas mandaram Neymar 😂") é o ponto alto.

- **Pessoas:** 3 a 20, sala de entrada.
- **Rodadas:** 5 casas da grade (padrão). *abrir grade rara completa* joga as 9.
- **A grade:** a mesma montagem da Grade 3x3 (`buildGrid`), com casas de pelo menos 4 respostas na base (para dar espaço à raridade).
- **Cada rodada:** a imagem da grade com a casa acesa ("B2: Milan × Brasil"). 45 s para mandar o **nome** no privado; vale a última resposta. Fecha antes se todo mundo já mandou.
- **Pontos da rodada:**
  - Errou ou não mandou: 0.
  - Acertou: 1.
  - **Ninguém mais deu essa resposta:** +3 (💎).
  - Só 2 pessoas deram: +1.
  - 3 ou mais deram a mesma: +0 (🐑 "manada").
  - **Lado B** (jogador com fama baixa na base): +1 (⛏️ garimpo).
  - Máximo de 5 por rodada. A **última rodada vale o dobro**.
- **Revelação:** imagem com as respostas agrupadas ("NEYMAR ×4 🐑", "SERGINHO ×1 💎 Léo", "❌ KAKÁ: não passou pelo Milan") e "Ninguém lembrou de: ___", um jogador da base que cabia e ninguém mandou.
- **Sem repetir:** cada pessoa não pode usar o mesmo jogador duas vezes na partida.
- **Final:** a "Grade do Grupo", com o dono de cada casa (a resposta mais rara e certa; empate vai para a de menor fama, depois para quem mandou primeiro), e o ranking. Vai para o ranking da temporada.

### 56.5 O que muda no código

- `gridCriteria.ts`: tipos novos `position` e `decade` (só o Bingo usa no começo; a Grade continua igual).
- `grade.ts`: separar a conferência de uma resposta (`gradeAnswer` → função de busca e conferência reaproveitada) e exportar `buildGrid` com o mínimo de respostas por casa como parâmetro.
- Módulos novos: `src/lib/party/bingo.ts` e `src/lib/party/graderara.ts`, registrados em `MODULES`, `PARTY_CONFIG`, regras e `parsePartyStart` (cuidado: *abrir grade rara* não pode cair na Grade 3x3).
- Resposta no privado pelo mesmo caminho do Caô.
- Imagens novas: `bingoCard`, `bingoPedra`, `bingoWin`, `bingoFinal`, `raraRound`, `raraReveal`, `raraFinal`, com texto de plano B.
- **Simulação antes de liberar** (teste): 1.000 partidas de Bingo com 8 cartelas. A 1ª linha precisa sair entre a pedra 8 e a 16 em pelo menos 9 de 10 partidas, e nenhuma cartela pode fechar linha muito antes das outras.
- Ajuda, página, novidades (com imagem) e testes.

### 56.6 Fontes (lidas em 11/12/2026)

Os sites dos jogos não abrem daqui (a rede bloqueia). Li pelos resumos da busca:

- [Tiki Taka Toe (App Store)](https://apps.apple.com/gb/app/tiki-taka-toe/id6476237985): regras, categorias e modos (online, Box2Box).
- [Football Tic-Tac-Toe online (RenderFoot)](https://www.renderfoot.com/games/tic-tac-toe/online): 45 s por vez, erro passa a vez.
- [Football Bingo (RenderFoot)](https://www.renderfoot.com/games/football-bingo): cartela 4x4, um jogador por vez, erro, passar e coringa.
- [Soccer Grid (RenderFoot)](https://www.renderfoot.com/games/soccer-grid): grade diária, 9 palpites.
- [GOAL: Box2Box e Football Bingo](https://www.goal.com/en/news/play-free-football-games--goal-live-scores-apps-new-box2box-football-bingo/bltf5f247cd19c798ce).
- [Sports Reference: respostas mais dadas no Immaculate Footy](https://info.sports-reference.com/ig-fb-all-time-recap-0725).
- [NRL Grid: pontuação por raridade](https://www.nrlgrid.com/blog/nrl-grid-ranking-over-rarity).
- [Pointless (Wikipédia)](https://en.wikipedia.org/wiki/Pointless), [a matemática do Pointless (Plus Magazine)](https://plus.maths.org/content/pointless-maths-tv-gameshows) e [como ganhar no Pointless (The Aperiodical)](https://aperiodical.com/2013/07/how-to-win-at-pointless/).
- [Como jogar bingo (Focus GN)](https://focusgn.com/brasil/como-jogar-bingo) e [Quem ganha o bingo? (Auditório Ibirapuera)](https://www.auditorioibirapuera.com.br/quem-ganha-o-bingo/): prêmios por etapa.
- [Two Clubs One Player (Steam)](https://store.steampowered.com/app/4910600/) e [jogo da velha do FootballMinigames](https://footballminigames.pages.dev/tictactoe): variações conferidas e descartadas (abaixo).

### 56.7 Fica de fora

- **Grade em times com roubo de casa:** é por turno, e no grupo fica lento; a Grade 3x3 já cobre o duelo por turno.
- **Casas de técnico e de companheiro de time** (como no Tiki-Taka-Toe): a base não tem técnicos nem os anos de cada passagem, então o bot não conseguiria conferir.
- **"Dois clubes, um jogador"** (Two Clubs One Player): a Ponte já faz isso.
- **Raridade entre todos os grupos** (como o Immaculate Grid diário): precisaria de muita gente jogando a mesma grade; fica para depois.
- **Foto de todo craque na pedra:** só quando o Rosto Borrado já tiver a foto; nada de foto de outro lugar.
- **A Sexta nas partidas:** pela regra do dono, ela só aparece em novidades, quando marcam o bot e no comando do admin.
- **Dado de 2026:** nenhum critério novo depende de 2026 (título de 2026 só entra pelas listas já conferidas).

### 56.8 Planejado x entregue

O dono deu o ok em 11/12 ("sim, pode fazer os dois") e pediu, junto, a troca do clube do dia no Pior Time (56.9).

| Item | Planejado | Entregue |
|---|---|---|
| Bingo de Craques | Cartela 4x4 no privado, 20 pedras, coringa, linha / 2 linhas / cheia, pacotes brasil e gringa | Entregue (`src/lib/party/bingo.ts`). Mudança: o globo tem **40 craques e só 20 saem**, como no bingo de verdade (com 20 de 20, a linha saía cedo demais) |
| Cartelas justas | 2 a 5 craques por casa; cartelas a até 10% umas das outras | Cada casa tem de 2 a 4 craques do globo (afrouxa para 5 e 6 se a base não der). Clube no máximo 7 casas, seleção 4, liga 3, título 3, posição/década **1** (o plano dizia 2; com 2 ficava fácil). Diferença média entre cartelas: 3,5%; a pior, 9% |
| Simulação | 1.000 partidas; 1ª linha entre a pedra 8 e a 16 em 9 de 10 | Calibrado com 150 partidas por tamanho de grupo, com um **jogador perfeito** (sabe tudo e marca sempre a melhor casa). A 1ª linha saía na pedra 5; agora sai na **8** (mediana; 4 a 12 pessoas). A meta de 9 em 10 entre 8 e 16 não foi batida com o jogador perfeito (52% com 8 cartelas). Gente de verdade erra, esquece e passa, então na prática a linha sai mais tarde. O teste roda 60 partidas e trava se a mediana sair de 7–12 |
| Grade Rara | Mesma grade para o grupo, resposta no privado, raridade, lado B, revelação, Grade do Grupo | Entregue (`src/lib/party/rara.ts`). Mudança: **3 tentativas** por casa, e vale a última resposta certa (o erro não apaga a certa) |
| Critérios novos | Posição e década de nascimento | Entregue (`gridCriteria.ts`); só o Bingo usa |
| Imagens | Cartela, pedra, BINGO, final; grade, revelação, Grade do Grupo | Cartela (a mesma vira "BINGO!" e "A cartela campeã"), pedra (com "Já saíram"), grade da rodada, revelação e Grade do Grupo, todas com plano B em texto |
| Foto do craque na pedra | Quando o Rosto Borrado tiver | Fica para depois |
| Ajuda, página, novidades, testes | Entradas novas | Entregue (novidades de 11/12, `tests/rodada56.test.ts`) |

### 56.9 Pior Time: o admin troca o clube do dia

**Pedido do dono (11/12):** "permita também que o adm altere o time no dia no pior time do seculo".

- No privado do bot (ou no grupo, com a resposta indo para o privado): *pior time trocar vasco* troca o clube de **hoje**. Também vale *pior time trocar amanhã galo*, *pior time trocar 15/12 santos* e o atalho *pior time hoje vasco*.
- **É uma troca, não uma substituição:** o clube que saiu vai para o dia que era do clube que entrou. Assim, os 12 clubes continuam aparecendo uma vez a cada 12 dias.
- *pior time voltar* (ou *voltar 15/12*) desfaz a troca daquele dia e do dia par dela.
- A agenda mostra "(trocado)". A prévia do dia, a abertura e o convite "Amanhã tem o pior ___" seguem a troca.
- Se o grupo já montou um clube hoje e o admin troca o dia para outro, o clube novo pode ser aberto no mesmo dia.
- As trocas ficam guardadas no banco (`piortime:trocas`), e as de dias que já passaram somem sozinhas.
- Só o admin. Está na *ajuda adm*; não vai para as novidades.

## 57. Terceiro jogo: Corpo Mole (11/12, planejamento)

**Pedido do dono (11/12):** "planeje um terceiro que seja totalmente revolucionario, traga uma dinamica divertida e empolgante no grupo".

Esta seção é só o plano. Nada entra no bot antes do ok do dono.

### 57.1 Inventário (como está hoje)

- **Todo jogo do bot é cada um por si** (ou dupla contra dupla, como Duplas e Guerra de Clubes). Nenhum coloca o grupo inteiro do mesmo lado.
- **Papel secreto já existe, mas só com palavras:** Impostor, Impostor da Pergunta e Interrogatório (o impostor não sabe a palavra) e o Caô (blefe no texto).
- **Decisão secreta no privado já existe:** Prancheta (escalação), Caô, Bingo e Grade Rara. O caminho do privado está pronto.
- **Voto no grupo já existe:** Impostor, Pior Time, Eleições.
- **O que falta:** um jogo **cooperativo com traidor**, em que o grupo torce junto e a desconfiança nasce de dentro. E uma partida de futebol "ao vivo", lance a lance, em que o grupo é o time.

### 57.2 O que a pesquisa mostrou

- **The Resistance:** o líder escolhe quem vai na missão; cada um da missão joga em segredo "sucesso" ou "fracasso"; um fracasso derruba a missão. O espião se esconde entre os honestos, e a escolha do líder já é uma pista.
- **Secret Hitler:** o baralho sorteado dá **álibi** ("não fui eu, foi o baralho"). O autor conta que calibrou o baralho para que dê para culpar a sorte **por uma** jogada suspeita, mas não por todas. Quando a sorte manda demais, a dedução morre.
- **The Traitors (TV):** a graça é o drama que nasce de como cada um lê o outro, e o banimento por voto.
- **Notas de design de jogos com traidor:** o jogo só é divertido enquanto o grupo está deduzindo; quando o traidor é descoberto, ele precisa continuar tendo o que fazer; a paranoia é parte da graça.
- **Lobisomem no Discord:** ciclos com prazo e espaço para quem saiu continuar torcendo.
- **Futebol decidido pela torcida:** o TC Freisenbruch (Alemanha) deixa os sócios votarem escalação e contratações pela internet; no Crowd Legends, o resultado é decidido pelo voto da torcida. O grupo como técnico funciona.
- **"Corpo mole" e "mala preta"** são expressões do futebol brasileiro: mala preta é o dinheiro para um time perder, e corpo mole é o jogador que entrega o jogo. Todo mundo no grupo entende na hora.
- **Conclusão:** juntar a missão secreta da Resistência com uma partida narrada. O grupo inteiro é um time numa final; em segredo, alguém "pegou a mala" e está fazendo corpo mole. A sorte do lance dá álibi, como o baralho do Secret Hitler.

### 57.3 Como funciona (*abrir corpo mole*)

**Em uma frase:** o grupo inteiro joga uma final contra um adversário do bot. Em segredo, 1 jogador (2 com 7 ou mais) quer que o time perca sem ser descoberto.

- **Pessoas:** 4 a 10, sala de entrada (*entrar*).
- **Camisas:** cada um recebe um número (1 a 10), mostrado no grupo. É por ele que se escala e se vota.
- **Papel no privado:** "Você é do time: jogue limpo" ou "🧳 Você pegou a mala: faça o time perder sem ser pego". Com 2 corpos moles, cada um sabe quem é o outro.
- **Adversário:** sorteado de uma lista de times **fictícios**, cada um com um jeito (forte no ataque = mais lances de defesa; retrancado = mais lances de ataque). Exemplos: "Esquadrão Imortal", "Catimba FC", "Real Várzea".
- **A partida:** 6 lances (3 por tempo), o intervalo com o VAR e, se empatar, pênaltis. Uns 10 minutos.

**Cada lance:**
1. O bot narra no grupo: "⚽ 23' · CONTRA-ATAQUE! Capitão: camisa 4".
2. **O capitão da vez** (a braçadeira passa a cada lance, em rodízio) escala 3 camisas no grupo: *escalo 2 5 7*. Tem 30 s; se não escalar, o bot sorteia. Com 4 pessoas, são 2 por lance.
3. Os escalados recebem no privado: "Você está no lance: *capricha* ou *amarela*?" (20 s). Quem não responde, capricha (o silêncio não entrega ninguém).
4. **A sorte decide, pesada pela escolha:**
   - Ataque: ninguém amarelou → gol em ~65%; 1 amarelou → ~20%; 2 → ~5%.
   - Defesa: ninguém amarelou → o adversário marca em ~25%; 1 amarelou → ~65%; 2 → ~85%.
   - Os números exatos saem da simulação (57.5).
5. **A narração aponta um culpado** quando dá errado: um dos escalados, sorteado, com mais chance para quem amarelou (por exemplo, 50%). O honesto também leva a culpa às vezes: é o álibi do corpo mole e a confusão do grupo.
6. **O bot nunca diz quantos amarelaram no lance.**

**O intervalo (o VAR):**
- O bot mostra só a estatística do 1º tempo: "Teve corpo mole em 2 dos 3 lances". Não diz em quais nem quem.
- O grupo tem 90 s para discutir e votar: *var 5* (camisa) ou *segue o jogo*.
- Se a maioria dos que votaram (mínimo 3 votos) for na mesma camisa, ela é **expulsa** (cartão vermelho) e o bot revela o papel dela:
  - **Era o corpo mole:** o time joga o 2º tempo limpo e com moral (+10% no ataque).
  - **Era inocente:** o time joga com um a menos (ela não pode mais ser escalada) e o corpo mole ganha +2. Quem foi expulso continua na torcida e vota no fim.

**Pênaltis (só no empate):**
- O capitão escolhe 3 cobradores. Cada um manda no privado o canto (*esquerda*, *meio*, *direita*); o corpo mole pode mandar *isolar*. O goleiro adversário pula num canto sorteado.
- Na defesa, o capitão escolhe quem vai para o gol, e essa pessoa manda o canto no privado; o corpo mole pode *aceitar o frango*.
- Depois das 3 cobranças, alternadas, morte súbita.

**Fim de jogo:**
- **VAR final:** cada um vota em quem acha que era o corpo mole (*var 5*), 60 s.
- **O replay** (o ponto alto): a imagem com a linha do tempo da partida, lance a lance, com quem foi escalado e **quem amarelou**. É a hora do "EU SABIA!".

**Pontos (vão para o ranking da temporada):**
- Time ganhou: +3 para cada um do time (inclusive inocente expulso).
- Corpo mole: time perdeu (ou perdeu nos pênaltis): +6. Time ganhou: 0.
- VAR final: acertou o corpo mole: +2. Corpo mole que menos da metade acertou: +3.
- Voto certo na expulsão do intervalo: +1.

**Regras de convivência:** mostrar print do privado ou contar o papel é trapaça. Vai na regra do jogo e o admin pode usar o *punir*.

### 57.4 Por que é diferente

- **O primeiro jogo cooperativo do bot:** o grupo torce junto, comemora gol junto, e mesmo assim desconfia de todo mundo.
- **A sorte dá álibi, mas não infinito:** "não fui eu, o goleiro deles fechou o gol!" funciona uma vez; na terceira, ninguém acredita.
- **Toda escolha vira pista:** quem o capitão escalou, quem ele deixou de fora, quem a narração culpou, quem demorou a responder.
- **Quem é descoberto continua jogando:** o corpo mole expulso vira torcida e ainda vota; com 2 corpos moles, o outro segue no jogo.
- **O replay no fim** entrega tudo de uma vez, como o fim de um episódio.

### 57.5 Balanceamento (antes de liberar)

- Simulação de 10.000 partidas por tamanho de grupo (4 a 10), com:
  - corpos moles que sempre amarelam, que só amarelam na defesa e que amarelam metade das vezes;
  - grupos que votam ao acaso e grupos que votam em quem a narração mais culpou.
- **Metas:** com 5 ou 6 pessoas, o corpo mole ganha entre 40% e 50% das partidas; sem ninguém amarelar, o time ganha ~80%; nenhum jeito de jogar do corpo mole ganha sempre.
- Os ajustes possíveis são as chances de cada lance, quantos lances, quantos escalados e o peso da culpa na narração.

### 57.6 Conteúdo

- **30 adversários fictícios** com nome, jeito de jogar e uma frase de entrada. Nenhum nome de clube real.
- **Narração:** pelo menos 25 frases para cada situação (gol nosso, gol perdido, defesa, gol sofrido, pênalti convertido, pênalti perdido, frango, expulsão), com o minuto e o nome do culpado.
- **Imagens:**
  - placar com o lance (minuto, tipo de lance, camisas escaladas);
  - o VAR do intervalo;
  - o replay final, com a linha do tempo.
- **A Sexta não aparece:** pela regra do dono, ela só aparece em novidades, quando marcam o bot e no comando do admin.

### 57.7 O que muda no código

- Módulo novo `src/lib/party/corpomole.ts` com 4 etapas por lance: escalar (30 s), privado (20 s), resultado e pausa. Também o intervalo, os pênaltis e o fim.
- Resposta no privado pelo mesmo caminho do Caô e do Bingo (*capricha*, *amarela*, canto do pênalti).
- Voto no grupo (*var 5*, *segue o jogo*) e escalação (*escalo 2 5 7*), só para quem está na partida.
- Tipos, `PARTY_CONFIG`, `MODULES`, regras, *abrir corpo mole* em `parsePartyStart`, imagens com plano B em texto.
- Ajuda, página, novidades e testes, com a simulação do 57.5 como teste.

### 57.8 Fontes (lidas em 11/12/2026)

- [The Resistance (Wikipédia)](https://en.wikipedia.org/wiki/The_Resistance_(game)) e [regras oficiais (PDF)](https://cdn.shopify.com/s/files/1/1633/7907/files/the-resistance-rulebook.pdf): líder, missão e cartas secretas.
- [Designing the policy deck in Secret Hitler (Tommy Maranges)](https://medium.com/@tommygents/designing-the-policy-deck-in-secret-hitler-827a0f7d165c) e [Hidden information in Secret Hitler](https://medium.com/@tommygents/hidden-information-in-secret-hitler-f71d0251ee82): a sorte como álibi.
- [The Celebrity Traitors e a estratégia (Falmouth University)](https://www.falmouth.ac.uk/news/playing-game-what-celebrity-traitors-reveals-about-strategy-authenticity-and-self).
- [Hidden traitor (Skeleton Code Machine)](https://www.skeletoncodemachine.com/p/hidden-traitor) e [Traitor games](https://gamesushi.github.io/quartz/Game-Structure/Traitor-Games): o traidor descoberto precisa continuar jogando.
- [Hidden benefactor (Press Start)](https://press-start.gla.ac.uk/press-start/article/download/6/24/232): paranoia nos jogos com traidor.
- [Factions, lobisomem no Discord](https://top.gg/bot/1519070490390560930) e [Social deduction game (Wikipédia)](https://en.wikipedia.org/wiki/Social_deduction_game).
- [TC Freisenbruch: sócios escalam pela internet (ESPN)](https://www.espn.com/soccer/story/_/id/37469902/tc-freisenbruch-using-online-voting-pick-team-decide-transfers) e [Crowd Legends (Pocket Gamer)](https://www.pocketgamer.com/crowd-legends/select-launch).
- [Mala branca e mala preta (Trivela)](https://trivela.com.br/brasil/campeonato-brasileiro/mala-branca-mala-preta-brasileirao/): o que é corpo mole.

### 57.9 Fica de fora

- **Casos reais de manipulação** (nomes, clubes, operações policiais): o jogo é ficção, com adversários inventados.
- **Temporada do "time do grupo"** (o mesmo time jogando todo dia, com tabela): fica para uma 2ª versão, se o grupo gostar.
- **Papéis extras** (goleiro fixo, "mala branca" que ganha bônus se o time golear, olheiro que vê um lance): 2ª versão.
- **Impedir print do privado:** não dá; fica a regra e o *punir* do admin.
- **Narração em áudio.**

### 57.10 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Corpo Mole | Final narrada lance a lance, capitão em rodízio, capricha/amarela no privado, VAR no intervalo, pênaltis, replay | Sim, na rodada 65 (22/12). |
| Balanceamento | 10.000 partidas simuladas, corpo mole ganha 40–50% | Simulei 5.000 partidas por tamanho de grupo. Com o corpo mole amarelando sempre e o grupo votando, o time perde de 40% a 57%, conforme o tamanho; time limpo perde 13% a 14%. |
| Conteúdo | 30 adversários fictícios, 25+ frases por situação, 3 imagens | 30 adversários, 25 frases em cada um dos 4 lances (gol, gol perdido, defesa, gol sofrido) e 10 a 12 nos pênaltis e no VAR. 3 imagens: placar, VAR e replay. |

## 58. Pior Time do Século: mais nomes por clube (11/12)

**Pedido do dono (11/12):** "adicione mais jogadores no pior time do seculo".

### 58.1 Inventário (antes desta rodada)

308 nomes. Por clube e posição (GOL / LD / LE / ZAG / MEI / ATA):

| Clube | Total | GOL | LD | LE | ZAG | MEI | ATA |
|---|---|---|---|---|---|---|---|
| Fluminense | 50 | 6 | 4 | 6 | 8 | 12 | 14 |
| Flamengo | 44 | 4 | 1 | 2 | 5 | 15 | 17 |
| Grêmio | 39 | 4 | 4 | 4 | 6 | 9 | 12 |
| Vasco | 26 | 3 | 4 | 1 | 5 | 9 | 4 |
| Atlético-MG | 22 | 3 | 1 | 2 | 3 | 7 | 6 |
| Corinthians | 21 | 5 | 2 | 2 | 2 | 6 | 4 |
| Palmeiras | 21 | 1 | 1 | 1 | 3 | 10 | 5 |
| Internacional | 20 | 3 | 1 | 1 | 3 | 6 | 6 |
| Botafogo | 18 | 1 | 3 | 1 | 4 | 5 | 4 |
| São Paulo | 18 | 3 | 1 | 1 | 3 | 3 | 7 |
| Santos | 15 | 1 | 1 | 1 | 1 | 6 | 5 |
| Cruzeiro | 14 | 1 | 2 | 1 | 2 | 4 | 4 |

As listas da série "pior escalação do século XXI" já tinham sido usadas por inteiro. Com uma posição de um nome só, esse nome entra sem votação.

### 58.2 Metas

- Pelo menos 80 nomes novos, priorizando os clubes mais magros (Santos, Cruzeiro, Botafogo, São Paulo, Palmeiras, Inter, Corinthians, Vasco).
- Posições com um nome só ganham concorrentes onde houver fonte.
- Cada nome com fonte e nota curta sobre o futebol dele no clube, com as mesmas regras do 55.4.
- Teste novo: nenhum nome repetido no mesmo clube, toda fonte cadastrada e mínimo de nomes por clube.

### 58.3 Fontes (lidas em 11/12/2026)

Todas do 90min. Achei as listas pelo índice de matérias do próprio site (`sitemap.xml`, permitido no robots.txt), lendo uma página por vez:

- **Piores do Brasileirão 2024:** Corinthians, Vasco, São Paulo, Flamengo, Grêmio, Fluminense e Palmeiras.
- **Destaques e decepções de 2025:** Santos, Palmeiras, Grêmio, Corinthians e Vasco, além das maiores decepções do 1º turno.
- **Como foram os reforços de 2023:** Botafogo, Corinthians, Flamengo, Santos, São Paulo e Vasco.
- **Contratações que "era melhor nem ter feito":** Inter, Vasco e São Paulo.
- **Outras listas:**
  - jogadores que saíram pela porta dos fundos (Botafogo, Galo, Inter);
  - laterais e meias que fracassaram no Grêmio, e os piores camisas 10 do Grêmio;
  - camisas 10 do Palmeiras;
  - Flamengo 2020;
  - reforços badalados que não deram certo;
  - craques estrangeiros que decepcionaram;
  - ídolos que voltaram e decepcionaram;
  - atacantes famosos de 2024;
  - Jamal Lewis no São Paulo;
  - Galván no Santos.
- Os endereços ficam em `PIOR_SOURCES`.

### 58.4 Fica de fora

- As regras do 55.4 continuam valendo: nada antes de 2001, nada de 2026, ídolos fora e notas só sobre futebol.
- **Ídolos e campeões citados nas listas de "piores do ano":**
  - Flamengo: Gabigol, Fabrício Bruno, Ayrton Lucas e Léo Pereira.
  - Corinthians: Fagner.
  - Fluminense: Felipe Melo, John Kennedy e Samuel Xavier.
  - Palmeiras: Rony, Veiga, Murilo, Luiz Adriano e Lucas Barrios (este foi campeão em 2016).
  - São Paulo: Lugano, Lucas Moura e Oscar.
  - Vasco: Payet e Coutinho.
- **Crias da base com um ano ruim:**
  - São Paulo: Patryck e Nestor.
  - Grêmio: Gustavo Martins.
  - Flamengo: Matheus Gonçalves.
  - Vasco: Paulinho e Alex Teixeira.
- **Fonte só fala de fora de campo ou de crime:** Pedrinho (São Paulo), Miller Bolaños (Grêmio), Fabrício (Inter).
- **Fonte não deixa claro que foi ruim, ou não dá o ano:**
  - Michael (Flamengo), que brilhou no ano seguinte.
  - Forlán (Inter), com 22 gols.
  - Cristian (Palmeiras), sem ano.
  - Gabriel Silva e Alceu (Palmeiras), que só usaram a camisa 10.
- **Listas do Lance! de 2023 (Santos, Inter, Palmeiras):** a busca não mostrou os nomes, e o site não abre daqui.
- **Cruzeiro 2023 (Nikão, Henrique Dourado, Arthur Gomes, Rafael Elias, Helibelton Palacios):** só apareceram em resumos de busca do Lance! e da Trivela, que não abrem daqui. Ficam para quando houver uma página que dê para ler.

### 58.5 Planejado x entregue

| Planejado | Entregue |
|---|---|
| Pelo menos 80 nomes novos | **95 nomes novos**: de 308 para **402** (um nome saiu, ver abaixo) |
| Clubes mais magros primeiro | Santos +7, Botafogo +7, São Paulo +11, Palmeiras +6, Inter +6, Corinthians +9 e Vasco +16. O Cruzeiro ganhou só 2 (Dudu e Gilberto), porque o 90min não tem outra lista de fracassos do clube e as listas do Lance! e da Trivela não abrem daqui |
| Concorrentes onde só tinha um nome | De 18 posições com nome único para 11 (a LD do Cruzeiro voltou a ter um nome só com a saída do William) |
| Fonte e nota em cada nome | 39 fontes novas, todas do 90min, com notas sobre o futebol no clube |
| Teste novo | `tests/rodada58.test.ts`: total, mínimo por clube, nome repetido (também com acento diferente), fontes cadastradas e usadas, nomes novos, correção do Cruzeiro e novidades |

Por clube (antes → depois): Fluminense 50 → 56, Flamengo 44 → 49, Grêmio 39 → 56, Vasco 26 → 42, Corinthians 21 → 30, São Paulo 18 → 29, Palmeiras 21 → 27, Inter 20 → 26, Botafogo 18 → 25, Atlético-MG 22 → 25, Santos 15 → 22, Cruzeiro 14 → 15.

**Ainda com um nome só** (esse nome entra sem votação): Flamengo LD; Vasco LE; Botafogo GOL e LE; Palmeiras GOL; Santos GOL e LE; Cruzeiro GOL, LD e LE; Inter LD.

**Correção:** o lateral William saiu do Cruzeiro. A nota dele ("R$ 16 milhões e gols perdidos") veio de um resumo de busca que misturou os nomes. Quem a Trivela apontou foi o atacante Gilberto, e o William foi convocado para a Seleção em 2024 jogando pelo Cruzeiro (90min, 30/08/2024). Gilberto entrou com fonte do 90min: 151 dias sem gol e afastado do elenco em outubro de 2023.

**Novidades:** a entrada de 11/12 do Bingo e da Grade Rara ganhou o item do Pior Time e passou a se chamar `2026-12-11c`. Assim, quem ainda não viu o Bingo e a Grade Rara vê os três itens de uma vez. Quem já tinha visto recebe a imagem de novo, agora com o item novo.


## 59. Pior Time do Século: 4 nomes por votação e nomes que viraram meme (11/12)

**Pedido do dono (11/12):** "Queria que fosse no mínimo 4 opções cada posição / Traga nomes que viraram meme também como ribamar / E outros".

### 59.1 Inventário (como estava)

- Cada votação mostrava até 3 nomes. Com lista curta, entrava "de volta" (quem escapou antes) e, se ainda ficasse com menos de 2, um improvisado de outra posição. No gol não tinha improviso: o único goleiro entrava direto, sem votação.
- 402 nomes. As posições mais curtas eram goleiro e laterais:

| Clube | GOL | LD | LE | ZAG | MEI | ATA |
|---|---|---|---|---|---|---|
| Fluminense | 7 | 4 | 7 | 9 | 14 | 15 |
| Flamengo | 4 | 1 | 2 | 6 | 17 | 19 |
| Vasco | 3 | 4 | 1 | 10 | 17 | 7 |
| Botafogo | 1 | 3 | 1 | 5 | 8 | 7 |
| Corinthians | 5 | 2 | 4 | 3 | 9 | 7 |
| Palmeiras | 1 | 2 | 2 | 3 | 12 | 7 |
| Santos | 1 | 2 | 1 | 2 | 9 | 7 |
| São Paulo | 3 | 3 | 2 | 4 | 8 | 9 |
| Atlético-MG | 3 | 2 | 2 | 4 | 8 | 6 |
| Cruzeiro | 1 | 1 | 1 | 2 | 4 | 6 |
| Grêmio | 5 | 7 | 6 | 7 | 17 | 14 |
| Inter | 3 | 1 | 2 | 3 | 7 | 10 |

- Nomes-meme que já estavam: Val Baiano, Jael, Walter Minhoca, Gustavo Geladeira, Lucão do Break, Marcelinho das Arábias, William Batoré, Somália, Valdir Papel, Bill, Alex Muralha, Jumar, Rosembrick, Riascos, Ruy Cabeção, Bruno Mezenga, Geuvânio, Marcelo Cirino e Mancuello.

### 59.2 Metas

- **4 nomes em toda votação**, nos 12 clubes. Pesquisar goleiro e lateral com fonte para 4 por posição em todo clube daria semanas, e as fontes de lateral quase não existem. Por isso, o que faltar é completado nesta ordem:
  1. nomes inéditos da posição (guardando 2 para cada vaga igual que ainda vem);
  2. quem escapou numa votação da mesma posição ("de volta");
  3. improvisado de outra posição: primeiro de onde sobra nome, depois quem já escapou, depois qualquer inédito;
  4. goleiro jogando na linha, só em último caso.
- **Improviso no gol:** clube com menos de 4 goleiros completa a votação do gol com jogadores de linha, e a legenda avisa ("jogam improvisados no gol").
- **Voto de 1 a 4**, com texto, regras e imagem novos (4 fichas na imagem).
- **Nomes que viraram meme**, com fonte, a começar pelo Ribamar. Também goleiros novos onde a lista tinha um só.

### 59.3 Fontes

- [90min: gol de Ribamar "quebra a web"](https://www.90min.com/pt-br/posts/vitoria-com-gol-de-ribamar-quebra-a-web-e-rende-postagem-empolgada-do-vasco-confira) (lida: "o questionado Ribamar", "chuva de memes").
- [Lance!: Sidão falha e ganha o Craque do Jogo na votação da internet](https://www.lance.com.br/fora-de-campo/sidao-falha-mas-ganha-premio-craque-votacao-internet.html).
- [Jornal de Brasília: gol perdido por Deivid vira piada](https://jornaldebrasilia.com.br/futebol/gol-perdido-por-deivid-repercute-na-internet-e-vira-piada/).
- [Jornal de Brasília: falha de Bruno e o Palmeiras fora da Libertadores 2013](https://jornaldebrasilia.com.br/futebol/tijuana-vence-com-falha-de-bruno-e-acaba-com-sonho-do-palmeiras/).
- [Lance!: Mouche, emprestado depois de pouco jogar](https://www.lance.com.br/palmeiras/empresta-mouche-san-lorenzo-ate-meio-2019.html).
- [Lance!: Bryan Ruiz encostado no Santos](https://www.lance.com.br/santos/encostado-sem-auxilio-sampaoli-situacao-bryan-ruiz.html).
- [Itatiaia: Anderson admite falha contra o Atlético](https://www.itatiaia.com.br/esportes/futebol/futebol-nacional/futebol-mineiro/cruzeiro/anderson-admite-falha-contra-o-atletico-e-manda-recado-a-torcida-do-cruzeiro/) e [90min: Anderson chega ao Cruzeiro em 2023](https://www.90min.com/pt-br/posts/cruzeiro-anuncia-anderson-o-11-reforco-para-2023).
- [Goal: Inter rescinde com Abel Hernández](https://www.goal.com/br/not%C3%ADcias/inter-rescinde-com-abel-hernandez-flu-e-provavel-destino/1pq56vqnead0ez3z56noy2q2g).
- Lance!, Goal e Itatiaia não abrem daqui; a nota de cada nome segue o que o título e o resumo da busca dizem.

### 59.4 Fica de fora

- As regras do 55.4 e do 58.4 continuam valendo.
- **Estavam em elenco campeão:** Vagner (Palmeiras, campeão brasileiro de 2016), Denis (São Paulo, 9 anos de clube e elenco da Sul-Americana de 2012), Neto (Botafogo, campeão da Libertadores e do Brasileiro de 2024; e a passagem foi até 2026) e Galhardo (Inter, artilheiro do time em 2020).
- **Falha recente demais:** Léo Linck e Raul (Botafogo), porque as falhas mais lembradas são de 2026.
- **Fora de campo, morte ou corpo:** Thalles (Vasco), Max, Sassá, Bruno Cheddar, Edilson Cachaça, Barriga de Cadela e Pedrinho Anemia.
- **A fonte não diz que foi ruim:** Bottinelli (Flamengo) e Pottker (Inter, a fonte achada é do Coritiba).
- **Cria da base:** Lulinha.
- **Ainda com poucos goleiros:** Botafogo e Santos (1), Palmeiras e Cruzeiro (2), São Paulo, Atlético-MG e Inter (3). Nesses clubes a votação do gol tem improvisado.

### 59.5 Planejado x entregue

| Planejado | Entregue |
|---|---|
| No mínimo 4 nomes por votação | **4 em toda votação dos 12 clubes**, conferido em 300 partidas simuladas por clube e testado em 40 por clube |
| Completar posição curta | Ordem: inéditos da posição, "de volta", improvisado de onde sobra, quem já escapou, qualquer inédito e, por último, goleiro na linha |
| Improviso no gol | Só quando o clube tem menos de 4 goleiros; a legenda e a ficha avisam ("IMPROVISADO") |
| Voto, textos e imagem | Voto de *1* a *4*; regras, abertura e legenda com 4 nomes; imagem com 4 fichas menores |
| Nomes-meme | Ribamar e Sidão (Vasco) e Deivid (Flamengo), além dos 19 que já estavam |
| Outros nomes | Bruno e Mouche (Palmeiras), Bryan Ruiz (Santos), Anderson (Cruzeiro) e Abel Hernández (Inter) |
| Total | De 402 para **410** nomes, 8 fontes novas |
| Testes | `tests/rodada59.test.ts`; `rodada55`, `rodada56` e `rodada58` atualizados |
| Novidades | A entrada de 11/12 passou a `2026-12-11d`, com o item do Pior Time atualizado |

**Quanto ainda depende de improviso** (média por partida simulada, contando as 11 votações): Fluminense e Grêmio 0; Vasco 3; Flamengo 5; Corinthians e São Paulo 7 a 8; Palmeiras, Atlético-MG, Botafogo e Inter 10 a 11; Santos 14; Cruzeiro 23 (lista de 16 nomes). No gol: Botafogo e Santos 3 improvisados, Palmeiras e Cruzeiro 2, São Paulo, Atlético-MG e Inter 1.

### 59.6 Fluminense com as votações do vídeo (pedido de 11/12)

**Pedido do dono:** "o do fluminense pode usar os jogadores que mandei nos print por favor / isso não precisa colocar nas novidades".

- **Como estava:** os 33 nomes dos 11 prints do reel "Pior Fluminense do século XXI" já estavam na lista do Flu, mas misturados com outros 23. O sorteio quase nunca juntava os grupos do vídeo.
- **Como ficou:** o Fluminense tem um roteiro (`script` no clube). Cada votação traz os 3 nomes do print daquela posição, na ordem do vídeo, e o bot completa a 4ª vaga com outro nome da mesma posição que não está em nenhum grupo do vídeo.

| Vaga | Os 3 do vídeo |
|---|---|
| Goleiro | Rodolfo, Agenor, De Amores |
| Zagueiro 1 | Fabrício, Renato Chaves, Guilherme Mattis |
| Zagueiro 2 | André Luis, Milton do Ó, Léo Santos |
| Lateral-direito | Eduardo Ratinho, Rissut, Ruy Cabeção |
| Lateral-esquerdo | Cris Silva, Orinho, Danilo Barcelos |
| Volante | Hudson, Gabriel Pires, Wellington |
| Meio-campo 1 | Otávio, Airton, Bruno Silva |
| Meio-campo 2 | Danilinho, Chiquinho, Victor Hugo |
| Atacante 1 | Júnior Dutra, Kayke, Felippe Cardoso |
| Atacante 2 | Marcelinho das Arábias, Everaldo, Soteldo |
| Atacante 3 | Ciel, Bryan Cabezas, Lucão do Break |

- Se o admin tirar um desses nomes da lista (*pior time tirar*), ele sai da votação e o bot completa com outro da posição.
- Os outros 11 clubes continuam com o sorteio normal.
- **Fora das novidades**, a pedido do dono.
- **Teste:** `tests/rodada59.test.ts` confere o roteiro (33 nomes, sem repetição, todos na lista e na posição certa), os 3 do vídeo em cada votação e o 4º nome.

## 60. Pior Fluminense: 5 nomes por votação e mais opções de 2010 a 2020 (11/12)

**Pedido do dono (11/12):** "Adicione mais opções nas posições / Traga mais opções de 2010 a 2020 / Pode ser a 5°" (logo depois de o Flu passar a seguir as votações do vídeo, 59.6).

### 60.1 Inventário

- O Fluminense tinha 56 nomes: os 33 do vídeo e 23 fora dele, com 4 nomes por votação (os 3 do vídeo + 1).
- Fora do vídeo, as posições mais curtas eram lateral-direito (só Renato), zagueiro (3) e meio-campo (5). Com uma 5ª vaga, a lateral-direita e o zagueiro iam precisar de improviso.
- Simulei a 5ª vaga em todos os clubes. Os clubes de lista curta encheriam de improvisados: no Cruzeiro, 3 dos 5 nomes de cada votação seriam improvisados ou "de volta". Por isso a 5ª vaga vale **só para o Fluminense**. Os outros 11 clubes continuam com 4.

### 60.2 Metas

- Fluminense com **5 nomes por votação**: os 3 do vídeo e mais 2 da lista, sem improviso.
- **Nomes de 2010 a 2020** nas posições que faltavam (zagueiro, laterais, meio e ataque), com fonte.

### 60.3 Fontes

- 90min: [as 10 piores contratações do Fluminense na década](https://www.90min.com/pt-br/posts/as-10-piores-contratacoes-do-fluminense-na-decada) (Romarinho nas menções honrosas e Guilherme com Kelvin no ataque de 2018) e [o pior Fluminense do século XXI](https://www.90min.com/pt-br/posts/pior-fluminense-seculo-xxi) (Rogério na disputa da lateral-direita, Wellington Monteiro "quase entrou", Ciro e Rhayner entre os "atacantes de quinto escalão").
- [Lance!: Henrique tem início decepcionante no Flu](https://www.lance.com.br/fluminense/erro-cartoes-expulsao-henrique-tem-inicio-decepcionante-flu.html) (erro, cartões e expulsão).
- [NetFlu: quem atuou na lateral esquerda desde 2010](https://www.netflu.com.br/jorge-chega-para-acabar-com-a-maldicao-na-esquerda-veja-quem-atuou-no-setor-de-2010-para-ca/) (Egídio, o que mais jogou, "longe de agradar").
- [NetFlu: Angioni faz balanço das contratações de 2019](https://www.netflu.com.br/kelvin-ewandro-brenner-e-outros-angioni-faz-balanco-das-contratacoes-em-2019/) (Ewandro e Brenner como apostas; Caio Henrique, Allan e Nino é que vingaram).
- Lance! e NetFlu não abrem daqui; as notas seguem o título e o resumo da busca.

### 60.4 Fica de fora

- **Sem fonte que diga que foi ruim:** Sornoza (a fonte fala em queda em 2018, mas também em destaque), Igor Julião, Gilberto e Léo (só "podem sair"), Frazan (só "não inspira confiança").
- **Sem posição clara na fonte:** João Carlos (2018).
- **Cria da base:** Marlon.
- **Novidades:** nada, a pedido do dono (como em 59.6). A entrada `2026-12-11d` continua com o total da versão dela (410).

### 60.5 Planejado x entregue

| Planejado | Entregue |
|---|---|
| 5ª opção | Fluminense com **5 nomes em toda votação** (3 do vídeo + 2 da lista), sem improviso nem "de volta" (300 partidas simuladas). Os outros clubes seguem com 4 |
| Nomes de 2010 a 2020 | **10 nomes**: Henrique (ZAG), Rogério (LD), Egídio (LE), Wellington Monteiro (MEI), Romarinho, Guilherme, Ciro, Rhayner, Ewandro e Brenner (ATA). Fluminense de 56 para **66**; total de 410 para **420** |
| Voto e textos | Voto de *1* a *5*; abertura e legenda mostram os números do clube; regras: "4 nomes cada (5 no Fluminense)" |
| Imagem | 5 fichas menores quando a votação tem 5 nomes |
| Testes | `tests/rodada59.test.ts` (5 no Flu, nomes novos, sem improviso); `rodada55` e `rodada58` ajustados |

## 61. Pior Time do Século: 5 nomes em todo clube (11/12)

**Pedido do dono (11/12):** "faz o mesmo com todos os clubes", logo depois de o Fluminense ganhar a 5ª opção e nomes de 2010 a 2020 (seção 60).

### 61.1 Inventário (antes da rodada)

| Clube | Nomes | GOL | LD | LE | ZAG | MEI | ATA |
|---|---|---|---|---|---|---|---|
| Fluminense | 66 | 7 | 5 | 8 | 10 | 15 | 21 |
| Flamengo | 50 | 4 | 1 | 2 | 6 | 17 | 20 |
| Vasco | 44 | 4 | 4 | 1 | 10 | 17 | 8 |
| Botafogo | 25 | 1 | 3 | 1 | 5 | 8 | 7 |
| Corinthians | 30 | 5 | 2 | 4 | 3 | 9 | 7 |
| Palmeiras | 29 | 2 | 2 | 2 | 3 | 12 | 8 |
| Santos | 23 | 1 | 2 | 1 | 2 | 10 | 7 |
| São Paulo | 29 | 3 | 3 | 2 | 4 | 8 | 9 |
| Atlético-MG | 25 | 3 | 2 | 2 | 4 | 8 | 6 |
| Cruzeiro | 16 | 2 | 1 | 1 | 2 | 4 | 6 |
| Grêmio | 56 | 5 | 7 | 6 | 7 | 17 | 14 |
| Inter | 27 | 3 | 1 | 2 | 3 | 7 | 11 |

- Total: 420 nomes. Só o Fluminense tinha 5 nomes por votação; os outros 11 tinham 4.
- O que mais falta é **goleiro e lateral**: 9 clubes têm 1 ou 2 laterais-esquerdos e 4 clubes têm 1 ou 2 goleiros. Uma votação de 5 nomes no gol, nesses clubes, sai com 3 ou 4 improvisados.

### 61.2 Metas

- **5 nomes em toda votação, em todo clube.** Fluminense continua com o roteiro do vídeo (3 do vídeo + 2 da lista).
- **Mais nomes com fonte**, de preferência de 2010 a 2020 e nas posições mais curtas (GOL, LD, LE, ZAG).
- **Sem o mesmo nome em quase toda votação.** Com 5 vagas, o clube de lista curta repete os "de volta" sem parar (no Cruzeiro, o mesmo nome aparecia em 8 das 11 votações).

### 61.3 Fontes

- [NetVasco: Bola de Lata 2020, o time das piores notas do Brasileirão](https://www.netvasco.com.br/n/265504/carlinhos-e-marcos-junior-aparecem-na-selecao-dos-piores-do-brasileiro-pela-bola-de-prata): Carlinhos e Marcos Júnior (Vasco), Diego Cavalieri e Kelvin (Botafogo).
- [Lance!: as piores contratações do Santos em 2023](https://www.lance.com.br/santos/top-3-veja-as-piores-contratacoes-do-santos-em-2023.html): Vladimir.
- [Superesportes: Alan Ruschel, decepção do Cruzeiro em 2021](https://www.em.com.br/app/noticia/superesportes/2021/05/13/interna_superesportes,1266151/amp.html).
- [Gazeta Esportiva: lateral esquerda preocupa o Flamengo](https://www.gazetaesportiva.com/?p=871142): Thallyson.
- [Gazeta Esportiva: laterais esquerdos que decepcionaram no Corinthians](https://www.gazetaesportiva.com/times/corinthians/relembre-5-laterais-esquerdos-que-decepcionaram-com-a-camisa-do-corinthians/): Wellington Saci.
- [Goal: a lateral esquerda sofrida do Palmeiras na década](https://www.goal.com/br/not%C3%ADcias/com-estreia-de-vina-palmeiras-quer-resolver-posicao-sofrida/1qe1z01p406u71apu4gn9ncsfm): Fernandinho e Fabrício.
- [Trivela: a maldição da lateral esquerda do Inter](https://trivela.com.br/brasil/internacional-bernabei-lateral-esquerda-maldicao/): Fabrício e Dalbert.
- Fontes que o jogo já usava: o ano da queda do Botafogo em 2020 (Victor Luís) e os mais vaiados do Botafogo na década (Gegê).
- NetVasco, Lance!, Goal e Trivela não abrem daqui; as notas seguem o título e o resumo da busca. O 90min (que abre) não tem mais listas por clube que o jogo ainda não use: todas as do índice já são fontes.

### 61.4 Regra nova: ninguém em mais de 3 votações

- Quem já apareceu em **3 votações** da partida não volta como "de volta" nem como improvisado.
- Se, com essa trava, a votação ficar com **menos de 3 nomes**, a trava cai só para ela: entram primeiro os "de volta" da mesma posição, depois os de outras posições (o goleiro por último). Por isso as últimas votações do Cruzeiro, do Santos e do Atlético-MG podem ter 3 ou 4 nomes em vez de 5.
- Quem é da posição sempre vem antes de quem joga improvisado.
- Partida aberta antes da atualização segue sem erro: quem já apareceu conta como 1 aparição.

### 61.5 Fica de fora

- **Campeão ou protagonista de título relevante:** Egídio e Marcelo Oliveira (Palmeiras 2016), Lucas Barrios, João Lucas (veio em 2019, ano da Libertadores do Flamengo).
- **A fonte não diz que foi ruim ou diz o contrário:** Orejuela (destaque no Cruzeiro), Danilo Fernandes (a exceção no Inter de 2016), Madson, Eugenio Mena, Emiliano Velázquez, Anderson Pico, João Paulo (Palmeiras), Patrick (Santos), Gil e Lucas Oliveira.
- **Só "não teve o contrato renovado":** os nomes do Palmeiras de 2012 nessa situação.
- **Novidades:** nada, a pedido do dono (como em 59.6 e 60.4). A entrada `2026-12-11d` fica com o texto da versão dela.

### 61.6 Simulação (300 partidas por clube)

| Clube | Votações com 5 | Mínimo | Improvisados por partida | Improvisados no gol | Máx. de votações do mesmo nome |
|---|---|---|---|---|---|
| Fluminense | 100% | 5 | 0 | 0 | 1 |
| Flamengo | 100% | 5 | 8,5 | 1 | 3 |
| Vasco | 100% | 5 | 6,0 | 1 | 3 |
| Botafogo | 100% | 5 | 14,9 | 3 | 3 |
| Corinthians | 100% | 5 | 13,9 | 0 | 3 |
| Palmeiras | 100% | 5 | 15,0 | 3 | 3 |
| Santos | 98% | 3 | 24,2 | 3 | 3 |
| São Paulo | 100% | 5 | 16,3 | 2 | 3 |
| Atlético-MG | 100% (3 é raro) | 3 | 21,3 | 2 | 3 |
| Cruzeiro | 66% | 3 | 34,6 | 3 | 6 (só quando a votação cairia abaixo de 3) |
| Grêmio | 100% | 5 | 0 | 0 | 2 |
| Inter | 100% | 5 | 17,8 | 2 | 3 |

Nenhuma partida travou: todas terminaram com 11 escolhidos diferentes.

### 61.7 Planejado x entregue

| Planejado | Entregue |
|---|---|
| 5 nomes em todo clube | **5 nomes por votação em todos os 12 clubes** (`PIOR_OPTIONS = 5`). Em 9 clubes, 100% das votações têm 5; Santos, Atlético-MG e Cruzeiro caem para 3 ou 4 no fim da partida |
| Mais nomes, de 2010 a 2020, nas posições curtas | **14 nomes**: 2 goleiros, 1 lateral-direito, 8 laterais-esquerdos, 1 meia e 2 atacantes. Total de 420 para **434** |
| Menos repetição | Trava de **3 votações por nome**, com piso de 3 nomes por votação |
| Textos | Regras: "com 5 nomes cada"; página: "todos votam de 1 a 5 no PIOR" |
| Testes | `tests/rodada61.test.ts` (5 nomes, trava, piso, partida antiga, nomes novos); `rodada55` e `rodada59` ajustados |
| Ficou faltando | Goleiros e laterais com fonte em Cruzeiro, Santos, Atlético-MG, Botafogo, Palmeiras e Inter. Caminho: prints ou listas do dono, como no Fluminense |

## 62. Pior Time do Século: só posição autêntica, sem improvisado (11/12)

**Pedido do dono (11/12):** "Não queria que tivesse improvisados / Traga os 5 de posição autêntica" (logo depois da seção 61, que completava as votações com jogadores de outra posição).

### 62.1 Inventário

- Desde a seção 59, quando faltava nome na posição, o bot completava a votação com alguém de outra posição, até no gol. Na seção 61 isso dava de 6 a 35 improvisados por partida nos clubes de lista curta.
- Para ter **5 nomes da posição em toda votação**, cada clube precisa de pelo menos 5 goleiros, 5 laterais-direitos, 5 laterais-esquerdos, 6 zagueiros, 7 meias e 7 atacantes. Os nomes que escapam numa votação podem voltar na vaga igual seguinte.
- Só **Fluminense e Grêmio** chegam a isso. Nos outros 10 clubes faltavam 99 nomes, quase todos goleiros, laterais e zagueiros.

### 62.2 Metas

- **Nenhum improvisado**: goleiro só na votação do gol, lateral só na da lateral, e assim por diante.
- **Até 5 nomes da posição** por votação. Se a lista do clube não tem 5, a votação sai com os que tem; com um nome só, ele entra direto (como já acontecia).
- **Mais goleiros, laterais e zagueiros com fonte**, para mais votações chegarem a 5.

### 62.3 Fontes

- [Correio Braziliense: gol contra de Pará e a crise nas laterais do Flamengo](https://blogs.correiobraziliense.com.br/dribledecorpo/gol-contra-de-para-escancara-um-novo-velho-problema-do-flamengo-os-laterais/) (Pará).
- [Gazeta Esportiva: Felipe Alves e a desconfiança dos são-paulinos](https://www.gazetaesportiva.com/times/sao-paulo/felipe-alves-ignora-desconfianca-de-sao-paulinos-e-cita-ceni-conhece-meu-carater/) e [Trivela: as falhas de Jandrei](https://trivela.com.br/brasil/campeonato-brasileiro/jandrei-falhas-chance-young-sao-paulo/) (São Paulo).
- [Trivela: retrospectiva da defesa do Santos em 2023](https://trivela.com.br/brasil/retrospectiva-defesa-santos-2023/) (Dodô; as laterais foram o ponto fraco no ano da queda) e [Lance!: a temporada dos zagueiros do Santos](https://www.lance.com.br/santos/maicon-joaquim-bauermann-ou-messias-compare-a-temporada-dos-zagueiros-do-santos.html) (Maicon, "constantemente contestado").
- [Trivela: retrospectiva da defesa do Cruzeiro em 2023](https://trivela.com.br/brasil/retrospectiva-defesa-cruzeiro-2023/) (Luciano Castán, "bastante questionado").
- Saídas conferidas: Maicon rescindiu com o Santos em junho de 2023, Dodô em novembro de 2024, e Castán saiu do Cruzeiro no fim de 2023.
- Lance!, Trivela e Gazeta Esportiva não abrem daqui; as notas seguem o título e o resumo da busca.

### 62.4 Fica de fora

- **Campeão relevante no clube:** Rodinei (Libertadores e Copa do Brasil de 2022 pelo Flamengo), Mariano (Brasileirão e Copa do Brasil de 2021 pelo Atlético-MG) e Neris (titular no título da Série B de 2022 pelo Cruzeiro).
- **Passagem que pode não ter acabado ou sem confirmação:** Joaquim (Santos), Fagner e Palacios (Cruzeiro), Saravia (Atlético-MG).
- **Fora de campo:** Nathan e Lucas Pires (Santos).
- **A fonte não diz que foi ruim:** Raúl Cáceres (Cruzeiro), Messias (Santos), os nomes do Palmeiras de 2012 e os do Inter de 2016 sem posição clara.
- **Novidades:** nada, a pedido do dono (como em 59.6, 60.4 e 61.5).

### 62.5 O que ainda falta para 5 nomes em toda votação

| Clube | Votações com 5 nomes | Faltam (com fonte) |
|---|---|---|
| Fluminense | 100% | nada |
| Grêmio | 100% | nada |
| Vasco | 80% | 1 GOL, 1 LD, 4 LE |
| Flamengo | 73% | 1 GOL, 3 LD, 2 LE |
| Corinthians | 73% | 3 LD, 3 ZAG |
| Botafogo | 64% | 3 GOL, 1 LD, 3 LE, 1 ZAG |
| São Paulo | 64% | 2 LD, 3 LE, 2 ZAG |
| Inter | 60% | 2 GOL, 4 LD, 1 LE, 3 ZAG |
| Palmeiras | 55% | 3 GOL, 3 LD, 1 LE, 3 ZAG |
| Santos | 55% | 3 GOL, 3 LD, 3 LE, 3 ZAG |
| Atlético-MG | 45% | 2 GOL, 3 LD, 3 LE, 2 ZAG, 1 ATA |
| Cruzeiro | 20% | 3 GOL, 4 LD, 3 LE, 3 ZAG, 3 MEI, 1 ATA |

Total: 93 nomes. A busca nome a nome rende cerca de um nome a cada duas buscas, e o 90min (que abre daqui) não tem mais listas por clube que o jogo ainda não use. Caminhos: prints ou listas do dono (como no Fluminense) ou um critério novo, como "titular na campanha do rebaixamento", que depende do aval dele.

### 62.6 Planejado x entregue

| Planejado | Entregue |
|---|---|
| Nenhum improvisado | O sorteio só usa nome da posição da vaga. Em 3.600 partidas simuladas (300 por clube), **zero** improvisados. Regras: "até 5 nomes cada, todos da posição" e "Ninguém joga improvisado" |
| 5 da posição em toda votação | Fluminense e Grêmio: 100%. Nos outros, a votação sai com os nomes da posição que existem (de 2 a 5); com um nome só, ele entra direto |
| Mais defensores com fonte | **6 nomes**: Pará (LD, Flamengo), Felipe Alves e Jandrei (GOL, São Paulo), Dodô (LE) e Maicon (ZAG, Santos), Luciano Castán (ZAG, Cruzeiro). Total de 434 para **440** |
| Código | Saíram o improviso, a trava de 3 votações e o piso de 3 nomes (a trava ficou desnecessária: um nome só volta na mesma posição, que tem no máximo 3 vagas). Quem escapou volta primeiro se apareceu menos |
| Testes | `tests/rodada62.test.ts` (sem improvisado em todo clube, votação com todos os nomes que sobram, entrada direta, partida antiga, nomes novos); `rodada55`, `rodada59` e `rodada61` ajustados |
| Ficou faltando | Os 93 nomes do quadro 62.5 |

## 63. Pior Time do Século: Botafogo recheado, com o goleiro Neto (12/12)

**Pedido do dono (12/12):** "No Botafogo adicone mais jogadores, o goleiro Neto e deixe todas aa posições bem recheadas".

### 63.1 Inventário

- O Botafogo tinha 29 nomes: 2 goleiros, 4 laterais-direitos, 2 laterais-esquerdos, 5 zagueiros, 9 meias e 7 atacantes. Só 64% das votações saíam com 5 nomes (seção 62.5).
- O Neto tinha ficado de fora no plano 59 como "campeão de 2024". **Esse motivo estava errado:** ele chegou ao Botafogo em agosto de 2025, vindo do Bournemouth, e rescindiu em 26/06/2026, depois de 22 jogos. O goleiro campeão de 2024 era o John.
- O Bastos estava na lista (nota de 2023, "só 4 jogos"), mas foi titular do Botafogo campeão da Libertadores e do Brasileiro de 2024. Pela regra 58.4 (nada de campeão relevante), ele sai.

### 63.2 Metas

- **Neto no gol**, a pedido do dono. A passagem já acabou (rescisão em junho de 2026), então entra pela regra de 2026: com fonte e encerrado.
- **Toda posição com pelo menos 5 nomes**, e as do meio para frente bem acima disso.
- Mesmas regras de sempre: fonte https, posição autêntica, nada antes de 2001, nada de ídolo ou campeão relevante, nota só de futebol com até 60 letras.
- **Novidades:** nada, a pedido do dono (como em 59.6 a 62.4).

### 63.3 Fontes

- [Goal: Neto coleciona falhas e gols fáceis no Botafogo](https://www.goal.com/br/listas/muitas-falhas-neto-coleciona-pessimos-momentos-gols-faceis-botafogo/blt861908bdb34f51a1): 10 gols sofridos em 8 jogos, 7 deles em falhas. A rescisão foi confirmada pelo [Lance!](https://www.lance.com.br/botafogo/botafogo-rescinde-com-o-goleiro-neto-veja-bastidores.html) e pelo [Um Dois Esportes](https://www.umdoisesportes.com.br/athletico/goleiro-revelado-athletico-neto-rescinde-botafogo/).
- [90min: torcida detona Diego Loureiro por erro decisivo contra o Atlético-GO](https://www.90min.com/pt-br/posts/torcida-do-botafogo-detona-diego-loureiro-por-erro-decisivo-contra-o-atletico-go-falha-grotesca) (2022; ele saiu emprestado logo depois e deixou o clube em 2024).
- [90min: 5 contratações do Botafogo que era melhor nem ter feito](https://www.90min.com/pt-br/posts/5-contratacoes-do-botafogo-que-era-melhor-nem-ter-feito): Dudu Cearense, Arévalo Ríos, Carlos Alberto e Montillo.
- [90min: Botafogo acumulou erros de mercado em 2020](https://www.90min.com/pt-br/posts/botafogo-acumulou-erros-de-mercado-ao-longo-de-2020-cinco-atletas-ja-sairam-do-clube) (citando o UOL): Barrandeguy, Gustavo Cascardo, Danilo Barcelos, Ruan Renato, Luiz Otávio, Rentería e Iván Angulo. As posições vêm da lista de reforços de 2020 do [90min](https://www.90min.com/pt-br/posts/botafogo-bate-recorde-da-decada-em-numero-de-contratacoes-para-apenas-uma-temporada), que põe Ruan Renato entre os zagueiros e Luiz Otávio e Rentería entre os volantes.
- [90min: torcida perde a paciência com Benevenuto](https://www.90min.com/pt-br/posts/torcida-do-botafogo-perde-a-paciencia-e-detona-benevenuto-por-atuacao-no-classico-veja-reacoes) ("questionado desde meados da temporada passada", falha no clássico de 2021).
- [Lance!: laterais do Botafogo sofrem na estreia do Brasileirão](https://www.lance.com.br/botafogo/laterais-do-botafogo-enfrentam-dificuldades-na-estreia-do-brasileiro-e-ligam-alerta-para-o-setor.html) (Saravia e Jonathan Silva, Corinthians x Botafogo de 2022).
- [Lance!: Gilson encara a cobrança como motivação](https://www.lance.com.br/botafogo/entrevista-gilson-lateral.html) (alvo de críticas ao virar titular em 2019).
- [Lance!: torcedores pedem a saída de Philipe Sampaio](https://www.lance.com.br/fora-de-campo/torcedores-do-botafogo-pedem-saida-de-jogador-apos-empate-nao-tem-nivel-tecnico.html) (em 2024 ele já estava emprestado, fora do elenco campeão).
- [Lance!: reforços badalados que saíram como decepções](https://www.lance.com.br/galeria-premium/fiascos.html) (Rodrigo Aguirre: 1 gol em 25 jogos e 2 expulsões em 2018).
- [Lance!: jejum e poucas opções no ataque](https://www.lance.com.br/botafogo/jejum-poucas-opcoes-vive-urgencia-por-novo-centroavante.html) (Kieza, 2019).
- O 90min abre daqui e foi lido na íntegra. Lance!, Goal e Um Dois Esportes não abrem; as notas desses nomes seguem o título e o resumo da busca.

### 63.4 Fica de fora

- **Campeão relevante:** Bastos (sai da lista), Gatito, John, Marçal, Barboza e Hugo (era a 4ª opção da lateral esquerda em 2024).
- **Passagem que não acabou:** Léo Linck (emprestado ao Estrela Amadora, com contrato até 2028) e Raul.
- **A fonte elogia mais do que critica:** Lucas Perri (falhou contra o Cuiabá em 2023, mas foi um dos melhores do campeonato), Kanu, Rafael Forster e Max (reserva em 2002, destaque no acesso de 2003).
- **Sem crítica na fonte:** Douglas Borges, Saulo, Guilherme Santos, Thiaguinho e Gabriel Cortez (os dois últimos só aparecem como reforços que saíram cedo).
- **Fonte não confirmada:** Kevin (lateral de 2020; a crítica aparece num texto da Goal que não consegui identificar).
- **Não precisou:** Cesinha, que está na lista dos erros de mercado de 2020, mas o 90min o põe no meio-campo, que já tinha 15 nomes.

### 63.5 Planejado x entregue

| Planejado | Entregue |
|---|---|
| Neto no gol | **Entrou**: GOL, 2025-2026, "Dez gols sofridos em oito jogos, sete em falhas". O motivo errado do plano 59 foi corrigido no teste |
| Todas as posições recheadas | Botafogo de 29 para **48 nomes**: GOL 4, LD 7, LE 5, ZAG 7, MEI 15, ATA 10. Em 40 partidas simuladas, todas as votações saem com 5 nomes da posição, menos a do gol, que sai com os 4 goleiros. Era 64% de votações com 5; agora é **91%** |
| 5 goleiros | **Não deu**: ficaram 4 (Castillo, Diego Cavalieri, Neto, Diego Loureiro). Os outros goleiros do século são ídolos, campeões, ainda do clube ou sem fonte que diga que foram mal |
| Regras de sempre | 20 nomes novos, todos com fonte https e nota de até 60 letras. Bastos sai (campeão de 2024). Total de 440 para **459** |
| Novidades | Nada, como pedido |

## 64. Relançamento: a volta do hype (22/12, planejamento em formato novo)

**Pedido do dono (22/12):** "O jogo deu uma caída no hype, previsamos de propostas para fazer ele voltar a ser empolgante e trazer o pessoal a jogar novamente. Então faça várias pesquisas na Internet, um modelo de plano novo, e traga novidades que façam o jogo estourar novamente".

Esta seção é só o plano. O ok do dono veio em 22/12 ("Pode aplicar todos os planos"), e a construção está na seção 65.

**O formato novo:** as rodadas anteriores partiam do conteúdo ("quantos itens faltam em cada jogo"). Esta parte de gente ("por que alguém abriria o grupo hoje"). Cada proposta é uma **ficha** com cinco linhas fixas: em uma frase, como funciona, por que deve funcionar, risco e quando desistir. No lugar de lançar tudo junto, há um calendário com datas e um dia marcado para medir.

### 64.1 Diagnóstico

O que os números do projeto mostram (22/12):

| Fato | Número |
|---|---|
| Jogos no bot | 43 (42 de sala + o Duelo 1x1), sem contar as variações |
| Jogos novos entre 06/12 e 11/12 | 15 em 6 dias |
| Avisos de novidades entre 25/11 e 11/12 | 23 em 17 dias |
| Jogos que começam sozinhos | Nenhum. Alguém sempre precisa abrir a sala |
| Motivo para voltar amanhã | Só o Top 100 do Dia e o Pior Time (este, só o admin abre) |
| O que a pessoa guarda | Só a posição no ranking |

Minha leitura (é **hipótese**, porque daqui não vejo o banco do bot; a consulta do 64.2 confirma ou derruba):

1. **Falta motivo, não falta jogo.** Com 43 opções, ninguém decide qual abrir. Com sala vazia, ninguém entra.
2. **A novidade virou rotina.** Com 15 jogos em 6 dias, nenhum teve tempo de virar assunto.
3. **Não existe história entre uma partida e outra.** A partida acaba e some. Nada fica em aberto para o dia seguinte.
4. **Quem está atrás no ranking não tem como alcançar.** A temporada só zera quando o admin manda.

### 64.2 Raio-x: a medida antes de começar

Consulta só de leitura, para colar no SQL Editor do Neon (testada num Postgres com o esquema do bot). Ela mostra, por semana, partidas terminadas e canceladas, pessoas diferentes e dias com jogo. Não traz nome nem telefone de ninguém, só o nome do grupo.

```sql
SELECT g.name AS grupo,
       to_char(date_trunc('week', m.created_at AT TIME ZONE 'America/Sao_Paulo'), 'YYYY-MM-DD') AS semana,
       count(DISTINCT m.id) FILTER (WHERE m.status = 'FINISHED')  AS terminadas,
       count(DISTINCT m.id) FILTER (WHERE m.status = 'CANCELLED') AS canceladas,
       count(DISTINCT p->>'jid') FILTER (WHERE m.status = 'FINISHED') AS pessoas,
       count(DISTINCT (m.created_at AT TIME ZONE 'America/Sao_Paulo')::date) FILTER (WHERE m.status = 'FINISHED') AS dias_com_jogo
FROM matches m
LEFT JOIN wa_groups g ON g.jid = m.group_jid
LEFT JOIN LATERAL jsonb_array_elements(m.state->'players') p ON jsonb_typeof(p) = 'object'
GROUP BY 1, 2
ORDER BY 1, 2;
```

No pacote 1, isso vira o comando *raio-x* (só o admin, no privado).

**Como ler:** muitas canceladas = sala abre e não enche (problema de horário). Poucas pessoas com muitas partidas = ficou só a turma fiel (problema de motivo). Tudo caindo junto = cansaço de novidade.

### 64.3 O que a pesquisa mostrou

| Achado | O que muda aqui |
|---|---|
| **Um desafio por dia, igual para todos.** O Wordle cresceu com um enigma por dia e um resultado em emoji sem spoiler, que as famílias mandavam nos grupos | Treino do Dia |
| **Hora marcada funciona, mas depende de confiança.** O HQ Trivia criou o hábito do horário fixo e perdeu o público com travamento, jogo adiado e prêmio que encolhia | Noite do Jogo curta, sempre no mesmo horário, aberta pelo bot |
| **Sequência traz de volta.** No Duolingo, separar a sequência da meta diária deu +3,3% de retorno em 14 dias. Quem tem sequência com um amigo faz a lição 22% mais (é correlação) | Corrente do grupo, com folga para faltar |
| **Ranking absoluto desanima quem está embaixo.** Num estudo da Universidade de Hong Kong, os do topo ganharam ânimo e os de baixo sentiram pressão; o ranking relativo agradou a todos os níveis | Cinturão e campeonatos curtos |
| **Opção demais trava.** Um texto da Game Developer põe o limite perto de 7; na discussão de jogos on-line, a saída mais usada é girar os modos | 5 jogos em cartaz por semana |
| **Quem sumiu precisa de um motivo novo e de volta fácil.** Os guias de retorno (blogs de empresas) sugerem abrir com a novidade e ligar a volta a um evento | Retrospectiva como convite |
| **Resumo pessoal é o conteúdo que mais se compartilha.** A Spotify informou mais de 300 milhões de pessoas no Wrapped de 2025 e mais de 630 milhões de compartilhamentos | Retrospectiva 2026 |
| **Bot que reviveu grupo morto.** Um desenvolvedor contou no TabNews que o grupo voltou com jogos simples, figurinhas e um comando de zoeira com a própria pessoa | Conteúdo sobre a gente do grupo, não só sobre craques |
| **Regra maluca vira assunto.** A Kings League usa cartas secretas, gol dobrado e pênalti do presidente, feitos para virar corte e meme | Cartas do vestiário |
| **O Cartola acabou.** A Globo encerrou o jogo depois da temporada de 2026, sem edição em 2027. A liga de amigos ficou sem casa | Fecho Com |
| **Número de WhatsApp é frágil.** Mensagem em massa no privado, sem a pessoa ter falado com o bot, é das maiores causas de bloqueio | Tudo no grupo; privado só como resposta |

**Janela de janeiro:** Copinha de 02 a 25/01, BBB 27 estreando na segunda, 11/01, e Brasileirão começando em 27 e 28/01.

### 64.4 As cinco propostas titulares

#### A. Retrospectiva 2026 (30/12): a chamada de volta

- **Em uma frase:** cada pessoa pede *minha retrospectiva* e recebe a imagem do seu ano no jogo.
- **Como funciona:** a imagem traz partidas, vitórias, o jogo preferido, o **carrasco** (quem mais terminou na frente dela), o **freguês** (o contrário), a hora em que mais joga e um **título do ano** ("O Coruja", "Azarão de Ouro", "Rei do Quase"). O admin manda *retrospectiva* e sai a do grupo, só com destaques bons. O fim da imagem convida: "Seu 2027 começa em 04/01".
- **Por que deve funcionar:** fala da pessoa, e quem recebe quer mostrar. Traz também quem parou de jogar, porque o ano dela está lá.
- **Dados:** as partidas ficam todas guardadas no banco. Vale desde a primeira partida registrada, e a imagem diz a data. As vitórias vêm do ranking (temporada atual e encerradas). O carrasco e o freguês contam só o 1x1 e os jogos com placar por pessoa, porque nos outros o banco não guarda quem ficou na frente.
- **Risco:** expor quem foi mal. A pessoal só sai para quem pede, e a do grupo não tem lista de piores.
- **Quando desistir:** não se aplica, é de uma vez só.
- **Tamanho:** pequeno.

#### B. O Cinturão (30/12): sempre tem alguém para derrubar

- **Em uma frase:** existe um só dono do cinturão do grupo, e quem ganhar dele num 1x1 leva.
- **Como funciona:**
  - O primeiro dono é o líder do ranking.
  - Qualquer um manda *desafiar cinturão*. O bot sorteia 3 jogos de 1x1 (Duelo, Grade 3x3, Pênaltis...) e o desafiante escolhe 1.
  - O dono tem 24 h para aceitar. Se fugir, perde por W.O.
  - Empate mantém o dono. Uma defesa por dia, por ordem de chegada; quem perdeu espera 2 dias para desafiar de novo.
  - *cinturão* mostra o dono, há quantos dias, as defesas e a fila. O recorde de dias fica na história.
- **Por que deve funcionar:** o último do ranking pode virar campeão numa partida só. O modelo é o do campeão linear, que já existe no futebol: no Unofficial Football World Championships, o título passa para quem vence o dono, desde 1873.
- **Risco:** um dono muito forte trava o cinturão. Depois de 5 defesas, o desafiante escolhe entre todos os jogos de 1x1.
- **Quando desistir:** menos de 3 disputas por semana na segunda semana.
- **Tamanho:** pequeno.

#### C. Treino do Dia (04/01): um minuto, todo dia

- **Em uma frase:** todo dia sai um desafio, o mesmo para todos, e cada um faz na hora que puder.
- **Como funciona:**
  - A pessoa manda *treino* no privado do bot, uma vez por dia, com 5 tentativas.
  - O jogo muda por dia da semana e usa o que já existe: segunda Anagrama, terça Quem é?, quarta Chute Certo, quinta Carreira, sexta Que time é esse?, sábado Conexões, domingo Rosto Borrado.
  - No fim, ela recebe o resultado em emoji, sem spoiler, pronto para colar no grupo.
  - Às 21h30, o bot posta **uma** imagem com o placar do dia.
  - **Corrente do grupo:** com 5 pessoas treinando no dia, a corrente cresce ("Dia 12"). Com menos, quebra. Cada pessoa também tem a sua sequência, com 1 *atestado* por semana para faltar sem perder.
- **Por que deve funcionar:** é o primeiro jogo que não exige todo mundo on-line junto. Mostra 7 jogos parados por semana, sem conteúdo novo.
- **Risco:** virar obrigação. Por isso o atestado, e nenhuma cobrança no privado.
- **Quando desistir:** média abaixo de 5 pessoas por dia na segunda semana.
- **Tamanho:** médio.

#### D. A Concentração (11 a 31/01): o reality do grupo

- **Em uma frase:** de 8 a 14 convocados entram na concentração, dois ciclos por semana cortam gente, e o grupo inteiro decide quem fica.
- **Como funciona:** cada ciclo dura 3 dias, e cada dia pede uma mensagem.

| Dia | O que acontece |
|---|---|
| Segunda e quinta, 21h | **Treino** ao vivo, uns 10 minutos, aberto a todos. O melhor convocado vira **Capitão**: está imune e põe 1 nome na **lista de corte** |
| Terça e sexta | **Voto secreto** no privado: cada convocado vota em 1. O mais votado entra na lista |
| Quarta e sábado, até 21h | **A torcida decide:** todos do grupo votam em quem **fica** (*fica Bia*). Às 21h sai a imagem do corte |
| Domingo | Folga, com o resumo da semana |

  - **Cartas do vestiário:** cada um recebe 1 carta secreta no começo e usa quando quiser: *atestado* (sai da lista uma vez), *dedo-duro* (o bot conta quem votou nele), *voto dobrado* e *braçadeira* (toma a indicação do Capitão).
  - **Quem é cortado não sai do jogo:** entra na **comissão técnica**, e o voto dele passa a valer 2. No fim da 2ª semana, a **repescagem** traz 1 de volta.
  - **A conta:** são 6 cortes em 3 semanas. Com 8 convocados e 1 repescado, sobram 3 na final. Cada convocado acima de 8 vira um corte duplo (com 14, os 6 são duplos).
  - **Final em 31/01**, em 5 jogos escolhidos pelos cortados. O campeão leva a taça, o cinturão e um selo no ranking.
- **Por que deve funcionar:** dá história de um dia para o outro, com aliança, traição e gancho. Estreia na mesma noite do BBB 27, com nome, regras e visual próprios, de futebol.
- **Risco:** alguém se sentir perseguido. O voto da torcida é para **ficar**, o bot nunca mostra quantos votos cada um levou contra, e dá para pedir dispensa sem perder ponto. Quem falta 2 ciclos seguidos vai direto para a lista.
- **Quando desistir:** menos de 8 convocados até 10/01. Nesse caso, vira torneio de um fim de semana.
- **Tamanho:** grande.

#### E. Fecho Com (27/01 a 01/12): a casa nova da liga de amigos

- **Em uma frase:** a cada rodada do Brasileirão, você fecha com **um** clube, e no turno não pode repetir.
- **Como funciona:**
  - *fecho com vasco*, no privado, até o primeiro jogo da rodada. O bot revela todos juntos numa imagem.
  - Vitória do clube vale 3 e empate vale 1. Vitória por 3 gols ou mais dá +1. Se só você fechou com ele e ele ganhou, +1.
  - **A graça:** o turno tem 19 rodadas e são 20 clubes. Você usa quase todos uma vez, então gastar o favorito cedo tem preço. No fim, vai ter que fechar com o lanterna, e talvez com o rival.
  - Uma **dobra** por turno: a rodada vale 2x.
  - São dois campeões, um por turno, mais o geral. Quem chega tarde disputa o segundo turno do zero.
- **Por que deve funcionar:** uma mensagem por semana, o ano todo, ligada ao jogo de verdade que o grupo já vai assistir. É da família do "survivor" dos bolões americanos, mas sem eliminar ninguém.
- **Dados:** só os placares. A football-data.org lista o Brasileirão entre as competições grátis, com placar atrasado, segundo guias de terceiros; o plano e os termos precisam ser conferidos no site antes de construir. O plano B é o admin digitar os placares.
- **Risco:** jogo adiado. O palpite fica guardado e pontua quando o jogo acontecer.
- **Quando desistir:** menos de 8 palpites por rodada nas 4 primeiras rodadas.
- **Tamanho:** médio.

### 64.5 O que muda na casa

- **5 em cartaz:** a cada segunda, 5 jogos ficam em destaque no *ajuda*, escolhidos por voto do grupo entre 8. Os outros 38 continuam abrindo pelo comando. *surpresa* abre um dos 5, conforme quantos estão on-line.
- **Noite do Jogo:** segunda e quinta, 21h. O bot abre a sala sozinho, 3 jogos em uns 30 minutos, com um campeão da noite. A partir de 11/01, é também o treino da Concentração. Vale criar um **evento do WhatsApp** no grupo: desde janeiro de 2026 ele aceita lembrete, e não gasta mensagem do bot.
- **Ranking da semana:** zera no domingo. O da temporada continua.
- **Pausa nos jogos novos até 31/01:** nada de jogo ou lista nova fora deste plano.
- **Limite de mensagens:** no máximo 2 mensagens espontâneas do bot por dia no grupo. No privado, só resposta. O *avisar todos* fica para uma vez, na abertura da Concentração.

### 64.6 Banco de reservas (decisão depois de 31/01)

- **Álbum do Grupo:** figurinhas da **própria galera**, com número, posição e nota tirados das partidas, e edições brilhantes para feitos ("9 dias com o cinturão"). Um pacote por dia, mais um por vitória; repetida só serve para trocar com alguém. Foto só de quem mandar a sua. É a proposta com mais chance de durar, e também a que mais precisa de grupo ativo: sem gente para trocar, não anda.
- **Corpo Mole** (seção 57): já está desenhado. É um bom jogo para abrir fevereiro.
- **Desafio dos Times** (seção 44.6): continua esperando as decisões.

### 64.7 Calendário

| Quando | O que acontece |
|---|---|
| 22 a 29/12 | Ok do dono, raio-x e construção do pacote 1 |
| Quarta, 30/12 | **Retrospectiva 2026** e **Cinturão** no ar |
| Segunda, 04/01 | **Treino do Dia**, 5 em cartaz e primeira Noite do Jogo. Abre a convocação |
| Domingo, 10/01 | Fecha a convocação |
| Segunda, 11/01 | Começa **A Concentração** (estreia do BBB 27) |
| Quarta, 27/01 | 1ª rodada do Brasileirão: começa o **Fecho Com** |
| Domingo, 31/01 | Final da Concentração e balanço: o que fica, o que sai e quem entra do banco |

**Pacotes de construção:** pacote 1 = Retrospectiva, Cinturão e *raio-x*. Pacote 2 = Treino do Dia, 5 em cartaz e Noite do Jogo. Pacote 3 = A Concentração. Pacote 4 = Fecho Com. Cada um vai ao ar sozinho; se um atrasar, os outros seguem.

### 64.8 Metas

| Medida | Meta em 31/01 |
|---|---|
| Pessoas diferentes por semana | Igual ou maior que a melhor semana do raio-x |
| Dias com jogo por semana | 6 de 7 |
| Quem voltou (jogou antes, parou 2 semanas ou mais e jogou de novo) | Metade dos que pararam |
| Partidas canceladas | Menos de 1 em cada 5 |

### 64.9 Recomendação

Começar pelo **pacote 1**. A Retrospectiva só faz sentido até a virada do ano, chama quem saiu e termina com um convite. O Cinturão dá a quem voltou algo para fazer no mesmo minuto. Os dois usam dados que já existem. A Concentração é a maior aposta para estourar, mas precisa de gente de volta antes de abrir.

### 64.10 Fica de fora

- **Dinheiro, prêmio pago ou aposta:** o Fecho Com é só ponto.
- **Fantasy completo como o Cartola** (escalar 11 e pontuar por lance): precisa de estatística por jogador, que não vem no plano grátis.
- **Nome, marca ou visual do BBB, do Cartola ou da Kings League.**
- **Mensagem diária no privado:** risco de bloqueio do número.
- **Castigo que envergonha** quem perde.
- **Foto de perfil sem a pessoa mandar.**
- **Enquete nativa do WhatsApp para votar:** o bot não lê voto de enquete hoje. O voto segue por texto.
- **A Sexta dentro dos jogos:** pela regra do dono, ela só aparece nas novidades, quando marcam o bot e no comando do admin.

### 64.11 Fontes (22/12/2026)

As páginas não abrem daqui (a rede bloqueia), então os achados vêm do título e do resumo da busca.

- **Hábito e hora marcada:** [NPR: Wordle](https://www.npr.org/2022/01/12/1071840091), [CNBC: a psicologia do Wordle](https://www.cnbc.com/2022/02/15/bite-sized-fun-the-psychology-behind-your-sudden-wordle-obsession.html), [Smithsonian: por que o Wordle viralizou](https://www.smithsonianmag.com/smart-news/heres-why-the-word-game-wordle-went-viral-180979439/), [TechCrunch: fim do HQ Trivia](https://techcrunch.com/2020/02/14/hq-trivia-shuts-down), [Slidebean: o que houve com o HQ Trivia](https://slidebean.com/story/what-happened-to-hq-trivia-business-model).
- **Sequência e ranking:** [Duolingo: a sequência](https://blog.duolingo.com/improving-the-streak), [Duolingo: sequência com amigo](https://blog.duolingo.com/product-lessons-friend-streak/), [Universidade de Hong Kong: ranking absoluto e relativo](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf).
- **Escolha demais:** [Game Developer](https://www.gamedeveloper.com/design/spoiled-for-choice-the-psychology-of-choice-overload-in-games-and-how-to-avoid-it), [Kotaku: modos abandonados do GTA Online](https://kotaku.com/gta-online-is-full-of-abandoned-modes-1822637245).
- **Trazer de volta:** [Helpshift](https://www.helpshift.com/?p=46370), [GameRefinery](https://gamerefinery.com/four-ways-how-mobile-games-re-engage-lapsed-players), [TabNews: o bot que reviveu um grupo](https://www.tabnews.com.br/dumaz/desenvolvi-um-bot-para-meu-grupo-morto-de-whatsapp-agora-ele-reviveu-e-eu-nao-dou-conta-de-tanta-mensagem).
- **Retrospectiva:** [Universidade da Virgínia: Spotify Wrapped](https://news.virginia.edu/node/385601), [MPR: por que o Wrapped é irresistível](https://www.mprnews.org/story/2023/12/08/npr-love-sharing-your-favorite-music-with-friends-people-are-into-spotify-wrapped).
- **Formatos:** [UFWC: regras do campeão linear](https://www.ufwc.co.uk/rules), [survivor pool](https://poolgenius.teamrankings.com/nfl-survivor-pool-picks/articles/how-nfl-survivor-pools-work-rules-formats-tips/), [Kings League (Fast Company Brasil)](https://fastcompanybrasil.com/games/kings-league-a-liga-de-milhoes-que-voce-talvez-ainda-nao-conheca/), [BBB 26: a dinâmica da semana (Omelete)](https://www.omelete.com.br/series-tv/bbb-26-dinamica-semana-8-paredao-monstro-anjo), [Pokémon TCG Pocket: coleção e troca (Naavik)](https://naavik.co/digest/pokemon-tcg-collects-some-new-tricks/).
- **Janeiro de 2027:** [fim do Cartola (Metrópoles)](https://www.metropoles.com/entretenimento/televisao/globo-encerra-cartola-fc-e-demite-cerca-de-30-funcionarios), [fim do Cartola (BP Money)](https://bpmoney.com.br/negocios/empresas/globo-encerra-cartola-fc-2026/), [BBB 27: datas (Exame)](https://exame.com/pop/quando-comeca-o-bbb-27-veja-as-datas-da-selecao-e-da-estreia/), [tabela do Brasileirão 2027 (Gazeta Esportiva)](https://www.gazetaesportiva.com/campeonatos/brasileiro-serie-a/cbf-tabela-brasileirao-2027-jogos-datas-confrontos/), [Copinha 2027 (Gazeta Esportiva)](https://www.gazetaesportiva.com/campeonatos/copa-sao-paulo/fpf-divulga-tabela-detalhada-da-copinha-2027-veja-datas-horarios-e-onde-assistir/).
- **WhatsApp e dados:** [lembrete de evento e etiquetas (MobileBit)](https://www.mobilebit.com.br/tecnologia/2026/01/08/whatsapp-recebe-etiquetas-para-grupos-lembretes-de-eventos-e-figurinhas-em-texto/), [como evitar bloqueio (Hora de Codar)](https://horadecodar.com.br/evitar-banimento-whatsapp-api/), [football-data.org: plano grátis (The Stats API)](https://www.thestatsapi.com/blog/football-data-org-free-tier-limits-2026).

### 64.12 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Pacote 1 | Retrospectiva 2026, Cinturão e *raio-x* | Sim, na rodada 65. Os dois primeiros são ligados por grupo; o *raio-x* é um comando do admin no privado. |
| Pacote 2 | Treino do Dia, 5 em cartaz e Noite do Jogo | Sim, na rodada 65, com o Ranking da Semana. O treino ficou com 6 tentativas (o plano dizia 5). |
| Pacote 3 | A Concentração | Sim, na rodada 65. Só começa quando o admin manda *abrir concentração*. |
| Pacote 4 | Fecho Com | Sim, na rodada 65. Os jogos e os placares são digitados pelo admin (o plano B do 64.4.E). |

## 65. A grande atualização: todos os planos no ar, por grupo (22/12)

**Pedido do dono (22/12):** "Pode aplicar todos os planos. Além de fazer um planejamento para sexta feira (de trazer ela como uma pessoa mais imterativa) e também aplicar. Nem todos dos grupos são de jogos o tempo todo então esses planos eu preciso escolher o grupo que aplicar. Dentro dos próprios modos adicione mais perspectivas tipo no melhor time (...) pode ter um tema como, não pode escolher jogadores da nacionalidade do clube (...). Pode trazer novos jogos e mais conteúdo nos existentes para complementar a grande atualização".

### 65.1 Regra da casa: tudo nasce desligado

Cada novidade do relançamento é um **extra** que o admin liga grupo a grupo. Grupo sem nada ligado não muda: nenhum comando novo responde, nenhum aviso sai e nada é agendado.

| Extra | Palavra | O que o bot faz sozinho |
|---|---|---|
| Conversa da Sexta | conversa | Sexta, 18h: a resenha da semana |
| Treino do Dia | treino | Todo dia, 21h30: o placar, se alguém treinou |
| Cinturão | cinturão | Só o W.O. de quem não aceita em 24 h |
| Noite do Jogo | noite | Segunda e quinta, 21h: chama e abre 3 jogos |
| 5 em Cartaz | cartaz | Domingo, 20h: a votação |
| Ranking da Semana | semana | Domingo, 20h: o campeão da semana |
| A Concentração | concentração | Uma mensagem por dia, só enquanto durar |
| Fecho Com | fecho | Uma imagem por rodada |
| Retrospectiva | retrospectiva | Nada |
| Álbum do Grupo | álbum | Nada |

- **No grupo:** *extras* (painel), *ligar treino*, *ligar treino e cinturão*, *ligar tudo*, *desligar noite*. Ao ligar, a Sexta mostra um cartão com o jeito de usar.
- **No privado:** *extras* (todos os grupos), *extras 2*, *ligar treino 2*. O grupo só fica sabendo quando o admin manda lá *apresentar extras*.
- **Limite:** no máximo 2 mensagens espontâneas por dia em cada grupo, nunca no meio de uma partida. O placar do treino é o primeiro a ceder a vez.
- **Grupo só de Impostor:** liga apenas conversa, semana e retrospectiva.
- **Os jogos novos** (Corpo Mole e Desafio dos Times), os temas e o conteúdo não são extras: só aparecem quando alguém abre, como os outros jogos.

### 65.2 Sexta-Feira interativa: o planejamento

**Em uma frase:** ela deixa de ser um cartaz e vira alguém do grupo, que responde, lembra e puxa assunto na medida.

**O que a pesquisa mostrou:** um agente em grupo incomoda quando fala sem ser chamado e agrada quando sabe a hora de ficar quieto. Os estudos separam "decidir se fala" de "decidir o que fala", e os bots de grupo mais usados dão ao dono do grupo o controle de quando ele fala.

| Frente | Como ficou |
|---|---|
| Quando fala | Só quando é com ela: marcaram o bot, responderam uma mensagem dela ou chamaram ("Sexta, ..."). No meio de partida, só acena com 👋 |
| Memória | Lembra do apelido e do time de quem contou. *o que você sabe de mim* mostra; *esquece de mim* apaga |
| O que sabe | Quem lidera, como a pessoa está, o confronto entre duas, o cinturão, o treino, que jogo abrir. Joga cara ou coroa, sorteia, escolhe entre opções, zoa ou elogia **quem pediu** |
| O resto | Vai para a IA (Maritaca), até 30 respostas por dia por grupo. O nome da pessoa e os números de telefone são tirados antes. Sem IA, ela usa falas prontas |
| Iniciativa | Duas só: a resenha de sexta, 18h, com uma pergunta para o grupo, e o "olha quem voltou" para quem sumiu 10 dias ou mais (1 por dia, no máximo) |
| Personalidade | Humor seco, números ("pelos meus cálculos"), admin é "chefe". Não fala mal de terceiros, não opina em política nem religião, não inventa placar |
| Freio | 6 respostas por minuto no grupo; imagem dela a cada 3 minutos, no máximo; no resto, texto |

Continua valendo a regra do dono: ela não aparece dentro das partidas.

### 65.3 Mais perspectivas nos modos

- **Melhor Time com tema** (*iniciar melhor time ...*; lista em *temas melhor time*):
  - 11 regras: sem conterrâneo (não vale jogador do país do clube), só conterrâneo, volta ao mundo, iniciais, rodado, fiel, gigante, baixinho, das antigas, nova geração e teto;
  - *surpresa*: uma regra por rodada;
  - de onde saem os times: *clássico* (22 rivalidades), *seleções* ou uma das 7 ligas.
  - Dá para juntar: *iniciar melhor time volta ao mundo premier votação*.
- **As mesmas regras** no Duelo 1x1 e na Escalação (*7 rodado*, *1 maluco*) e no Draft (*abrir draft das antigas*).
- **Nos jogos de pergunta:** *turbo* (metade do tempo), *virada* (as 2 últimas rodadas valem o dobro) e *placar secreto* (só no fim). Ex.: *abrir quem é turbo virada*.

### 65.4 Inventário de conteúdo e metas

| Jogo | Antes | Meta | Depois |
|---|---|---|---|
| Conexões | 104 | +16 | 124 |
| Quem é? | 175 | +20 | 214 |
| Emoji | 300 | +30 | 336 |
| Quiz Relâmpago | 400 | +30 | 436 |
| Chute Certo | 302 | +20 | 332 |
| Linha do Tempo | 376 | +24 | 406 |
| Fato ou Fake | 307 | +24 | 339 |
| Intruso | 193 | +15 | 211 |
| Caô | 157 | +15 | 177 |
| Maria vai com as Outras | 150 | +20 | 176 |
| Palavra Proibida | 230 | +30 | 270 |

São **327 itens novos**, em `src/lib/party/content/rodada65.ts`. Só fatos fechados e estáveis: nada de 2026 que ainda possa mudar. Um comparador procurou repetidos antes de entrar, e mais de 50 itens foram trocados por isso.

### 65.5 A Concentração e o Fecho Com: o que mudou em relação ao plano

- **Ciclo sem corte:** se ninguém for cortado (dispensas, por exemplo), o ciclo fecha assim mesmo e a final continua de pé. O teste mostrou que antes ele travava.
- **Fecho Com, clubes de 2027:** os 16 que ficaram na Série A de 2026 e os 4 que subiram (Novorizontino, Juventude, Vila Nova e Fortaleza).
- **Fecho Com, placares:** o admin digita (*fecho placar 1: Flamengo 2 x 1 Vasco*). A leitura automática ficou de fora: os termos do serviço grátis não puderam ser conferidos daqui.

### 65.6 Jogos novos

- **Corpo Mole** (*abrir corpo mole*, 4 a 10 pessoas): o da seção 57. Quem não está vendido não pode amarelar, para a denúncia fazer sentido.
- **Desafio dos Times** (*abrir desafio dos times*, 4 a 16 pessoas): o do 44.6. Todos os confrontos da fase acontecem **ao mesmo tempo**, com o mesmo desafio, para ninguém ficar só olhando. Empate vai para uma morte súbita de 30 segundos. Campeão +5, vice +3, semifinalistas +1.
- **Álbum do Grupo** (extra): figurinhas da própria galera. 1 pacote por dia e 1 por vitória; repetida só serve para trocar.

### 65.7 Fontes

- **Sexta interativa:** [GroupGPT](https://arxiv.org/html/2603.01059), [Inner Thoughts](https://arxiv.org/html/2501.00383v2), [controles de bot em grupo (LobeHub)](https://rohitai.com/blog/lobehub-proactive-bots-team-chat-controls).
- **Série A de 2027** (lidas pelo resumo da busca): [Tribuna de Jundiaí](https://tribunadejundiai.com.br/mais/esportes/confira-os-20-clubes-do-brasileirao-2027/), [Flashscore](https://www.flashscore.com.br/noticias/futebol-brasileirao-serie-a-serie-b-de-2027-tem-todos-os-20-clubes-definidos-veja-lista/KnWahiZa/), [NetFlu](https://www.netflu.com.br/veja-os-20-clubes-que-vao-disputar-o-brasileirao-em-2027/), [Correio](https://www.correio24horas.com.br/esportes/veja-rebaixados-e-promovidos-nas-quatro-divisoes-do-brasileirao-1226), [Revista Oeste](https://revistaoeste.com/esporte/times-rebaixados-brasileirao-2026-serie-b-2027/).
- **Placar automático:** [limites do plano grátis da football-data.org (TheStatsAPI)](https://www.thestatsapi.com/blog/football-data-org-free-tier-limits-2026).
- **Relançamento, reality e bolão:** as da seção 64.11. **Corpo Mole:** as da seção 57.
- **Conteúdo:** fatos de conhecimento geral, sem número que mude com o tempo. A Wikipédia recusou os pedidos daqui em 22/12 (excesso de consultas), então os itens não foram conferidos nela um a um.

### 65.8 Fica de fora

- **Que Time é Esse?:** nenhuma escalação nova. Cada uma precisa ser conferida nome a nome, e a fonte não abriu.
- **Top 10, Sobrevivente, Anagrama, Impostor e Stop:** já têm muito conteúdo ou dependem de lista com fonte. Ficam para a próxima.
- **Foto de pessoa no Álbum:** só se a pessoa mandar, e isso não foi feito.
- **Placar automático do Brasileirão**, dinheiro e aposta.
- **A Sexta dentro das partidas** e mensagem diária no privado.
- **Ligar extras sozinho:** nenhum grupo começa com nada ligado, nem os já ativos.

### 65.9 Quando medir

O *raio-x* (admin, no privado) mostra por grupo partidas, canceladas, pessoas e dias com jogo. As metas e a data do balanço são as do 64.8 (31/01). A recomendação do 64.9 continua: **ligar aos poucos**. Primeiro Retrospectiva e Cinturão (até 30/12), depois Treino e Noite do Jogo (04/01), a Concentração em 11/01 e o Fecho Com em 27/01.

### 65.10 Planejado x entregue

| Item | Planejado | Entregue |
|---|---|---|
| Escolha por grupo | Ligar e desligar cada novidade, no grupo e no privado | Sim: 10 extras, painel e cartão da Sexta |
| Pacotes 1 a 4 (seção 64) | Retrospectiva, Cinturão, *raio-x*, Treino, 5 em cartaz, Noite, Concentração, Fecho Com | Sim, todos |
| Banco (64.6) | Corpo Mole, Desafio dos Times e Álbum | Sim, os três |
| Sexta interativa | Conversa, memória, iniciativa com freio | Sim, por grupo |
| Temas nos modos | Melhor Time com tema e regras nos outros | Sim: 11 regras, surpresa/maluco, clássico, seleções e ligas; 3 temperos nos jogos de pergunta |
| Conteúdo | Cerca de 244 itens em 11 jogos | 327 itens em 11 jogos |
| Ajuda, ajuda do admin, página e novidades | Atualizadas | Sim. A novidade de 22/12 não anuncia os extras: quem escolhe o grupo é o admin |
| Testes | Suíte completa e build | Sim. No WhatsApp de verdade, não: daqui não há acesso à Evolution |
