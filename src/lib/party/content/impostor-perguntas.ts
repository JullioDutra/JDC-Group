/**
 * Impostor da Pergunta (rodada 21): cada par tem a pergunta do grupo e a do
 * impostor. A resposta das duas é do mesmo tipo (um jogador, um clube, uma
 * comida, um lugar...), para a resposta do impostor "parecer" a dos outros,
 * mas sem ser a mesma pergunta. São opinião: nenhuma depende de dado de 2026.
 */
export interface ImpostorQuestion {
  id: string;
  category: 'futebol' | 'geral';
  /** A pergunta que quase todos recebem (revelada no grupo). */
  group: string;
  /** A pergunta do impostor (revelada só no fim). */
  odd: string;
}

const pairs = (category: ImpostorQuestion['category'], prefix: string, list: Array<[string, string]>): ImpostorQuestion[] =>
  list.map(([group, odd], i) => ({ id: `${prefix}${i + 1}`, category, group, odd }));

export const IMPOSTOR_QUESTIONS: ImpostorQuestion[] = [
  ...pairs('futebol', 'pf', [
    ['Quem vai ganhar a próxima Bola de Ouro?', 'Quem é o melhor meia do mundo hoje?'],
    ['Qual o maior jogador da história do seu time?', 'Qual jogador você mais queria ver no seu time?'],
    ['Qual jogador você chamaria para a seleção hoje?', 'Qual jogador você acha mais superestimado?'],
    ['Qual o melhor goleiro do Brasil hoje?', 'Qual goleiro brasileiro você acha mais seguro?'],
    ['Qual clube vai ganhar o próximo Brasileirão?', 'Qual clube brasileiro tem a torcida mais chata?'],
    ['Qual o melhor estádio do Brasil?', 'Em qual estádio você mais queria ver um jogo?'],
    ['Quem foi o maior camisa 10 da história?', 'Quem foi o jogador mais habilidoso que você viu jogar?'],
    ['Qual o melhor técnico do mundo hoje?', 'Qual técnico você contrataria para a seleção?'],
    ['Com quantos anos um jogador deveria se aposentar?', 'Com quantos anos um jogador chega no auge?'],
    ['Qual seleção vai ganhar a próxima Copa do Mundo?', 'Qual seleção joga o futebol mais bonito?'],
    ['Qual o melhor lateral da história?', 'Qual lateral você acha que mais ataca?'],
    ['Quem é o maior artilheiro que você já viu?', 'Quem é o atacante que mais perde gol feito?'],
    ['Qual time europeu você torce?', 'Qual time europeu você acha mais chato de ver?'],
    ['Qual o melhor jogador brasileiro em atividade?', 'Qual jogador brasileiro vai ser o próximo vendido para a Europa?'],
    ['Qual foi o melhor jogo da seleção que você viu?', 'Qual foi o jogo mais triste da seleção que você viu?'],
    ['Qual o maior clássico do Brasil?', 'Qual clássico você mais gosta de assistir?'],
    ['Quem é o jogador mais bonito do futebol?', 'Quem é o jogador mais estiloso do futebol?'],
    ['Qual jogador você levaria para uma ilha deserta?', 'Qual jogador você chamaria para o seu churrasco?'],
    ['Qual o melhor zagueiro do Brasil hoje?', 'Qual zagueiro você acha mais violento?'],
    ['Qual o maior ídolo do futebol argentino?', 'Qual jogador argentino você mais respeita?'],
    ['Qual camisa de time é a mais bonita?', 'Qual camisa de time você compraria hoje?'],
    ['Qual o melhor time da história?', 'Qual time você queria ter visto jogar ao vivo?'],
    ['Quem merecia ter ganhado uma Bola de Ouro e não ganhou?', 'Quem é o jogador mais injustiçado da história?'],
    ['Qual jogador mais decepcionou numa Copa?', 'Qual jogador você tiraria da seleção hoje?'],
    ['Qual o melhor jogador da Premier League hoje?', 'Qual jogador da Premier League você levaria para o seu time?'],
    ['Qual liga é a melhor do mundo?', 'Qual liga você mais assiste?'],
    ['Qual o melhor narrador de futebol?', 'Qual narrador você menos gosta?'],
    ['Qual comentarista é o mais polêmico?', 'Qual comentarista você mais assiste?'],
    ['Qual jogador vai virar técnico?', 'Qual jogador vai virar comentarista?'],
    ['Qual o gol mais bonito que você já viu?', 'Qual o gol mais bizarro que você já viu?'],
    ['Quem é o maior rival do seu time?', 'Qual time você secaria numa final?'],
    ['Qual o melhor volante da história do Brasil?', 'Qual volante você acha que mais desarma?'],
    ['Quem foi o melhor jogador da última Copa do Mundo?', 'Quem foi o melhor jogador da última Champions?'],
    ['Qual time vai ganhar a próxima Champions?', 'Qual time europeu tem o melhor elenco hoje?'],
    ['Qual time vai ganhar a próxima Libertadores?', 'Qual time brasileiro joga o futebol mais bonito hoje?'],
    ['Qual jovem vai virar craque?', 'Qual jovem jogador você contrataria para o seu time?'],
    ['Qual o maior vexame da história do futebol?', 'Qual o jogo mais engraçado que você já viu?'],
    ['Qual foi a melhor contratação da história do seu time?', 'Qual foi a pior contratação da história do seu time?'],
    ['Qual o melhor goleiro da história?', 'Qual goleiro você acha que mais falha?'],
    ['Quem é o jogador mais rápido do mundo?', 'Quem é o jogador que mais dribla no mundo?'],
    ['Qual jogador tem o melhor chute de fora da área?', 'Qual jogador bate falta melhor?'],
    ['Quem é o melhor batedor de pênalti?', 'Quem você deixaria bater o pênalti decisivo?'],
    ['Quem foi o maior craque dos anos 90?', 'Qual jogador dos anos 90 você queria ter visto mais?'],
    ['Qual o melhor jogador africano da história?', 'Qual jogador africano você mais gostava de ver?'],
    ['Qual o estádio mais bonito do mundo?', 'Qual estádio do mundo você mais quer conhecer?'],
    ['Qual seleção tem a camisa mais bonita?', 'Para qual seleção você torceria se não fosse o Brasil?'],
    ['Qual o pior árbitro do Brasil?', 'Qual árbitro mais dá cartão?'],
    ['Qual jogador tem o pior temperamento?', 'Qual jogador mais cava falta?'],
    ['Quem é o melhor atacante do Brasileirão hoje?', 'Qual atacante do Brasileirão você levaria para a seleção?'],
    ['Qual o melhor técnico brasileiro?', 'Qual técnico brasileiro você mandaria embora hoje?'],
    ['Qual o melhor time brasileiro que você viu jogar?', 'Qual time brasileiro foi o mais injustiçado?'],
    ['Qual título do seu time foi o mais importante?', 'Qual título do seu time você mais comemorou?'],
    ['Quem você colocaria de capitão da seleção?', 'Qual jogador é o mais líder em campo?'],
    ['Qual jogador você contrataria sem olhar o preço?', 'Qual jogador você nunca contrataria?'],
    ['Quem foi o maior ídolo da sua infância?', 'Qual jogador você imitava jogando bola?'],
    ['Qual time vai cair no próximo Brasileirão?', 'Qual time tem o pior elenco do Brasileirão?'],
    ['Qual a posição mais difícil do futebol?', 'Em qual posição você jogava na pelada?'],
    ['Qual o melhor apelido de jogador?', 'Qual o apelido de jogador mais engraçado?'],
    ['Qual jogador aposentado você mais sente falta?', 'Qual jogador você queria que voltasse a jogar?'],
    ['Qual o melhor jogador sul-americano em atividade?', 'Qual sul-americano você levaria para o seu time?'],
    ['Qual o melhor goleiro do mundo hoje?', 'Qual goleiro é o melhor com os pés?'],
    ['Qual jogador tem o melhor drible?', 'Qual jogador é o mais difícil de marcar?'],
  ]),
  ...pairs('geral', 'pg', [
    ['Qual a melhor comida do mundo?', 'Qual comida você comeria todo dia?'],
    ['Para onde você viajaria amanhã?', 'Qual lugar você nunca mais visitaria?'],
    ['Qual o melhor filme de todos os tempos?', 'Qual filme você já viu mais vezes?'],
    ['Qual a melhor série que você já viu?', 'Qual série você abandonou no meio?'],
    ['Qual o melhor cantor brasileiro?', 'Qual cantor você colocaria para tocar numa festa?'],
    ['Qual o melhor animal de estimação?', 'Qual animal você teria medo de ter em casa?'],
    ['Qual a melhor fruta?', 'Qual fruta você menos gosta?'],
    ['Qual a melhor bebida?', 'Qual bebida você pede no bar?'],
    ['Qual o melhor dia da semana?', 'Qual dia da semana você mais odeia?'],
    ['Qual o melhor lanche de fast food?', 'O que você pede quando está com preguiça de cozinhar?'],
    ['Quantas horas você dorme por noite?', 'Quantas horas você fica no celular por dia?'],
    ['Qual o melhor jogo de videogame?', 'Qual jogo você jogava na infância?'],
    ['Qual a melhor estação do ano?', 'Qual estação do ano você menos gosta?'],
    ['Qual o melhor sabor de pizza?', 'Qual sabor de pizza você nunca pediria?'],
    ['Qual aplicativo você mais usa?', 'Qual aplicativo você apagaria hoje?'],
    ['Qual o melhor desenho animado?', 'Qual desenho você assistia antes da escola?'],
    ['Qual o melhor carro?', 'Qual carro você compraria se ganhasse na loteria?'],
    ['Qual profissão você teria se não fosse a sua?', 'Qual profissão você nunca teria?'],
    ['Qual o melhor doce?', 'Qual doce você leva para uma festa?'],
    ['Qual a cidade mais bonita do Brasil?', 'Qual cidade do Brasil você mais quer conhecer?'],
    ['Qual o melhor super-herói?', 'Qual super-herói você seria?'],
    ['Qual famoso você chamaria para jantar?', 'Qual famoso você bloquearia nas redes?'],
    ['Qual o melhor presente que você já ganhou?', 'Qual presente você daria para um amigo?'],
    ['Qual o melhor sabor de sorvete?', 'Qual sabor de sorvete você acha estranho?'],
    ['Qual a melhor música para dançar?', 'Qual música não sai da sua cabeça?'],
    ['Qual o melhor país para morar?', 'Qual país você mais queria conhecer?'],
    ['Qual o melhor esporte depois do futebol?', 'Qual esporte você nunca praticaria?'],
    ['Qual o melhor café da manhã?', 'O que você come de madrugada?'],
    ['Qual o melhor personagem de novela?', 'Qual vilão de novela você mais odiou?'],
    ['Qual o melhor emoji?', 'Qual emoji você mais usa?'],
    ['Qual o melhor feriado do ano?', 'Qual data você mais gosta de comemorar?'],
    ['Qual o melhor tempero?', 'Qual tempero você não aguenta?'],
    ['Qual o melhor anime?', 'Qual anime você indicaria para quem nunca viu?'],
    ['Qual a melhor praia do Brasil?', 'Qual praia você mais frequenta?'],
    ['Qual o instrumento musical mais bonito?', 'Qual instrumento você queria aprender?'],
    ['Qual a melhor rede social?', 'Em qual rede social você mais perde tempo?'],
    ['Qual a melhor idade da vida?', 'Com quantos anos você se sentiu adulto?'],
    ['Qual o pior trabalho do mundo?', 'Qual trabalho você nunca faria?'],
    ['Qual a melhor marca de roupa?', 'Qual marca de tênis você mais usa?'],
    ['Qual a melhor comida de festa junina?', 'Qual comida típica do Brasil você mais gosta?'],
  ]),
];

export function getImpostorQuestion(id: string): ImpostorQuestion | undefined {
  return IMPOSTOR_QUESTIONS.find((q) => q.id === id);
}

/** Perguntas do pacote: "futebol", "geral" ou "tudo". */
export function impostorQuestionPool(category: string | null): ImpostorQuestion[] {
  if (category === 'geral') return IMPOSTOR_QUESTIONS.filter((q) => q.category === 'geral');
  if (category === 'tudo') return IMPOSTOR_QUESTIONS;
  return IMPOSTOR_QUESTIONS.filter((q) => q.category === 'futebol');
}
