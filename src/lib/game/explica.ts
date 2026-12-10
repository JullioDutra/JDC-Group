import { PARTY_CONFIG } from '../party/common';
import { DEFAULT_LINEUP, FATIGUE_CAP, FATIGUE_FROM, PRANCHETA_PLAYERS, duel, showLineup } from '../party/prancheta';
import type { Store } from '../store/types';
import type { ExplainSpec, IncomingMessage, Lineup, Outgoing } from './types';

/**
 * "Me explique, Sexta" (plano 54): a Sexta-Feira explica um jogo com uma
 * imagem (passos, um confronto de exemplo e as regras de ouro) e um texto
 * completo logo depois. Por enquanto, só a Prancheta.
 *
 * Vale para qualquer pessoa, no grupo e no privado do bot. No grupo, uma
 * explicação a cada 2 minutos; antes disso, o bot só reage com 👆.
 */

export type ExplainGame = 'prancheta';

/** Palavras que podem aparecer no pedido; qualquer outra palavra = é conversa, não pedido. */
const WORDS = new Set([
  'me', 'nos', 'mim', 'pra', 'para', 'pro', 'a', 'o', 'da', 'do', 'de', 'das', 'dos', 'ai', 'ae', 'ein', 'hein',
  'explica', 'explique', 'explicar', 'explicai', 'explicaa', 'explicacao', 'expliquei',
  'sexta', 'feira', 'prancheta', 'jogo', 'regras', 'regra', 'sobre', 'esse', 'essa', 'este', 'esta',
  'como', 'funciona', 'joga', 'jogar', 'se', 'que', 'e', 'por', 'favor', 'pf', 'pfv', 'pfvr', 'pls', 'gente', 'galera',
]);

/**
 * "me explique sexta", "sexta me explica a prancheta", "como funciona a prancheta"...
 * Precisa pedir explicação (explica/explique ou "como funciona/joga") e citar
 * a Sexta ou a Prancheta. `called`: o bot foi marcado (vale como citar a Sexta).
 * null = não é pedido.
 */
export function parseExplain(norm: string, called = false): { game: ExplainGame | null } | null {
  const words = norm.split(' ').filter(Boolean);
  if (!words.length || words.length > 9 || !words.every((w) => WORDS.has(w))) return null;
  const prancheta = words.includes('prancheta');
  const asks =
    words.some((w) => /^expli[cq]/.test(w)) ||
    (words.includes('como') && ['funciona', 'joga', 'jogar'].some((w) => words.includes(w))) ||
    // "o que é a prancheta"
    (prancheta && words.includes('que') && words.includes('e'));
  if (!asks) return null;
  if (!prancheta && !words.includes('sexta') && !called) return null;
  return { game: prancheta ? 'prancheta' : null };
}

// ---------------------------------------------------------------- Prancheta

const cfg = PARTY_CONFIG.prancheta;
const ROUNDS = cfg.rounds ?? 5;
const LANE_NAMES = ['esquerda', 'centro', 'direita'];

/** O confronto de exemplo: Ana 4-3-3 x Bia 2-6-2 (2 x 1 para a Ana). */
const EX_A: Lineup = [4, 3, 3];
const EX_B: Lineup = [2, 6, 2];
/** Ciclo do "ninguém é imbatível": cada uma vence a seguinte. */
export const EXPLAIN_CYCLE: Lineup[] = [
  [4, 3, 3],
  [1, 8, 1],
  [0, 5, 5],
];

function exampleResult(): { a: number; b: number } {
  const [a, b] = duel(EX_A, EX_B);
  return { a, b };
}

const cycleText = () => {
  const [first, ...rest] = EXPLAIN_CYCLE.map(showLineup);
  return `${first} vence ${rest.join(', que vence ')}, que vence ${first}`;
};

export function pranchetaExplainSpec(): ExplainSpec {
  const r = exampleResult();
  const winner = r.a > r.b ? 'ANA VENCE' : r.b > r.a ? 'BIA VENCE' : 'EMPATE';
  return {
    pose: 'atencao',
    tag: 'Sexta explica',
    title: 'Prancheta',
    text: 'Senta que lá vem tática. Pelos meus cálculos, em 1 minuto você entende.',
    steps: [
      { head: 'Seu time', line: `Você é técnico de ${PRANCHETA_PLAYERS} jogadores. São ${ROUNDS} rodadas, de ${cfg.minPlayers} a ${cfg.maxPlayers} técnicos.` },
      { head: 'Escale no privado', line: `Mande ao bot 3 números que somam ${PRANCHETA_PLAYERS}: esquerda, centro e direita. Ex.: 4 3 3.` },
      { head: 'Todos contra todos', line: 'Em cada faixa, quem tem mais jogadores faz 1 gol. Empate na faixa: sem gol.' },
      { head: 'Pontos', line: 'Vitória 3 e empate 1 em cada confronto. Desempate: saldo, depois gols.' },
    ],
    example: {
      title: 'Exemplo de confronto',
      a: { name: 'Ana', tag: showLineup(EX_A) },
      b: { name: 'Bia', tag: showLineup(EX_B) },
      rows: LANE_NAMES.map((label, i) => ({ label, a: EX_A[i], b: EX_B[i] })),
      result: `${winner} ${Math.max(r.a, r.b)} x ${Math.min(r.a, r.b)}`,
    },
    tips: [
      { head: 'Cansaço', line: `${FATIGUE_FROM} ou mais numa faixa: na rodada seguinte, no máximo ${FATIGUE_CAP} nela.` },
      { head: 'Decisão', line: `A ${ROUNDS}ª e última rodada vale pontos em dobro.` },
      { head: 'Não mandou?', line: `O bot repete a sua anterior. Na 1ª rodada, ${showLineup(DEFAULT_LINEUP)}.` },
      { head: 'Revelação', line: 'Depois do apito, todo mundo vê a escalação de todo mundo.' },
    ],
    footer: `Não existe escalação imbatível: ${cycleText()}.`,
  };
}

export function pranchetaExplainText(): string {
  const r = exampleResult();
  const goal = (i: number) => (EX_A[i] > EX_B[i] ? 'gol da Ana' : EX_B[i] > EX_A[i] ? 'gol da Bia' : 'empate, sem gol');
  const verdict = r.a > r.b ? `Ana vence por ${r.a} x ${r.b}.` : r.b > r.a ? `Bia vence por ${r.b} x ${r.a}.` : `Empate em ${r.a} x ${r.b}.`;
  return [
    '🧠 *A Sexta explica: Prancheta*',
    '',
    '*O jogo*',
    `Cada um é técnico de um time de ${PRANCHETA_PLAYERS} jogadores. São ${ROUNDS} rodadas, de ${cfg.minPlayers} a ${cfg.maxPlayers} técnicos, e vence quem somar mais pontos.`,
    '',
    '*1. A escalação (no privado do bot)*',
    `A cada rodada, divida seus ${PRANCHETA_PLAYERS} jogadores em três faixas: esquerda, centro e direita. Mande os 3 números, somando ${PRANCHETA_PLAYERS}:`,
    '• *4 3 3* (também vale *4-3-3* ou *433*)',
    '• *2 6 2* · *0 5 5* · *5 0 5*',
    `Dá para trocar mandando outra até o apito (${cfg.seconds} s). *repetir* repete a da rodada passada.`,
    'É no privado porque no grupo todo mundo veria a sua escalação.',
    '',
    '*2. O confronto*',
    'Todo mundo joga contra todo mundo. Em cada faixa, quem tem mais jogadores faz 1 gol; empate na faixa não tem gol.',
    `Exemplo: Ana ${showLineup(EX_A)} x Bia ${showLineup(EX_B)}`,
    ...LANE_NAMES.map((lane, i) => `• ${lane[0].toUpperCase()}${lane.slice(1)}: ${EX_A[i]} x ${EX_B[i]}, ${goal(i)}`),
    verdict,
    '',
    '*3. Os pontos*',
    'Vitória 3, empate 1 e derrota 0 em cada confronto; os pontos da rodada somam todos os seus jogos. Na tabela, desempata o saldo de gols e depois os gols marcados.',
    '',
    '*4. O cansaço*',
    `Pôs ${FATIGUE_FROM} ou mais numa faixa? Na rodada seguinte, ela aceita no máximo ${FATIGUE_CAP}. Concentrar tudo funciona uma vez, não sempre.`,
    '',
    '*5. A decisão*',
    `A ${ROUNDS}ª rodada vale pontos em dobro. Dá para virar no fim.`,
    '',
    '*6. Não mandou?*',
    `O bot repete a sua escalação anterior, ajustada ao cansaço. Na 1ª rodada, vai de ${showLineup(DEFAULT_LINEUP)}.`,
    '',
    '*7. A revelação*',
    'Depois do apito, o bot mostra a escalação de todos e o resultado. É aí que você lê o grupo para a rodada seguinte.',
    '',
    '💡 *Dicas da Sexta*',
    '• Ganhar a faixa por 1 ou por 5 dá o mesmo gol: jogador sobrando numa faixa é desperdício.',
    `• Não existe escalação imbatível: ${cycleText()}.`,
    '• Quem repete a escalação fica fácil de ler.',
    '',
    'No ranking do grupo, o 1º da Prancheta vence e os outros perdem (empate na ponta é empate).',
    'Para jogar: *abrir prancheta*.',
  ].join('\n');
}

/** Imagem da Sexta e, logo depois, o texto completo. */
export function pranchetaExplain(): Outgoing[] {
  return [
    { type: 'image', image: { kind: 'sextaExplica', explain: pranchetaExplainSpec() }, caption: '🧠 A Sexta explica a *Prancheta*. O passo a passo completo vem logo abaixo.' },
    { type: 'text', text: pranchetaExplainText() },
  ];
}

// ---------------------------------------------------------------- resposta

/** No grupo, uma explicação a cada 2 minutos. */
export const EXPLAIN_COOLDOWN_MS = 120_000;
const cooldownKey = (groupJid: string) => `sexta-explica:${groupJid}`;

export interface ExplainContext {
  store: Store;
  nowMs: number;
  /** Jogo da partida aberta no grupo (null = nenhuma). */
  openGame: string | null;
  /** Grupo só de Impostor. */
  onlyImpostor?: boolean;
}

export async function explainReply(msg: IncomingMessage, ask: { game: ExplainGame | null }, ctx: ExplainContext): Promise<Outgoing[]> {
  const say = (t: string): Outgoing => ({ type: 'text', text: t });
  if (ctx.onlyImpostor) return [say('Neste grupo só o *Impostor* está ativo. As regras dele: *regras*.')];
  // Sem dizer o jogo, com outra partida aberta: por enquanto, ela só explica a Prancheta.
  if (!ask.game && ctx.openGame && ctx.openGame !== 'prancheta') {
    return [say('Por enquanto eu só sei explicar a *Prancheta* (mande *me explique sexta prancheta*). As regras desta partida: *regras*.')];
  }
  if (!msg.private) {
    const last = (await ctx.store.getImportState(cooldownKey(msg.groupJid)).catch(() => null)) as { at?: number } | null;
    if (last?.at && ctx.nowMs - last.at < EXPLAIN_COOLDOWN_MS) {
      return [{ type: 'react', messageId: msg.id, senderJid: msg.senderJid, emoji: '👆', participant: msg.keyParticipant ?? msg.senderJid }];
    }
    await ctx.store.setImportState(cooldownKey(msg.groupJid), { at: ctx.nowMs }).catch(() => undefined);
  }
  return pranchetaExplain();
}
