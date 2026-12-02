# Expansão dos jogos — dezembro de 2026

## Objetivo e ordem de execução

Ampliar o conteúdo de todos os jogos existentes com qualidade, dando prioridade
às lacunas reais. O próximo jogo novo começa depois desta etapa. Este documento
é o roteiro da expansão; o quadro de entrega ao final distingue o que foi
implementado do que exige pesquisa ou acesso à base de produção.

1. Inventariar as coleções realmente importadas pelos jogos, sem contar duas vezes
   os arquivos de rodadas anteriores.
2. Conferir fatos em fontes públicas; registrar URL, data e recorte. Preferir
   súmulas de federações e clubes, fontes oficiais de estatísticas e catálogos.
3. Resolver os impedimentos do Top 100: empates no corte, total real na imagem,
   nomes de estádios e distribuição das listas no rodízio.
4. Ampliar os acervos de perguntas, listas, escalações e palavras. Conferir
   repetições pelo conteúdo, não só pelo ID.
5. Conferir os jogos que reaproveitam acervos: Duplas, Impostor, Stop e Cravada.
6. Revisar os jogos baseados em jogadores: preservar os filtros de fama e a
   prioridade de dados conferidos; não fabricar números para criar variedade.
7. Rodar testes, verificação de tipos e build; revisar imagens alteradas.
8. Registrar os totais finais e abrir uma proposta de alteração no GitHub.
9. Publicação na VPS é uma etapa separada: o push não atualiza o bot sozinho.

## Critérios de qualidade

### Futebol reconhecível

- Priorizar atletas reconhecidos por quem acompanha Brasileirão, seleções,
  Champions e Libertadores: ídolos brasileiros, campeões mundiais, grandes
  goleiros, técnicos e craques internacionais.
- Novas fichas de Quem é começam com nomes ausentes e conhecidos, como Dida,
  Cássio, Taffarel, Beckham, Gerrard, Lampard, Drogba e Eto'o. Dificuldade deve
  vir da dica, do recorte ou do raciocínio, não apenas de um nome obscuro.
- Escalações devem remeter a partidas marcantes. Incluir também vices famosos,
  como Milan 2005, Arsenal 2006 e PSG 2020, para variar além dos campeões.
- Em rankings objetivos, não retirar desconhecidos para favorecer famosos:
  isso falsificaria o ranking. Compensar com variedade de assuntos e listas de
  estádios, grandes competições e cultura popular.
- Leilão mantém a seleção entre grandes ligas e a mistura de craques e bons
  jogadores. Carreira mantém o filtro de notoriedade. Não baixar esses filtros
  para aumentar a contagem.
- Notas da Maleta são avaliação interna do jogo, identificadas como tal;
  passagem por clube, posição e nacionalidade precisam ser fatos verificáveis.

### Curadoria e aceitação

- Fato estável ou recorte explícito; nenhuma projeção vira resultado confirmado.
- Quem é: cinco pistas progressivas, sem resposta ou apelido escondidos na dica.
- Conexões: quatro grupos de quatro; cada uma das 16 respostas deve ter uma
  classificação inequívoca dentro do tabuleiro.
- Intruso: exatamente uma exceção verificável.
- Sobrevivente: lista completa, com enunciado fechado e grafias usuais.
- Top 10/100/Cravada: posição consistente, métrica explícita, empate preservado,
  fonte e data. Nomes com a mesma grafia precisam de desambiguação.
- Quiz/Emoji: evitar pistas genéricas que admitam várias respostas plausíveis;
  aceitar masculino/feminino ou sinônimos quando o desafio permitir.
- Top 100 de Pokémon é ordem da Pokédex, nunca uma falsa lista de popularidade.
- Imagens de pessoas só entram com licença, autoria, recorte e nitidez conferidos.
- Política continua opt-in. Não misturar conteúdo político na expansão geral.

## Ações por jogo

| Jogo | Inventário inicial | Ação e critério de aceite |
|---|---:|---|
| Top 100 | 12 listas; apenas 1 futebol | Ampliar futebol e cultura popular. Suportar todos os empatados no corte e mostrar todos nas imagens. Reaproveitar snapshots conferidos antes de criar novas cópias. |
| Cravada | Rankings próprios + Top 10/100 | Herdar as novas listas, evitar duas versões do mesmo ranking no sorteio e conservar as regras de posições perguntáveis. |
| Top 10 | 107 listas | Novas sequências objetivas e listas históricas; recortes fechados, sem rankings subjetivos inventados. |
| Que Time | 63 escalações | Pelo menos 8 novas escalações de finais históricas; conferir os 11 titulares na súmula, inclusive os vices. |
| Quem é | 138 fichas | Pelo menos 16 fichas, com prioridade para grandes jogadores ausentes; depois história, cultura e anime. |
| Conexões | 59 tabuleiros | Primeira leva de 10 tabuleiros; ampliar futebol sem jogadores que pertençam a dois grupos. |
| Intruso | 138 conjuntos | Primeira leva de 12 conjuntos; incluir clubes conhecidos, geografia, ciência e lógica. |
| Quiz Relâmpago | 287 perguntas | Expandir além da primeira leva de 16, com futebol histórico, ciência, cultura e raciocínio. |
| Chute Certo | 175 perguntas | Primeira leva de 12; ampliar com dados históricos exatos, sem números de carreira estimados. |
| Fato ou Fake | 213 afirmações | Primeira leva de 12; equilibrar verdadeiras e falsas e explicar o erro. |
| Linha do Tempo | 268 eventos | Adicionar marcos históricos e esportivos com ano inequívoco; não duplicar o mesmo acontecimento com outro texto. |
| Emoji | 207 cartas | Primeira leva de 16; novas profissões e expressões com contexto explícito. |
| Sobrevivente | 98 listas | Primeira leva de 6; também aproveitar conjuntos completos conferidos de torneios e elencos. |
| Anagrama | 505 palavras | +120 palavras em seis temas; acrescentar temas reconhecíveis de futebol e anime conforme a pesquisa. |
| Impostor | 2.362 segredos | Herdar as palavras novas com temas selecionáveis e palavras proibidas; não alterar IDs antigos. |
| Impostor da Pergunta | 250 pares | +40 pares na primeira leva; mesma natureza de resposta dentro de cada par. |
| Duplas | Usa o Impostor | Herdar todos os temas novos. Testar abertura, sorteio e segredo válido em cada tema. |
| Stop | 24 categorias | Ampliar palavras nas categorias existentes a partir dos temas conferidos; evitar categorias sem respostas para muitas letras. |
| Bandeiraço | 58 bandeiras | Acrescentar desenhos que o renderizador suporte com fidelidade; não introduzir países indistinguíveis ao omitir brasões. |
| Maleta | 61 temas; 1.744 entradas | Criar recortes compreensíveis com jogadores conhecidos, cobrindo GOL/DEF/MEI/ATA e as três faixas de nota. |
| Guerra de Clubes/Seleções | 59 clássicos + base de clubes | Ampliar clássicos reconhecidos com IDs existentes; conferir vínculo com Carreira Invertida. |
| Carreira / Invertida | Base de jogadores | Novos rivais ampliam trajetórias invertidas; preservar notoriedade, mínimo de clubes e histórico sem repetição. |
| Leilão | Base de jogadores; 8 modos | Preservar grandes ligas e mistura de fama; expansão de dados só quando houver ficha e número conferidos. |
| Ponte | Base de trajetórias | Beneficia-se de carreiras completas; conferir quatro clubes por rodada e evitar trajetórias inventadas. |
| Escalação em Grupo / Duelo 1x1 | Temas + clubes + jogadores | Auditar cobertura compartilhada; não adicionar clube obscuro só para aumentar a lista. |
| Alfabeto | Clubes/seleções + validação | Usa a mesma base; verificar disponibilidade por letra e restrição. |
| Draft / Melhor Time | Clubes + jogadores + votação | Variedade vem das restrições compartilhadas, sem necessidade de fabricar um segundo elenco. |
| Grade | Clubes/seleções/ligas/títulos | Preservar exigência de resposta possível em cada casa; títulos só com vínculo confirmado. |
| Pênaltis | Clubes/seleções + posições | Preservar restrições jogáveis e prioridade das fichas confirmadas. |
| Rosto Borrado | Fotos próprias + uploads | Só expandir com fotografia utilizável e crédito validado. Listar candidatos e pendências se a licença ou imagem não puder ser conferida. |

## Top 100: execução detalhada

### Pendências encontradas

O plano anterior (seção 32) previa jogos por seleções e estádios do mundo, mas
não os entregou. A Cravada já contém 103 jogadores no primeiro ranking: cinco
empatados com 139 jogos ocupam a posição 99. Cortar três deles seria injusto.
O snapshot de estádios tem só 93 entradas e erros de extração: dois nomes iguais
para estádios diferentes, cidade misturada à capacidade, nome truncado e ordem
inconsistente em um trecho. Ele não pode ser copiado diretamente.

### Passos

1. Preservar as listas antigas e suas identidades para partidas já salvas.
2. Adaptar contador, fim de partida, legenda e quadro ao total efetivo. Ajustar a altura
   das células ao total da lista (até 120 nesta rodada), mantendo todas as
   respostas na imagem. Validar a última linha e o total nas legendas.
3. Reaproveitar o snapshot de jogos por seleções com seu recorte de 17/11/2026.
4. Conferir artilheiros de Copas e os empates. Se entrar, o corte é pela posição,
   não pelos primeiros cem nomes na ordem arbitrária da fonte.
5. Estádios: recuperar as entradas que faltaram, normalizar capacidades,
   recomputar posições e empates e revisar apelidos (San Siro, Mineirão,
   Morumbi/MorumBIS, Arruda, Estádio da Luz, Soccer City, Westfalenstadion).
   Separar estádios com nomes genéricos pela cidade. Não afirmar que um estádio
   histórico está aberto hoje sem conferir.
6. Acrescentar uma lista de cultura popular com ordem objetiva: os cem Pokémon
   introduzidos na geração de Johto (Pokédex nacional 152–251).
7. Alternar assuntos no rodízio; manter a lista do dia igual para todos os
   grupos e registrar a data de início da nova rotação.
8. Testar o primeiro, o último e todos os itens além do 100º; verificar que um
   empate vale os mesmos pontos e que nenhum apelido acerta dois estádios.

## Pesquisa e fontes

Consultadas em 02/12/2026; os recortes das listas permanecem explícitos.

- [UEFA: final de 2003, Juventus x Milan](https://www.uefa.com/uefachampionsleague/match/71176/)
- [BVB: final da Champions de 1997](https://www.bvb.de/de/en/borussia-dortmund/history/historic-moments/bvb-champions-league-1997.html)
- [FIFA: finais do Brasil, incluindo 1998](https://www.fifa.com/pt/tournaments/mens/worldcup/canadamexicousa2026/articles/historia-brasil-finais-copa-mundo-fifa)
- [UEFA: Milan x Liverpool em 2005](https://www.uefa.com/uefachampionsleague/match/80813--ac-milan-vs-liverpool/)
- [UEFA: Barcelona x Arsenal em 2006](https://www.uefa.com/uefachampionsleague/match/84101--barcelona-vs-arsenal/lineups/)
- [UEFA: United x Bayern em 1999](https://www.uefa.com/uefachampionsleague/match/56379/)
- [Bayern: final contra o PSG em 2020](https://fcbayern.com/en/news/matchreports/2020/08/match-report-champions-league-final-paris-saint-german-v-fc-bayern-230820)
- [UEFA: final da Copa de 2010](https://www.uefa.com/european-qualifiers/news/0253-0d7c93af1ed8-28be4efeaa14-1000--iniesta-earns-spain-world-cup-crown/)
- [Jogos por seleções, com notas FIFA/RSSSF](https://en.wikipedia.org/wiki/List_of_men%27s_footballers_with_100_or_more_international_caps)
- [Estádios de futebol por capacidade](https://en.wikipedia.org/wiki/List_of_association_football_stadiums_by_capacity)
- [Pokédex oficial](https://www.pokemon.com/pokedex/)
- [IUPAC, tabela periódica](https://iupac.org/what-we-do/periodic-table-of-elements/)
- [IBGE Educa, divisão territorial](https://educa.ibge.gov.br/criancas/brasil/2850-nosso-territorio/19637-divisao-territorial.html)

## Validação e entrega

- Inventário antes/depois por jogo e por categoria, incluindo acervos herdados.
- IDs estáveis e únicos; enunciados distintos; nomes e aliases sem conflito.
- Novas listas acessíveis pelo motor real do jogo, não apenas exportadas num arquivo.
- Testes de partida para novas opções e para Top 100 com empate no corte.
- Testes existentes, tipos e build. Renderizar quadros afetados pelo Top 100.
- Atualizar novidades com os números efetivamente entregues.
- Abrir PR com mudanças, resultados dos testes, fontes e pendências concretas.
- Depois da expansão, definir o jogo novo: objetivo, jogadores, turnos, pontuação,
  condições de empate, prevenção de abuso, imagens, persistência e testes.


## Entrega validada desta rodada

| Acervo | Antes | Depois | Adição efetiva |
|---|---:|---:|---|
| Top 100 | 12 listas | 16 | 4 listas; 422 respostas disponíveis nelas |
| Cravada | 98 listas | 103 | 5 listas herdadas; substituição do cadastro de estádios no sorteio |
| Top 10 | 107 listas | 111 | 4 listas com 10 itens cada |
| Que Time | 63 escalações | 71 | 8 finais, com 11 titulares por equipe |
| Quem é | 138 fichas | 154 | 16 craques, 80 dicas |
| Conexões | 59 tabuleiros | 69 | 10 tabuleiros de 16 itens |
| Intruso | 138 conjuntos | 150 | 12 conjuntos |
| Quiz Relâmpago | 287 perguntas | 327 | 40 perguntas |
| Chute Certo | 175 perguntas | 203 | 28 perguntas |
| Fato ou Fake | 213 afirmações | 241 | 28 afirmações: 14 verdadeiras e 14 falsas |
| Linha do Tempo | 268 eventos | 290 | 22 eventos |
| Emoji | 207 cartas | 223 | 16 cartas |
| Sobrevivente | 98 listas | 108 | 10 listas fechadas |
| Anagrama | 505 palavras | 665 | 160 palavras em 8 temas |
| Impostor / Duplas | 2.362 segredos | 2.522 | Os mesmos 160 itens compartilhados |
| Impostor da Pergunta | 250 pares | 290 | 20 pares de futebol e 20 gerais |
| Stop: Objetos | 144 formas distintas | 206 | 62 formas novas, descontadas duplicatas |
| Stop: Comida | 94 formas distintas | 109 | 15 formas novas, descontadas duplicatas |
| Bandeiraço | 58 bandeiras | 70 | 12 países e correção das estrelas de Chile, Cuba e Porto Rico |
| Maleta | 61 temas / 1.744 entradas | 65 temas / 1.817 entradas | 4 temas de Bundesliga / 73 entradas |
| Guerra | 59 clássicos | 65 | 6 clássicos regionais |

**Contagem sem inflação:** as 422 respostas do Top 100 incluem 214 já existentes
na Cravada (seleções e Copas). Impostor e Duplas compartilham os mesmos segredos;
não são 320 palavras novas. As 73 entradas da Maleta são participações em temas,
não uma alegação de 73 jogadores inéditos. O Stop conta formas normalizadas,
incluindo apelidos, e continua com 24 categorias.

### Top 100 e Cravada

- Jogos por seleções: **103** nomes, mantendo todos os empatados em 99º.
- Artilheiros de Copas: **111** nomes, mantendo o grupo de empatados em 73º.
- Estádios do mundo: **108** nomes, com o empate de capacidade em 94º.
- Pokémon de Johto: **100** espécies, na ordem nacional 152–251.
- Rotação de 16 dias iniciada em 02/12/2026; datas anteriores mantêm o rodízio
  antigo. O ID da lista gravado na partida continua sendo a referência.
- Estádios: nomes truncados e ambíguos corrigidos, apelidos brasileiros aceitos,
  Shah Alam e Nou Mestalla excluídos do novo recorte. As capacidades são as do
  cadastro consultado, não uma promessa de lotação operacional atual.
- O snapshot antigo de estádios continua disponível por ID para partidas salvas,
  mas não participa de sorteios novos da Cravada. Seleções e Copas não entram
  duas vezes nesse sorteio apenas por também chegarem ao Top 100.
- A lista antiga de estádios brasileiros tem lacunas nas posições originais
  (chega a 104 apesar de conter 100 itens). Ela foi preservada nesta rodada;
  não se inventou uma nova colocação para alterar retroativamente a pontuação.

### Futebol e jogos que compartilham a base

Quem é ganhou Dida, Cássio, Taffarel, Beckham, Gerrard, Lampard, Drogba, Eto'o,
Salah, Mané, Klose, Robben, Xavi, Forlán, Van der Sar e Seedorf. Que Time ganhou
Milan e Juventus de 2003, Dortmund e Juventus de 1997, Brasil de 1998, Milan de
2005, Arsenal de 2006 e PSG de 2020. Os quatro temas da Maleta cobrem goleiros,
defensores, meias e atacantes que atuaram na Bundesliga, com nomes como Neuer,
Kahn, Beckenbauer, Lahm, Kroos, De Bruyne, Lewandowski e Haaland. Notas são
avaliações internas do jogo, não dados de FIFA/EA ou estatísticas oficiais.

Guerra recebeu Goiás–Vila Nova, Avaí–Figueirense, CRB–CSA, ABC–América-RN,
Náutico–Santa Cruz e Treze–Campinense. Os pares já estavam no mapa da Carreira
Invertida; a expansão aqui é no sorteio da Guerra, sem contabilizá-los novamente
como rivais inéditos.

Leilão, Carreira, Ponte, Escalação, Alfabeto, Draft/Melhor Time, Grade, Pênaltis e
Duelo usam fichas compartilhadas, restrições ou critérios. Seus motores foram
cobertos pela suíte existente, mas **não foi feita carga de jogadores no banco
de produção**. Permanecem os filtros de notoriedade: Carreira usa pelo menos
35 artigos interlinguísticos e 3 clubes; Leilão exige 30, mantém grandes ligas e
busca uma parcela de craques com pelo menos 90. Isso não equivale a uma medição
nova da fama de cada atleta, nem a uma auditoria da base remota.

Rosto Borrado não recebeu fotos nesta rodada: uma busca de nomes não garante
licença e qualidade da imagem. A próxima carga deve registrar autor/licença,
verificar legibilidade nas etapas de desfoque e evitar duplicar as fotos atuais.

### Correções necessárias à expansão

No Sobrevivente, a comparação por tolerância podia reconhecer “Toy Story 2” como
“Toy Story” antes de chegar ao item exato. A busca agora prioriza a grafia exata
em toda a lista, mantendo a tolerância existente quando não há correspondência
exata. Isso também protege nomes próximos nas listas novas de química e Pokémon.

O Bandeiraço ganhou estrelas com posição, tamanho e rotação. As quatro estrelas
da Micronésia apontam para fora. Os desenhos seguem o formato simplificado do
jogo, com enquadramento comum; não são arquivos de especificação vexilológica.

### Fontes complementares e recortes

Consultadas em 02/12/2026. Os textos de perguntas e dicas são autorais.

| Conteúdo | Fontes e conferência |
|---|---|
| Final de 2003 | [Súmula UEFA](https://www.uefa.com/newsfiles/UCL/2002/1045288_FR.pdf); [Dida e os três pênaltis](https://www.uefa.com/uefachampionsleague/news/025a-0eaade1a0e25-4c9f43d63f9f-1000--dida-heroics-rewarded/) |
| Finais de 2005/2006 | [Relatório UEFA 2004/05](https://www.uefa.com/newsfiles/368100.pdf); [relatório 2005/06](https://www.uefa.com/newsfiles/458764.pdf) |
| Seedorf | [Perfil oficial do Milan](https://www.acmilan.com/en/club/legends/players/seedorf) |
| Taffarel | [CBF: carreira e títulos](https://www.cbf.com.br/selecao-brasileira/noticias/noticias-selecao-masculina/a/taffarel-comemora-59-anos) |
| Cássio | [FIFA: Mundial de 2012](https://www.fifa.com/pt/articles/mundial-clubes-cassio-milagres-chelsea-bola-ouro) |
| Beckham | [Manchester United: carreira](https://www.manutd.com/en/news/david-beckham-united-debut-30-years-on) |
| Gerrard, Mané e Salah | [Gerrard](https://www.liverpoolfc.com/info/steven-gerrard), [Mané](https://www.liverpoolfc.com/info/sadio-mane), [Salah](https://www.liverpoolfc.com/info/mohamed-salah): perfis oficiais do Liverpool; estatísticas históricas de passagens encerradas |
| Lampard | [Chelsea: perfil e trajetória](https://www.chelseafc.com/en/news/article/everything-you-need-to-know-about-frank-lampard) |
| Drogba | [Chelsea: Hall da Fama](https://www.chelseafc.com/en/news/article/drogba-inducted-into-premier-league-hall-of-fame-) |
| Eto'o e Xavi | [Eto'o](https://www.fcbarcelona.com/en/card/648033/samuel-etoo), [Xavi](https://www.fcbarcelona.com/en/football/barca-legends/players/4231987/xavi): perfis oficiais do Barcelona |
| Klose | [UEFA: gols, clubes e carreira](https://www.uefa.com/uefachampionsleague/news/0284-18da44ae0e73-3a6419366403-1000--how-great-was-miroslav-klose/); recordes descritos no contexto histórico, não como liderança atual |
| Robben | [Bayern: final de 2013](https://fcbayern.com/en/club/honours/champions-league/champions-league-winner-2013) |
| Forlán | [UEFA: final de 2010](https://www.uefa.com/uefaeuropaleague/news/0250-0c50f4f42d9b-b99f75c54493-1000--forlan-double-gives-atletico-glory/) |
| Van der Sar | [Premier League: chegada ao United](https://www.premierleague.com/en/news/1677486/remember-when-van-der-sar-moved-to-man-utd) |
| Primeiros campeões | [UEFA, relatório com palmarés](https://es.uefa.com/MultimediaFiles/Download/Publications/uefaorg/General/02/61/96/22/2619622_DOWNLOAD.pdf); [AUF: Libertadores](https://www.auf.org.uy/datos-de-la-libertadores/) |
| Pixar | [Catálogo oficial](https://www.pixar.com/feature-films/); lançamento original, não estreia brasileira |
| Consoles e jogos | [História oficial da Nintendo](https://www.nintendo.co.jp/corporate/en/history/index.html); lançamento original, não estreia europeia |
| Exploração espacial | NASA: [Mariner](https://science.nasa.gov/mission/mariner-program/), [Viking 1](https://science.nasa.gov/mission/viking-1/), [Voyager 2](https://science.nasa.gov/mission/voyager/voyager-2/), [Cassini](https://science.nasa.gov/mission/cassini/the-journey/timeline/), [New Horizons](https://www.nasa.gov/history/15-years-ago-new-horizons-launched-to-pluto-and-beyond/) |
| Química | [Tabela NIST/IUPAC](https://www.nist.gov/system/files/documents/2024/06/25/NIST_periodictable_June24_iupac.pdf) |
| Bandeiras | [World Factbook, descrições](https://thefactbook.org/fields/flag/2024); [descrição oficial da Micronésia](https://fsmlaw.org/fsm/code/title01/t1ch5_2014.html) |
| Clássicos | [FGF: Goiás–Vila Nova](https://www.fgf.esp.br/pt/noticias/view.php?q=25439), [FCF: Avaí–Figueirense](https://fcf.com.br/avai-bate-o-figueirense-no-classico-catarinense/); pares regionais já cadastrados no projeto |
| Bundesliga | [Bayern–Hoffenheim, elenco de 2008](https://fcbayern.com/de/spiele/profis/bundesliga/2008-2009/fc-bayern-muenchen-tsg-1899-hoffenheim-05-12-2008/aufstellung); [DFB: Boenisch](https://datencenter.dfb.de/en/data-center/people/sebastian-boenisch/player); vínculos históricos, sem projeção de números atuais |
| Exclusões dos estádios | [Bernama: demolição de Shah Alam](https://www.bernama.com/en/news.php?id=2440621); [Valencia: Nou Mestalla em construção](https://www.valenciacf.com/the-nou-mestalla-is-making-progress-on-the-construction-of-the-main-roof-structure) |

### Validação reproduzível

```sh
node --import tsx scripts/inventario.ts
node --import tsx --test --test-reporter=tap tests/*.test.ts
npm run typecheck
npm run build
node --import tsx scripts/render-expansao.ts
```

**Resultado desta revisão:** 257 testes passaram, sem falhas; checagem de tipos
e build de produção passaram. `git diff --check` não apontou problemas. Os seis
novos testes cobrem integração de temas, aliases e empates do Top 100,
compatibilidade da Cravada, partida com resposta além da centésima, renderização
de bandeiras e prioridade de resposta exata no Sobrevivente.

O comando com `node --import tsx` executa os mesmos testes do script `npm test`,
sem o servidor IPC da CLI do tsx, bloqueado neste ambiente. As imagens ficam em
`samples/`, fora do versionamento. Foram conferidos o quadro de 111 respostas e
o mosaico de bandeiras, além da geração das quatro listas novas.

### Próximas ações, antes de criar outro jogo

1. Revisar a proposta no GitHub, principalmente os recortes das listas e os
   temas da Maleta. A suíte não substitui a revisão humana de cada fato.
2. Após integração, publicar na VPS pelo procedimento do projeto e conferir
   uma rodada de Top 100, Bandeiraço, Quem é e Sobrevivente com o bot real.
3. Para ampliar os jogos dinâmicos, inventariar a base da VPS por posição,
   nacionalidade, clube, notoriedade e preenchimento de estatísticas. Só então
   escolher ausências de craques e preparar carga com fonte por campo. Não
   preencher gols, assistências ou títulos com estimativas.
4. Preparar uma carga separada de fotos licenciadas para Rosto Borrado. Revisar
   a lista antiga de estádios brasileiros sob um novo ID para manter os saves.
5. Iniciar o jogo novo em etapa própria: proposta e diferença frente aos jogos
   atuais, mínimo/máximo de jogadores, duração, comandos, exemplo de partida,
   pontuação, empates, desistências, mensagens fora da vez, imagens e testes.
   Nenhum jogo novo foi criado nesta rodada.
