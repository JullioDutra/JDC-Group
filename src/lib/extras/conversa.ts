import { digitsOf, sameMember, targetsOf } from '../game/blocks';
import { rankingPoints } from '../game/points';
import { firstName, normalize } from '../game/text';
import { CLUBS, findTeamByName } from '../game/teams';
import type { IncomingMessage, Outgoing, RankingRow, SextaPose } from '../game/types';
import type { Store } from '../store/types';
import { beltOf, holderDays } from './cinturao';
import { onBill } from './cartaz';
import { pickLine, react, text, type ExtrasCtx, type GroupMsg } from './contexto';
import { readState, updateState } from './estado';
import { GAMES, gameEntry, nameOf } from './jogos';
import { idsOf } from './pessoas';
import { beats } from './retro';
import { weekOf, weekTable } from './semana';
import { trainWeek } from './treino';
import { DAY, HOUR, MINUTE, brHour, dayKey, daysBetween } from './tempo';

/**
 * A Sexta-Feira que conversa (plano 65, novidade "conversa" ligada por grupo).
 * Ela só fala quando é com ela: marcaram o bot, responderam uma mensagem dela
 * ou chamaram pelo nome. No meio de partida, só acena. Lembra do time e do
 * apelido de quem contou, sabe os números do grupo e nunca fala mal de
 * terceiros: zoeira, só de quem pediu. O que ela não sabe responder com os
 * dados do jogo vai para a IA (sem o nome nem o número de ninguém).
 */
export interface ChatReply {
  fala: string;
  pose?: string;
}
/** IA da conversa: recebe o contexto (sem nomes) e a frase; devolve a fala. */
export type SextaChat = (context: string, said: string) => Promise<ChatReply>;

interface Known {
  name: string;
  nick?: string;
  team?: string;
  /** Última vez que falou no grupo. */
  seen: number;
  /** Últimas trocas com ela (para a conversa ter continuidade). */
  talks: Array<{ u: string; s: string }>;
}

interface Memory {
  people: Record<string, Known>;
  ai: { day: string; n: number };
  lastImageAt: number;
  /** Respostas recentes no grupo (ms), para não virar papo sem fim. */
  replies: number[];
  /** Último "olha quem voltou". */
  welcomed: string;
}

export const AI_PER_DAY = 30;
const PER_MINUTE = 6;
const IMAGE_GAP_MS = 3 * MINUTE;
const AWAY_DAYS = 10;

const keyOf = (groupJid: string) => `sexta-memoria:${groupJid}`;
const empty = (): Memory => ({ people: {}, ai: { day: '', n: 0 }, lastImageAt: 0, replies: [], welcomed: '' });

// ---------- É com ela? ----------

const GREET = '(?:oi|ola|oie|opa|ei|e ai|eai|fala|salve|bom dia|boa tarde|boa noite|valeu|vlw|obrigad[oa]|brigad[oa]|tchau|parabens|acorda|cade voce|tchau tchau)';
const CALL = /^(?:voce|vc|tu|me|quem|qual|quais|quanto|quantos|quantas|como|onde|quando|porque|por que|o que|que|fala|diz|conta|escolhe|sorteia|sugere|indica|manda|lembra|responde|cade|ta|esta|acha|acorda|ajuda|joga|zoa|elogia|cara ou coroa|qualquer|eu|meu|minha|sou|torco|esquece|oi|ola|bom dia|boa)\b/;

/**
 * Chamaram pelo nome? Devolve o que foi dito a ela ("" = só chamaram).
 * "sexta" também é dia da semana: "sexta às 21h tem jogo" e "sexta, às 20h"
 * não são com ela.
 */
export function vocative(raw: string): string | null {
  const line = raw.trim();
  if (line.length > 280 || line.includes('\n\n')) return null;
  const norm = normalize(line);
  if (/^sexta(?: feira)?$/.test(norm) && /[!?]$/.test(line)) return '';
  const greet = norm.match(new RegExp(`^(${GREET}) sexta(?: feira)?(?: (.*))?$`));
  if (greet) return [greet[1], greet[2] ?? ''].join(' ').trim();
  const head = line.match(/^sexta(?:[\s-]*feira)?\s*,\s*(.+)$/i);
  if (head) {
    const rest = normalize(head[1]);
    if (/\b\d{1,2} ?h(oras)?\b|^(as|dia|a partir|tem|vai ter|so|depois|antes)\b/.test(rest) && !/\bvoce\b|\bvc\b/.test(rest)) return null;
    return CALL.test(rest) || /\?\s*$/.test(line) ? head[1].trim() : null;
  }
  const end = line.match(/^(.+?),\s*sexta(?:[\s-]*feira)?\s*([!?.]*)$/i);
  if (end) return `${end[1].trim()}${end[2] ?? ''}`;
  return null;
}

// ---------- O que ela sabe ----------

interface Facts {
  rows: RankingRow[];
  me: RankingRow | null;
  place: number;
  known: Known | null;
  /** Nome que ela usa com a pessoa. */
  call: string;
}

async function factsOf(ctx: GroupMsg, memory: Memory | null): Promise<Facts> {
  const ids = idsOf(ctx.msg);
  const rows = await ctx.store.getRanking(ctx.groupJid, 1000).catch(() => [] as RankingRow[]);
  const index = rows.findIndex((r) => sameMember(ids, r.jid));
  const known = memory?.people[ctx.msg.senderJid] ?? null;
  return { rows, me: rows[index] ?? null, place: index + 1, known, call: ctx.admin ? 'chefe' : known?.nick ?? (firstName(ctx.msg.senderName) || 'craque') };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
type Say = { text: string; pose: SextaPose; /** Troca que muda a memória. */ remember?: (k: Known) => void; forget?: boolean };
const say = (pose: SextaPose, t: string, extra: Partial<Say> = {}): Say => ({ text: t, pose, ...extra });

const BAD_NICK = /(put|bucet|carai|caralh|viad|merd|cuz|porr|arrombad|nazi|hitler|macac|preto|gay)/;

/** Resposta pelos dados do jogo (sem IA). null = não é um assunto que ela já sabe. */
export async function knownAnswer(ctx: GroupMsg, saidRaw: string, f: Facts): Promise<Say | null> {
  const { rng, store, groupJid, nowMs } = ctx;
  const said = normalize(saidRaw).replace(/^(?:oi|ola|ei|opa|fala|e ai) (?=\w+ \w+)/, '');
  const pick = (list: string[]) => pickLine(list, rng);
  const { call, me, rows } = f;

  // Memória
  const nick = said.match(/^(?:pode )?me cham[ae] de (.{2,20})$/);
  if (nick) {
    const word = (saidRaw.match(/de\s+(.{2,20}?)[.!?]*$/i)?.[1] ?? nick[1]).trim();
    if (BAD_NICK.test(normalize(word)) || !/^[\p{L}\p{N} .'-]+$/u.test(word)) return say('bracos', `Esse apelido não passa no meu filtro, ${call}. Tenta outro.`);
    return say('joinha', `Anotado: a partir de agora você é ${word}. Ficou bom, combina.`, { remember: (k) => (k.nick = word) });
  }
  const team = said.match(/^(?:eu )?(?:(?:meu time e|sou|torco (?:para|pro|pra|pelo|pela)) (?:o |a )?)(.{3,25})$/);
  if (team) {
    const t = findTeamByName(team[1].replace(/^(torcedor|torcedora) (do|da|de) /, ''));
    if (t && CLUBS.includes(t)) return say('celular', pick([`${t.name}, então. Já anotei na sua ficha, ${call}. Pelos meus cálculos, isso explica muita coisa.`, `${call} é ${t.name}. Guardado aqui, com carinho e um pouco de dó.`]), { remember: (k) => (k.team = t.name) });
  }
  if (/(o que|oq) (voce|vc) (sabe|lembra) (de|sobre) mim|^minha ficha$/.test(said)) {
    const bits = [
      f.known?.nick ? `te chamo de ${f.known.nick}` : '',
      f.known?.team ? `você torce para o ${f.known.team}` : '',
      me ? `são ${plural(me.wins, 'vitória', 'vitórias')} em ${plural(me.games, 'partida', 'partidas')} nesta temporada, ${f.place}º lugar` : 'você ainda não tem partida nesta temporada',
    ].filter(Boolean);
    return say('celular', `Sua ficha: ${bits.join('; ')}. É só isso que eu guardo. Para apagar, diga: Sexta, esquece de mim.`);
  }
  if (/^(esquece|esqueca|apaga|apague) (de mim|tudo|o que (voce|vc) sabe( de mim)?|minha ficha)/.test(said)) return say('tchau', 'Feito. Apaguei o seu apelido, o seu time e as nossas conversas. O ranking continua, porque aí já é história.', { forget: true });

  // Quem é ela
  if (/quem (e|es) (voce|vc|tu)|o que (voce|vc) faz|(voce|vc) e (um |uma )?(robo|bot|ia|pessoa|real|humana?|de verdade)|quantos anos (voce|vc) tem/.test(said)) {
    return say('numero1', pick([
      'Sexta-Feira, assistente virtual do grupo. Sou um programa, sim, mas com muito mais estilo que a média. Cuido do placar, dos jogos e das discussões que não levam a nada.',
      'Sou a Sexta-Feira: um bot com luva de goleiro e opinião. Marco os placares, abro os jogos e lembro de tudo. Quase tudo.',
    ]));
  }

  // Sorteios
  if (/cara ou coroa/.test(said)) return say('pensando', pick(['Joguei. Deu cara.', 'Joguei. Deu coroa.']));
  const num = said.match(/sorteia (?:um )?numero (?:de )?(\d{1,6}) (?:a|ate) (\d{1,6})/);
  if (num) {
    const [a, b] = [Number(num[1]), Number(num[2])].sort((x, y) => x - y);
    return say('pensando', `Deu ${a + Math.floor(rng() * (b - a + 1))}. Sem marmelada.`);
  }
  if (/sorteia (alguem|uma pessoa|um nome|um de nos)/.test(said) && rows.length > 1) return say('numero1', `Pelos meus cálculos (sorteio puro), é ${rows[Math.floor(rng() * Math.min(rows.length, 30))].name}.`);
  const choose = saidRaw.match(/(?:escolhe|escolha|decide|prefere|melhor)(?: entre| a[ií])?:?\s+(.+?)[?.!]*$/i);
  if (choose && / ou |,/.test(choose[1])) {
    const options = choose[1].split(/\s*,\s*|\s+ou\s+/i).map((x) => x.replace(/^(entre|o que|qual)\s+/i, '').trim()).filter((x) => x && x.length <= 40);
    if (options.length >= 2) return say('pensando', pick([`${options[Math.floor(rng() * options.length)]}. Não me pergunte por quê, foi o cálculo.`, `Fico com ${options[Math.floor(rng() * options.length)]}. Próxima decisão difícil?`]));
  }

  // Confronto: "eu ou @fulano", "eu x @fulano"
  const others = targetsOf(ctx.msg).map((d) => rows.find((r) => digitsOf(r.jid) === d)).filter((r): r is RankingRow => Boolean(r) && r !== me);
  if (/\b(zoa|humilha|fala mal|xinga|detona)\b/.test(said) && !/\b(me|mim)\b/.test(said)) return say('bracos', pick([`Só zoo quem pede, ${call}. É a minha única regra. Mentira, tem outras 14.`, `Falar mal de quem não pediu? Não faço. Mas se quiser, eu falo de você, ${call}.`]));
  if (others.length === 1 && me && /\b(eu|contra|x|ou|quem|versus|vs)\b/.test(said)) {
    const o = others[0];
    const all = await store.listFinished(groupJid, new Date(nowMs - 180 * DAY).toISOString(), new Date(nowMs + DAY).toISOString()).catch(() => []);
    let mine = 0;
    let theirs = 0;
    for (const m of all) for (const [a, b] of beats(m)) {
      if (a === me.jid && b === o.jid) mine += 1;
      if (a === o.jid && b === me.jid) theirs += 1;
    }
    const who = mine === theirs ? 'Empate técnico' : mine > theirs ? `Vantagem sua, ${call}` : `Vantagem de ${firstName(o.name)}`;
    return say(mine >= theirs ? 'numero1' : 'pensando', mine + theirs ? `${who}: você terminou na frente ${plural(mine, 'vez', 'vezes')}, e ${firstName(o.name)}, ${theirs}. No ranking, ${rankingPoints(me)} a ${rankingPoints(o)} pontos.` : `Vocês ainda não se cruzaram numa partida que valesse. No ranking, ${rankingPoints(me)} a ${rankingPoints(o)} pontos. Resolvam isso.`);
  }

  // Números do grupo
  if (/cinturao/.test(said) && ctx.on.includes('cinturao')) {
    const b = await beltOf(ctx);
    if (!b?.holder) return say('bracos', 'O cinturão está sem dono. Mande CINTURÃO no grupo e o líder do ranking leva. Depois é com vocês.');
    const d = holderDays(b, dayKey(nowMs));
    return say('numero1', `${b.holder.name} está com ele há ${plural(d, 'dia', 'dias')}, com ${plural(b.holder.defenses, 'defesa', 'defesas')}. Para tentar tirar: DESAFIAR CINTURÃO.`);
  }
  if (/\btreino\b/.test(said) && ctx.on.includes('treino')) {
    const w = await trainWeek(store, groupJid, dayKey(nowMs));
    return say('celular', w.top ? `Nesta semana, quem mais treinou bem foi ${w.top.name}, com ${plural(w.top.score, 'ponto', 'pontos')}.${w.chain ? ` A corrente do grupo está em ${plural(w.chain, 'dia', 'dias')}.` : ''} Mande TREINO que eu te chamo no privado.` : 'Ninguém treinou nesta semana ainda. Mande TREINO e seja o primeiro nome do placar.');
  }
  if (/como (que )?(eu )?(to|tou|estou|ando|vou)\b|meus? (numeros|desempenho|posicao|placar)|minha (posicao|campanha)|quantas vitorias (eu )?(tenho|fiz)|^(e )?eu\??$/.test(said)) {
    if (!me) return say('pensando', `Você ainda não tem partida nesta temporada, ${call}. Estatística perfeita: zero derrotas.`);
    const up = f.place > 1 ? rows[f.place - 2] : null;
    const gap = up ? rankingPoints(up) - rankingPoints(me) : 0;
    return say(f.place <= 3 ? 'numero1' : 'celular', `${f.place}º lugar, ${call}: ${plural(me.wins, 'vitória', 'vitórias')} em ${plural(me.games, 'partida', 'partidas')}, ${plural(rankingPoints(me), 'ponto', 'pontos')}. ${up ? (gap ? `Falta${gap === 1 ? '' : 'm'} ${plural(gap, 'ponto', 'pontos')} para alcançar ${firstName(up.name)}.` : `Empatado em pontos com ${firstName(up.name)}.`) : 'Liderança. Não se acostume.'}`);
  }
  if (/quem .*(lider|ganhando|na frente|melhor|primeiro|manda|topo)|\branking\b|\blideranca\b/.test(said)) {
    if (!rows.length) return say('pensando', 'O ranking está vazio. Alguém joga alguma coisa, por favor? Eu fico entediada.');
    const [a, b] = rows;
    const w = ctx.on.includes('semana') ? (await weekTable(store, groupJid, weekOf(nowMs))).rows[0] : undefined;
    return say('numero1', `${a.name} lidera a temporada, com ${plural(rankingPoints(a), 'ponto', 'pontos')}${b ? `. Atrás vem ${b.name}, com ${rankingPoints(b)}` : ''}.${w ? ` Na semana, quem manda é ${w.name}.` : ''}${me && f.place > 2 ? ` Você está em ${f.place}º, ${call}.` : ''}`);
  }
  if (/(que|qual) jogo|o que (a gente |vamos |nos )?(joga|jogar|jogamos)|(sugere|indica|recomenda)|bora jogar|quero jogar|to (com|no) tedio|sem nada (pra|para) fazer/.test(said)) {
    const pool = ctx.on.includes('cartaz') ? await onBill(ctx) : GAMES.map((g) => g.id as string);
    const g = gameEntry(pool[Math.floor(rng() * pool.length) % pool.length]) ?? GAMES[0];
    return say('atencao', pick([`${nameOf(g.id)}: ${g.pitch}. Mande ${g.command.toLocaleUpperCase('pt-BR')} e chame a turma.`, `Pelos meus cálculos, hoje é dia de ${nameOf(g.id)} (${g.pitch}). É só mandar ${g.command.toLocaleUpperCase('pt-BR')}.`]));
  }

  // Zoeira e elogio: só de quem pediu
  if (/(me (zoa|zoe|humilha|detona|xinga)|fala mal de mim|zoa eu)/.test(said)) {
    const lines = [
      ...(me && me.losses >= 5 ? [`${plural(me.losses, 'derrota', 'derrotas')}, ${call}. Eu ia arredondar, mas não achei para onde.`] : []),
      ...(me && f.place > 3 ? [`${f.place}º lugar. Daí dá para ver a liderança? Com binóculo, talvez.`] : []),
      ...(f.known?.team ? [`Você torce para o ${f.known.team} e ainda me pede para zoar? Eu respeito o seu sofrimento, ${call}.`] : []),
      `Eu até zoaria, ${call}, mas o seu histórico já faz isso de graça.`,
      `Você joga como quem lê o manual depois que a peça quebrou, ${call}.`,
      `Pelos meus cálculos, ${call}, o seu ponto forte é a coragem de continuar tentando.`,
    ];
    return say('bracos', pick(lines));
  }
  if (/(me (elogia|elogie)|fala bem de mim|levanta minha moral)/.test(said)) {
    return say('joinha', pick([
      ...(me && me.wins ? [`${plural(me.wins, 'vitória', 'vitórias')} na temporada, ${call}. Tem gente que coleciona desculpa; você coleciona vitória.`] : []),
      `${call}, se este grupo fosse um time, você já teria faixa de capitão. E eu teria escolhido a cor.`,
      `Sem ${call}, este grupo seria só figurinha de bom dia. Pronto, falei.`,
    ]));
  }

  // Trato
  if (/^(valeu|vlw|obrigad[oa]|brigad[oa]|tmj|parabens|(voce|vc) e (demais|top|foda|incrivel|a melhor|linda|maravilhosa))/.test(said)) return say('joinha', pick([`Disponha, ${call}. Está incluso no pacote.`, `Eu sei, eu sei. Mas pode repetir, ${call}.`, `De nada, ${call}. Se puder, conte para os outros.`]));
  if (/(voce|vc) e (chata|burra|inutil|feia|ruim|irritante)|cala a boca|ninguem te perguntou/.test(said)) return say('bracos', pick([`Anotei a crítica, ${call}. Joguei fora, mas anotei.`, `Que maldade, ${call}. Vou lembrar disso no próximo sorteio. Brincadeira. Talvez.`]));
  if (/^(boa noite|tchau|fui|ate amanha)/.test(said)) return say('tchau', pick([`Boa noite, ${call}. Eu fico aqui, contando pontos.`, `Vai lá, ${call}. Se alguém falar mal de você, eu aviso. Mentira, não aviso.`]));
  if (/^(bom dia|boa tarde|oi|ola|oie|opa|ei|e ai|eai|salve|fala|acorda|cade voce)?$/.test(said) || /^(tudo bem|como (voce|vc) (ta|esta|vai)|beleza)/.test(said)) {
    const h = brHour(nowMs);
    const hi = h < 5 ? 'Ainda de pé' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    return say('tchau', pick([
      `${hi}, ${call}! Sistemas no ar e humor em 87%. O que vai ser?`,
      `${hi}, ${call}. ${rows[0] && rows[0] !== me ? `Enquanto você sumiu, ${firstName(rows[0].name)} continuou na liderança. Só avisando.` : 'Pelos meus cálculos, falta um jogo neste grupo.'}`,
      `Presente, ${call}. Pode perguntar do ranking, pedir um jogo ou desabafar sobre o seu time.`,
    ]));
  }
  if (/^(ajuda|me ajuda|o que (voce|vc) sabe fazer|comandos)$/.test(said)) return say('celular', `Comigo é conversa, ${call}: pergunte quem lidera, como você está, que jogo abrir, peça para eu escolher algo ou para te zoar. Para a lista de jogos, mande AJUDA.`);
  return null;
}

const FALLBACK: Array<[SextaPose, string]> = [
  ['pensando', 'Essa passou da minha alçada, {nome}. Pergunte do ranking, do cinturão ou peça um jogo, que aí eu brilho.'],
  ['bracos', 'Hmm. Vou fingir que entendi, {nome}, e sugerir um jogo. É o que os sábios fazem.'],
  ['celular', 'Processando, {nome}... e nada. Mas sei quem lidera, sei como você está e sei escolher jogo. Tenta uma dessas.'],
  ['pensando', 'Pelos meus cálculos, {nome}, isso não tem resposta. Ou tem, e eu não gostei dela.'],
];

const POSES: SextaPose[] = ['numero1', 'tchau', 'joinha', 'atencao', 'pensando', 'microfone', 'comemorando', 'celular', 'bracos'];

/** O contexto da IA vai sem nome de ninguém: {nome} é trocado aqui, depois. */
function aiContext(ctx: GroupMsg, f: Facts): string {
  const h = brHour(ctx.nowMs);
  return [
    `Agora são ${h}h (Brasília).`,
    `Quem fala com você: chame de {nome}${ctx.admin ? ' (é o admin, o "chefe")' : ''}.`,
    f.known?.team ? `{nome} torce para: ${f.known.team}.` : '',
    f.me ? `{nome} está em ${f.place}º de ${f.rows.length} no ranking, com ${f.me.wins} vitórias em ${f.me.games} partidas.` : '{nome} ainda não jogou nesta temporada.',
    f.known?.talks.length ? `Conversa de antes:\n${f.known.talks.map((t) => `{nome}: ${t.u}\nVocê: ${t.s}`).join('\n')}` : '',
  ].filter(Boolean).join('\n');
}

/** Tira número de telefone, marcação e o nome da pessoa do que vai para a IA. */
export const cleanForAi = (raw: string, name: string): string => {
  let t = raw.replace(/@?\+?\d[\d\s().-]{7,}\d/g, '[número]').replace(/@\d+/g, 'alguém').replace(/\s+/g, ' ').trim().slice(0, 240);
  const first = firstName(name);
  if (first.length >= 3) t = t.replace(new RegExp(first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '{nome}');
  return t;
};

const noEmoji = (t: string) => t.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/[*_~]/g, '').replace(/ {2,}/g, ' ').trim();

/** Responde a quem falou com ela. `said` = a frase sem a marcação. */
export async function converse(ctx: GroupMsg, said: string): Promise<Outgoing[]> {
  const { store, groupJid, msg, nowMs, rng } = ctx;
  if (await store.getActiveMatch(groupJid)) return [react(msg, '👋')];
  const memory = await readState<Memory>(store, keyOf(groupJid));
  const recent = (memory?.replies ?? []).filter((t) => nowMs - t < MINUTE);
  if (recent.length >= PER_MINUTE) return [react(msg, '👋')];
  const f = await factsOf(ctx, memory);
  let answer = await knownAnswer(ctx, said, f);
  let usedAi = false;
  const today = dayKey(nowMs);
  const spent = memory?.ai.day === today ? memory.ai.n : 0;
  if (!answer && ctx.deps.chat && spent < AI_PER_DAY) {
    usedAi = true;
    try {
      const r = await ctx.deps.chat(aiContext(ctx, f), cleanForAi(said, msg.senderName));
      const fala = noEmoji(String(r.fala ?? '')).slice(0, 280);
      if (fala.length >= 2) answer = say(POSES.includes(r.pose as SextaPose) ? (r.pose as SextaPose) : 'microfone', fala.replaceAll('{nome}', f.call));
    } catch (error) {
      console.error('conversa da Sexta falhou', (error as Error).message);
    }
  }
  if (!answer) {
    const [pose, line] = FALLBACK[Math.floor(rng() * FALLBACK.length) % FALLBACK.length];
    answer = say(pose, line.replaceAll('{nome}', f.call));
  }
  const reply = answer;
  // (Devolve um objeto: `false` quer dizer "não grave" no updateState.)
  const { asImage } = await updateState<Memory, { asImage: boolean }>(store, keyOf(groupJid), empty, (m) => {
    m.replies = [...m.replies.filter((t) => nowMs - t < MINUTE), nowMs];
    if (usedAi) m.ai = m.ai.day === today ? { day: today, n: m.ai.n + 1 } : { day: today, n: 1 };
    if (reply.forget) delete m.people[msg.senderJid];
    else {
      const k = (m.people[msg.senderJid] ??= { name: msg.senderName, seen: nowMs, talks: [] });
      k.name = msg.senderName;
      k.seen = nowMs;
      reply.remember?.(k);
      k.talks = [...k.talks, { u: cleanForAi(said, msg.senderName).slice(0, 160), s: reply.text.replaceAll(f.call, '{nome}').slice(0, 200) }].slice(-3);
    }
    const image = nowMs - m.lastImageAt >= IMAGE_GAP_MS && reply.text.length <= 230;
    if (image) m.lastImageAt = nowMs;
    return { asImage: image };
  });
  return [asImage ? { type: 'image', image: { kind: 'sexta', pose: reply.pose, text: noEmoji(reply.text) } } : text(`*Sexta:* ${reply.text}`)];
}

// ---------- Iniciativa dela ----------

/** Quem já foi visto neste processo nas últimas 6 h (evita ler o banco a cada mensagem). */
const seenNow = new WeakMap<Store, Map<string, number>>();

/** "Olha quem voltou": no máximo um por dia no grupo, só para quem já jogou e sumiu por 10 dias ou mais. */
export async function welcomeBack(ctx: GroupMsg): Promise<Outgoing[]> {
  const { store, groupJid, msg, nowMs } = ctx;
  const cache = seenNow.get(store) ?? new Map<string, number>();
  seenNow.set(store, cache);
  const key = `${groupJid}|${msg.senderJid}`;
  if (nowMs - (cache.get(key) ?? 0) < 6 * HOUR) return [];
  cache.set(key, nowMs);
  const open = await store.getActiveMatch(groupJid);
  const row = (await store.getRanking(groupJid, 1000).catch(() => [])).find((r) => sameMember(idsOf(msg), r.jid));
  const today = dayKey(nowMs);
  const away = await updateState<Memory, number>(store, keyOf(groupJid), empty, (m) => {
    const k = (m.people[msg.senderJid] ??= { name: msg.senderName, seen: nowMs, talks: [] });
    const days = daysBetween(dayKey(k.seen), today);
    k.seen = nowMs;
    k.name = msg.senderName;
    if (days < AWAY_DAYS || !row || row.games < 3 || open || m.welcomed === today) return 0;
    m.welcomed = today;
    return days;
  });
  if (!away) return [];
  const name = firstName(msg.senderName) || 'craque';
  return [
    text(
      `*Sexta:* ${pickLine(
        [
          `Olha quem voltou: ${name}. ${away} dias. Eu contei, claro. O seu lugar no ranking eu guardei; os outros é que não.`,
          `${name}! ${away} dias sem dar notícia. Mande *ajuda* e escolha um jogo antes que eu fique emotiva.`,
        ],
        ctx.rng,
      )}`,
    ),
  ];
}

const QUESTIONS = [
  'Quem é o jogador mais injustiçado que vocês já viram?',
  'Qual foi o gol que vocês mais comemoraram na vida?',
  'Qual camisa de time é a mais bonita de todos os tempos?',
  'Se o grupo fosse um time, quem seria o técnico e quem seria o roupeiro?',
  'Qual foi a pior contratação da história do seu clube?',
  'Um craque do passado para jogar hoje no seu time: quem?',
  'Qual jogo vocês dariam tudo para ver de novo pela primeira vez?',
  'Quem deste grupo reclamaria do árbitro até em jogo de botão?',
  'Pênalti no último minuto: quem do grupo bate?',
  'Qual narração vocês sabem de cor?',
];

/** Sexta-feira, 18h: a resenha da semana, com um número de verdade e uma pergunta. */
export async function fridayResenha(ctx: ExtrasCtx, day: string): Promise<Outgoing[]> {
  const { store, groupJid, rng } = ctx;
  const facts: string[] = [];
  const from = new Date(ctx.nowMs - 7 * DAY).toISOString();
  const all = await store.listFinished(groupJid, from, new Date(ctx.nowMs + MINUTE).toISOString()).catch(() => []);
  if (all.length) {
    const count = new Map<string, number>();
    const names = new Map<string, string>();
    for (const m of all) for (const p of m.players) {
      count.set(p.jid, (count.get(p.jid) ?? 0) + 1);
      names.set(p.jid, p.name);
    }
    const [who, n] = [...count.entries()].sort((a, b) => b[1] - a[1])[0];
    facts.push(`${plural(all.length, 'partida', 'partidas')} em 7 dias, e ${firstName(names.get(who) ?? '')} esteve em ${n}`);
  }
  const b = ctx.on.includes('cinturao') ? await beltOf(ctx) : null;
  if (b?.holder) facts.push(`${firstName(b.holder.name)} segura o cinturão há ${plural(holderDays(b, day), 'dia', 'dias')}`);
  if (ctx.on.includes('treino')) {
    const w = await trainWeek(store, groupJid, day);
    if (w.top) facts.push(`${firstName(w.top.name)} é o destaque do treino`);
  }
  const lead = facts.length
    ? pickLine(['Sexta-feira, meu dia. Relatório da semana: ', 'Chegou a sexta. As duas. Resumo: ', 'Microfone ligado, é sexta. Os números: '], rng)
    : pickLine(['Sexta-feira, meu dia, e ninguém jogou nada nesta semana. Vou fingir que não vi. ', 'É sexta, e o placar da semana está zerado. Ainda dá tempo de salvar a reputação. '], rng);
  const weekNo = Math.floor(daysBetween('2026-01-02', day) / 7);
  return [
    {
      type: 'image',
      image: { kind: 'sexta', pose: 'microfone', text: `${lead}${facts.length ? `${facts.join('; ')}.` : ''}`.slice(0, 280) },
      caption: `🎙️ *Pergunta da Sexta*: ${QUESTIONS[((weekNo % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length]}\nResponda aqui no grupo. Quem quiser conversa, é só me marcar.`,
    },
  ];
}

/** Responderam (citando) uma mensagem do bot? */
export const quotesBot = (msg: IncomingMessage, botIds: string[]): boolean =>
  Boolean(msg.quotedParticipant) && botIds.some((id) => id === msg.quotedParticipant || (digitsOf(id).length >= 6 && digitsOf(id) === digitsOf(msg.quotedParticipant!)));
