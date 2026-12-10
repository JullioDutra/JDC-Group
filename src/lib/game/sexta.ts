import type { Store } from '../store/types';
import { digitsOf } from './blocks';
import { firstName, normalize } from './text';
import type { IncomingMessage, Outgoing, SextaPose } from './types';
import { setSextaReactions, sextaReactionsOn } from './sexta-reacoes';

/**
 * Sexta-Feira, a mascote do bot (plano 49). Aparece só em três lugares:
 * nas novidades, quando alguém marca o número do bot no grupo e quando o
 * admin manda "sexta: texto" (ou "sexta joinha: texto") no grupo.
 * Personalidade: assistente de IA leal ao admin (o "chefe"), rápida, de
 * humor seco, que fala com números ("pelos meus cálculos...").
 */

/** Poses, na ordem da folha de poses. `word` é a palavra do comando; `words`, os sinônimos aceitos. */
export const SEXTA_POSES: Array<{ pose: SextaPose; word: string; words: string[] }> = [
  { pose: 'tchau', word: 'tchau', words: ['tchau', 'oi', 'ola', 'acenando', 'aceno'] },
  { pose: 'joinha', word: 'joinha', words: ['joinha', 'beleza', 'ok', 'legal', 'positivo'] },
  { pose: 'atencao', word: 'atenção', words: ['atencao', 'alerta', 'dedo'] },
  { pose: 'microfone', word: 'microfone', words: ['microfone', 'mic', 'anuncio', 'aviso', 'locutora'] },
  { pose: 'pensando', word: 'pensando', words: ['pensando', 'pensativa', 'hmm', 'duvida', 'desconfiada'] },
  { pose: 'celular', word: 'celular', words: ['celular', 'zap', 'telefone', 'digitando'] },
  { pose: 'bracos', word: 'braços', words: ['bracos', 'bracos cruzados', 'cruzada', 'seria', 'brava'] },
  { pose: 'comemorando', word: 'comemorando', words: ['comemorando', 'comemora', 'festa', 'gol', 'vitoria'] },
  { pose: 'numero1', word: 'luva', words: ['luva', 'numero 1', 'numero1', 'n1', 'torcida'] },
];

/** Pose pelo nome digitado (sem acento, minúsculo); null se não conhecer. */
export function poseFromWords(words: string): SextaPose | null {
  const key = normalize(words);
  return SEXTA_POSES.find((p) => p.words.includes(key))?.pose ?? null;
}

/** Pose escolhida pelo texto quando o admin não diz qual. */
export function autoPose(text: string): SextaPose {
  const t = normalize(text);
  if (/\b(parabens|campe[aã]o|campea|venceu|ganhou|vitoria|gol|bora|comemora)/.test(t)) return 'comemorando';
  if (/\?\s*$/.test(text.trim())) return 'pensando';
  if (/\b(oi|ola|bom dia|boa tarde|boa noite|tchau|bem-vind|bem vind)/.test(t)) return 'tchau';
  return 'microfone';
}

/** Quanto a Sexta fala numa imagem (letras). */
export const SEXTA_TEXT_MAX = 280;

const HEAD = /^\s*sexta(?:[\s-]*feira)?(?=[\s,:;\-–]|$)/i;
const POSES_COMMAND = /^(sexta(-| )?feira poses|sexta poses|poses( da)? sexta(-| )?feira|poses da sexta)$/;
const STATUS_COMMAND = /^sexta(-| )?(feira )?(status|diagnostico|teste)$/;
const REACTIONS_COMMAND = /^sexta(-| )?(feira )?(reacoes|reacao|reagir) (on|off|ligar|desligar|ligada|desligada|ligadas|desligadas|liga|desliga)$/;
const LEARN_COMMAND = /^sexta(-| )?(feira )?(aprender|aprenda|aprende|sou eu|esse e o bot|este e o bot)\b/;
/** Palavras de pose aceitas sem os dois-pontos ("sexta joinha Mandaram bem"): só os nomes, sem sinônimos comuns na conversa. */
const BARE_POSES: Array<[string, SextaPose]> = [
  ['bracos cruzados', 'bracos'], ['tchau', 'tchau'], ['joinha', 'joinha'], ['atencao', 'atencao'], ['microfone', 'microfone'],
  ['pensando', 'pensando'], ['celular', 'celular'], ['bracos', 'bracos'], ['comemorando', 'comemorando'], ['luva', 'numero1'],
];

export type SextaCommand =
  | { kind: 'poses' }
  | { kind: 'help' }
  | { kind: 'status' }
  | { kind: 'learn' }
  | { kind: 'reactions'; on: boolean }
  | { kind: 'say'; pose: SextaPose; text: string; /** Número do grupo (só no privado: "sexta 2: texto"). */ group?: number }
  | { kind: 'badPose'; word: string }
  | { kind: 'tooLong'; size: number };

/**
 * Comandos da Sexta: "sexta: texto", "sexta joinha: texto", "sexta joinha texto",
 * "sexta fala texto", "sexta poses", "sexta status",
 * "sexta aprender @bot" e "sexta" sozinho (ajuda). No privado (privateChat),
 * o número do grupo pode vir logo depois: "sexta 2 joinha: texto".
 * null = não é comando da Sexta (ex.: "sexta tem jogo?").
 */
export function parseSextaCommand(raw: string, privateChat = false): SextaCommand | null {
  const norm = normalize(raw);
  if (POSES_COMMAND.test(norm)) return { kind: 'poses' };
  if (STATUS_COMMAND.test(norm)) return { kind: 'status' };
  if (LEARN_COMMAND.test(norm)) return { kind: 'learn' };
  const reactions = norm.match(REACTIONS_COMMAND);
  if (reactions) return { kind: 'reactions', on: !/^(off|desl)/.test(reactions[4]) };
  if (/^sexta(-| )?(feira)?$/.test(norm)) return { kind: 'help' };
  const head = raw.match(HEAD);
  if (!head) return null;
  let rest = raw.slice(head[0].length);
  let group: number | undefined;
  if (privateChat) {
    const num = rest.match(/^\s*(\d{1,2})(?=[\s:,]|$)/);
    if (num) {
      group = Number(num[1]);
      rest = rest.slice(num[0].length);
    }
  }
  let poseWords = '';
  let body: string | null = null;
  let pose: SextaPose | null = null;
  const colon = rest.match(/^([^:\n]{0,30}):\s*([\s\S]+)$/);
  const verb = rest.match(/^\s+(?:fala|fale|diz|diga)\s+([\s\S]+)$/i);
  if (colon) {
    poseWords = colon[1].trim();
    body = colon[2];
  } else if (verb) body = verb[1];
  else {
    // Sem dois-pontos: vale se a primeira palavra for o nome de uma pose ("sexta joinha Mandaram bem").
    const words = rest.trim();
    const key = normalize(words);
    const hit = BARE_POSES.find(([w]) => key === w || key.startsWith(`${w} `));
    if (hit) {
      pose = hit[1];
      body = words.split(/\s+/).slice(hit[0].split(' ').length).join(' ');
    } else if (privateChat && group !== undefined && words) body = words;
  }
  if (body === null) return null;
  const text = body.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (!text) return pose || poseWords ? { kind: 'help' } : null;
  if (poseWords) {
    pose = poseFromWords(poseWords);
    // "sexta às 21:30 tem jogo" não é comando: só reclama de pose com uma ou duas palavras, sem número.
    if (!pose) return /\d/.test(poseWords) || poseWords.split(/\s+/).length > 2 ? null : { kind: 'badPose', word: poseWords };
  }
  if (text.length > SEXTA_TEXT_MAX) return { kind: 'tooLong', size: text.length };
  return { kind: 'say', pose: pose ?? autoPose(text), text, ...(group !== undefined ? { group } : {}) };
}

export const SEXTA_POSES_HELP = SEXTA_POSES.map((p) => p.word).join(', ');

export const SEXTA_HELP = [
  '🤖 *Sexta-Feira* — comandos do admin',
  '• *sexta: texto* — ela posta a imagem falando o texto (ela escolhe a pose)',
  '• *sexta joinha: texto* ou *sexta joinha texto* — com a pose',
  `   Poses: ${SEXTA_POSES_HELP}`,
  '• *sexta poses* — a folha com todas as poses',
  '• No privado do bot: *sexta 2: texto* posta no grupo 2 (*grupos* lista os números)',
  '• *sexta status* — mostra se ela reconhece quando marcam o bot',
  '• *sexta aprender @bot* — marque o bot junto, para ela aprender o id dela',
  '• *sexta reações off* / *sexta reações on* (no grupo) — desliga ou liga as reações de sequência, marco e azarão',
].join('\n');

/** Ids do bot que o admin ensinou com "sexta aprender @bot" (ficam guardados). */
const LEARNED_KEY = 'sexta:bot-ids';

export async function learnedBotIds(store: Store): Promise<string[]> {
  const saved = (await store.getImportState(LEARNED_KEY).catch(() => null)) as { ids?: unknown } | null;
  return Array.isArray(saved?.ids) ? saved!.ids.filter((x): x is string => typeof x === 'string') : [];
}

/** Ids do bot: os que a Evolution informa e os ensinados pelo admin. */
export async function allBotIds(store: Store, fromProvider?: () => Promise<string[]>): Promise<string[]> {
  const [provided, learned] = await Promise.all([fromProvider ? fromProvider().catch(() => [] as string[]) : Promise.resolve([] as string[]), learnedBotIds(store)]);
  return [...new Set([...provided, ...learned])];
}

/** Marcados na mensagem: os ids da marcação e os "@123..." do texto. */
function markedIds(msg: IncomingMessage): string[] {
  const typed = [...msg.text.matchAll(/@(\d{6,})/g)].map((m) => m[1]);
  return [...(msg.mentions ?? []), ...typed];
}

const tail = (id: string) => `…${digitsOf(id).slice(-4)}${id.endsWith('@lid') ? ' (@lid)' : ''}`;

export interface SextaContext {
  store: Store;
  botIds?: () => Promise<string[]>;
  listGroups?: () => Promise<Array<{ jid: string; name: string }>>;
}

/** Comando do admin (grupo ou privado). null = não é com a Sexta (ou quem mandou não é admin). */
export async function handleSextaAdmin(msg: IncomingMessage, admin: boolean, ctx: SextaContext): Promise<Outgoing[] | null> {
  if (!admin) return null;
  const cmd = parseSextaCommand(msg.text, Boolean(msg.private));
  if (!cmd) return null;
  const say = (t: string): Outgoing => ({ type: 'text', text: t });
  switch (cmd.kind) {
    case 'help':
      return [say(SEXTA_HELP)];
    case 'poses':
      if (msg.private) return [{ type: 'image', image: { kind: 'sextaPoses' }, caption: `Poses: ${SEXTA_POSES_HELP}.\nNo grupo: *sexta joinha: texto*.` }];
      return [
        { type: 'dm', to: msg.senderJid, name: msg.senderName, text: `Poses da Sexta-Feira: ${SEXTA_POSES_HELP}.\nNo grupo: *sexta joinha: texto* (ou *sexta: texto*, e eu escolho a pose).`, image: { kind: 'sextaPoses' }, failNote: '❌ Não consegui mandar as poses no seu privado.' },
        say('📩 Mandei as poses da Sexta-Feira no seu privado.'),
      ];
    case 'badPose':
      return [say(`Não conheço a pose *${cmd.word}*. Poses: ${SEXTA_POSES_HELP}.\nEx.: *sexta joinha: Mandaram bem!*`)];
    case 'tooLong':
      return [say(`Texto grande demais para a Sexta-Feira (${cmd.size} letras). Ela fala até ${SEXTA_TEXT_MAX}.`)];
    case 'status': {
      const [provided, learned] = await Promise.all([ctx.botIds ? ctx.botIds().catch(() => [] as string[]) : Promise.resolve([] as string[]), learnedBotIds(ctx.store)]);
      const all = [...new Set([...provided, ...learned])];
      const lid = all.some((id) => id.endsWith('@lid'));
      return [
        say(
          [
            '🤖 *Sexta-Feira: status*',
            `• Ids do bot que eu conheço: ${all.length ? all.map(tail).join(', ') : 'nenhum'}`,
            `• Ensinados pelo admin: ${learned.length ? learned.map(tail).join(', ') : 'nenhum'}`,
            lid
              ? '• Sei o @lid do bot: respondo quando me marcam. ✅'
              : '• Não sei o @lid do bot: se marcarem e eu não responder, mande *sexta aprender* e marque o bot na mesma mensagem.',
            ...(msg.private ? [] : [`• Reações neste grupo: ${(await sextaReactionsOn(ctx.store, msg.groupJid)) ? 'ligadas' : 'desligadas'}`]),
          ].join('\n'),
        ),
      ];
    }
    case 'reactions':
      if (msg.private) return [say(`Mande no grupo: *sexta reações ${cmd.on ? 'on' : 'off'}*.`)];
      await setSextaReactions(ctx.store, msg.groupJid, cmd.on);
      return [
        say(
          cmd.on
            ? 'Reações ligadas, chefe. Sequência de vitórias, marco e azarão: eu aviso.'
            : 'Reações desligadas neste grupo, chefe. Eu continuo contando, só não comento.',
        ),
      ];
    case 'learn': {
      const ids = [...new Set(markedIds(msg))].filter((id) => digitsOf(id).length >= 6);
      if (!ids.length) return [say('Marque o bot na mesma mensagem: *sexta aprender @Bot*.')];
      const known = await learnedBotIds(ctx.store);
      await ctx.store.setImportState(LEARNED_KEY, { ids: [...new Set([...known, ...ids])].slice(-8) });
      return [say(`Pronto, chefe. Anotei: ${ids.map(tail).join(', ')}. Agora, quando marcarem esse id, eu respondo.`)];
    }
    case 'say': {
      const image: Outgoing = { type: 'image', image: { kind: 'sexta', pose: cmd.pose, text: cmd.text } };
      if (!msg.private) return [image];
      // No privado: posta no grupo escolhido (como o "falar 2 texto").
      let groups: Array<{ jid: string; name: string }> = [];
      try {
        groups = (await ctx.listGroups?.()) ?? [];
      } catch (error) {
        console.error('listar grupos falhou', error);
        return [say('Não consegui buscar os grupos agora. Tente de novo em instantes.')];
      }
      if (!groups.length) return [say('Não achei nenhum grupo do bot.')];
      const index = cmd.group !== undefined ? cmd.group - 1 : groups.length === 1 ? 0 : -1;
      const list = groups.map((g, i) => `${i + 1}. ${g.name}`).join('\n');
      if (index < 0 || index >= groups.length) return [say(`Diga o número do grupo: *sexta 2: texto* (ou *sexta 2 joinha: texto*).\n\n${list}`)];
      const group = groups[index];
      return [
        { type: 'dm', to: group.jid, name: group.name, text: '', image: { kind: 'sexta', pose: cmd.pose, text: cmd.text }, failNote: `❌ Não consegui postar no grupo *${group.name}*.` },
        say(`✅ A Sexta-Feira falou no grupo *${group.name}*.`),
      ];
    }
  }
}

// ---------- quando marcam o bot ----------

/** Alguém marcou o bot? (compara o id inteiro e os dígitos, para número e @lid) */
export function mentionsBot(msg: IncomingMessage, botIds: string[]): boolean {
  if (!botIds.length) return false;
  const digits = botIds.map(digitsOf).filter((d) => d.length >= 6);
  return markedIds(msg).some((m) => botIds.includes(m) || digits.includes(digitsOf(m)));
}

/** A mensagem marca alguém? (só então vale buscar os ids do bot) */
export const hasMarks = (msg: IncomingMessage) => Boolean(msg.mentions?.length) || /@\d{6,}/.test(msg.text);

/** Tira do texto as marcações do bot ("@5511... ajuda" vira "ajuda"); as outras ficam. */
export function stripBotMention(text: string, botIds: string[]): string {
  const digits = new Set(botIds.map(digitsOf).filter((d) => d.length >= 6));
  return text
    .replace(/@(\d{6,})/g, (all, d: string) => (digits.has(d) ? '' : all))
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/** Uma resposta por minuto em cada grupo; no meio disso, só um 👋 na mensagem. */
export const MENTION_COOLDOWN_MS = 60_000;
const cooldownKey = (groupJid: string) => `sexta-mencao:${groupJid}`;

type Line = { pose: SextaPose; text: (name: string) => string };

const GROUP_LINES: Line[] = [
  { pose: 'tchau', text: (n) => `Oi, ${n}! Sexta-Feira na escuta. Quer jogar? Manda AJUDA que eu mostro os jogos.` },
  { pose: 'pensando', text: (n) => `Me chamou, ${n}? Pelos meus cálculos, você quer jogar. Manda AJUDA.` },
  { pose: 'celular', text: (n) => `Tô de olho no grupo, ${n}. Manda AJUDA para ver os jogos, ou NOVIDADES para ver o que mudou.` },
  { pose: 'joinha', text: (n) => `Presente, ${n}! Para jogar, manda AJUDA. Para reclamar, fala com o chefe.` },
  { pose: 'atencao', text: (n) => `Opa, ${n}! Eu sou a Sexta-Feira, a assistente do grupo. Manda AJUDA e escolhe um jogo.` },
  { pose: 'bracos', text: (n) => `Marcou, eu vim. ${n}, manda AJUDA que eu mostro os jogos. Rapidinho.` },
];

const BOSS_LINES: Line[] = [
  { pose: 'joinha', text: () => 'Pode falar, chefe. Sistemas no ar e grupo sob controle.' },
  { pose: 'atencao', text: () => 'Às ordens, chefe! Os comandos de admin estão na AJUDA ADM, no privado.' },
  { pose: 'celular', text: () => 'Tô on, chefe. Pelos meus cálculos, hoje sai jogo.' },
  { pose: 'microfone', text: () => 'Chamou, chefe? Microfone ligado e grupo na escuta.' },
];

/**
 * Resposta da Sexta-Feira quando marcam o bot num grupo ativo: imagem com
 * uma fala dela (o admin é o "chefe"). Uma por minuto por grupo; antes disso,
 * só reage com 👋 para não encher o grupo.
 */
export async function sextaMentionReply(msg: IncomingMessage, store: Store, admin: boolean, nowMs: number, rng: () => number): Promise<Outgoing[]> {
  if (!msg.groupJid.endsWith('@g.us')) return [];
  if (!(await store.isGroupActive(msg.groupJid))) return [];
  const last = (await store.getImportState(cooldownKey(msg.groupJid)).catch(() => null)) as { at?: number } | null;
  if (last?.at && nowMs - last.at < MENTION_COOLDOWN_MS) {
    return [{ type: 'react', messageId: msg.id, senderJid: msg.senderJid, emoji: '👋', participant: msg.keyParticipant ?? msg.senderJid }];
  }
  await store.setImportState(cooldownKey(msg.groupJid), { at: nowMs }).catch(() => undefined);
  const lines = admin ? BOSS_LINES : GROUP_LINES;
  const line = lines[Math.floor(rng() * lines.length) % lines.length];
  const name = firstName(msg.senderName || '') || 'craque';
  return [{ type: 'image', image: { kind: 'sexta', pose: line.pose, text: line.text(name) } }];
}
