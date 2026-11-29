import { CLASSICOS } from './guerra';

/**
 * Rival de cada clube (rodada 21, Carreira Invertida). Vale o primeiro
 * clássico do clube na lista da Guerra (Fla-Flu vem antes do Clássico dos
 * Milhões: o rival do Flamengo é o Fluminense) e, para quem não está lá, os
 * pares abaixo: rivalidades conhecidas com os dois clubes na base. Par com
 * "→" vale só num sentido (o rival do Leeds é o United; o do United segue o
 * Liverpool).
 */
const EXTRA_PAIRS: Array<[string, string]> = [
  ['napoli', 'roma'], ['villarreal', 'valencia'], ['celta', 'deportivo'], ['lanus', 'banfield'], ['talleres', 'belgrano'],
  ['tigres', 'monterrey'], ['inter-miami', 'orlando-city'], ['ny-red-bulls', 'nycfc'], ['lille', 'lens'], ['rennes', 'nantes'],
  ['nice', 'monaco'], ['leicester', 'nottingham'], ['crystal-palace', 'brighton'], ['al-ittihad', 'al-ahli'], ['anderlecht', 'brugge'],
  ['goias', 'vila-nova'], ['avai', 'figueirense'], ['crb', 'csa'], ['abc', 'america-rn'], ['treze', 'campinense'],
  ['santo-andre', 'sao-caetano'], ['atletico-nacional', 'millonarios'],
];
const ONE_WAY: Array<[string, string]> = [
  ['fiorentina', 'juventus'], ['bologna', 'fiorentina'], ['cruz-azul', 'club-america'], ['pumas', 'club-america'], ['leeds', 'manchester-united'],
  ['chelsea', 'tottenham'], ['psv', 'ajax'], ['besiktas', 'galatasaray'], ['trabzonspor', 'fenerbahce'], ['zenit', 'spartak'],
  ['america-mg', 'atletico-mg'], ['parana', 'coritiba'], ['atletico-go', 'goias'],
  // Rodada 22: dérbis de Londres e da costa atlântica francesa.
  ['west-ham', 'tottenham'], ['fulham', 'chelsea'], ['bordeaux', 'nantes'],
];

export const RIVALS: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  const set = (a: string, b: string) => {
    if (!map[a]) map[a] = b;
  };
  for (const c of CLASSICOS) {
    set(c.clubs[0], c.clubs[1]);
    set(c.clubs[1], c.clubs[0]);
  }
  for (const [a, b] of EXTRA_PAIRS) {
    set(a, b);
    set(b, a);
  }
  for (const [a, b] of ONE_WAY) set(a, b);
  return map;
})();

export const rivalOf = (teamId: string | undefined): string | undefined => (teamId ? RIVALS[teamId] : undefined);
