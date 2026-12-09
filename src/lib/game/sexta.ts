import type { Store } from '../store/types';
import { digitsOf } from './blocks';
import { firstName, normalize } from './text';
import type { IncomingMessage, Outgoing, SextaPose } from './types';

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
  { pose: 'numero1', word: 'luva', words: ['luva', 'numero 1', 'numero1', 'n1', '1', 'torcida'] },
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

const SAY_COLON = /^\s*sexta(?:[\s-]*feira)?([^:\n]{0,30}):\s*([\s\S]+)$/i;
const SAY_VERB = /^\s*sexta(?:[\s-]*feira)?\s+(?:fala|fale|diz|diga)\s+([\s\S]+)$/i;
const POSES_COMMAND = /^(sexta(-| )?feira poses|sexta poses|poses( da)? sexta(-| )?feira|poses da sexta)$/;

export type SextaCommand = { kind: 'poses' } | { kind: 'say'; pose: SextaPose; text: string } | { kind: 'badPose'; word: string } | { kind: 'tooLong'; size: number };

/**
 * "sexta: texto", "sexta joinha: texto", "sexta fala texto" e "sexta poses".
 * null = não é comando da Sexta (ex.: "sexta tem jogo?").
 */
export function parseSextaCommand(raw: string): SextaCommand | null {
  if (POSES_COMMAND.test(normalize(raw))) return { kind: 'poses' };
  let poseWords = '';
  let body: string | null = null;
  const colon = raw.match(SAY_COLON);
  if (colon) {
    poseWords = colon[1].trim();
    body = colon[2];
  } else {
    const verb = raw.match(SAY_VERB);
    if (verb) body = verb[1];
  }
  if (body === null) return null;
  const text = body.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (!text) return null;
  let pose: SextaPose | null = null;
  if (poseWords) {
    pose = poseFromWords(poseWords);
    if (!pose) return { kind: 'badPose', word: poseWords };
  }
  if (text.length > SEXTA_TEXT_MAX) return { kind: 'tooLong', size: text.length };
  return { kind: 'say', pose: pose ?? autoPose(text), text };
}

export const SEXTA_POSES_HELP = SEXTA_POSES.map((p) => p.word).join(', ');

/** Comando do admin no grupo. null = não é com a Sexta (ou quem mandou não é admin). */
export function handleSextaAdmin(msg: IncomingMessage, admin: boolean): Outgoing[] | null {
  if (!admin) return null;
  const cmd = parseSextaCommand(msg.text);
  if (!cmd) return null;
  switch (cmd.kind) {
    case 'poses':
      return [
        { type: 'dm', to: msg.senderJid, name: msg.senderName, text: `Poses da Sexta-Feira: ${SEXTA_POSES_HELP}.\nNo grupo: *sexta joinha: texto* (ou *sexta: texto*, e eu escolho a pose).`, image: { kind: 'sextaPoses' }, failNote: '❌ Não consegui mandar as poses no seu privado.' },
        { type: 'text', text: '📩 Mandei as poses da Sexta-Feira no seu privado.' },
      ];
    case 'badPose':
      return [{ type: 'text', text: `Não conheço a pose *${cmd.word}*. Poses: ${SEXTA_POSES_HELP}.\nEx.: *sexta joinha: Mandaram bem!*` }];
    case 'tooLong':
      return [{ type: 'text', text: `Texto grande demais para a Sexta-Feira (${cmd.size} letras). Ela fala até ${SEXTA_TEXT_MAX}.` }];
    case 'say':
      return [{ type: 'image', image: { kind: 'sexta', pose: cmd.pose, text: cmd.text } }];
  }
}

// ---------- quando marcam o bot ----------

/** Alguém marcou o bot? (compara o id inteiro e os dígitos, para número e @lid) */
export function mentionsBot(msg: IncomingMessage, botIds: string[]): boolean {
  if (!msg.mentions?.length || !botIds.length) return false;
  const digits = botIds.map(digitsOf).filter((d) => d.length >= 6);
  return msg.mentions.some((m) => botIds.includes(m) || digits.includes(digitsOf(m)));
}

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
