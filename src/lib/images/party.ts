import type { ReactElement } from 'react';
import { getMode, leagueLabel } from '../game/modes';
import { getTeam } from '../game/teams';
import { firstName, formatNumber } from '../game/text';
import { EscalacaoParty, IntrusoParty, MelhorTimeParty, PartyState, QuizParty, SLOTS, Top10List, Top10Party } from '../game/types';
import { PARTY_CONFIG, standings } from '../party/engine';
import { melhorTimeTheme, rivalsLabel } from '../party/temas';
import { getRule } from '../game/regras';
import { ONE_X_ONE } from '../party/common';
import { impostorThemeLabel } from '../party/content/impostor';
import { PACK_LABEL } from '../party/content/maletas';
import { guerraTitle } from '../party/guerra';
import { duplasPackLabel } from '../party/duplas';
import { telefonePackLabel } from '../party/telefone';
import { carreiraTitle } from '../party/carreira';
import { LEILAO_THEMES } from '../party/leilao';
import { BODY, C, DISPLAY, H, W, box, brand, fit, pill, stage, txt } from './theme';

/** Imagens do Modo em Grupo: sala aberta, tabela da Escalação e quadro do Top 10. */

const upper = (s: string) => s.toLocaleUpperCase('pt-BR');

/** Uma cor por jogador, na ordem de entrada (até 15). */
export const PLAYER_COLORS = [
  '#38BDF8', '#FF8A3D', '#C084FC', '#F472B6', '#FACC15', '#34D399', '#F87171', '#60A5FA',
  '#A3E635', '#FB923C', '#2DD4BF', '#E879F9', '#FDE047', '#93C5FD', '#FCA5A5',
];

function colorOf(state: PartyState, jid: string): string {
  const i = state.players.findIndex((p) => p.jid === jid);
  return PLAYER_COLORS[(i < 0 ? 0 : i) % PLAYER_COLORS.length];
}

// ---------- Sala aberta ----------

const NEW_LOBBY: Partial<Record<PartyState['game'], { subtitle: string; rules: string[] }>> = {
  abecedario: {
    subtitle: `De A a Z · um por vez · 2 a 12 pessoas`,
    rules: ['Um tema. O 1º diz um com A, o 2º com B, o 3º com C...', 'Errou, repetiu ou estourou o tempo: está fora.', 'No Z volta para o A, com menos tempo. Sobra 1.'],
  },
  corrida: {
    subtitle: `20 casas · até ${PARTY_CONFIG.corrida.rounds} rodadas · 2 a 6 pilotos`,
    rules: ['Cada um recebe um craque sorteado: é o seu carro.', 'Rodada: uma categoria. Acelera, segura ou nitro (da 3ª).', 'Craque bem na categoria anda; mal, volta. Vácuo ajuda quem ficou.'],
  },
  prancheta: {
    subtitle: `${PARTY_CONFIG.prancheta.rounds} rodadas · 2 a 8 técnicos · escalação no privado`,
    rules: ['Divida 10 jogadores: esquerda, centro e direita.', 'Todos contra todos: mais gente na faixa = 1 gol.', 'Faixa com 6+ cansa. A última rodada vale o dobro.'],
  },
  desafiotimes: {
    subtitle: 'Mata-mata de clubes sorteados · 4 a 16 pessoas',
    rules: ['Cada um recebe um clube brasileiro. Pequeno tem meta menor.', 'A cada fase, um desafio: cite jogadores do SEU clube.', 'Venceu o confronto, avança. Empatou, morte súbita.'],
  },
  corpomole: {
    subtitle: 'A grande final · 4 a 10 pessoas · papel no privado',
    rules: ['Todo mundo no mesmo time. Em segredo, alguém pegou a mala.', 'O capitão escala; no privado, você capricha ou amarela.', 'No intervalo, o VAR expulsa. No fim, o replay mostra tudo.'],
  },
  cao: {
    subtitle: `${PARTY_CONFIG.cao.rounds} rodadas · 3 a 8 pessoas · tudo no privado`,
    rules: ['O bot mostra um fato com uma lacuna.', 'Invente no privado um caô que pareça verdade.', 'Vote na verdade: +2. Cada um que cair no seu caô: +1.'],
  },
  proibida: {
    subtitle: `Uma vez para cada um · ${PARTY_CONFIG.proibida.seconds}s por vez · 3 a 10 pessoas`,
    rules: ['Quem explica recebe no privado a palavra e 4 proibidas.', 'Explica aqui no grupo; os outros chutam aqui também.', 'Acertou: +1 para os dois. Falou proibida: -1 e perde a palavra.'],
  },
  maria: {
    subtitle: `${PARTY_CONFIG.maria.rounds} rodadas · 3 a 12 pessoas · resposta no privado`,
    rules: ['O bot pede algo aberto: "uma fruta vermelha".', 'Responda no privado o que a MAIORIA vai responder.', 'Maioria: +1. Ficou sozinho: ovelha negra, não pode vencer.'],
  },
  campeonato: {
    subtitle: 'Pontos corridos · 3 a 8 clubes brasileiros',
    rules: ['Cada um recebe um clube; todos jogam contra todos.', 'Tema por rodada: mande 1 jogador do SEU clube.', 'Atropelo 3x0, normal 2x1, triz 1x0. Clássico vale o dobro.'],
  },
  telefone: {
    subtitle: `${PARTY_CONFIG.telefone.rounds} rodadas · trios · tudo no privado`,
    rules: ['Emissor vê o segredo e manda até 3 palavras.', 'Ponte só vê essas e manda até 2 palavras novas.', 'Receptor só vê as da ponte e chuta. Os papéis giram.'],
  },
  batata: {
    subtitle: `Até ${PARTY_CONFIG.batata.rounds} batatas · 3 a 12 pessoas · 2 vidas`,
    rules: ['Cada batata: uma categoria e uma letra (Fruta com M).', 'Resposta certa passa a batata para outra pessoa.', 'O pavio é secreto: estourou na sua mão, perde 1 vida.'],
  },
  duplas: {
    subtitle: `${PARTY_CONFIG.duplas.rounds} rodadas · 4, 6 ou 8 pessoas`,
    rules: ['O bot sorteia as duplas: um dá a dica, o outro adivinha.', 'Na vez da dupla: 1 dica (1 palavra) e 1 palpite.', 'Acertou primeiro, leva a rodada. Falou o nome: ponto dos outros.'],
  },
  guerra: {
    subtitle: `Melhor de ${PARTY_CONFIG.guerra.rounds} · um clube sorteado para cada um`,
    rules: ['Cada um recebe um clube, que é seu até o fim.', 'A cada rodada, um tema: mande 1 jogador do SEU clube.', 'O melhor valor leva a rodada. Quem levar mais vence.'],
  },
  maleta: {
    subtitle: '6 rodadas · GOL, 2 DEF, 2 MEI e ATA',
    rules: ['O dobro de maletas dos jogadores (mínimo 5): lendas, bons e frias.', 'Abriu? *ok* fica, *trocar* abre outra (1 vez).', 'A faixa só aparece no fim da rodada: vale o seu conhecimento.'],
  },
  cravada: {
    subtitle: `${PARTY_CONFIG.cravada.rounds} rodadas · um ranking e uma posição`,
    rules: ['O bot dá um ranking e pede uma posição: quem é o 35º?', '1 palpite por pessoa. Cravou: 100; perto vale mais.', 'Fora da lista: 0. No fim, a posição de cada palpite.'],
  },
  rosto: {
    subtitle: `${PARTY_CONFIG.rosto.rounds} fotos · só o rosto borrado`,
    rules: ['Foto de um craque com só o rosto borrado. Mande o nome.', `A cada ${PARTY_CONFIG.rosto.seconds}s o borrão diminui: 100, 70 e 40 pontos.`, '3 tentativas por foto. Vence quem somar mais.'],
  },
  bandeira: {
    subtitle: `${PARTY_CONFIG.bandeira.rounds} bandeiras · América do Sul, Europa e mundo`,
    rules: ['O bot desenha uma bandeira (sem brasões nem estrelas).', '1 palpite por pessoa em cada rodada. Repetido não vale.', 'O primeiro que acertar o país leva 100 pontos.'],
  },
  sobrevivente: {
    subtitle: `Até ${PARTY_CONFIG.sobrevivente.rounds} categorias · 2 vidas`,
    rules: ['Uma categoria por volta. Na ordem da sala, cada um diz 1 item novo.', `Errou, repetiu ou passou de ${PARTY_CONFIG.sobrevivente.seconds}s: perde uma vida.`, 'O último de pé vence.'],
  },
  conexoes: {
    subtitle: `${PARTY_CONFIG.conexoes.rounds} tabuleiros · 16 nomes, 4 grupos`,
    rules: ['Ache 4 nomes com algo em comum e mande os números.', 'Grupo achado vale pontos; o mais difícil vale mais.', 'Cada um tem 3 erros por tabuleiro.'],
  },
  stop: {
    subtitle: `${PARTY_CONFIG.stop.rounds} rodadas · letra + 5 categorias`,
    rules: ['Mande as 5 respostas numa mensagem só, separadas por vírgula.', 'Quem manda primeiro encurta o tempo dos outros.', 'Resposta igual à de quem mandou antes vale zero.'],
  },
  draft: {
    subtitle: '5 rodadas em serpente · o grupo vota',
    rules: ['Na sua vez, escolha um jogador do clube ou seleção da rodada.', 'A ordem inverte a cada rodada. Ninguém repete jogador.', 'No fim, o grupo vota no melhor time.'],
  },
  linha: {
    subtitle: `${PARTY_CONFIG.linha.rounds} rodadas · 4 acontecimentos`,
    rules: ['Ponha os 4 acontecimentos em ordem: do mais antigo ao mais recente.', 'Mande as letras: CADB. 1 resposta por pessoa.', 'Pontos por posição certa; acertou tudo, bônus.'],
  },
  carreira: {
    subtitle: `${PARTY_CONFIG.carreira.rounds} carreiras · gerado da base de jogadores`,
    rules: ['O bot mostra a trajetória de clubes de um jogador.', 'A cada 25s sai uma dica extra. 1 palpite por pessoa a cada dica.', 'O primeiro que acertar leva: quanto antes, mais pontos.'],
  },
  ponte: {
    subtitle: `${PARTY_CONFIG.ponte.rounds} rodadas · 4 clubes por rodada`,
    rules: ['Cite quem passou pelos 4 clubes da rodada.', 'Passou pelos 4: 10 pts · por 3: 6 · por 2: 3 · por 1: 1.', '1 palpite por pessoa em cada rodada. Ninguém repete jogador.'],
  },
  top100: {
    subtitle: 'Uma lista de 100 por dia · cada grupo joga 1 vez',
    rules: ['Mandem nomes: cada acerto vale a posição (o 87º vale 87).', 'Errar gasta 1 de 10 vidas. Quem mandar palpite já entra.', '8 minutos. Lista nova a cada partida.'],
  },
  anagrama: {
    subtitle: `${PARTY_CONFIG.anagrama.rounds} palavras · escolha o tema ou misture`,
    rules: ['O bot mostra as letras embaralhadas e o tema.', 'Desembaralhe: o primeiro que acertar leva 100 (60 depois da dica).', 'Tema: abrir anagrama capitais, clubes, filmes... (temas do anagrama).'],
  },
  impostor: {
    subtitle: '4 a 10 pessoas · 1 impostor (2 com 7+) · 2 voltas de dicas',
    rules: [
      'Todos recebem o segredo no privado, menos o impostor (só o tema).',
      'Na sua vez, 1 palavra de dica. 2 voltas. Depois debate e votação.',
      'Pegaram o impostor? Ele ainda pode roubar acertando o segredo.',
    ],
  },
  leilao: {
    subtitle: '100 moedas · 1 GOL, 2 DEF, 2 MEI, 1 ATA',
    rules: [
      'O bot leiloa craques; para dar lance, mande só o número.',
      'Posição completa (ex.: 2 defensores) não dá lance em outro dela.',
      'Modos: overall, votação ou tema (artilheiros, mais jogos, convocados...).',
    ],
  },
  grade: {
    subtitle: 'Jogo da velha · clubes, ligas, seleções e títulos',
    rules: ['Linhas: clubes ou ligas. Colunas: seleções, títulos ou ligas.', 'Na sua vez: casa + jogador que cumpra as duas (A2 Neymar).', 'Errou: perde a vez. 3 em linha vence.'],
  },
  penaltis: {
    subtitle: '5 cobranças para cada · morte súbita',
    rules: ['Cada cobrança tem uma regra: posição + clube ou seleção.', 'Jogador que cumpre a regra: gol. Não cumpre: defendeu.', 'Empate depois das 5: morte súbita.'],
  },
  fato: {
    subtitle: `${PARTY_CONFIG.fato.rounds} afirmações`,
    rules: ['Uma afirmação por rodada: é fato ou fake?', '1 resposta por pessoa. O primeiro a acertar ganha bônus.', 'Na revelação, o bot explica o porquê.'],
  },
};

export function partyLobby(state: PartyState): ReactElement {
  const cfg = PARTY_CONFIG[state.game];
  const question = state.game === 'impostor' && state.variant === 'pergunta';
  const title = state.game === 'guerra' ? guerraTitle(state) : state.game === 'carreira' ? carreiraTitle(state) : question ? 'Impostor da Pergunta' : state.game === 'intruso' && state.clube ? 'Intruso do Clube' : cfg.name;
  const oneXOne = ONE_X_ONE.includes(state.game);
  const mode = state.game === 'escalacao' ? getMode(state.modeId) : undefined;
  let subtitle: string;
  let rules: string[];
  if (state.game === 'escalacao') {
    subtitle = mode ? `Tema: ${mode.name} · ${mode.tagline.split(' · ')[0]}` : 'Tema: o anfitrião escolhe (ou sorteia)';
    rules = [
      'Todos escalam a mesma posição ao mesmo tempo: GOL, 2 DEF, 2 MEI, 1 ATA.',
      '1 jogador por pessoa em cada rodada. Nome já usado não vale.',
      '3 tentativas por rodada: errou 3, fica com o pior valor. Vence a melhor soma.',
    ];
  } else if (state.game === 'top10') {
    const labels: Record<string, string> = { futebol: 'Futebol', geral: 'Conhecimentos gerais', politica: 'Política', historia: 'História', anime: 'Animes' };
    subtitle = state.category ? `Categoria: ${labels[state.category] ?? state.category}` : 'Categoria: sorteada na hora';
    rules = [
      'Acerte itens do ranking para revelar a posição.',
      'Ninguém responde duas vezes seguidas: espere outra pessoa.',
      'Vence quem acertar mais posições.',
    ];
  } else if (state.game === 'melhortime') {
    subtitle = `1 x 1 · ${melhorTimeTheme(state) || '6 clubes sorteados'} · juiz: ${state.judge === 'ia' ? 'IA' : 'votação do grupo'}`;
    rules = [
      state.source === 'classico' ? 'Cada um recebe um dos rivais e monta o melhor time da história dele.' : state.source === 'selecoes' ? 'A cada rodada sai uma seleção: escolha um jogador dela.' : 'A cada rodada sai um clube: escolha um jogador que passou por ele.',
      ...(getRule(state.rule) ? [`Regra: ${getRule(state.rule)!.short}.`] : state.rule ? ['Cada rodada tem uma regra diferente.'] : []),
      'Diga a posição junto: "atacante Fulano". A ordem é livre.',
      state.judge === 'ia' ? 'No fim, a IA decide o melhor time.' : 'No fim, quem não jogou vota no melhor time.',
    ];
  } else if (state.game === 'guerra' && state.mata) {
    subtitle = `Eliminação · ${state.scope === 'nation' ? 'uma seleção' : 'um clube'} sorteado para cada um`;
    rules = [
      `Cada um recebe ${state.scope === 'nation' ? 'uma seleção' : 'um clube'}, que é seu até o fim.`,
      'A cada rodada, um tema: mande 1 jogador do SEU time.',
      'O PIOR valor da rodada é eliminado. Vence o último de pé.',
    ];
  } else if (state.game === 'intruso' && state.clube) {
    subtitle = `${state.totalRounds} rodadas · 1 clube, 5 craques`;
    rules = [
      'Cada rodada mostra um clube e 5 craques.',
      '4 jogaram lá. Mande a letra de quem NUNCA jogou.',
      '1 palpite por pessoa. Acertou: 100 pontos; o primeiro, +50.',
    ];
  } else if (state.game === 'intruso') {
    subtitle = `${PARTY_CONFIG.intruso.rounds} rodadas · 5 nomes, 1 intruso`;
    rules = [
      '4 nomes têm algo em comum; 1 é o intruso.',
      'Cada um manda 1 palpite: a letra do intruso.',
      'Acertou: 100 pontos. O primeiro a acertar ganha +50.',
    ];
  } else if (NEW_LOBBY[state.game]) {
    const info = NEW_LOBBY[state.game]!;
    const catLabel: Record<string, string> = { futebol: 'futebol', geral: 'conhecimentos gerais', historia: 'história', politica: 'política', anime: 'animes' };
    const cat = 'category' in state && state.category ? ` · ${catLabel[state.category] ?? state.category}` : '';
    const impSub = state.game === 'impostor' && state.twoImpostors ? info.subtitle.replace('1 impostor (2 com 7+)', '2 impostores (com 7+)') : info.subtitle;
    subtitle =
      question
        ? `4 a 10 pessoas · resposta no privado · perguntas de ${state.theme === 'geral' ? 'temas gerais' : state.theme === 'tudo' ? 'futebol e gerais' : 'futebol'}`
        : state.game === 'impostor'
        ? `${impSub}${state.theme ? ` · tema: ${impostorThemeLabel(state.theme)}` : ''}`
        : state.game === 'campeonato'
        ? `${info.subtitle} · ${state.idaVolta ? 'ida e volta' : 'turno único'}`
        : state.game === 'telefone'
        ? `${info.subtitle} · tema: ${telefonePackLabel(state)}`
        : state.game === 'duplas' && state.pack
        ? `${info.subtitle} · tema: ${duplasPackLabel(state)}`
        : state.game === 'maleta' && state.pack
        ? `${info.subtitle} · ${PACK_LABEL[state.pack]}`
        : state.game === 'guerra' && state.scope === 'nation'
        ? `Melhor de ${PARTY_CONFIG.guerra.rounds} · uma seleção sorteada para cada um`
        : state.game === 'guerra' && state.classico
        ? `Melhor de ${PARTY_CONFIG.guerra.rounds} · clubes em pares de rivais${state.league ? ` · ${leagueLabel(state.league)}` : ''}`
        : state.game === 'guerra' && state.league
        ? `Melhor de ${PARTY_CONFIG.guerra.rounds} · ${state.league === 'br' ? 'só o G12 do Brasileirão' : `clubes da liga: ${leagueLabel(state.league)}`}`
        : state.game === 'cravada' && state.theme
        ? `${PARTY_CONFIG.cravada.rounds} rodadas · tema: ${state.theme}`
        : state.game === 'anagrama' && state.theme
        ? `${PARTY_CONFIG.anagrama.rounds} palavras · tema: ${state.theme}`
        : state.game === 'leilao'
          ? `${info.subtitle} · ${state.mode === 'votacao' ? 'modo votação' : state.mode && state.mode in LEILAO_THEMES ? `tema: ${LEILAO_THEMES[state.mode as keyof typeof LEILAO_THEMES].label}` : 'modo overall'}`
          : `${info.subtitle}${cat}`;
    rules =
      state.game === 'guerra' && state.scope === 'nation'
        ? ['Cada um recebe uma seleção, que é sua até o fim.', 'A cada rodada, um tema: mande 1 jogador da SUA seleção.', 'O melhor valor leva a rodada. Quem levar mais vence.']
        : state.game === 'guerra' && state.classico
          ? ['Os clubes saem em pares de rivais: Fla-Flu, Gre-Nal...', 'A cada rodada, um tema: mande 1 jogador do SEU clube.', 'O melhor valor leva a rodada. Quem levar mais vence.']
          : question
            ? ['Cada um recebe uma pergunta no privado; o impostor recebe outra e nem sabe.', 'Responda no privado: as respostas aparecem juntas no grupo.', 'Debate e votação: achem quem respondeu outra coisa.']
          : state.game === 'carreira' && state.inverted
            ? ['A trajetória aparece com os RIVAIS dos clubes.', 'Flamengo vira Fluminense; Real vira Barcelona.', 'Quem é o jogador? Na revelação, a carreira real.']
            : info.rules;
  } else {
    const q = PARTY_CONFIG[state.game];
    const catLabel: Record<string, string> = { futebol: 'futebol', geral: 'conhecimentos gerais', historia: 'história', politica: 'política', anime: 'animes' };
    const cat = 'category' in state && state.category ? ` · ${catLabel[state.category] ?? state.category}` : '';
    subtitle =
      state.game === 'quetime'
        ? `${q.rounds} escalações históricas`
        : state.game === 'quemeh'
          ? `${q.rounds} personagens misteriosos${cat}`
          : `${q.rounds} rodadas${cat}`;
    rules =
      state.game === 'alfabeto'
        ? ['Cada rodada: clube ou seleção + letra ("Flamengo com R").', '1 jogador por pessoa. Nome já usado não vale.', 'Quem responde primeiro ganha bônus.']
        : state.game === 'chute'
          ? ['Pergunta com resposta em número.', '1 número por pessoa, diferente dos já ditos.', 'O mais perto ganha; cravou leva bônus.']
          : state.game === 'emoji'
        ? ['O bot manda emojis: adivinhe o clube, jogador, filme ou anime.', '1 palpite por pessoa em cada rodada. Repetido não vale.', 'O primeiro que acertar leva 100 pontos.']
        : state.game === 'relampago'
          ? ['Perguntas de resposta curta, uma por rodada.', '1 palpite por pessoa em cada rodada. Repetido não vale.', 'O primeiro que acertar leva 100 pontos.']
          : 
      state.game === 'quetime'
        ? ['Veja a escalação e diga o time e o ano: "Brasil 94".', '1 palpite por pessoa em cada rodada. Palpite repetido não vale.', 'Time e ano: 150 pontos. Só o time: 60.']
        : ['O bot solta até 5 dicas sobre um craque.', '1 palpite por pessoa em cada rodada. Palpite repetido não vale.', 'Acertou na 1ª dica: 150 pontos. Na 5ª: 30.'];
  }
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(), pill(`ATÉ ${cfg.maxPlayers} JOGADORES`, C.panel, C.lime, 24)),
    box(
      { flexDirection: 'column', marginTop: 44 },
      txt(oneXOne ? 'DESAFIO 1 X 1' : 'SALA ABERTA', { fontSize: 30, fontWeight: 700, letterSpacing: 6, color: C.lime }),
      // Acento em maiúscula (PÊNALTIS) precisa de mais altura para não encostar no rótulo.
      txt(upper(title), { fontFamily: DISPLAY, fontSize: title.length > 10 ? 116 : 160, lineHeight: /[ÂÊÔÁÉÍÓÚÃÕ]/.test(upper(title)) ? 1.35 : 1.15 }),
      txt(subtitle, { fontSize: 34, color: C.muted, fontWeight: 500, marginTop: 10 }),
    ),
    box(
      { flexDirection: 'column', gap: 16, marginTop: 40 },
      ...rules.map((rule, i) =>
        box(
          { alignItems: 'center', gap: 20 },
          txt(i + 1, {
            width: 52, height: 52, borderRadius: 26, border: `3px solid ${C.lime}`, color: C.lime, flexShrink: 0,
            fontFamily: DISPLAY, fontSize: 28, alignItems: 'center', justifyContent: 'center',
          }),
          txt(rule, { fontSize: 34, fontWeight: 500, lineHeight: 1.15, width: 880 }),
        ),
      ),
    ),
    box(
      {
        flexDirection: 'column', marginTop: 40, flexGrow: 1, backgroundColor: C.panel, borderRadius: 24,
        border: `2px solid ${C.panelLine}`, padding: '24px 30px',
      },
      txt(`JOGADORES (${state.players.length}/${cfg.maxPlayers})`, { fontSize: 24, fontWeight: 700, letterSpacing: 3, color: C.muted }),
      box(
        { flexWrap: 'wrap', gap: 12, marginTop: 16 },
        ...state.players.map((p) =>
          txt(fit(p.name, 16), {
            fontSize: 28, fontWeight: 700, color: C.ink, backgroundColor: colorOf(state, p.jid),
            padding: '6px 16px', borderRadius: 12,
          }),
        ),
      ),
    ),
    box(
      { marginTop: 28, justifyContent: 'space-between', alignItems: 'center' },
      box(
        { flexDirection: 'column' },
        txt(oneXOne ? 'Desafio 1 x 1' : cfg.joinUntil === 0 ? 'Ninguém entra depois de começar' : `Dá para entrar até ${state.game === 'top10' ? `a ${cfg.joinUntil}ª posição revelada` : `a ${cfg.joinUntil}ª rodada`}`, { fontSize: 28, color: C.muted, fontWeight: 500 }),
        txt(oneXOne ? 'Começa assim que alguém aceitar' : 'O anfitrião manda COMEÇAR', { fontSize: 28, color: C.white, fontWeight: 700 }),
      ),
      txt(oneXOne ? 'ACEITAR' : 'ENTRAR', {
        fontFamily: DISPLAY, fontSize: 56, color: C.ink, backgroundColor: C.lime, padding: '10px 40px', borderRadius: 20, letterSpacing: 2,
      }),
    ),
  );
}

// ---------- Tabela da Escalação em Grupo ----------

const SLOT_SHORT = ['GOL', 'DEF', 'DEF', 'MEI', 'MEI', 'ATA'];

export function partyTable(state: EscalacaoParty): ReactElement {
  const mode = getMode(state.modeId);
  const finished = state.status === 'FINISHED';
  const hidden = Boolean(state.options.blind) && !finished;
  const rows = finished ? standings(state).map((r) => r.player) : state.players;
  const rowH = Math.min(96, Math.floor(860 / Math.max(rows.length, 1)));
  const nameW = 210;
  const cellW = 116;
  const totalW = 132;

  const header = box(
    { alignItems: 'center', height: 64, padding: '0 16px' },
    txt('', { width: nameW }),
    ...SLOTS.map((_, i) => {
      // O time de cada rodada só aparece depois que ela termina (no fim da partida, todos).
      // A rodada em andamento vai no texto; a imagem de "fim da rodada" não adianta a próxima.
      const revealed = finished || i < state.round;
      const team = revealed ? getTeam(state.restrictions[i]?.teamId) : undefined;
      const current = !finished && i === state.round;
      return box(
        { width: cellW, flexDirection: 'column', alignItems: 'center' },
        txt(SLOT_SHORT[i], { fontFamily: DISPLAY, fontSize: 26, color: current ? C.lime : C.white }),
        txt(team ? fit(team.name, 11) : ' ', { fontSize: 15, color: C.muted, fontWeight: 700 }),
      );
    }),
    txt('TOTAL', { width: totalW, justifyContent: 'center', fontFamily: DISPLAY, fontSize: 26, color: C.lime }),
  );

  const body = rows.map((p, idx) => {
    const picks = state.picks[p.jid] ?? [];
    const total = picks.reduce((a, x) => a + (x?.value ?? 0), 0);
    const leader = finished && idx === 0;
    return box(
      {
        alignItems: 'center', height: rowH, padding: '0 16px', borderRadius: 14,
        backgroundColor: leader ? 'rgba(200,255,62,0.14)' : idx % 2 ? 'rgba(255,255,255,0.03)' : C.panel,
        border: `2px solid ${leader ? C.lime : 'transparent'}`,
      },
      box(
        { width: nameW, alignItems: 'center', gap: 10 },
        box({ width: 14, height: 14, borderRadius: 7, backgroundColor: colorOf(state, p.jid), flexShrink: 0 }),
        txt(fit(upper(finished ? `${idx + 1} · ${firstName(p.name)}` : firstName(p.name)), 14), { fontFamily: DISPLAY, fontSize: 26 }),
      ),
      ...SLOTS.map((_, i) => {
        const pick = picks[i];
        const empty = !pick;
        const missed = pick && (pick.key.startsWith('none-') || pick.key.startsWith('late-'));
        return box(
          { width: cellW, flexDirection: 'column', alignItems: 'center' },
          txt(empty ? '—' : hidden ? '?' : formatNumber(pick!.value), {
            fontFamily: DISPLAY, fontSize: 28, color: empty || missed ? C.muted : C.white,
          }),
          txt(empty ? ' ' : fit(missed ? '—' : pick!.name, 12), { fontSize: 15, color: C.muted, fontWeight: 500 }),
        );
      }),
      txt(hidden ? '???' : formatNumber(total), {
        width: totalW, justifyContent: 'center', fontFamily: DISPLAY, fontSize: 34, color: leader ? C.lime : C.white,
      }),
    );
  });

  const title = finished ? 'RESULTADO FINAL' : `RODADA ${Math.min(state.round + 1, SLOTS.length)} DE ${SLOTS.length}`;
  return box(
    {
      width: W, height: H, flexDirection: 'column', backgroundColor: C.night, color: C.white, fontFamily: BODY,
      backgroundImage: 'linear-gradient(180deg, #0A2114 0%, #06130C 100%)', padding: '40px 40px 30px 40px',
    },
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(title, finished ? C.lime : C.panel, finished ? C.ink : C.lime, 24)),
    box(
      { flexDirection: 'column', marginTop: 20, marginBottom: 16 },
      txt(upper(mode?.name ?? 'Escalação em Grupo'), { fontFamily: DISPLAY, fontSize: 64, lineHeight: 1.05 }),
      txt(
        hidden
          ? 'Às cegas: números revelados no fim'
          : `${mode?.tagline.split(' · ')[0] ?? ''} · ${mode?.direction === 'low' ? 'menor' : 'maior'} soma vence`,
        { fontSize: 28, color: hidden ? C.guest : C.muted, fontWeight: 500 },
      ),
    ),
    header,
    box({ flexDirection: 'column', gap: 6, flexGrow: 1 }, ...body),
    txt('1 jogador por pessoa em cada rodada · nome já usado não vale', { fontSize: 22, color: C.muted, fontWeight: 500, justifyContent: 'center', marginTop: 10 }),
  );
}

// ---------- Quadro do Top 10 ----------

export function top10Board(state: Top10Party, list: Top10List, final: boolean): ReactElement {
  const n = list.items.length;
  const rowH = Math.min(92, Math.floor(880 / n));
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(final ? 'RESULTADO FINAL' : `TOP ${n}`, final ? C.lime : C.panel, final ? C.ink : C.lime, 24)),
    txt(list.title, { fontFamily: DISPLAY, fontSize: list.title.length > 44 ? 50 : 60, lineHeight: 1.08, marginTop: 22, marginBottom: 20 }),
    box(
      { flexDirection: 'column', gap: 8, flexGrow: 1 },
      ...list.items.map((item, i) => {
        const hit = state.found[i];
        const shown = Boolean(hit) || final;
        return box(
          {
            alignItems: 'center', height: rowH, padding: '0 20px', borderRadius: 16, gap: 18,
            backgroundColor: hit ? 'rgba(200,255,62,0.10)' : C.panel,
            border: `2px solid ${hit ? colorOf(state, hit.jid) : C.panelLine}`,
          },
          txt(item.rank, {
            width: 56, height: 56, borderRadius: 28, flexShrink: 0, alignItems: 'center', justifyContent: 'center',
            fontFamily: DISPLAY, fontSize: 30, color: hit ? C.ink : C.muted,
            backgroundColor: hit ? C.lime : 'rgba(255,255,255,0.06)',
          }),
          txt(shown ? item.name : '? ? ?', {
            flexGrow: 1, fontFamily: DISPLAY, fontSize: 36, letterSpacing: shown ? 0.5 : 6,
            color: hit ? C.white : shown ? C.muted : 'rgba(255,255,255,0.35)',
          }),
          ...(shown && item.detail ? [txt(item.detail, { fontSize: 24, color: C.muted, fontWeight: 500 })] : []),
          ...(hit
            ? [txt(fit(firstName(hit.name), 12), {
                fontSize: 24, fontWeight: 700, color: C.ink, backgroundColor: colorOf(state, hit.jid), padding: '2px 12px', borderRadius: 10,
              })]
            : []),
        );
      }),
    ),
    txt(`Fonte: ${list.source}`, { fontSize: 20, color: C.muted, fontWeight: 500, marginTop: 14 }),
  );
}

// ---------- Que time é esse? ----------

export function lineupQuiz(state: QuizParty, lines: string[][]): ReactElement {
  // Ataque em cima, goleiro embaixo, como na TV.
  const rows = [...lines].reverse();
  const pitchH = 900;
  const rowH = Math.floor(pitchH / rows.length);
  const stripes = Array.from({ length: 8 }, (_, i) => {
    const color = i % 2 ? C.grassB : C.grassA;
    return `${color} ${i * 12.5}%, ${color} ${(i + 1) * 12.5}%`;
  }).join(', ');
  return stage(
    box(
      { justifyContent: 'space-between', alignItems: 'center' },
      brand(0.75),
      pill(state.totalRounds ? `RODADA ${state.round + 1} DE ${state.totalRounds}` : 'TREINO DO DIA', C.panel, C.lime, 24),
    ),
    txt('QUE TIME É ESSE?', { fontFamily: DISPLAY, fontSize: 84, lineHeight: 1.1, marginTop: 18, marginBottom: 18 }),
    box(
      {
        flexDirection: 'column', height: pitchH, borderRadius: 26, border: `4px solid ${C.line}`,
        backgroundImage: `linear-gradient(180deg, ${stripes})`,
      },
      ...rows.map((names) =>
        box(
          { height: rowH, alignItems: 'center', justifyContent: 'space-around', padding: '0 10px' },
          ...names.map((n) =>
            txt(fit(n, 16), {
              fontFamily: DISPLAY, fontSize: names.length >= 5 ? 30 : 36, color: C.white, letterSpacing: 0.5,
              backgroundColor: 'rgba(6,19,12,0.82)', padding: '6px 16px', borderRadius: 12,
            }),
          ),
        ),
      ),
    ),
    box(
      { justifyContent: 'space-between', alignItems: 'center', marginTop: 22 },
      txt('Mande time e ano · ex.: Brasil 94', { fontSize: 30, fontWeight: 700, color: C.lime }),
      txt(state.totalRounds ? '1 palpite por pessoa' : '6 tentativas', { fontSize: 26, color: C.muted, fontWeight: 500 }),
    ),
  );
}

// ---------- Placar dos quizzes ----------

export function partyScore(state: PartyState, title: string, final: boolean): ReactElement {
  const ranked = [...state.players].sort((a, b) => b.score - a.score || a.lastHitAt - b.lastHitAt);
  const top = Math.max(1, ranked[0]?.score ?? 1);
  const rowH = Math.min(84, Math.floor(860 / Math.max(ranked.length, 1)));
  // A bolinha da posição não pode passar da altura da linha (20 jogadores no Top 100).
  const dot = Math.min(48, rowH - 10);
  const cfg = PARTY_CONFIG[state.game];
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(upper(cfg.name), final ? C.lime : C.panel, final ? C.ink : C.lime, 24)),
    txt(upper(title), { fontFamily: DISPLAY, fontSize: 76, lineHeight: 1.08, marginTop: 22, marginBottom: 22 }),
    box(
      { flexDirection: 'column', gap: 8, flexGrow: 1 },
      ...ranked.map((p, i) => {
        const lead = i === 0 && p.score > 0;
        const pct = Math.round((p.score / top) * 100);
        // Sem overflow 'hidden' na linha: no satori ele vira uma máscara por
        // elemento e o PNG custava segundos. A barra arredonda os próprios cantos
        // (14 = raio da linha menos a borda).
        return box(
          {
            alignItems: 'center', height: rowH, padding: '0 20px', borderRadius: 16, gap: 18, position: 'relative',
            backgroundColor: C.panel, border: `2px solid ${lead ? C.lime : C.panelLine}`,
          },
          box({
            position: 'absolute', left: 0, top: 0, height: rowH - 4, width: `${pct}%`,
            borderTopLeftRadius: 14, borderBottomLeftRadius: 14, ...(pct >= 100 ? { borderTopRightRadius: 14, borderBottomRightRadius: 14 } : {}),
            backgroundColor: lead ? 'rgba(200,255,62,0.16)' : 'rgba(255,255,255,0.05)',
          }),
          txt(i + 1, {
            width: dot, height: dot, borderRadius: dot / 2, flexShrink: 0, alignItems: 'center', justifyContent: 'center',
            fontFamily: DISPLAY, fontSize: Math.min(26, dot - 12), color: lead ? C.ink : C.white, backgroundColor: lead ? C.lime : 'rgba(255,255,255,0.08)',
          }),
          box({ width: 14, height: 14, borderRadius: 7, backgroundColor: colorOf(state, p.jid), flexShrink: 0 }),
          txt(upper(fit(firstName(p.name), 16)), { flexGrow: 1, fontFamily: DISPLAY, fontSize: 34 }),
          txt(`${p.score}`, { fontFamily: DISPLAY, fontSize: 40, color: lead ? C.lime : C.white }),
          txt('pts', { fontSize: 22, color: C.muted, fontWeight: 700 }),
        );
      }),
    ),
    txt(state.game === 'cravada' ? 'Cravou: 100 · perto vale mais · fora da lista: 0' : '1 palpite por pessoa em cada rodada · palpite repetido não vale', { fontSize: 22, color: C.muted, fontWeight: 500, justifyContent: 'center', marginTop: 12 }),
  );
}

// ---------- Intruso ----------

const INTRUSO_LETTERS = ['A', 'B', 'C', 'D', 'E'];
const RED = '#F87171';

export function intrusoBoard(state: IntrusoParty, reason: string, reveal: boolean): ReactElement {
  // Intruso do Clube (rodada 26): o clube da rodada no topo, com as cores dele.
  const clubSet = state.sets?.find((x) => x.id === state.order[state.round]);
  const team = clubSet ? getTeam(clubSet.id.replace(/^clube:/, '')) : undefined;
  const rowH = reveal ? (clubSet ? 108 : 118) : 138;
  const header = clubSet
    ? [
        txt('QUEM NUNCA JOGOU LÁ?', { fontFamily: DISPLAY, fontSize: 70, lineHeight: 1.1, marginTop: 14 }),
        box(
          { alignItems: 'center', gap: 16, marginTop: 6, marginBottom: 16 },
          box({ width: 18, height: 56, borderRadius: 6, backgroundColor: team?.colors[0] ?? C.lime, border: `3px solid ${team?.colors[1] ?? C.ink}` }),
          txt(fit(clubSet.club ?? '', 24), { fontFamily: DISPLAY, fontSize: 46, color: C.lime }),
          txt(reveal ? '· quem palpitou em cada um' : '· 4 jogaram lá, 1 nunca', { fontSize: 26, color: C.muted, fontWeight: 500 }),
        ),
      ]
    : [
        txt('QUEM É O INTRUSO?', { fontFamily: DISPLAY, fontSize: 80, lineHeight: 1.1, marginTop: 18 }),
        txt(reveal ? 'Quem palpitou em cada um' : '4 têm algo em comum. Qual não pertence?', { fontSize: 30, color: C.muted, fontWeight: 500, marginBottom: 20 }),
      ];
  return stage(
    box(
      { justifyContent: 'space-between', alignItems: 'center' },
      brand(0.75),
      pill(reveal ? 'REVELAÇÃO' : `RODADA ${state.round + 1} DE ${state.totalRounds}`, reveal ? C.lime : C.panel, reveal ? C.ink : C.lime, 24),
    ),
    ...header,
    box(
      { flexDirection: 'column', gap: 12 },
      ...state.options.map((name, i) => {
        // Na rodada, os palpites ficam escondidos; na revelação, aparecem por opção.
        const votes = reveal ? state.marks.filter((m) => m.index === i) : [];
        const isIntruder = i === state.intruderIndex;
        let border = C.panelLine;
        let tag: ReactElement | null = null;
        if (reveal && isIntruder) {
          border = C.lime;
          tag = pill(clubSet ? 'NUNCA JOGOU' : 'INTRUSO', C.lime, C.ink, 22);
        } else if (reveal && votes.length) {
          border = RED;
          tag = pill('ERRADO', RED, C.ink, 22);
        }
        return box(
          {
            alignItems: 'center', height: rowH, padding: '0 24px', borderRadius: 18, gap: 20,
            backgroundColor: reveal && isIntruder ? 'rgba(200,255,62,0.12)' : C.panel, border: `3px solid ${border}`,
          },
          txt(INTRUSO_LETTERS[i], {
            width: 64, height: 64, borderRadius: 16, flexShrink: 0, alignItems: 'center', justifyContent: 'center',
            fontFamily: DISPLAY, fontSize: 36, color: C.ink, backgroundColor: C.lime,
          }),
          box(
            { flexGrow: 1, flexDirection: 'column' },
            txt(name, { fontFamily: DISPLAY, fontSize: 46, letterSpacing: 0.5, color: reveal && !isIntruder ? 'rgba(255,255,255,0.6)' : C.white }),
            ...(votes.length
              ? [txt(votes.map((v) => firstName(v.name)).join(', '), { fontSize: 22, fontWeight: 700, color: isIntruder ? C.lime : RED })]
              : []),
          ),
          ...(tag ? [tag] : []),
        );
      }),
    ),
    reveal
      ? box(
          {
            flexDirection: 'column', marginTop: 22, flexGrow: 1, backgroundColor: C.panel, borderRadius: 20,
            border: `2px solid ${C.panelLine}`, padding: '20px 26px',
          },
          txt(clubSet ? 'PROVA' : 'POR QUÊ', { fontSize: 22, fontWeight: 700, letterSpacing: 3, color: C.lime }),
          txt(reason, { fontSize: reason.length > 190 ? 26 : 30, fontWeight: 500, lineHeight: 1.25, marginTop: 8 }),
        )
      : box(
          { flexGrow: 1, alignItems: 'flex-end', justifyContent: 'space-between' },
          txt(clubSet ? 'Mande a letra de quem nunca jogou' : 'Mande a letra do intruso · 1 palpite por pessoa', { fontSize: 28, fontWeight: 700, color: C.lime }),
          txt(`${state.marks.length} palpite${state.marks.length === 1 ? '' : 's'}`, { fontSize: 28, color: C.muted, fontWeight: 700 }),
        ),
  );
}

// ---------- Melhor Time ----------

export function draftBoard(state: MelhorTimeParty): ReactElement {
  const [a, b] = state.players;
  const v = state.verdict;
  const finished = state.status === 'FINISHED';
  const rowH = 118;
  const status = finished ? 'RESULTADO' : state.phase === 'voting' ? 'VOTAÇÃO' : `RODADA ${state.round + 1} DE 6`;
  const cell = (jid: string | undefined, i: number, align: 'flex-start' | 'flex-end') => {
    const pick = jid ? state.picks[jid]?.[i] : null;
    const empty = !pick || pick.name === '—';
    return box(
      { flexDirection: 'column', alignItems: align, width: 380 },
      txt(pick ? fit(pick.name, 20) : '—', { fontFamily: DISPLAY, fontSize: 34, color: empty ? C.muted : C.white }),
      txt(pick && !empty ? pick.club : pick ? 'vaga vazia' : ' ', { fontSize: 20, color: C.muted, fontWeight: 500 }),
    );
  };
  const nameTag = (i: 0 | 1) => {
    const p = state.players[i];
    const won = finished && v && v.winner === i;
    return box(
      { flexDirection: 'column', alignItems: i === 0 ? 'flex-start' : 'flex-end', width: 380 },
      txt(`${i + 1} · ${upper(fit(firstName(p?.name ?? ''), 12))}`, { fontFamily: DISPLAY, fontSize: 44, color: won ? C.lime : colorOf(state, p?.jid ?? '') }),
      ...(won ? [txt('MELHOR TIME', { fontSize: 20, fontWeight: 700, letterSpacing: 2, color: C.lime })] : []),
    );
  };
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(status, finished ? C.lime : C.panel, finished ? C.ink : C.lime, 24)),
    txt('MELHOR TIME', { fontFamily: DISPLAY, fontSize: 80, lineHeight: 1.1, marginTop: 14 }),
    txt([melhorTimeTheme(state) && `Tema: ${melhorTimeTheme(state)}`, state.judge === 'ia' ? 'Quem decide: a IA' : 'Quem decide: quem não jogou'].filter(Boolean).join(' · '), { fontSize: 28, color: C.muted, fontWeight: 500, marginBottom: 18 }),
    box({ justifyContent: 'space-between', alignItems: 'flex-end', padding: '0 20px', marginBottom: 10 }, nameTag(0), nameTag(1)),
    box(
      { flexDirection: 'column', gap: 8 },
      ...SLOTS.map((slot, i) =>
        box(
          {
            height: rowH, alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', borderRadius: 16,
            backgroundColor: C.panel, border: `2px solid ${C.panelLine}`,
          },
          cell(a?.jid, i, 'flex-start'),
          txt(slot, {
            width: 92, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
            fontFamily: DISPLAY, fontSize: 26, color: C.ink, backgroundColor: C.lime,
          }),
          cell(b?.jid, i, 'flex-end'),
        ),
      ),
    ),
    finished && v
      ? box(
          { flexDirection: 'column', marginTop: 16, flexGrow: 1, backgroundColor: C.panel, borderRadius: 18, border: `2px solid ${C.lime}`, padding: '16px 22px' },
          txt(v.winner === 'draw' ? 'EMPATE' : `VENCEU: ${upper(state.players[v.winner].name)}`, { fontFamily: DISPLAY, fontSize: 34, color: C.lime }),
          txt(v.reason, { fontSize: 26, fontWeight: 500, lineHeight: 1.2, marginTop: 6 }),
        )
      : box(
          { flexGrow: 1, alignItems: 'flex-end', justifyContent: 'center' },
          txt(
            state.phase === 'voting'
              ? 'Quem não jogou: mande 1 ou 2'
              : state.rivals
                ? `Clássico: ${rivalsLabel(state.rivals)}`
                : `${state.source === 'selecoes' ? 'Seleção' : 'Clube'} da rodada: ${getTeam(state.clubs[state.round])?.name ?? ''}`,
            { fontSize: 32, fontWeight: 700, color: C.lime },
          ),
        ),
  );
}
