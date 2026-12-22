import { normalize } from '../game/text';
import type { Outgoing } from '../game/types';
import type { Store } from '../store/types';
import { readState, updateState } from './estado';

/**
 * Plano 65: cada novidade do relançamento é ligada grupo a grupo pelo admin.
 * Tudo nasce desligado; grupo sem nada ligado não muda em nada.
 */
export type FeatureId = 'retro' | 'cinturao' | 'treino' | 'cartaz' | 'noite' | 'semana' | 'concentracao' | 'fecho' | 'sexta' | 'album';

export interface Feature {
  id: FeatureId;
  /** Como o admin escreve (normalizado, a primeira forma é a oficial). */
  words: string[];
  name: string;
  /** O que passa a acontecer no grupo. */
  what: string;
  /** O que o bot faz sozinho (para o admin decidir com calma). */
  alone: string;
  /** Como o grupo usa: linhas do cartão (até 48 letras cada). */
  how: string[];
}

export const FEATURES: Feature[] = [
  { id: 'sexta', words: ['conversa', 'sexta', 'sexta conversa', 'sexta interativa'], name: 'Conversa da Sexta', what: 'a Sexta conversa, lembra das pessoas e responde sobre o ranking', alone: 'sexta, 18h: a resenha da semana', how: ['Marque o bot ou mande: Sexta, ...', 'Pergunte do ranking, peça jogo, provoque'] },
  { id: 'treino', words: ['treino', 'treino do dia'], name: 'Treino do Dia', what: 'um desafio por dia no privado, igual para todos', alone: 'todo dia, 21h30: o placar (se alguém treinou)', how: ['Mande treino e responda no meu privado', 'Um desafio por dia, igual para todos'] },
  { id: 'cinturao', words: ['cinturao', 'o cinturao'], name: 'Cinturão', what: 'um dono só; quem vencer no 1x1 leva', alone: 'só o W.O. de quem não aceita em 24 h', how: ['cinturão mostra o dono', 'desafiar cinturão: quem vence no 1x1 leva'] },
  { id: 'noite', words: ['noite', 'noite do jogo'], name: 'Noite do Jogo', what: 'o bot abre a sala: 3 jogos seguidos e um campeão da noite', alone: 'segunda e quinta, 21h', how: ['Segunda e quinta, 21h: 3 jogos seguidos', 'Quem somar mais é o campeão da noite'] },
  { id: 'cartaz', words: ['cartaz', 'em cartaz', '5 em cartaz', 'cinco em cartaz'], name: '5 em Cartaz', what: 'o grupo vota em 5 jogos da semana; *surpresa* abre um deles', alone: 'domingo, 20h: a votação', how: ['em cartaz mostra os 5 jogos da semana', 'Jogo em cartaz vale o dobro na semana'] },
  { id: 'semana', words: ['semana', 'ranking da semana'], name: 'Ranking da Semana', what: 'um ranking curto que zera todo domingo', alone: 'domingo, 20h: o campeão da semana', how: ['semana mostra o ranking curto', 'Zera no domingo: todo mundo tem chance'] },
  { id: 'concentracao', words: ['concentracao', 'a concentracao'], name: 'A Concentração', what: 'o reality de 3 semanas (só começa quando você abre)', alone: 'uma mensagem por dia, enquanto durar', how: ['O reality de 3 semanas do grupo', 'quero ser convocado para entrar'] },
  { id: 'fecho', words: ['fecho', 'fecho com'], name: 'Fecho Com', what: 'um clube do Brasileirão por rodada, sem repetir no turno', alone: 'uma imagem por rodada, quando os palpites fecham', how: ['Um clube do Brasileirão por rodada', 'fecho com vasco; no turno, sem repetir'] },
  { id: 'retro', words: ['retrospectiva', 'retro'], name: 'Retrospectiva', what: '*minha retrospectiva* e a do grupo', alone: 'nada', how: ['minha retrospectiva: o seu ano no grupo'] },
  { id: 'album', words: ['album', 'album do grupo', 'figurinhas'], name: 'Álbum do Grupo', what: 'figurinhas da própria galera, com pacote e troca', alone: 'nada', how: ['1 pacote por dia e 1 por vitória: abrir pacote', 'meu álbum · trocar 5 por 8 @pessoa'] },
];

export const getFeature = (id: FeatureId): Feature => FEATURES.find((f) => f.id === id)!;

interface Registry {
  groups: Record<string, { name: string; on: FeatureId[] }>;
}

const KEY = 'extras-grupos';
const TTL_MS = 15_000;
const cache = new WeakMap<Store, { at: number; groups: Registry['groups'] }>();

/** Grupos com alguma novidade ligada. Fica 15 s na memória: a consulta roda a cada mensagem do grupo. */
export async function featureGroups(store: Store): Promise<Registry['groups']> {
  const hit = cache.get(store);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.groups;
  const groups = (await readState<Registry>(store, KEY))?.groups ?? {};
  cache.set(store, { at: Date.now(), groups });
  return groups;
}

export async function groupFeatures(store: Store, groupJid: string): Promise<FeatureId[]> {
  return (await featureGroups(store))[groupJid]?.on ?? [];
}

export async function featureOn(store: Store, groupJid: string, id: FeatureId): Promise<boolean> {
  return (await groupFeatures(store, groupJid)).includes(id);
}

export async function setFeatures(store: Store, groupJid: string, name: string | undefined, ids: FeatureId[], on: boolean): Promise<FeatureId[]> {
  const now = await updateState<Registry, FeatureId[]>(store, KEY, () => ({ groups: {} }), (s) => {
    const g = s.groups[groupJid] ?? { name: name ?? 'Grupo', on: [] };
    const wanted = on ? [...g.on, ...ids] : g.on.filter((x) => !ids.includes(x));
    g.on = FEATURES.map((f) => f.id).filter((id) => wanted.includes(id));
    if (name) g.name = name;
    s.groups[groupJid] = g;
    return g.on;
  });
  cache.delete(store);
  return now;
}

export type SwitchCommand = { on: boolean; ids: FeatureId[]; all: boolean; group?: number } | { panel: true; group?: number };

/**
 * "ligar cinturão", "desligar tudo", "extras". No privado o admin põe o número
 * do grupo (o mesmo do comando *grupos*): "ligar cinturão 2", "extras 2".
 * Só vale quando a frase inteira é o comando: "ligar o treino amanhã" é conversa.
 */
export function parseSwitch(raw: string): SwitchCommand | null {
  let norm = normalize(raw);
  const num = norm.match(/ (?:no grupo )?(\d{1,2})$/);
  let group: number | undefined;
  if (num && !/ (\d{1,2}) em cartaz$/.test(norm)) {
    group = Number(num[1]);
    norm = norm.slice(0, num.index).trim();
  }
  const g = group === undefined ? {} : { group };
  if (/^(extras|painel|painel de extras|novidades do grupo)$/.test(norm)) return { panel: true, ...g };
  const m = norm.match(/^(ligar|liga|desligar|desliga) (?:o |a |os )?(.+)$/);
  if (!m) return null;
  const on = m[1].startsWith('liga');
  const all = /^(tudo|todos|todas|extras)$/.test(m[2]);
  if (all) return { on, all, ids: FEATURES.map((f) => f.id), ...g };
  const words = m[2].split(/ e |, ?/).map((w) => w.replace(/^(o|a) /, '').trim()).filter(Boolean);
  const found = words.map((w) => FEATURES.find((f) => f.words.includes(w) || f.words.includes(`a ${w}`)));
  if (!found.length || found.some((f) => !f)) return null;
  return { on, all, ids: [...new Set(found.map((f) => f!.id))], ...g };
}

export function panelText(name: string, on: FeatureId[], group?: number): string {
  const suffix = group ? ` ${group}` : '';
  const line = (f: Feature) => `${on.includes(f.id) ? '🟢' : '⚪'} *${f.name}* (${f.words[0]})\n   ${f.what}. Sozinho: ${f.alone}.`;
  return [
    `🎛️ *Extras do grupo ${name}*`,
    '',
    ...FEATURES.map(line),
    '',
    `Para mudar: *ligar treino${suffix}* · *desligar noite${suffix}* · *ligar tudo${suffix}*`,
    'Os jogos de sempre não mudam: isto só liga o que roda por fora das partidas.',
  ].join('\n');
}

/** Cartão da Sexta com o que está ligado e como usar (ao ligar no grupo e no *extras* de quem não é admin). */
export function featuresCard(ids: FeatureId[], groupName: string, fresh: boolean): Outgoing | null {
  const list = FEATURES.filter((f) => ids.includes(f.id));
  if (!list.length) return null;
  const rows = list.map((f) => ({ head: f.name, lines: list.length > 6 ? f.how.slice(0, 1) : f.how }));
  return {
    type: 'image',
    image: {
      kind: 'sexta',
      pose: fresh ? 'comemorando' : 'microfone',
      text: fresh ? 'O chefe ligou isto aqui no grupo. Pelos meus cálculos, a preguiça acabou.' : 'É isto que está ligado neste grupo. Usem sem moderação.',
      title: fresh ? 'Ligado!' : 'Extras',
      tag: groupName.slice(0, 40),
      rows,
      footer: 'Os jogos de sempre continuam iguais: mande AJUDA',
    },
    caption: `🎛️ *${fresh ? 'Ligado agora' : 'Extras'}*\n${list.map((f) => `• *${f.name}*: ${f.how.join('. ')}`).join('\n')}`,
  };
}
