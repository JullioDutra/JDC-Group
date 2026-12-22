import { firstName, normalize } from '../game/text';
import type { Outgoing } from '../game/types';
import type { Store } from '../store/types';
import { text, type ExtrasCtx, type GroupMsg } from './contexto';
import { readState, updateState } from './estado';
import { idsOf, memberships, rememberPerson } from './pessoas';
import { featureGroups } from './recursos';
import type { PrivateCtx } from './treino';
import { DAY, brMs, dayKey, ddmm, hhmm, parseDay } from './tempo';

/**
 * Fecho Com (plano 64.4.E): em cada rodada do Brasileirão, cada pessoa fecha
 * com 1 clube, no privado, até o primeiro jogo. Não repete clube no turno.
 * Vitória 3, empate 1, +1 por 3 ou mais gols de vantagem, +1 para quem fechou
 * sozinho com o vencedor, e uma *dobra* por turno.
 *
 * Os jogos e os placares quem lança é o admin, no privado (nada é buscado
 * sozinho: placar errado estragaria o campeonato do grupo).
 */
export const FECHO_SEASON = 2027;
export const TURN_ROUNDS = 19;

export interface FechoClub {
  id: string;
  name: string;
  words: string[];
}

/** Série A de 2027: os 16 que ficaram e os 4 que subiram (fontes na seção 65 do plano). */
export const FECHO_CLUBS: FechoClub[] = [
  { id: 'athletico', name: 'Athletico-PR', words: ['athletico', 'athletico pr', 'athletico paranaense', 'atletico pr', 'atletico paranaense', 'furacao', 'cap'] },
  { id: 'atletico', name: 'Atlético-MG', words: ['atletico mg', 'atletico mineiro', 'galo', 'atletico'] },
  { id: 'bahia', name: 'Bahia', words: ['bahia', 'esquadrao'] },
  { id: 'bragantino', name: 'Bragantino', words: ['bragantino', 'rb bragantino', 'red bull bragantino', 'massa bruta'] },
  { id: 'corinthians', name: 'Corinthians', words: ['corinthians', 'timao', 'corintians'] },
  { id: 'coritiba', name: 'Coritiba', words: ['coritiba', 'coxa'] },
  { id: 'cruzeiro', name: 'Cruzeiro', words: ['cruzeiro', 'raposa', 'cabuloso'] },
  { id: 'flamengo', name: 'Flamengo', words: ['flamengo', 'mengao', 'mengo', 'fla'] },
  { id: 'fluminense', name: 'Fluminense', words: ['fluminense', 'flu', 'fluzao', 'tricolor carioca'] },
  { id: 'fortaleza', name: 'Fortaleza', words: ['fortaleza', 'leao do pici'] },
  { id: 'gremio', name: 'Grêmio', words: ['gremio', 'imortal'] },
  { id: 'juventude', name: 'Juventude', words: ['juventude', 'ju', 'papo'] },
  { id: 'mirassol', name: 'Mirassol', words: ['mirassol'] },
  { id: 'novorizontino', name: 'Novorizontino', words: ['novorizontino', 'tigre do vale'] },
  { id: 'palmeiras', name: 'Palmeiras', words: ['palmeiras', 'verdao', 'porco'] },
  { id: 'santos', name: 'Santos', words: ['santos', 'peixe'] },
  { id: 'saopaulo', name: 'São Paulo', words: ['sao paulo', 'spfc', 'tricolor paulista', 'soberano'] },
  { id: 'vasco', name: 'Vasco', words: ['vasco', 'vasco da gama', 'vascao', 'gigante da colina'] },
  { id: 'vilanova', name: 'Vila Nova', words: ['vila nova', 'vila', 'tigrao'] },
  { id: 'vitoria', name: 'Vitória', words: ['vitoria', 'leao da barra'] },
];

export const fechoClub = (raw: string): FechoClub | undefined => {
  const q = normalize(raw).replace(/^(o|a|com o|com a|com) /, '').trim();
  return FECHO_CLUBS.find((c) => c.words.includes(q));
};
const clubName = (id: string) => FECHO_CLUBS.find((c) => c.id === id)?.name ?? id;

export interface FechoGame {
  home: string;
  away: string;
  score?: [number, number];
}
export interface FechoRound {
  /** Os palpites fecham aqui (o 1º jogo da rodada). */
  lockAt: number;
  games: FechoGame[];
}
interface Rounds {
  rounds: Record<string, FechoRound>;
}
export interface FechoPick {
  club: string;
  double?: boolean;
}
interface Picks {
  people: Record<string, { name: string; groups: string[]; picks: Record<string, FechoPick> }>;
}

const ROUNDS_KEY = `fecho-rodadas-${FECHO_SEASON}`;
const PICKS_KEY = `fecho-palpites-${FECHO_SEASON}`;
const noRounds = (): Rounds => ({ rounds: {} });
const noPicks = (): Picks => ({ people: {} });

export const turnOf = (round: number) => (round <= TURN_ROUNDS ? 1 : 2);
const sameTurn = (a: number, b: number) => turnOf(a) === turnOf(b);

/** A rodada aberta: a primeira cujos palpites ainda não fecharam. */
export function openRound(r: Rounds | null, nowMs: number): number | null {
  const n = Object.entries(r?.rounds ?? {}).filter(([, x]) => x.lockAt > nowMs).map(([k]) => Number(k));
  return n.length ? Math.min(...n) : null;
}
export function lastLocked(r: Rounds | null, nowMs: number): number | null {
  const n = Object.entries(r?.rounds ?? {}).filter(([, x]) => x.lockAt <= nowMs).map(([k]) => Number(k));
  return n.length ? Math.max(...n) : null;
}

/** Pontos de um palpite; null = o jogo ainda não tem placar. */
export function pickPoints(round: FechoRound, pick: FechoPick, alone: boolean): number | null {
  const g = round.games.find((x) => x.home === pick.club || x.away === pick.club);
  if (!g?.score) return null;
  const diff = g.home === pick.club ? g.score[0] - g.score[1] : g.score[1] - g.score[0];
  const pts = diff > 0 ? 3 + (diff >= 3 ? 1 : 0) + (alone ? 1 : 0) : diff === 0 ? 1 : 0;
  return pts * (pick.double ? 2 : 1);
}

export interface FechoRow {
  id: string;
  name: string;
  turn: number;
  total: number;
  wins: number;
}

/** Tabela do grupo: pontos do turno atual e do ano. */
export function fechoTable(rounds: Rounds['rounds'], people: Picks['people'], groupJid: string, turn: number, nowMs: number): FechoRow[] {
  const mine = Object.entries(people).filter(([, p]) => p.groups.includes(groupJid));
  return mine
    .map(([id, p]) => {
      const row: FechoRow = { id, name: p.name, turn: 0, total: 0, wins: 0 };
      for (const [n, pick] of Object.entries(p.picks)) {
        const round = rounds[n];
        if (!round || round.lockAt > nowMs) continue;
        const alone = mine.filter(([, o]) => o.picks[n]?.club === pick.club).length === 1;
        const pts = pickPoints(round, pick, alone);
        if (pts === null) continue;
        row.total += pts;
        if (turnOf(Number(n)) === turn) row.turn += pts;
        if (pts >= 3) row.wins += 1;
      }
      return row;
    })
    .sort((a, b) => b.turn - a.turn || b.total - a.total || b.wins - a.wins || a.name.localeCompare(b.name));
}

// ---------- Rodadas e placares (admin, no privado) ----------

/** "Flamengo x Vasco, Bahia x Vitória" (vírgula, ponto e vírgula ou uma por linha). */
export function parseGames(raw: string): { games: FechoGame[]; bad: string[] } {
  const games: FechoGame[] = [];
  const bad: string[] = [];
  for (const part of raw.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^(.+?)\s+(?:(\d{1,2})\s*[xX×]\s*(\d{1,2})|[xX×]|vs\.?)\s+(.+)$/);
    const home = m && fechoClub(m[1]);
    const away = m && fechoClub(m[4]);
    if (!m || !home || !away || home.id === away.id) {
      bad.push(part);
      continue;
    }
    games.push({ home: home.id, away: away.id, ...(m[2] !== undefined ? { score: [Number(m[2]), Number(m[3])] as [number, number] } : {}) });
  }
  return { games, bad };
}

const gameText = (g: FechoGame) => `${clubName(g.home)} ${g.score ? `${g.score[0]} x ${g.score[1]}` : 'x'} ${clubName(g.away)}`;
const when = (ms: number) => `${ddmm(dayKey(ms))}, ${hhmm(ms)}`;

export const FECHO_ADMIN_HELP = [
  '🤝 *Fecho Com: comandos do admin* (aqui no privado)',
  '• *fecho rodada 1 28/01 19:00: Flamengo x Vasco, Bahia x Vitória, ...* — cria (ou corrige) a rodada; a hora é a do 1º jogo',
  '• *fecho placar 1: Flamengo 2 x 1 Vasco, ...* — lança os placares (pode ir aos poucos; jogo adiado entra quando acontecer)',
  '• *fecho rodada 1* — mostra os jogos, os placares e quantos já fecharam',
  '• *fecho apagar 1* — apaga a rodada',
].join('\n');

/** Agenda a revelação de uma rodada; o agendador aceita no máximo 7 dias, então a corrente anda de 6 em 6. */
export const revealTick = (groupJid: string, round: number, lockAt: number, nowMs: number): Outgoing => ({
  type: 'schedule', groupJid, token: `extras:fecho:${round}:${lockAt}`, delaySeconds: Math.max(5, Math.min(6 * 86_400, Math.round((lockAt - nowMs) / 1000) + 20)),
});

/** Comandos do admin no privado. null = não é com o Fecho. */
export async function fechoAdmin(ctx: PrivateCtx): Promise<Outgoing[] | null> {
  const raw = ctx.msg.text.trim();
  const head = raw.match(/^fecho\s+(rodada|placar|placares|apagar)\s+(\d{1,2})(?!\d)([\s\S]*)$/i);
  if (!head) return /^fecho (admin|adm|ajuda)$/.test(ctx.norm) ? [text(FECHO_ADMIN_HELP)] : null;
  const kind = head[1].toLowerCase();
  const n = Number(head[2]);
  if (n < 1 || n > 38) return [text('A rodada vai de 1 a 38.')];
  // Os dois-pontos que abrem a lista, não os da hora (19:00).
  const split = head[3].match(/^([\s\S]*?):(?!\d{2}(?!\d))([\s\S]*)$/);
  const top = (split ? split[1] : head[3]).trim();
  const body = split ? split[2].trim() : '';
  const saved = await readState<Rounds>(ctx.store, ROUNDS_KEY);
  const round = saved?.rounds[n];
  if (kind === 'apagar') {
    await updateState<Rounds, void>(ctx.store, ROUNDS_KEY, noRounds, (s) => void delete s.rounds[n]);
    return [text(round ? `Rodada ${n} apagada.` : `A rodada ${n} não existia.`)];
  }
  if (kind === 'rodada' && !body && !top) {
    if (!round) return [text(`A rodada ${n} ainda não existe.\n\n${FECHO_ADMIN_HELP}`)];
    const count = Object.values((await readState<Picks>(ctx.store, PICKS_KEY))?.people ?? {}).filter((p) => p.picks[n]).length;
    return [text(`🤝 *Rodada ${n}* · palpites até ${when(round.lockAt)}\n${round.games.map(gameText).join('\n')}\n\n${count} ${count === 1 ? 'pessoa fechou' : 'pessoas fecharam'}.`)];
  }
  if (kind === 'rodada') {
    const m = top.match(/(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s*(?:às|as)?\s*(\d{1,2})(?::|h)?(\d{2})?/i);
    const day = m && parseDay(m[1], ctx.nowMs);
    if (!m || !day || Number(m[2]) > 23) return [text('Faltou a data e a hora do 1º jogo. Exemplo: *fecho rodada 1 28/01 19:00: Flamengo x Vasco, Bahia x Vitória*')];
    const lockAt = brMs(day, Number(m[2]), Number(m[3] ?? 0));
    if (lockAt <= ctx.nowMs) return [text('Essa hora já passou. Os palpites precisam fechar antes do 1º jogo.')];
    const { games, bad } = parseGames(body);
    if (bad.length) return [text(`Não entendi: ${bad.map((b) => `"${b}"`).join(', ')}.\nUse *Mandante x Visitante*, separados por vírgula. Clubes: ${FECHO_CLUBS.map((c) => c.name).join(', ')}.`)];
    const clubs = games.flatMap((g) => [g.home, g.away]);
    const twice = clubs.find((c, i) => clubs.indexOf(c) !== i);
    if (twice) return [text(`*${clubName(twice)}* aparece em dois jogos da mesma rodada. Confira e mande de novo.`)];
    if (games.length < 2) return [text('Mande pelo menos 2 jogos.')];
    await updateState<Rounds, void>(ctx.store, ROUNDS_KEY, noRounds, (s) => void (s.rounds[n] = { lockAt, games }));
    const groups = Object.entries(await featureGroups(ctx.store)).filter(([, g]) => g.on.includes('fecho'));
    return [
      text(`✅ *Rodada ${n}* salva: ${games.length} jogos, palpites até *${when(lockAt)}*.\n${games.map(gameText).join('\n')}${games.length < 10 ? `\n\n(São ${games.length} jogos; a rodada cheia tem 10.)` : ''}\n\n${groups.length ? `Vale em: ${groups.map(([, g]) => g.name).join(', ')}.` : 'Nenhum grupo está com o Fecho Com ligado. No grupo: *ligar fecho*.'}`),
      ...groups.map(([jid]) => revealTick(jid, n, lockAt, ctx.nowMs)),
    ];
  }
  // Placares.
  if (!round) return [text(`A rodada ${n} ainda não existe. Crie com *fecho rodada ${n} dia hora: jogos*.`)];
  const { games, bad } = parseGames(body);
  const wrong = [...bad, ...games.filter((g) => !g.score || !round.games.some((x) => x.home === g.home && x.away === g.away)).map(gameText)];
  if (!games.length || wrong.length) return [text(`Não achei na rodada ${n}: ${wrong.map((b) => `"${b}"`).join(', ') || 'nenhum placar'}.\nUse *Mandante 2 x 1 Visitante*. Jogos:\n${round.games.map(gameText).join('\n')}`)];
  const after = await updateState<Rounds, FechoRound>(ctx.store, ROUNDS_KEY, noRounds, (s) => {
    for (const g of games) s.rounds[n].games.find((x) => x.home === g.home && x.away === g.away)!.score = g.score;
    return s.rounds[n];
  });
  const missing = after.games.filter((g) => !g.score).length;
  return [text(`✅ Placares da rodada ${n}:\n${after.games.map(gameText).join('\n')}\n\n${missing ? `Faltam ${missing}.` : 'Rodada completa.'} No grupo, *fecho tabela* já mostra.`)];
}

// ---------- Palpites ----------

const PICK = /^(?:eu )?fecho (?:com )(?:o |a )?(.+?)( dobra| dobrado| em dobro)?$/;
export const FECHO_RULES = [
  '🤝 *Fecho Com*: em cada rodada do Brasileirão, feche com *1 clube*.',
  '• Mande no meu privado: *fecho com vasco*. Vale até o 1º jogo da rodada; dá para trocar.',
  `• *Não pode repetir clube no turno* (${TURN_ROUNDS} rodadas, 20 clubes: escolha bem quando gastar cada um).`,
  '• Vitória vale 3 e empate vale 1. Venceu por 3 gols ou mais: +1. Só você do grupo fechou com ele e ele venceu: +1.',
  '• Uma vez por turno, a *dobra*: *fecho com vasco dobra* vale o dobro.',
  '• Jogo adiado conta quando acontecer. Tem campeão do 1º turno, do 2º e do ano.',
  '\nNo grupo: *fecho tabela* e *fecho rodada*.',
].join('\n');

type PickResult = { ok: false; out: Outgoing[] } | { ok: true; round: number; club: string; double: boolean; swapped: string | null; used: string[]; lockAt: number };

/** Anota o palpite da pessoa (o mesmo palpite vale em todos os grupos dela com o Fecho ligado). */
async function savePick(store: Store, id: string, name: string, groups: string[], rawClub: string, double: boolean, nowMs: number): Promise<PickResult> {
  const no = (t: string): PickResult => ({ ok: false, out: [text(t)] });
  const rounds = await readState<Rounds>(store, ROUNDS_KEY);
  const n = openRound(rounds, nowMs);
  if (n === null) return no('Não há rodada aberta agora. Quando a próxima abrir, mande *fecho com* + clube.');
  const round = rounds!.rounds[n];
  const club = fechoClub(rawClub);
  if (!club) return no(`Não conheço esse clube. Na rodada ${n} jogam: ${round.games.flatMap((g) => [clubName(g.home), clubName(g.away)]).join(', ')}.`);
  const game = round.games.find((g) => g.home === club.id || g.away === club.id);
  if (!game) return no(`*${club.name}* não joga na rodada ${n}. Jogos:\n${round.games.map(gameText).join('\n')}`);
  return updateState<Picks, PickResult>(store, PICKS_KEY, noPicks, (s) => {
    const p = (s.people[id] ??= { name, groups: [], picks: {} });
    p.name = name;
    p.groups = [...new Set([...p.groups, ...groups])];
    const others = Object.entries(p.picks).filter(([k]) => Number(k) !== n && sameTurn(Number(k), n));
    const before = others.find(([, x]) => x.club === club.id);
    if (before) return no(`Você já fechou com *${club.name}* na rodada ${before[0]} deste turno. Escolha outro.`);
    const spent = others.find(([, x]) => x.double);
    if (double && spent) return no(`A sua *dobra* deste turno já foi na rodada ${spent[0]}. Mande sem a dobra: *fecho com ${normalize(club.name)}*.`);
    const old = p.picks[n]?.club ?? null;
    p.picks[n] = { club: club.id, ...(double ? { double: true } : {}) };
    return { ok: true, round: n, club: club.id, double, swapped: old && old !== club.id ? old : null, used: others.map(([, x]) => x.club), lockAt: round.lockAt };
  });
}

const pickText = (p: Extract<PickResult, { ok: true }>, game?: FechoGame) =>
  `🤝 Fechado: *${clubName(p.club)}* na rodada ${p.round}${p.double ? ', *valendo dobro*' : ''}${game ? ` (${gameText(game)})` : ''}.${p.swapped ? ` Troquei o ${clubName(p.swapped)}.` : ''}\nDá para trocar até *${when(p.lockAt)}*.${p.used.length ? `\nJá gastos neste turno: ${p.used.map(clubName).join(', ')}.` : ''}`;

/** Privado: *fecho com vasco*, *fecho*. null = não é com ele. */
export async function fechoPrivate(ctx: PrivateCtx): Promise<Outgoing[] | null> {
  const m = ctx.norm.match(PICK);
  const show = /^(fecho|fecho com|meu fecho|meus fechos)$/.test(ctx.norm);
  if (!m && !show) return null;
  const members = await memberships(ctx.store, idsOf(ctx.msg), 'fecho', ctx.msg.senderName);
  if (!members.length) return m && !fechoClub(m[1]) ? null : [text('O Fecho Com precisa estar ligado num grupo seu. Mande *fecho* no grupo primeiro, para eu saber quem é você.')];
  if (show) {
    const rounds = await readState<Rounds>(ctx.store, ROUNDS_KEY);
    const n = openRound(rounds, ctx.nowMs);
    const mine = (await readState<Picks>(ctx.store, PICKS_KEY))?.people[members[0].id];
    const list = Object.entries(mine?.picks ?? {}).map(([k, p]) => `Rodada ${k}: *${clubName(p.club)}*${p.double ? ' (dobra)' : ''}`);
    return [text(`${FECHO_RULES}\n\n${n ? `*Rodada ${n}* aberta até ${when(rounds!.rounds[n].lockAt)}:\n${rounds!.rounds[n].games.map(gameText).join('\n')}` : 'Nenhuma rodada aberta agora.'}${list.length ? `\n\nSeus fechos:\n${list.join('\n')}` : ''}`)];
  }
  const r = await savePick(ctx.store, members[0].id, members[0].name, members.map((x) => x.group.jid), m![1], Boolean(m![2]), ctx.nowMs);
  if (!r.ok) return r.out;
  const game = (await readState<Rounds>(ctx.store, ROUNDS_KEY))!.rounds[r.round].games.find((g) => g.home === r.club || g.away === r.club);
  return [text(pickText(r, game))];
}

function tableImage(rows: FechoRow[], turn: number, last: number | null): Outgoing {
  return {
    type: 'image',
    image: {
      kind: 'cartaz', tag: 'Fecho Com', title: `${turn}º turno`, subtitle: `Brasileirão ${FECHO_SEASON}${last ? ` · até a rodada ${last}` : ''}`, accent: 'blue',
      rows: rows.slice(0, 14).map((r, i) => ({ mark: String(i + 1), head: r.name, note: `${r.wins} ${r.wins === 1 ? 'acerto' : 'acertos'} · ${r.total} no ano`, value: String(r.turn), highlight: i === 0 && r.turn > 0 })),
      footer: 'Palpite no privado: fecho com + clube',
    },
  };
}

/** Grupo: *fecho*, *fecho tabela*, *fecho rodada* e o palpite aberto. */
export async function handleFecho(ctx: GroupMsg): Promise<Outgoing[] | null> {
  const { norm, store, groupJid, nowMs, msg } = ctx;
  if (!/^(eu )?fecho( |$)/.test(norm)) return null;
  const person = await rememberPerson(store, groupJid, idsOf(msg), msg.senderName);
  const rounds = await readState<Rounds>(store, ROUNDS_KEY);
  if (/^fecho( com)?$|^fecho regras$/.test(norm)) {
    const n = openRound(rounds, nowMs);
    return [text(`${FECHO_RULES}${n ? `\n\n*Rodada ${n}* aberta até *${when(rounds!.rounds[n].lockAt)}*:\n${rounds!.rounds[n].games.map(gameText).join('\n')}` : '\n\nAinda não há rodada aberta.'}`)];
  }
  if (/^fecho (tabela|placar|classificacao|ranking)$/.test(norm)) {
    const last = lastLocked(rounds, nowMs);
    const picks = await readState<Picks>(store, PICKS_KEY);
    const turn = turnOf(last ?? 1);
    const rows = fechoTable(rounds?.rounds ?? {}, picks?.people ?? {}, groupJid, turn, nowMs);
    return [rows.length ? tableImage(rows, turn, last) : text('Ninguém fechou com ninguém ainda. No meu privado: *fecho com* + clube.')];
  }
  if (/^fecho rodada$/.test(norm)) {
    const last = lastLocked(rounds, nowMs);
    return last ? fechoReveal(ctx, last) : [text('Os palpites só aparecem quando a rodada fecha.')];
  }
  const m = norm.match(PICK);
  if (!m || !fechoClub(m[1])) return null;
  const r = await savePick(store, person.id, person.name, [groupJid], m[1], Boolean(m[2]), nowMs);
  return r.ok ? [text(`${pickText(r)}\n👀 No grupo todo mundo viu. No meu privado é segredo.`)] : r.out;
}

/** Revelação da rodada: quem fechou com quem (e o resultado da anterior na legenda). */
export async function fechoReveal(ctx: Pick<ExtrasCtx, 'store' | 'groupJid' | 'nowMs'>, n: number): Promise<Outgoing[]> {
  const rounds = (await readState<Rounds>(ctx.store, ROUNDS_KEY))?.rounds ?? {};
  const round = rounds[n];
  const people = (await readState<Picks>(ctx.store, PICKS_KEY))?.people ?? {};
  const mine = Object.values(people).filter((p) => p.groups.includes(ctx.groupJid) && p.picks[n]);
  if (!round || !mine.length) return [];
  const byClub = new Map<string, typeof mine>();
  for (const p of mine) byClub.set(p.picks[n].club, [...(byClub.get(p.picks[n].club) ?? []), p]);
  const rows = [...byClub.entries()].sort((a, b) => b[1].length - a[1].length || clubName(a[0]).localeCompare(clubName(b[0]))).map(([club, list]) => {
    const g = round.games.find((x) => x.home === club || x.away === club);
    const pts = pickPoints(round, { club }, list.length === 1);
    return {
      mark: String(list.length), head: clubName(club), highlight: pts !== null && pts >= 3, ...(pts !== null ? { value: `+${pts}` } : {}),
      note: `${list.map((p) => `${firstName(p.name)}${p.picks[n].double ? ' (dobra)' : ''}`).join(', ')}${g ? ` · ${gameText(g)}` : ''}`,
    };
  });
  const alone = [...byClub.values()].filter((l) => l.length === 1).map((l) => firstName(l[0].name));
  const prev = Object.keys(rounds).map(Number).filter((k) => k < n && turnOf(k) === turnOf(n));
  const table = fechoTable(rounds, people, ctx.groupJid, turnOf(n), ctx.nowMs).slice(0, 3);
  return [
    {
      type: 'image',
      image: { kind: 'cartaz', tag: 'Fecho Com', title: `Rodada ${n}`, subtitle: `${mine.length} ${mine.length === 1 ? 'pessoa fechou' : 'pessoas fecharam'} · palpites encerrados`, accent: 'blue', rows, footer: 'Classificação: fecho tabela' },
      caption: [`🤝 *Fecho Com, rodada ${n}*: os palpites fecharam.`, alone.length ? `Sozinhos com o clube (+1 se ele vencer): ${alone.join(', ')}.` : '', prev.length && table[0]?.turn ? `Na frente do turno: ${table.map((r) => `${firstName(r.name)} ${r.turn}`).join(' · ')}.` : ''].filter(Boolean).join('\n'),
    },
  ];
}

/** O agendamento da rodada chegou: revela, ou agenda o resto do caminho. */
export async function fechoTick(ctx: ExtrasCtx, round: number, lockAt: number): Promise<Outgoing[]> {
  const r = (await readState<Rounds>(ctx.store, ROUNDS_KEY))?.rounds[round];
  if (!r || r.lockAt !== lockAt) return [];
  if (ctx.nowMs < lockAt) return [revealTick(ctx.groupJid, round, lockAt, ctx.nowMs)];
  if (ctx.nowMs > lockAt + DAY) return [];
  return fechoReveal(ctx, round);
}

/** Ao ligar o Fecho no grupo: agenda a revelação da rodada que já está aberta. */
export async function fechoOnSwitch(store: Store, groupJid: string, nowMs: number): Promise<Outgoing[]> {
  const rounds = await readState<Rounds>(store, ROUNDS_KEY);
  const n = openRound(rounds, nowMs);
  return n ? [revealTick(groupJid, n, rounds!.rounds[n].lockAt, nowMs)] : [];
}

