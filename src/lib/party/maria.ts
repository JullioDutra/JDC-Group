import { firstName, normalize } from '../game/text';
import type { IncomingMessage, MariaParty, Outgoing, PartyPlayer } from '../game/types';
import { PARTY_CONFIG, PartyDeps, Save, activePlayers, award, editDistance, freshFirst, normalizeAnswer, pauseBeforeNext, pendingResults, react, schedule, scoreImage, text, warnOnce } from './common';
import { MARIA_PROMPTS, getMariaPrompt } from './content/maria';

/**
 * Maria vai com as Outras (rodada 26): o bot pede algo aberto ("uma fruta
 * vermelha") e cada um responde no PRIVADO. O objetivo é pensar igual à
 * maioria: quem deu a resposta mais repetida (sozinha no topo) ganha +1.
 * Quem fica sozinho numa resposta, sendo o único "do contra", recebe a
 * 🐑 ovelha negra, que passa para o próximo. No fim, quem está com ela não
 * pode vencer.
 */

export const MARIA_SECONDS = PARTY_CONFIG.maria.seconds;
const ANSWER_MAX = 40;

export const MARIA_RULES = [
  'O bot pede algo aberto: "uma fruta vermelha". Cada um responde no *privado do bot* (ninguém vê a do outro).',
  'O objetivo é pensar IGUAL à maioria: quem deu a resposta mais repetida ganha +1. Empate no topo: ninguém pontua.',
  'Ficou sozinho, sendo o único do contra? Você recebe a 🐑 *ovelha negra*, que passa para o próximo que ficar sozinho.',
  'No fim, quem estiver com a ovelha negra não pode vencer. Respostas parecidas (acento, plural, 1 letra) contam juntas.',
];

export function newMaria(): Pick<MariaParty, 'game' | 'round' | 'totalRounds' | 'prompts' | 'answers' | 'groups' | 'sheep' | 'closed'> {
  return { game: 'maria', round: -1, totalRounds: PARTY_CONFIG.maria.rounds ?? 6, prompts: [], answers: {}, groups: [], sheep: null, closed: false };
}

const nameOf = (state: MariaParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
export const mariaPrompt = (state: MariaParty, round = state.round) => getMariaPrompt(state.prompts[round])!;

export function startMaria(state: MariaParty, deps: PartyDeps): Outgoing[] {
  state.prompts = freshFirst(MARIA_PROMPTS.map((p) => p.id), deps.rng, deps.seen).slice(0, state.totalRounds);
  state.totalRounds = state.prompts.length;
  state.sheep = null;
  state.status = 'PLAYING';
  state.round = -1;
  return [
    text(
      `🐑 *Maria vai com as Outras* valendo! ${state.players.length} jogadores, ${state.totalRounds} rodadas.\n` +
        `Responda no *privado do bot* pensando no que a MAIORIA vai responder. Quem fica sozinho leva a ovelha negra.`,
    ),
    ...openMariaRound(state, deps),
  ];
}

/** O que a pessoa recebe no privado. */
export function mariaCard(state: MariaParty, jid: string): string | null {
  if (state.status !== 'PLAYING' || state.round < 0 || !state.players.some((p) => p.jid === jid)) return null;
  const q = mariaPrompt(state).q;
  const mine = state.answers[jid];
  const head = `🐑 *Maria vai com as Outras* · rodada ${state.round + 1}/${state.totalRounds}`;
  return mine
    ? `${head}\n\n*${q}*\n\nSua resposta: *${mine}*. O resultado sai no grupo.`
    : `${head}\n\n*${q}*\n\nResponda aqui o que você acha que a MAIORIA vai responder (só a resposta). ${MARIA_SECONDS}s.`;
}

export function openMariaRound(state: MariaParty, deps: PartyDeps): Outgoing[] {
  state.round += 1;
  state.closed = false;
  state.warned = [];
  state.answers = Object.fromEntries(state.players.map((p) => [p.jid, null]));
  const q = mariaPrompt(state).q;
  return [
    text(`🐑 *Rodada ${state.round + 1}/${state.totalRounds}*\n\n*${q}*\n\nResponda no *privado do bot* (pense como a maioria!). ${MARIA_SECONDS}s.`),
    ...state.players.map((p): Outgoing => ({ type: 'dm', to: p.jid, name: p.name, text: mariaCard(state, p.jid)! })),
    schedule(state, MARIA_SECONDS, deps.now.getTime(), 'mr'),
  ];
}

const CARD_WORDS = ['oi', 'ola', 'oi bot', 'carta', 'pergunta', 'qual a pergunta', 'minha carta'];

/** Mensagem no privado de quem está na partida. */
export function mariaPrivate(state: MariaParty, jid: string, raw: string): { reply: string; changed: boolean; all: boolean } {
  const card = mariaCard(state, jid) ?? 'Você não está nesta partida.';
  const same = { reply: card, changed: false, all: false };
  const norm = normalize(raw);
  if (!norm || CARD_WORDS.includes(norm) || state.closed || state.intermission || state.status !== 'PLAYING') return same;
  if (!(jid in state.answers) || state.answers[jid]) return same;
  const answer = raw.trim().replace(/\s+/g, ' ').replace(/[.!]+$/, '');
  if (answer.length > ANSWER_MAX) return { reply: `Resposta comprida demais (${answer.length} letras). Até ${ANSWER_MAX}: mande de novo.`, changed: false, all: false };
  state.answers[jid] = answer;
  const player = state.players.find((p) => p.jid === jid);
  if (player) player.missed = 0;
  const all = activePlayers(state).every((p) => state.answers[p.jid]);
  return { reply: `✅ Anotado: *${answer}*. O resultado sai no grupo.`, changed: true, all };
}

/** No grupo: a resposta é no privado. "carta" manda a pergunta de novo. */
export function mariaAnswer(state: MariaParty, player: PartyPlayer, msg: IncomingMessage, _deps: PartyDeps, save: Save): Promise<Outgoing[]> | Outgoing[] {
  if (state.closed || state.round < 0 || state.intermission) return [];
  const norm = normalize(msg.text);
  if (['carta', 'pergunta'].includes(norm)) {
    return save([react(msg, '📩'), { type: 'dm', to: player.jid, name: player.name, text: mariaCard(state, player.jid)! }]);
  }
  if (!state.answers[player.jid] && norm.split(' ').length <= 3 && norm.length >= 2) {
    return warnOnce(state, player.jid, `*${firstName(player.name)}*, a resposta é no *privado do bot* (aqui todo mundo vê e copia!).`, save);
  }
  return [];
}

/** Forma usada para juntar respostas: sem acento, sem artigo, no singular. */
export function answerKey(raw: string): string {
  let k = normalizeAnswer(raw).replace(/^(um|uma|uns|umas) /, '');
  k = k
    .split(' ')
    .map((w) => (w.length > 4 && w.endsWith('oes') ? `${w.slice(0, -3)}ao` : w.length > 4 && w.endsWith('es') && /[rsz]es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w))
    .join(' ');
  return k;
}

/** Junta respostas parecidas (mesma forma ou 1 letra de diferença em palavras longas). A maior primeiro. */
export function groupAnswers(answers: Record<string, string | null>): Array<{ text: string; jids: string[] }> {
  const groups: Array<{ key: string; text: string; jids: string[] }> = [];
  for (const [jid, ans] of Object.entries(answers)) {
    if (!ans) continue;
    const key = answerKey(ans);
    if (!key) continue;
    const g = groups.find((x) => x.key === key || (key.length >= 5 && x.key.length >= 5 && editDistance(x.key, key) <= 1));
    if (g) g.jids.push(jid);
    else groups.push({ key, text: ans, jids: [jid] });
  }
  return groups.sort((a, b) => b.jids.length - a.jids.length).map(({ text, jids }) => ({ text, jids }));
}

export function mariaTimeout(state: MariaParty, deps: PartyDeps): Outgoing[] {
  return closeMariaRound(state, deps, '⏱️ Tempo!');
}

export function closeMariaRound(state: MariaParty, deps: PartyDeps, reason: string): Outgoing[] {
  if (state.closed) return [];
  state.closed = true;
  state.deadline = null;
  state.timerToken = null;
  for (const p of state.players) if (!state.answers[p.jid]) p.missed += 1;
  const groups = groupAnswers(state.answers);
  state.groups = groups;
  const q = mariaPrompt(state).q;
  const top = groups[0];
  const tiedTop = top ? groups.filter((g) => g.jids.length === top.jids.length) : [];
  const winners = top && top.jids.length >= 2 && tiedTop.length === 1 ? top.jids : [];
  for (const jid of winners) {
    const p = state.players.find((x) => x.jid === jid);
    if (p) award(p, 1, deps.now.getTime());
  }
  // Ovelha negra: só quando UMA pessoa ficou sozinha (e alguém fez dupla).
  const alone = groups.filter((g) => g.jids.length === 1);
  const newSheep = alone.length === 1 && groups.some((g) => g.jids.length >= 2) ? alone[0].jids[0] : null;
  const passed = newSheep && newSheep !== state.sheep;
  if (newSheep) state.sheep = newSheep;

  const lines: string[] = [];
  if (!groups.length) lines.push('Ninguém respondeu.');
  else if (winners.length) lines.push(`🐑 A maioria disse *${top.text}* (${top.jids.length}): +1 para ${winners.map((j) => nameOf(state, j)).join(', ')}.`);
  else if (top.jids.length < 2) lines.push('Cada um pensou uma coisa! Ninguém pontua.');
  else lines.push(`Empate no topo (${tiedTop.map((g) => `*${g.text}*`).join(' x ')}): rachou, ninguém pontua.`);
  if (passed) lines.push(`🐑⚫ *${nameOf(state, newSheep!)}* foi o único do contra e pegou a *ovelha negra*!`);
  else if (state.sheep) lines.push(`🐑⚫ A ovelha negra continua com *${nameOf(state, state.sheep)}*.`);

  const reveal: Outgoing = {
    type: 'image',
    image: {
      kind: 'textBoard',
      game: 'maria',
      title: q,
      subtitle: `Rodada ${state.round + 1} de ${state.totalRounds} · ganha quem foi com a maioria`,
      rows: groups.slice(0, 8).map((g) => ({
        head: `${g.text} · ${g.jids.length}`,
        lines: [g.jids.map((j) => `${nameOf(state, j)}${j === state.sheep && g.jids.length === 1 ? ' 🐑' : ''}`).join(', ')],
        highlight: winners.length > 0 && g === top,
      })),
      pill: `RODADA ${state.round + 1}`,
    },
    caption: `${reason} *${q}*\n${lines.join('\n')}`,
  };
  if (state.round >= state.totalRounds - 1) return [reveal, ...finishMaria(state, '')];
  return [reveal, ...pauseBeforeNext(state, deps)];
}

export function skipMaria(state: MariaParty, deps: PartyDeps): Outgoing[] {
  return closeMariaRound(state, deps, 'Rodada encerrada pelo anfitrião.');
}

/** Fim: como o placar comum, mas quem está com a ovelha negra não pode vencer. */
export function finishMaria(state: MariaParty, reason: string): Outgoing[] {
  state.status = 'FINISHED';
  state.deadline = null;
  state.timerToken = null;
  const ranked = [...state.players].sort((a, b) => b.score - a.score || a.lastHitAt - b.lastHitAt);
  const eligible = ranked.filter((p) => p.jid !== state.sheep);
  const best = eligible[0];
  const tied = best ? eligible.filter((p) => p.score === best.score) : [];
  const sheepLine = state.sheep ? `🐑⚫ *${nameOf(state, state.sheep)}* terminou com a ovelha negra e não pode vencer.` : '';
  const headline = !best || best.score === 0
    ? 'Ninguém pontuou desta vez.'
    : tied.length > 1
      ? `🏆 Empate: ${tied.map((p) => `*${p.name}*`).join(' e ')}, com ${best.score} pontos.`
      : `🏆 *${best.name}* venceu com ${best.score} pontos.`;
  pendingResults.set(
    state,
    ranked.map((p) => ({
      player: { jid: p.jid, name: p.name },
      result: best && best.score > 0 && tied.some((t) => t.jid === p.jid) ? (tied.length > 1 ? 'draw' : 'win') : 'loss',
    })),
  );
  const lines = ranked.map((p, i) => `${i + 1}º ${p.name} — ${p.score}${p.jid === state.sheep ? ' 🐑' : ''}`);
  return [
    {
      ...scoreImage(state, true),
      caption: [reason, headline, sheepLine, lines.join('\n'), 'Mande *abrir maria vai com as outras* para jogar de novo.'].filter(Boolean).join('\n\n'),
    } as Outgoing,
  ];
}
