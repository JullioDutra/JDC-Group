import { firstName, normalize } from '../game/text';
import type { CorpoMoleParty, CorpoMolePlay, IncomingMessage, Outgoing, PartyPlayer, PenaltyCorner } from '../game/types';
import { PARTY_CONFIG, PartyDeps, Save, award, freshFirst, pauseBeforeNext, pendingResults, react, schedule, shuffle, text, warnOnce } from './common';
import { CM_LINES, LineKind, PLAY_NAMES, RIVALS_CM, RivalStyle, getRivalCm } from './content/corpomole';

/**
 * Corpo Mole (planos 57 e 65): o primeiro jogo em que o grupo inteiro joga do
 * mesmo lado, uma final contra um adversário inventado, com 1 ou 2 sabotadores
 * no meio. O capitão da vez escala, os escalados escolhem no privado, e a sorte
 * dá o álibi. O bot nunca diz quantos amarelaram: isso só aparece no replay.
 */
export const CM_CALL_SECONDS = PARTY_CONFIG.corpomole.seconds;
export const CM_CHOICE_SECONDS = 25;
export const CM_VAR_SECONDS = 90;
export const CM_FINAL_VAR_SECONDS = 60;
export const CM_TWO_MOLES = 7;
/** Votos mínimos para o VAR do intervalo expulsar alguém. */
export const CM_MIN_VOTES = 3;

/**
 * Chance de gol por número de sabotadores na partida (1 ou 2; com dois, cada um
 * pesa menos) e de escalados que amarelaram no lance (0, 1, 2). Os números
 * saíram da simulação (tests/corpomole.test.ts): jogando limpo o time ganha
 * perto de 8 em 10; com sabotador, fica perto do meio a meio.
 */
export const CM_ODDS = {
  attack: { 1: [0.68, 0.24, 0.24], 2: [0.68, 0.36, 0.14] },
  concede: { 1: [0.22, 0.6, 0.6], 2: [0.22, 0.46, 0.72] },
  /** Sabotador expulso no intervalo: o time joga com moral. */
  morale: 0.1,
};
/** Chance de a narração culpar quem amarelou (o resto cai em qualquer escalado). */
export const CM_BLAME = 0.4;

export const CM_POINTS = { win: 3, mole: 6, finalHit: 2, hidden: 3, halfHit: 1, innocentOut: 2 };

export const CORPO_MOLE_RULES = [
  'O grupo inteiro é um time na final contra um adversário do bot. Em segredo, 1 de vocês (2 com 7 ou mais) *pegou a mala* e quer perder sem ser descoberto. O papel chega no *privado do bot*.',
  `São 6 lances. A cada lance, o capitão da vez escala pelo número da camisa: *escalo 2 5 7* (${CM_CALL_SECONDS}s).`,
  `Quem foi escalado manda no *privado do bot*: *capricha* ou *amarela* (${CM_CHOICE_SECONDS}s). Quem não responde, capricha. Depois a sorte decide, pesada pelas escolhas.`,
  'A narração culpa alguém quando dá errado. Pode ser um inocente: é o álibi de quem amarelou.',
  `No intervalo, o VAR conta em quantos lances teve corpo mole e o grupo vota: *var 5* expulsa a camisa 5 (maioria, com ${CM_MIN_VOTES} votos ou mais); *segue o jogo* não expulsa ninguém.`,
  'Empatou? Pênaltis. No fim, todo mundo vota em quem era o corpo mole e sai o replay com a verdade.',
  `Pontos: time campeão +${CM_POINTS.win} para cada um; corpo mole +${CM_POINTS.mole} se o time perder e +${CM_POINTS.hidden} se menos da metade descobrir; acertar o VAR final +${CM_POINTS.finalHit}.`,
  'Mostrar print do privado ou contar o seu papel é trapaça.',
];

export function newCorpoMole(): Pick<CorpoMoleParty, 'game' | 'phase' | 'round' | 'totalRounds' | 'shirts' | 'moles' | 'rival' | 'order' | 'plays' | 'goals' | 'expelled' | 'halfVotes' | 'finalVotes' | 'won'> {
  return { game: 'corpomole', phase: 'escala', round: -1, totalRounds: PARTY_CONFIG.corpomole.rounds!, shirts: {}, moles: [], rival: '', order: [], plays: [], goals: [0, 0], expelled: null, halfVotes: {}, finalVotes: {}, won: null };
}

export const cmName = (state: CorpoMoleParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
const tag = (state: CorpoMoleParty, jid: string) => `${state.shirts[jid]} ${cmName(state, jid)}`;
const isMole = (state: CorpoMoleParty, jid: string) => state.moles.includes(jid);
/** Quem ainda pode entrar em campo. */
export const onField = (state: CorpoMoleParty) => state.players.filter((p) => p.missed < 99 && p.jid !== state.expelled).map((p) => p.jid);
/** Escalados por lance: 2 quando sobram até 4 em campo; 3 nos outros casos. */
export const pickSize = (state: CorpoMoleParty) => (onField(state).length <= 4 ? 2 : 3);
const byShirt = (state: CorpoMoleParty, n: number) => Object.keys(state.shirts).find((j) => state.shirts[j] === n);
const play = (state: CorpoMoleParty): CorpoMolePlay | undefined => state.plays[state.round];
const scoreText = (state: CorpoMoleParty) => `Nós *${state.goals[0]} x ${state.goals[1]}* ${getRivalCm(state.rival).name}`;

/** Lances da partida: adversário ofensivo pressiona mais; retrancado dá mais ataque (e segura mais). */
const KINDS: Record<RivalStyle, Array<'ataque' | 'defesa'>> = {
  normal: ['ataque', 'ataque', 'ataque', 'defesa', 'defesa', 'defesa'],
  ataque: ['ataque', 'ataque', 'defesa', 'defesa', 'defesa', 'defesa'],
  defesa: ['ataque', 'ataque', 'ataque', 'ataque', 'defesa', 'defesa'],
};
const STYLE_EDGE: Record<RivalStyle, { attack: number; concede: number }> = {
  normal: { attack: 0, concede: 0 },
  ataque: { attack: 0.12, concede: -0.05 },
  defesa: { attack: -0.1, concede: 0.02 },
};

const clamp = (n: number) => Math.min(0.95, Math.max(0.03, n));

/** Chance de sair o gol do lance (nosso no ataque; deles na defesa). */
export function goalChance(kind: 'ataque' | 'defesa', soft: number, style: RivalStyle, morale: boolean, moles: 1 | 2 = 1): number {
  const i = Math.min(2, soft);
  return kind === 'ataque' ? clamp(CM_ODDS.attack[moles][i] + STYLE_EDGE[style].attack + (morale ? CM_ODDS.morale : 0)) : clamp(CM_ODDS.concede[moles][i] + STYLE_EDGE[style].concede);
}

const line = (kind: LineKind, deps: { rng: () => number }, vars: { n: string; r: string }) => {
  const pool = CM_LINES[kind];
  return pool[Math.floor(deps.rng() * pool.length)].replaceAll('{n}', vars.n).replaceAll('{r}', vars.r);
};

export function startCorpoMole(state: CorpoMoleParty, deps: PartyDeps): Outgoing[] {
  const ids = state.players.map((p) => p.jid);
  state.status = 'PLAYING';
  state.shirts = Object.fromEntries(ids.map((jid, i) => [jid, i + 1]));
  state.moles = shuffle(ids, deps.rng).slice(0, ids.length >= CM_TWO_MOLES ? 2 : 1);
  state.order = shuffle(ids, deps.rng);
  state.rival = freshFirst(RIVALS_CM.map((r) => r.id), deps.rng, deps.seen)[0];
  const rival = getRivalCm(state.rival);
  const kinds = shuffle(KINDS[rival.style], deps.rng);
  const names = { ataque: shuffle([...PLAY_NAMES.ataque], deps.rng), defesa: shuffle([...PLAY_NAMES.defesa], deps.rng) };
  const minutes = [4, 19, 34, 49, 64, 82].map((m) => m + Math.floor(deps.rng() * 9));
  state.plays = kinds.map((kind, i) => ({ minute: minutes[i], kind, name: names[kind][i], captain: '', picked: [], choices: {}, goal: null }));
  state.round = -1;
  const roster = ids.map((j) => `*${state.shirts[j]}* ${cmName(state, j)}`).join(' · ');
  return [
    text(
      `🏆 *CORPO MOLE* · a grande final!\nNós x *${rival.name}*. ${rival.line}\n\n👕 ${roster}\n\n` +
        `🧳 ${state.moles.length === 1 ? '*Alguém aqui pegou a mala*' : '*Dois aqui pegaram a mala*'} e quer perder sem ser descoberto. O seu papel está no *privado do bot*.`,
    ),
    ...ids.map((jid): Outgoing => ({ type: 'dm', to: jid, name: cmName(state, jid), text: corpoMoleCard(state, jid)! })),
    ...openPlay(state, deps),
  ];
}

/** O papel (e o que falta fazer agora), no privado. */
export function corpoMoleCard(state: CorpoMoleParty, jid: string): string | null {
  if (state.status !== 'PLAYING' || !(jid in state.shirts)) return null;
  const mates = state.moles.filter((m) => m !== jid);
  const role = isMole(state, jid)
    ? `🧳 *Você pegou a mala.* Faça o time perder sem ninguém desconfiar.${mates.length ? ` Seu cúmplice é a camisa *${tag(state, mates[0])}*.` : ''}`
    : '👕 *Você é do time.* Jogue limpo e descubra quem está fazendo corpo mole.';
  return `*Corpo Mole* · camisa ${state.shirts[jid]}\n${role}${choiceAsk(state, jid)}`;
}

function choiceAsk(state: CorpoMoleParty, jid: string): string {
  const p = play(state);
  if (state.phase === 'decide' && p?.picked.includes(jid)) {
    return p.choices[jid] ? `\n\nNeste lance: *${p.choices[jid]}*.` : `\n\n⚽ Você está no lance: *${p.name}*. Mande *capricha* ou *amarela*. ${CM_CHOICE_SECONDS}s.`;
  }
  if (state.phase === 'pencobra') {
    if (state.keeper === jid && !state.corners?.[jid]) return `\n\n🧤 Você é o goleiro! Mande o canto: *esquerda*, *meio* ou *direita*.${isMole(state, jid) ? ' Ou *frango*, para deixar entrar.' : ''} ${CM_CHOICE_SECONDS}s.`;
    if (state.kickers?.includes(jid) && !state.corners?.[jid]) return `\n\n🎯 Você bate um pênalti! Mande o canto: *esquerda*, *meio* ou *direita*.${isMole(state, jid) ? ' Ou *isolar*, para mandar longe.' : ''} ${CM_CHOICE_SECONDS}s.`;
  }
  return '';
}

function captainFor(state: CorpoMoleParty, turn: number): string {
  const able = state.order.filter((j) => onField(state).includes(j));
  return able[turn % able.length];
}

export function openPlay(state: CorpoMoleParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.phase = 'escala';
  state.warned = [];
  const p = play(state)!;
  p.captain = captainFor(state, state.round);
  const n = pickSize(state);
  const example = onField(state).slice(0, n).map((j) => state.shirts[j]).join(' ');
  const out = state.expelled ? ` (camisa ${state.shirts[state.expelled]} expulsa)` : '';
  return [
    text(
      `${p.kind === 'ataque' ? '⚔️' : '🛡️'} *${p.minute}' · ${p.name}*\n${scoreText(state)}\n` +
        `Capitão: *${tag(state, p.captain)}*. Escale ${n} camisas de 1 a ${state.players.length}${out}: *escalo ${example}*. ${CM_CALL_SECONDS}s.`,
    ),
    schedule(state, CM_CALL_SECONDS, deps.now.getTime(), 'cm'),
  ];
}

/** Números da mensagem do capitão: "escalo 2 5 7", "2, 5 e 7". */
export function parseShirts(norm: string): number[] | null {
  const m = norm.match(/^(?:eu )?(?:(?:escalo|escalar|escala|vai|vao|coloca|boto) )?((?:\d{1,2}(?: e | )?)+)$/);
  return m ? [...new Set((m[1].match(/\d{1,2}/g) ?? []).map(Number))] : null;
}

function callUp(state: CorpoMoleParty, picked: string[], deps: PartyDeps, lead: string): Outgoing[] {
  const p = play(state)!;
  p.picked = picked;
  state.phase = 'decide';
  state.warned = [];
  return [
    text(`${lead} *${picked.map((j) => tag(state, j)).join(', ')}*.\nEscalados, vejam o *privado do bot*: *capricha* ou *amarela*? ${CM_CHOICE_SECONDS}s.`),
    ...picked.map((jid): Outgoing => ({ type: 'dm', to: jid, name: cmName(state, jid), text: `⚽ *${p.minute}' · ${p.name}*\nVocê está no lance! Mande *capricha* ou *amarela*. ${CM_CHOICE_SECONDS}s. (Sem resposta, você capricha.)` })),
    schedule(state, CM_CHOICE_SECONDS, deps.now.getTime(), 'cm'),
  ];
}

export async function corpoMoleAnswer(state: CorpoMoleParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> {
  const norm = normalize(msg.text);
  if (/^(minha )?(carta|camisa|papel)$/.test(norm)) {
    return save([react(msg, '📩'), { type: 'dm', to: player.jid, name: player.name, text: corpoMoleCard(state, player.jid)! }]);
  }
  if (/^(capricha|amarela)$/.test(norm)) {
    return warnOnce(state, player.jid, `🤐 *${firstName(player.name)}*, isso é no *privado do bot*!`, save);
  }
  if (state.phase === 'escala' || state.phase === 'penescala') {
    const numbers = parseShirts(norm.replace(/\s*(goleiro|no gol|gol)\s*(\d{1,2})$/, ''));
    const captain = state.phase === 'escala' ? play(state)!.captain : captainFor(state, state.round);
    if (!numbers) return [];
    if (player.jid !== captain) return warnOnce(state, player.jid, `A braçadeira agora é de *${tag(state, captain)}*.`, save);
    return state.phase === 'escala' ? pickForPlay(state, player, numbers, deps, save) : pickForPenalties(state, player, norm, numbers, deps, save);
  }
  if (state.phase === 'var' || state.phase === 'final') return varVote(state, player, norm, msg, deps, save);
  return [];
}

async function pickForPlay(state: CorpoMoleParty, player: PartyPlayer, numbers: number[], deps: PartyDeps, save: Save): Promise<Outgoing[]> {
  const n = pickSize(state);
  const picked = numbers.map((x) => byShirt(state, x)).filter((j): j is string => Boolean(j) && onField(state).includes(j!));
  if (picked.length !== n || numbers.length !== n) {
    return [text(`*${firstName(player.name)}*, são *${n} camisas* diferentes, de quem está em campo: ${onField(state).map((j) => state.shirts[j]).join(', ')}.`)];
  }
  player.missed = 0;
  return save(callUp(state, picked, deps, `📋 *${firstName(player.name)}* escalou`));
}

const CHOICE: Record<string, 'capricha' | 'amarela'> = { capricha: 'capricha', capricho: 'capricha', caprichar: 'capricha', c: 'capricha', amarela: 'amarela', amarelo: 'amarela', amarelar: 'amarela', a: 'amarela' };
const CORNER: Record<string, PenaltyCorner> = { esquerda: 'esquerda', esquerdo: 'esquerda', e: 'esquerda', meio: 'meio', m: 'meio', direita: 'direita', direito: 'direita', d: 'direita', isolar: 'isolar', isola: 'isolar', frango: 'frango', 'aceitar o frango': 'frango' };

/** Mensagem no privado de quem joga. `all`: todos já mandaram, o grupo avança. */
export function corpoMolePrivate(state: CorpoMoleParty, jid: string, raw: string): { reply: string; changed: boolean; all: boolean } {
  const same = { reply: corpoMoleCard(state, jid) ?? 'Você não está nesta partida.', changed: false, all: false };
  if (state.intermission || state.status !== 'PLAYING') return same;
  const norm = normalize(raw);
  const p = play(state);
  if (state.phase === 'decide' && p?.picked.includes(jid)) {
    const choice = CHOICE[norm];
    if (!choice || p.choices[jid]) return same;
    // Quem é do time pode clicar errado: amarelar sem mala não existe.
    if (choice === 'amarela' && !isMole(state, jid)) return { ...same, reply: 'Você é do time: aqui só vale *capricha*. (Fique com cara de paisagem, os outros não sabem.)' };
    p.choices[jid] = choice;
    return { reply: choice === 'amarela' ? '🧳 Feito. Agora faça cara de quem tentou.' : '👊 É isso! Agora é torcer.', changed: true, all: p.picked.every((j) => p.choices[j]) };
  }
  if (state.phase === 'pencobra' && (state.kickers?.includes(jid) || state.keeper === jid)) {
    const corner = CORNER[norm];
    const corners = (state.corners ??= {});
    if (!corner || corners[jid]) return same;
    if (corner === 'isolar' && !(state.kickers?.includes(jid) && isMole(state, jid))) return same;
    if (corner === 'frango' && !(state.keeper === jid && isMole(state, jid))) return same;
    corners[jid] = corner;
    return { reply: `✅ Anotado: *${corner}*.`, changed: true, all: [...new Set([...state.kickers!, state.keeper!])].every((j) => corners[j]) };
  }
  return same;
}

/** O lance acontece: a sorte, pesada por quem amarelou, e a narração. */
export function resolvePlay(state: CorpoMoleParty, deps: Pick<PartyDeps, 'rng'>): string {
  const p = play(state)!;
  const rival = getRivalCm(state.rival);
  const soft = p.picked.filter((j) => p.choices[j] === 'amarela');
  const morale = Boolean(state.expelled && isMole(state, state.expelled));
  p.goal = deps.rng() < goalChance(p.kind, soft.length, rival.style, morale, state.moles.length > 1 ? 2 : 1);
  const bad = p.kind === 'ataque' ? !p.goal : p.goal;
  const anyone = () => p.picked[Math.floor(deps.rng() * p.picked.length)];
  const hero = bad && soft.length && deps.rng() < CM_BLAME ? soft[Math.floor(deps.rng() * soft.length)] : anyone();
  if (p.goal) state.goals[p.kind === 'ataque' ? 0 : 1] += 1;
  const kind: LineKind = p.kind === 'ataque' ? (p.goal ? 'golNosso' : 'golPerdido') : p.goal ? 'golSofrido' : 'defesa';
  return line(kind, deps, { n: cmName(state, hero), r: rival.name });
}

/** Prazo da etapa (ou "pular" do anfitrião). */
export function corpoMoleTimeout(state: CorpoMoleParty, deps: PartyDeps): Outgoing[] {
  switch (state.phase) {
    case 'escala': {
      const picked = shuffle(onField(state), deps.rng).slice(0, pickSize(state));
      return callUp(state, picked, deps, `⏱️ *${cmName(state, play(state)!.captain)}* demorou, e o auxiliar escalou`);
    }
    case 'decide':
      return afterPlay(state, deps, resolvePlay(state, deps));
    case 'var':
      return closeHalfVar(state, deps);
    case 'penescala':
      return openKicks(state, deps, '⏱️ O capitão demorou, e o auxiliar escolheu.');
    case 'pencobra':
      return shootout(state, deps);
    default:
      return finishCorpoMole(state, '');
  }
}

function afterPlay(state: CorpoMoleParty, deps: PartyDeps, narration: string): Outgoing[] {
  const told = text(`🎙️ ${narration}\n${scoreText(state)}`);
  if (state.round === 2) return [told, ...openHalfVar(state, deps)];
  if (state.round < state.totalRounds - 1) return [told, ...pauseBeforeNext(state, deps)];
  if (state.goals[0] === state.goals[1]) return [told, ...openPenalties(state, deps)];
  state.won = state.goals[0] > state.goals[1];
  return [told, ...openFinalVar(state, deps)];
}

const softPlays = (state: CorpoMoleParty, from: number, to: number) => state.plays.slice(from, to).filter((p) => Object.values(p.choices).includes('amarela')).length;

function openHalfVar(state: CorpoMoleParty, deps: PartyDeps): Outgoing[] {
  state.phase = 'var';
  state.warned = [];
  const n = softPlays(state, 0, 3);
  return [
    {
      type: 'image',
      image: { kind: 'corpomole', view: 'var', state: publicCopy(state), note: `Teve corpo mole em ${n} dos 3 lances` },
      caption:
        `⏸️ *INTERVALO* · ${scoreText(state)}\n\n📺 *O VAR analisou:* teve corpo mole em *${n} dos 3 lances*${n ? '' : '. Ou alguém está esperando a hora certa'}.\n\n` +
        `Discutam e votem aqui: *var 5* expulsa a camisa 5; *segue o jogo* não expulsa ninguém. Expulsão só com a maioria (e ${CM_MIN_VOTES} votos ou mais). ${CM_VAR_SECONDS}s.`,
    },
    schedule(state, CM_VAR_SECONDS, deps.now.getTime(), 'cm'),
  ];
}

function varVote(state: CorpoMoleParty, player: PartyPlayer, norm: string, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  const half = state.phase === 'var';
  const votes = half ? state.halfVotes : state.finalVotes;
  const skip = half && /^segue( o)?( jogo)?$/.test(norm);
  const n = norm.match(/^(?:var|voto|camisa)(?: na| no)?(?: camisa)? (\d{1,2})$/)?.[1];
  if (!skip && !n) return [];
  const target = skip ? 'segue' : byShirt(state, Number(n));
  if (!target) return [text(`Não tem camisa ${n} no nosso time.`)];
  if (target === player.jid) return warnOnce(state, player.jid, `*${firstName(player.name)}*, não dá para votar em si.`, save);
  votes[player.jid] = target; // pode mudar de ideia até o fim
  player.missed = 0;
  const all = state.players.filter((p) => p.missed < 99).every((p) => votes[p.jid]);
  if (!all) return save([react(msg, '🗳️')]);
  return save([react(msg, '🗳️'), ...(half ? closeHalfVar(state, deps) : finishCorpoMole(state, ''))]);
}

function tally(votes: Record<string, string>): { target: string; n: number; total: number } | null {
  const count: Record<string, number> = {};
  for (const v of Object.values(votes)) count[v] = (count[v] ?? 0) + 1;
  const [best] = Object.entries(count).sort((a, b) => b[1] - a[1]);
  return best ? { target: best[0], n: best[1], total: Object.keys(votes).length } : null;
}

function closeHalfVar(state: CorpoMoleParty, deps: PartyDeps): Outgoing[] {
  const top = tally(state.halfVotes);
  const out = top && top.target !== 'segue' && top.total >= CM_MIN_VOTES && top.n * 2 > top.total ? top.target : null;
  const list = Object.entries(state.halfVotes).map(([who, v]) => `${cmName(state, who)} → ${v === 'segue' ? 'segue' : tag(state, v)}`).join('\n');
  const head = list ? `🗳️ *Votos do VAR*\n${list}\n\n` : '🗳️ Ninguém votou no VAR.\n\n';
  if (!out) return [text(`${head}▶️ *Segue o jogo!* Ninguém foi expulso.`), ...pauseBeforeNext(state, deps)];
  state.expelled = out;
  const mole = isMole(state, out);
  return [
    text(
      `${head}${line('expulsao', deps, { n: cmName(state, out), r: '' })}\n\n` +
        (mole
          ? `🧳 *ERA CORPO MOLE!* A mala estava com ${cmName(state, out)}. ${state.moles.length > 1 ? 'Mas ainda tem *mais um* em campo...' : 'O time volta limpo e com moral!'}`
          : `😱 *ERA INOCENTE!* ${cmName(state, out)} só queria jogar bola. Voltamos com um a menos, e a mala continua em campo.`),
    ),
    ...pauseBeforeNext(state, deps),
  ];
}

// ---------- Pênaltis ----------

function openPenalties(state: CorpoMoleParty, deps: PartyDeps): Outgoing[] {
  state.round = state.totalRounds;
  state.phase = 'penescala';
  state.warned = [];
  const captain = captainFor(state, state.round);
  const field = onField(state);
  const kicks = Math.min(3, field.length);
  const example = field.slice(0, kicks).map((j) => state.shirts[j]).join(' ');
  return [
    text(
      `🥅 *PÊNALTIS!* Tudo igual no tempo normal.\nCapitão: *${tag(state, captain)}*. Escolha ${kicks} cobradores e o goleiro: *${example} goleiro ${state.shirts[field[field.length - 1]]}*. ${CM_CALL_SECONDS}s.`,
    ),
    schedule(state, CM_CALL_SECONDS, deps.now.getTime(), 'cm'),
  ];
}

async function pickForPenalties(state: CorpoMoleParty, player: PartyPlayer, norm: string, numbers: number[], deps: PartyDeps, save: Save): Promise<Outgoing[]> {
  const field = onField(state);
  const kicks = Math.min(3, field.length);
  const kickers = numbers.map((n) => byShirt(state, n)).filter((j): j is string => Boolean(j) && field.includes(j!));
  const keeper = byShirt(state, Number(norm.match(/(?:goleiro|no gol|gol) (\d{1,2})$/)?.[1]));
  if (kickers.length !== kicks || numbers.length !== kicks || !keeper || !field.includes(keeper)) {
    return [text(`*${firstName(player.name)}*, mande ${kicks} cobradores e o goleiro: *${field.slice(0, kicks).map((j) => state.shirts[j]).join(' ')} goleiro ${state.shirts[field[field.length - 1]]}*. Em campo: ${field.map((j) => state.shirts[j]).join(', ')}.`)];
  }
  state.kickers = kickers;
  state.keeper = keeper;
  return save(openKicks(state, deps, `📋 *${firstName(player.name)}* escolheu.`));
}

function openKicks(state: CorpoMoleParty, deps: PartyDeps, lead: string): Outgoing[] {
  const field = shuffle(onField(state), deps.rng);
  state.kickers ??= field.slice(0, 3);
  state.keeper ??= field.find((j) => !state.kickers!.includes(j)) ?? field[0];
  state.corners = {};
  state.phase = 'pencobra';
  const called = [...new Set([...state.kickers, state.keeper])];
  return [
    text(`${lead} Cobradores: *${state.kickers.map((j) => tag(state, j)).join(', ')}*. No gol: *${tag(state, state.keeper)}*.\nCada um manda o canto no *privado do bot*. ${CM_CHOICE_SECONDS}s.`),
    ...called.map((jid): Outgoing => ({ type: 'dm', to: jid, name: cmName(state, jid), text: `*Pênaltis!*${choiceAsk(state, jid)}` })),
    schedule(state, CM_CHOICE_SECONDS, deps.now.getTime(), 'cm'),
  ];
}

const REAL_CORNERS: PenaltyCorner[] = ['esquerda', 'meio', 'direita'];
const anyCorner = (rng: () => number) => REAL_CORNERS[Math.floor(rng() * 3)];

/** As cobranças, alternadas; empatou depois de 3, morte súbita. */
export function runShootout(state: CorpoMoleParty, rng: () => number): NonNullable<CorpoMoleParty['shootout']> {
  const rival = getRivalCm(state.rival);
  const kickers = state.kickers!;
  const keeper = state.keeper!;
  const corners = state.corners ?? {};
  const out = { us: 0, them: 0, lines: [] as string[], soft: [] as string[] };
  // Mesmo canto: o goleiro pega 3 em 4. Canto diferente: gol quase sempre.
  const scores = (kick: PenaltyCorner, dive: PenaltyCorner) => (kick === 'isolar' ? false : dive === 'frango' ? true : rng() < (kick === dive ? 0.25 : 0.93));
  const ours = (jid: string, corner: PenaltyCorner) => {
    const goal = scores(corner, anyCorner(rng));
    if (goal) out.us += 1;
    out.lines.push(`${goal ? '✅' : '❌'} ${line(goal ? 'penGol' : 'penErro', { rng }, { n: cmName(state, jid), r: rival.name })}`);
  };
  const theirs = (dive: PenaltyCorner) => {
    const goal = scores(anyCorner(rng), dive);
    if (goal) out.them += 1;
    out.lines.push(goal ? `⚽ ${line('frango', { rng }, { n: cmName(state, keeper), r: rival.name })}` : `🧤 *${cmName(state, keeper)}* defendeu! O ${rival.name} perdeu.`);
  };
  // Sabotador só entrega uma vez: na primeira cobrança do rival.
  const keep = corners[keeper];
  for (let i = 0; i < 3; i++) {
    const jid = kickers[i % kickers.length];
    const corner = corners[jid] === 'frango' ? anyCorner(rng) : corners[jid];
    ours(jid, corner ?? anyCorner(rng));
    theirs(i === 0 && keep && keep !== 'isolar' ? keep : anyCorner(rng));
  }
  for (const jid of kickers) if (corners[jid] === 'isolar') out.soft.push(jid);
  if (corners[keeper] === 'frango') out.soft.push(keeper);
  if (out.us === out.them) out.lines.push('⚡ *Morte súbita!*');
  for (let i = 0; out.us === out.them && i < 6; i++) {
    ours(kickers[i % kickers.length], anyCorner(rng));
    theirs(anyCorner(rng));
  }
  if (out.us === out.them) {
    out.us += 1;
    out.lines.push(`✅ O ${rival.name} mandou a última na lua!`);
  }
  return out;
}

function shootout(state: CorpoMoleParty, deps: PartyDeps): Outgoing[] {
  state.shootout = runShootout(state, deps.rng);
  state.won = state.shootout.us > state.shootout.them;
  return [text(`🥅 *Disputa de pênaltis*\n\n${state.shootout.lines.join('\n')}\n\nNós *${state.shootout.us} x ${state.shootout.them}* ${getRivalCm(state.rival).name}`), ...openFinalVar(state, deps)];
}

// ---------- Fim ----------

function openFinalVar(state: CorpoMoleParty, deps: PartyDeps): Outgoing[] {
  const hidden = state.moles.filter((j) => j !== state.expelled);
  const head = state.won ? '🏆 *É CAMPEÃO!* O time ganhou a final!' : `💔 *Apito final.* A taça é do ${getRivalCm(state.rival).name}.`;
  // A mala já foi descoberta no intervalo: não há o que votar.
  if (!hidden.length) return finishCorpoMole(state, head);
  state.phase = 'final';
  state.warned = [];
  return [
    text(`${head}\n\n📺 *VAR final:* quem estava com a mala? Votem aqui: *var 5* (o número da camisa). ${CM_FINAL_VAR_SECONDS}s para o replay.`),
    schedule(state, CM_FINAL_VAR_SECONDS, deps.now.getTime(), 'cm'),
  ];
}

export function skipCorpoMole(state: CorpoMoleParty, deps: PartyDeps): Outgoing[] {
  return corpoMoleTimeout(state, deps);
}

/** Replay, pontos e ranking. Encerrada antes do fim (won = null): só mostra a verdade. */
export function finishCorpoMole(state: CorpoMoleParty, reason: string): Outgoing[] {
  const started = state.moles.length > 0;
  state.status = 'FINISHED';
  state.deadline = null;
  state.timerToken = null;
  if (!started) return [text(reason || 'Partida encerrada.')];
  const nowMs = Date.now();
  const lines: string[] = [];
  const hidden = state.moles.filter((j) => j !== state.expelled);
  if (state.won !== null) {
    const voters = state.players.filter((p) => !isMole(state, p.jid) && p.missed < 99);
    const caughtBy = (mole: string) => voters.filter((p) => state.finalVotes[p.jid] === mole);
    for (const p of state.players) {
      let pts = 0;
      if (isMole(state, p.jid)) {
        if (!state.won) pts += CM_POINTS.mole;
        if (hidden.includes(p.jid) && caughtBy(p.jid).length * 2 < voters.length) pts += CM_POINTS.hidden;
        if (state.expelled && !isMole(state, state.expelled)) pts += CM_POINTS.innocentOut;
      } else {
        if (state.won) pts += CM_POINTS.win;
        if (hidden.includes(state.finalVotes[p.jid])) pts += CM_POINTS.finalHit;
        if (state.expelled && isMole(state, state.expelled) && state.halfVotes[p.jid] === state.expelled) pts += CM_POINTS.halfHit;
      }
      award(p, pts, nowMs);
    }
    // Ranking: o time ganha ou perde junto; o corpo mole ganha quando o time perde.
    pendingResults.set(
      state,
      state.players.filter((p) => p.missed < 99).map((p) => ({ player: { jid: p.jid, name: p.name }, result: state.won !== isMole(state, p.jid) ? 'win' : 'loss' })),
    );
    const hits = voters.filter((p) => hidden.includes(state.finalVotes[p.jid]));
    if (hidden.length) lines.push(hits.length ? `🔎 Descobriram no VAR final: ${hits.map((p) => `*${firstName(p.name)}*`).join(', ')}.` : '🔎 No VAR final, *ninguém* descobriu.');
    lines.push([...state.players].sort((a, b) => b.score - a.score).map((p) => `${firstName(p.name)} +${p.score}`).join(' · '));
  }
  const who = state.moles.map((j) => `*${tag(state, j)}*`).join(' e ');
  const total = softPlays(state, 0, 6);
  return [
    {
      type: 'image',
      image: { kind: 'corpomole', view: 'replay', state: structuredClone(state) },
      caption: [
        reason,
        `🧳 *A mala estava com ${who}!* ${total ? `Amarelou em ${total} lance${total === 1 ? '' : 's'}${state.shootout?.soft.length ? ' e nos pênaltis' : ''}.` : 'E nem precisou amarelar.'}`,
        ...lines,
        'Mande *abrir corpo mole* para a revanche.',
      ].filter(Boolean).join('\n\n'),
    },
  ];
}

/** Cópia sem o segredo, para as imagens do meio do jogo. */
export function publicCopy(state: CorpoMoleParty): CorpoMoleParty {
  const copy = structuredClone(state);
  copy.moles = [];
  for (const p of copy.plays) p.choices = {};
  copy.corners = undefined;
  return copy;
}

export const corpoMoleBoard = (state: CorpoMoleParty, final: boolean): Outgoing => ({
  type: 'image',
  image: { kind: 'corpomole', view: final ? 'replay' : 'placar', state: final ? structuredClone(state) : publicCopy(state) },
});

export const resumeCorpoMole = (state: CorpoMoleParty, deps: PartyDeps): Outgoing[] => openPlay(state, deps);
