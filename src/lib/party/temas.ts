import { extractLeague, leagueLabel } from '../game/modes';
import { PICK_RULES, extractRule, getRule, rulesMenu } from '../game/regras';
import { getTeam } from '../game/teams';
import type { MelhorTimeParty } from '../game/types';

/**
 * Temas dos jogos de escolher jogador (plano 65): a regra extra (regras.ts) e
 * de onde saem os times (liga, seleções ou um clássico).
 */

/** Clássicos: cada lado monta o melhor time da história de um dos rivais. */
export const RIVALS: Array<[string, string]> = [
  ['flamengo', 'fluminense'], ['flamengo', 'vasco'], ['botafogo', 'vasco'], ['corinthians', 'palmeiras'],
  ['corinthians', 'sao-paulo'], ['santos', 'sao-paulo'], ['gremio', 'internacional'], ['atletico-mg', 'cruzeiro'],
  ['real-madrid', 'barcelona'], ['real-madrid', 'atletico-madrid'], ['milan', 'inter'], ['juventus', 'inter'],
  ['manchester-united', 'manchester-city'], ['manchester-united', 'liverpool'], ['arsenal', 'tottenham'], ['chelsea', 'arsenal'],
  ['bayern', 'dortmund'], ['boca', 'river'], ['porto', 'benfica'], ['benfica', 'sporting'],
  ['psg', 'marseille'], ['fenerbahce', 'galatasaray'],
];

export type MelhorTimeOptions = Pick<MelhorTimeParty, 'rule' | 'source'> & { judge?: 'ia' | 'votacao'; hard?: boolean };

/**
 * "sem conterraneo votacao", "classico", "premier dificil", "selecoes".
 * Sobrou alguma palavra que não é opção: null (a frase não abre nada).
 */
export function parseMelhorTimeOptions(norm: string): MelhorTimeOptions | null {
  let rest = norm.trim();
  const out: MelhorTimeOptions = {};
  const take = (re: RegExp) => {
    if (!re.test(rest)) return false;
    rest = rest.replace(re, ' ').replace(/\s+/g, ' ').trim();
    return true;
  };
  if (take(/(^| )(votacao do grupo|votacao|grupo)( |$)/)) out.judge = 'votacao';
  if (take(/(^| )ia( |$)/)) out.judge = 'ia';
  if (take(/(^| )(dificil|hard|hardcore)( |$)/)) out.hard = true;
  if (take(/(^| )(de |das )?(selecoes|selecao)( |$)/)) out.source = 'selecoes';
  else if (take(/(^| )(do |modo )?(classico|classicos|derby|rivais)( |$)/)) out.source = 'classico';
  const found = extractRule(rest);
  if (found.rule) {
    out.rule = found.rule;
    rest = found.rest;
  }
  if (rest && !out.source) {
    const { rest: left, league } = extractLeague(rest);
    if (league) {
      out.source = league;
      rest = left;
    }
  }
  rest = rest.replace(/(^| )(tema|com|modo|so|de|do|da)(?= |$)/g, ' ').trim();
  return rest ? null : out;
}

/** "Sem conterrâneo", "regra surpresa" ou vazio. */
export function ruleLabel(rule: string | undefined): string {
  return rule === 'surpresa' ? 'uma regra por rodada' : (getRule(rule)?.name.toLowerCase() ?? '');
}

export function sourceLabel(source: MelhorTimeParty['source']): string {
  if (!source) return '';
  if (source === 'selecoes') return 'só seleções';
  if (source === 'classico') return 'clássico';
  return `só ${leagueLabel(source)}`;
}

/** Título do tema para a imagem e para as legendas; vazio no Melhor Time comum. */
export function melhorTimeTheme(state: Pick<MelhorTimeParty, 'rule' | 'source'>): string {
  return [ruleLabel(state.rule), sourceLabel(state.source)].filter(Boolean).join(' · ');
}

export const MELHOR_TIME_MENU = [
  rulesMenu('Temas do Melhor Time', 'iniciar melhor time'),
  '',
  'Também dá para trocar de onde saem os times:',
  '• *clássico*: cada um monta o melhor time da história de um rival (Fla x Flu, Real x Barça...).',
  '• *seleções*: em vez de clube, cai uma seleção por rodada.',
  '• uma liga: *brasileirão*, *premier*, *la liga*, *italiano*, *alemão*, *francês*, *argentino*.',
  '',
  'Dá para juntar: *iniciar melhor time volta ao mundo premier votação*.',
].join('\n');

export const EXTRA_RULES_TEXT = [
  '*Regras extras*',
  'Valem no Duelo 1 x 1, na Escalação em Grupo, no Draft e no Melhor Time.',
  ...PICK_RULES.map((r) => `• *${r.words[0]}*: ${r.text}`),
  '• *maluco*: uma regra diferente em cada rodada.',
  '',
  'No Duelo e na Escalação, vai depois do tema: *7 rodado*, *1 maluco*. (O *teto* é só do Melhor Time e do Draft.)',
  'No Draft: *abrir draft das antigas*.',
].join('\n');

export const rivalsLabel = (pair: [string, string]) => pair.map((id) => getTeam(id)?.name ?? id).join(' x ');
