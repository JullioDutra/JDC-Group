import { firstName, normalize } from '../game/text';
import type { IncomingMessage, Outgoing, PartyPlayer, TelefoneChain, TelefoneParty } from '../game/types';
import { safeName } from '../images/glyphs';
import { PARTY_CONFIG, PartyDeps, Save, answerMatches, award, freshFirst, normalizeAnswer, pauseBeforeNext, pendingResults, react, schedule, shuffle, text, warnOnce } from './common';
import { IMPOSTOR_TUDO, getImpostorSecret, impostorPool, impostorThemeLabel } from './content/impostor';
import { mentionsSecret } from './duplas';

/**
 * Telefone sem Fio (rodada 24, plano 45.4). O bot sorteia trios. Em cada
 * rodada, o mesmo segredo vai, no privado, para o emissor de cada trio:
 *
 * 1. Emissor: até 3 palavras (45 s), no privado do bot.
 * 2. Ponte: só vê as palavras do emissor; manda até 2 palavras NOVAS (40 s).
 * 3. Receptor: só vê as palavras da ponte; manda 1 palpite (30 s).
 *
 * Tudo no privado, ao mesmo tempo em todos os trios. No fim, a corrente de
 * cada trio aparece no grupo. Acertou: +3 para cada um do trio; o acerto mais
 * rápido leva +1. Palavra com o nome do segredo o bot barra no privado (ninguém
 * vê) e pede outra. Os papéis giram: 6 rodadas, cada um faz cada papel 2 vezes.
 */
export const TELEFONE_SECONDS = { emissor: 45, ponte: 40, receptor: 30 } as const;
export const TELEFONE_WORDS = { emissor: 3, ponte: 2 } as const;
export const TELEFONE_HIT = 3;
export const TELEFONE_FAST_BONUS = 1;
export const TELEFONE_COLORS = ['#38BDF8', '#FB923C', '#C084FC', '#F472B6'];

const ROLE_LABEL = { emissor: 'Emissor', ponte: 'Ponte', receptor: 'Receptor' } as const;
type Role = keyof typeof ROLE_LABEL;
const ROLES: Role[] = ['emissor', 'ponte', 'receptor'];

export const TELEFONE_RULES = [
  'O bot sorteia trios (3, 6, 9 ou 12 pessoas). Em cada rodada sai um segredo, o mesmo para todos os trios.',
  `*Emissor*: recebe o segredo no privado e manda ao bot até ${TELEFONE_WORDS.emissor} palavras (${TELEFONE_SECONDS.emissor}s).`,
  `*Ponte*: só vê as palavras do emissor e manda até ${TELEFONE_WORDS.ponte} palavras NOVAS (${TELEFONE_SECONDS.ponte}s). *Receptor*: só vê as da ponte e chuta (${TELEFONE_SECONDS.receptor}s).`,
  `Tudo no *privado do bot*. Acertou: +${TELEFONE_HIT} para cada um do trio; o acerto mais rápido leva +${TELEFONE_FAST_BONUS}. Os papéis giram a cada rodada.`,
  'No fim da rodada, a corrente de cada trio aparece no grupo. Tema: *abrir telefone sem fio futebol*, *geral* ou um tema do Impostor (*filmes*, *capitais*...).',
];

export function newTelefone(
  pack: string | null = null,
): Pick<TelefoneParty, 'game' | 'pack' | 'trios' | 'round' | 'totalRounds' | 'secrets' | 'step' | 'chains' | 'points' | 'closed'> {
  return { game: 'telefone', pack, trios: [], round: -1, totalRounds: PARTY_CONFIG.telefone.rounds!, secrets: [], step: 'emissor', chains: [], points: [], closed: false };
}

export const telefonePackLabel = (state: Pick<TelefoneParty, 'pack'>) => impostorThemeLabel(state.pack ?? IMPOSTOR_TUDO) ?? 'tudo misturado';

const nameOf = (state: TelefoneParty, jid: string | undefined) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
export const secretOf = (state: TelefoneParty, round = state.round) => getImpostorSecret(state.secrets[round])!;
/** Quem faz cada papel no trio, na rodada (giram a cada rodada). */
export const roleJid = (state: TelefoneParty, trio: number, role: Role, round = state.round) => state.trios[trio][(round + ROLES.indexOf(role)) % 3];
export const trioLabel = (state: TelefoneParty, trio: number) => state.trios[trio].map((j) => nameOf(state, j)).join(', ');
/** Pontos de cada trio na partida. */
export const trioScores = (state: TelefoneParty) => state.trios.map((_, t) => state.points.reduce((sum, r) => sum + (r[t] ?? 0), 0));

function roleOf(state: TelefoneParty, jid: string): { trio: number; role: Role } | null {
  const trio = state.trios.findIndex((t) => t.includes(jid));
  if (trio < 0 || state.round < 0) return null;
  return { trio, role: ROLES.find((r) => roleJid(state, trio, r) === jid)! };
}

/** O trio ainda está no jogo nesta etapa (recebeu o que precisava da etapa anterior)? */
function inStep(chain: TelefoneChain, step: Role): boolean {
  return step === 'emissor' || (step === 'ponte' ? chain.emissor !== null : chain.ponte !== null);
}

function answered(chain: TelefoneChain, step: Role): boolean {
  return step === 'emissor' ? chain.emissor !== null : step === 'ponte' ? chain.ponte !== null : chain.guess !== null;
}

const show = (words: string[] | null) => (words?.length ? words.join(' · ') : '—');

/** Mensagem no privado: o que a pessoa faz agora (ou por que espera). */
export function telefoneCard(state: TelefoneParty, jid: string): string | null {
  const r = roleOf(state, jid);
  if (!r) return null;
  const { trio, role } = r;
  const chain = state.chains[trio];
  const head = `📞 *Telefone sem Fio* · rodada ${state.round + 1}/${state.totalRounds}. Você é *${ROLE_LABEL[role]}* do trio ${trio + 1}.`;
  const ponte = nameOf(state, roleJid(state, trio, 'ponte'));
  const receptor = nameOf(state, roleJid(state, trio, 'receptor'));
  const emissor = nameOf(state, roleJid(state, trio, 'emissor'));
  if (state.closed || state.intermission) return `${head}\nA rodada acabou: o resultado está no grupo.`;
  if (role !== state.step) {
    const done = answered(chain, role);
    if (done) return `${head}\nJá anotei a sua parte. O resultado sai no grupo.`;
    const order = ROLES.indexOf(role) < ROLES.indexOf(state.step);
    return order ? `${head}\nO seu tempo passou nesta rodada.` : `${head}\nEspere: quando for a sua vez, chega aqui o que passaram para você.`;
  }
  if (!inStep(chain, role)) return `${head}\nQuem vinha antes não mandou nada a tempo: o seu trio fica de fora nesta rodada.`;
  if (answered(chain, role)) return `${head}\nJá anotei a sua parte. O resultado sai no grupo.`;
  const secret = secretOf(state);
  if (role === 'emissor') {
    return (
      `${head}\n\n🤫 O segredo é *${secret.name}* (tema: ${secret.theme}).\n` +
      `Mande aqui até *${TELEFONE_WORDS.emissor} palavras* para *${ponte}*. Ele passa para *${receptor}*, que tenta adivinhar. ` +
      `Sem o nome nem pedaço dele. ${TELEFONE_SECONDS.emissor}s.`
    );
  }
  if (role === 'ponte') {
    return (
      `${head}\n\n*${emissor}* mandou: *${show(chain.emissor)}*\n(tema: ${secret.theme}). Você não sabe o segredo!\n` +
      `Mande aqui até *${TELEFONE_WORDS.ponte} palavras NOVAS* para *${receptor}* (não vale repetir as do ${emissor}). ${TELEFONE_SECONDS.ponte}s.`
    );
  }
  return `${head}\n\n*${ponte}* mandou: *${show(chain.ponte)}*\n(tema: ${secret.theme}).\nQuem ou o que é? Mande aqui *1 palpite*. ${TELEFONE_SECONDS.receptor}s.`;
}

const board = (state: TelefoneParty, title: string, subtitle: string, rows: Array<{ head: string; lines: string[]; color?: string; highlight?: boolean }>, caption: string): Outgoing => ({
  type: 'image',
  image: { kind: 'textBoard', game: 'telefone', title, subtitle, rows },
  caption,
});

export function startTelefone(state: TelefoneParty, deps: PartyDeps): Outgoing[] {
  const n = state.players.length;
  if (n % 3 !== 0) {
    const falta = 3 - (n % 3);
    return [text(`O Telefone sem Fio é em trios: são ${n} na sala. Mais ${falta} pessoa${falta > 1 ? 's' : ''} manda${falta > 1 ? 'm' : ''} *entrar* (ou alguém manda *sair*), e o anfitrião manda *começar* de novo.`)];
  }
  const order = shuffle(state.players.map((p) => p.jid), deps.rng);
  state.trios = Array.from({ length: n / 3 }, (_, i) => order.slice(3 * i, 3 * i + 3));
  state.secrets = freshFirst(impostorPool(state.pack ?? IMPOSTOR_TUDO).map((s) => s.id), deps.rng, deps.seen).slice(0, state.totalRounds);
  state.totalRounds = state.secrets.length;
  state.points = [];
  state.round = -1;
  state.status = 'PLAYING';
  const rows = state.trios.map((t, i) => ({ head: `Trio ${i + 1}`, lines: t.map((j) => safeName(nameOf(state, j))), color: TELEFONE_COLORS[i % TELEFONE_COLORS.length] }));
  const list = state.trios.map((_, i) => `• *Trio ${i + 1}*: ${trioLabel(state, i)}`).join('\n');
  return [
    board(
      state,
      'Os trios',
      `${state.totalRounds} rodadas · tema: ${telefonePackLabel(state)}`,
      rows,
      `📞 *Telefone sem Fio* valendo! Tema: *${telefonePackLabel(state)}*.\n${list}\n\nTudo acontece no *privado do bot*: fiquem de olho. Os papéis giram a cada rodada.`,
    ),
    ...openTelefoneRound(state, deps),
  ];
}

const dmTo = (state: TelefoneParty, jid: string): Outgoing => ({ type: 'dm', to: jid, name: nameOf(state, jid), text: telefoneCard(state, jid)! });

export function openTelefoneRound(state: TelefoneParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.step = 'emissor';
  state.closed = false;
  state.warned = [];
  state.chains = state.trios.map(() => ({ emissor: null, ponte: null, guess: null, at: null, hit: false }));
  const who = state.trios.map((_, t) => `Trio ${t + 1}: ${ROLES.map((r) => `${nameOf(state, roleJid(state, t, r))} (${ROLE_LABEL[r].toLowerCase()})`).join(' → ')}`).join('\n');
  return [
    text(
      `📞 *Rodada ${state.round + 1}/${state.totalRounds}* · tema: *${secretOf(state).theme}*\n${who}\n\n` +
        `Etapa 1: os *emissores* receberam o segredo no privado e mandam até ${TELEFONE_WORDS.emissor} palavras (${TELEFONE_SECONDS.emissor}s).`,
    ),
    ...state.trios.map((_, t) => dmTo(state, roleJid(state, t, 'emissor'))),
    schedule(state, TELEFONE_SECONDS.emissor, deps.now.getTime(), 'tf'),
  ];
}

const CARD_WORDS = ['oi', 'ola', 'oi bot', 'carta', 'minha carta', 'segredo', 'meu segredo', 'vez', 'minha vez', 'palavras'];

/** Palavras de uma mensagem (sem pontuação), como a pessoa escreveu. */
const wordsOf = (raw: string) => raw.split(/[\s,;/]+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')).filter((w) => normalize(w));

/** Mesma palavra (ou quase: plural, gênero) que o emissor já usou? */
function repeats(word: string, used: string[]): boolean {
  const a = normalize(word);
  return used.some((u) => {
    const b = normalize(u);
    if (a === b) return true;
    const [s, l] = a.length <= b.length ? [a, b] : [b, a];
    return s.length >= 3 && l.startsWith(s) && l.length - s.length <= 2;
  });
}

/**
 * Mensagem no privado de quem está numa partida. `changed`: a partida mudou
 * (salvar); `all`: todos da etapa mandaram (o grupo avança já).
 */
export function telefonePrivate(state: TelefoneParty, jid: string, raw: string, nowMs: number): { reply: string; changed: boolean; all: boolean } {
  const card = telefoneCard(state, jid) ?? 'Você não está nesta partida.';
  const r = roleOf(state, jid);
  const norm = normalize(raw);
  const same = { reply: card, changed: false, all: false };
  if (!r || !norm || CARD_WORDS.includes(norm) || state.closed || state.intermission) return same;
  const { trio, role } = r;
  const chain = state.chains[trio];
  if (role !== state.step || !inStep(chain, role) || answered(chain, role)) return same;
  const secretId = state.secrets[state.round];
  const words = wordsOf(raw);
  if (role === 'emissor' || role === 'ponte') {
    const max = TELEFONE_WORDS[role];
    if (!words.length) return same;
    if (words.length > max) return { reply: `São no máximo *${max} palavras*. Mande de novo.`, changed: false, all: false };
    if (words.some((w) => mentionsSecret(secretId, w)) || mentionsSecret(secretId, raw)) {
      return { reply: '🚫 Isso entrega o segredo (o nome ou pedaço dele). Ninguém viu: mande outras palavras.', changed: false, all: false };
    }
    if (role === 'ponte') {
      const rep = words.filter((w) => repeats(w, chain.emissor ?? []));
      if (rep.length) return { reply: `*${rep.join(', ')}* o emissor já disse. Mande palavras *novas*.`, changed: false, all: false };
    }
    if (role === 'emissor') chain.emissor = words.map((w) => w.slice(0, 20));
    else chain.ponte = words.map((w) => w.slice(0, 20));
  } else {
    const guess = raw.trim().replace(/\?+$/, '').slice(0, 40);
    if (!normalize(guess)) return same;
    const secret = secretOf(state);
    chain.guess = guess;
    chain.at = nowMs;
    chain.hit = answerMatches([secret.name, ...secret.aliases], normalizeAnswer(guess));
  }
  const player = state.players.find((p) => p.jid === jid);
  if (player) player.missed = 0;
  const all = state.chains.every((c) => !inStep(c, state.step) || answered(c, state.step));
  const next = role === 'emissor' ? 'Agora a ponte recebe as suas palavras.' : role === 'ponte' ? 'Agora o receptor recebe as suas palavras.' : 'O resultado sai no grupo.';
  return { reply: `✅ Anotado: *${role === 'receptor' ? chain.guess : show(role === 'emissor' ? chain.emissor : chain.ponte)}*. ${next}`, changed: true, all };
}

/** No grupo: nada vale (é tudo no privado). Quem está na vez e escreve aqui leva um aviso; "carta" reenvia o privado. */
export function telefoneAnswer(state: TelefoneParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  const r = roleOf(state, player.jid);
  if (!r || state.closed) return [];
  const norm = normalize(msg.text);
  if (['carta', 'segredo', 'minha carta', 'meu segredo'].includes(norm)) {
    return save([react(msg, '📩'), { type: 'dm', to: player.jid, name: nameOf(state, player.jid), text: telefoneCard(state, player.jid)! }]);
  }
  const chain = state.chains[r.trio];
  if (r.role !== state.step || !inStep(chain, r.role) || answered(chain, r.role)) return [];
  return warnOnce(state, player.jid, `*${nameOf(state, player.jid)}*, é a sua vez: responda no *privado do bot* (aqui todo mundo vê!). Mande *carta* se não chegou.`, save);
}

/** Prazo da etapa: passa o que chegou para o próximo do trio (ou fecha a rodada). */
export function telefoneTimeout(state: TelefoneParty, deps: PartyDeps): Outgoing[] {
  if (state.closed) return [];
  // Quem estava na vez e não mandou conta como ausente.
  state.trios.forEach((_, t) => {
    const c = state.chains[t];
    if (inStep(c, state.step) && !answered(c, state.step)) {
      const p = state.players.find((x) => x.jid === roleJid(state, t, state.step));
      if (p) p.missed += 1;
    }
  });
  if (state.step === 'receptor') return closeTelefoneRound(state, deps, 'Fim da rodada.');
  const step: Role = state.step === 'emissor' ? 'ponte' : 'receptor';
  state.step = step;
  state.warned = [];
  const live = state.trios.map((_, t) => t).filter((t) => inStep(state.chains[t], step));
  if (!live.length) return closeTelefoneRound(state, deps, 'Ninguém mandou nada a tempo.');
  const out = live.map((t) => dmTo(state, roleJid(state, t, step)));
  const out2 = state.trios.map((_, t) => t).filter((t) => !live.includes(t)).map((t) => dmTo(state, roleJid(state, t, step)));
  const line =
    step === 'ponte'
      ? `Etapa 2: as *pontes* receberam as palavras do emissor no privado e mandam até ${TELEFONE_WORDS.ponte} novas (${TELEFONE_SECONDS.ponte}s).`
      : `Etapa 3: os *receptores* receberam as palavras da ponte no privado e chutam (${TELEFONE_SECONDS.receptor}s).`;
  return [text(`📞 ${line}`), ...out, ...out2, schedule(state, TELEFONE_SECONDS[step], deps.now.getTime(), 'tf')];
}

export function closeTelefoneRound(state: TelefoneParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  const secret = secretOf(state);
  const hits = state.trios.map((_, t) => t).filter((t) => state.chains[t].hit);
  const fastest = hits.length > 1 ? hits.reduce((a, b) => (state.chains[b].at! < state.chains[a].at! ? b : a)) : hits[0];
  // Com um trio só, não tem "mais rápido".
  const bonus = state.trios.length > 1;
  const pts = state.trios.map((_, t) => (state.chains[t].hit ? TELEFONE_HIT + (bonus && t === fastest ? TELEFONE_FAST_BONUS : 0) : 0));
  state.points[state.round] = pts;
  const nowMs = deps.now.getTime();
  state.trios.forEach((trio, t) => {
    for (const jid of trio) {
      const p = state.players.find((x) => x.jid === jid);
      if (p) award(p, pts[t], state.chains[t].at ?? nowMs);
    }
  });
  const rows = state.trios.map((_, t) => {
    const c = state.chains[t];
    const who = (r: Role) => safeName(nameOf(state, roleJid(state, t, r)));
    return {
      head: `Trio ${t + 1} · ${pts[t] ? `+${pts[t]}` : '0'}`,
      lines: [`${who('emissor')}: ${show(c.emissor)}`, `${who('ponte')}: ${show(c.ponte)}`, `${who('receptor')}: ${c.guess ?? '—'}${c.guess ? (c.hit ? ' (acertou)' : ' (errou)') : ''}`],
      color: TELEFONE_COLORS[t % TELEFONE_COLORS.length],
      highlight: c.hit,
    };
  });
  const who = hits.length
    ? `Acert${hits.length > 1 ? 'aram' : 'ou'}: ${hits.map((t) => `*trio ${t + 1}* (${trioLabel(state, t)})`).join(', ')}.${bonus ? ` O mais rápido foi o trio ${fastest + 1} (+${TELEFONE_FAST_BONUS}).` : ''}`
    : 'Nenhum trio acertou: a mensagem se perdeu no caminho!';
  const caption = `📞 ${reason} Era *${secret.name}*! ${who}`;
  const out = [board(state, `Era ${secret.name}`, `Rodada ${state.round + 1} de ${state.totalRounds} · tema: ${secret.theme}`, rows, caption)];
  if (state.round >= state.totalRounds - 1) return [...out, ...finishTelefone(state, '')];
  return [...out, ...pauseBeforeNext(state, deps)];
}

export function skipTelefone(state: TelefoneParty, deps: PartyDeps): Outgoing[] {
  return closeTelefoneRound(state, deps, 'Rodada encerrada pelo anfitrião.');
}

/** Placar dos trios (imagem). */
export function telefoneBoard(state: TelefoneParty, final: boolean, caption = ''): Outgoing {
  const scores = trioScores(state);
  const rows = state.trios
    .map((_, t) => t)
    .sort((a, b) => scores[b] - scores[a])
    .map((t, i) => ({
      head: `${i + 1}º Trio ${t + 1} · ${scores[t]} pts`,
      lines: state.trios[t].map((j) => safeName(nameOf(state, j))),
      color: TELEFONE_COLORS[t % TELEFONE_COLORS.length],
      highlight: final && scores[t] > 0 && scores[t] === Math.max(...scores),
    }));
  return board(state, final ? 'Resultado final' : 'Placar dos trios', `${Math.max(0, state.round + 1)} de ${state.totalRounds} rodadas · tema: ${telefonePackLabel(state)}`, rows, caption);
}

export function finishTelefone(state: TelefoneParty, reason: string): Outgoing[] {
  state.status = 'FINISHED';
  state.deadline = null;
  state.timerToken = null;
  const scores = trioScores(state);
  const best = Math.max(0, ...scores);
  const top = best > 0 ? scores.map((s, t) => (s === best ? t : -1)).filter((t) => t >= 0) : [];
  pendingResults.set(
    state,
    state.players.map((p) => {
      const t = state.trios.findIndex((x) => x.includes(p.jid));
      return { player: { jid: p.jid, name: p.name }, result: top.includes(t) ? (top.length > 1 ? 'draw' : 'win') : 'loss' };
    }),
  );
  const headline = !top.length
    ? 'Nenhum trio pontuou.'
    : top.length > 1
      ? `🤝 Empate: ${top.map((t) => `trio ${t + 1} (${trioLabel(state, t)})`).join(' e ')}, com ${best} pontos.`
      : `🏆 O *trio ${top[0] + 1}* (${trioLabel(state, top[0])}) venceu com ${best} pontos.`;
  const lines = state.trios
    .map((_, t) => ({ t, s: scores[t] }))
    .sort((a, b) => b.s - a.s)
    .map(({ t, s }) => `Trio ${t + 1} (${trioLabel(state, t)}) — ${s}`);
  return [telefoneBoard(state, true, [reason, headline, lines.join('\n'), 'Mande *abrir telefone sem fio* para jogar de novo.'].filter(Boolean).join('\n\n'))];
}
