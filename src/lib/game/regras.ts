import { LEAGUES, NATIONS, getTeam, isFromNation, type Team } from './teams';
import { normalize } from './text';
import type { MetricKey, PlayerProfile, Position } from './types';

/**
 * Regras extras por jogador (plano 65): "sem conterrâneo", "volta ao mundo",
 * "só rodado"... O mesmo motor serve ao Melhor Time, ao Draft, à Escalação em
 * Grupo e ao Duelo 1 x 1. Dado que a base não tem não derruba a escolha: na
 * dúvida, vale (a única exceção é o teto salarial, que precisa do número).
 */
export type RuleId =
  | 'estrangeiro' | 'conterraneo' | 'mundo' | 'iniciais' | 'rodado' | 'fiel'
  | 'alto' | 'baixinho' | 'veterano' | 'geracao' | 'teto';

/** O que o time de quem escolhe já tem (regras que olham o conjunto). */
export interface Mate {
  name: string;
  nation?: string;
  strength?: number;
}

export interface RuleCheck {
  profile: PlayerProfile;
  pos: Position;
  /** Clube da rodada (as regras de nacionalidade comparam com o país dele). */
  club?: Team;
  mates?: Mate[];
}

export interface PickRule {
  id: RuleId;
  name: string;
  /** Uma linha, para o começo da partida. */
  text: string;
  /** Curtinha, para o pedido da rodada. */
  short: string;
  /** Formas de pedir, sem acento. */
  words: string[];
  /** Olha o time inteiro: não entra no sorteio de uma regra por rodada. */
  whole?: boolean;
  /** Só faz sentido com clube na rodada (não com seleção). */
  needsClub?: boolean;
  /** Temas em que a regra ajudaria ou atrapalharia demais. */
  clash?: MetricKey[];
  check(c: RuleCheck): string | null;
}

export const TETO_EUR_M = 150;

/** País de cada clube: as ligas do bot + os avulsos. */
const COUNTRY_OF: Record<string, string> = (() => {
  const out: Record<string, string> = {};
  const byLeague = { br: 'brasil', eng: 'inglaterra', esp: 'espanha', ita: 'italia', ger: 'alemanha', fra: 'franca', arg: 'argentina' } as const;
  for (const [league, nation] of Object.entries(byLeague)) for (const tier of LEAGUES[league as keyof typeof byLeague].tiers) for (const id of tier) out[id] = nation;
  const others: Record<string, string> = {
    argentina: 'boca river independiente racing san-lorenzo estudiantes velez newells rosario-central lanus talleres huracan argentinos banfield gimnasia belgrano godoy-cruz',
    uruguai: 'penarol nacional-uru',
    colombia: 'atletico-nacional millonarios america-cali',
    chile: 'colo-colo universidad-chile',
    paraguai: 'olimpia cerro-porteno',
    equador: 'ldu barcelona-sc independiente-valle',
    peru: 'alianza-lima universitario',
    mexico: 'club-america chivas cruz-azul tigres monterrey pumas',
    eua: 'inter-miami la-galaxy ny-red-bulls orlando-city nycfc',
    portugal: 'porto benfica sporting braga',
    holanda: 'ajax psv feyenoord',
    escocia: 'celtic rangers',
    turquia: 'fenerbahce galatasaray besiktas trabzonspor',
    russia: 'zenit cska spartak',
    ucrania: 'shakhtar dynamo-kiev',
    grecia: 'olympiacos panathinaikos',
    belgica: 'anderlecht brugge',
    austria: 'salzburg',
    suica: 'basel',
    arabia: 'al-nassr al-hilal al-ittihad al-ahli',
    japao: 'kashima vissel-kobe',
  };
  for (const [nation, clubs] of Object.entries(others)) for (const id of clubs.split(' ')) out[id] ??= nation;
  return out;
})();

/** Seleção do país do clube (undefined para os poucos sem seleção na lista). */
export function clubCountry(clubId: string | undefined): Team | undefined {
  return clubId ? getTeam(COUNTRY_OF[clubId]) : undefined;
}

/** A nacionalidade numa chave só ("Brasileiro" e "Brasil" são a mesma). */
export function nationKey(nationality: string | null | undefined): string | undefined {
  if (!nationality) return undefined;
  return NATIONS.find((n) => isFromNation(n, nationality))?.id ?? normalize(nationality);
}

const nationName = (key: string) => getTeam(key)?.name ?? key;
const born = (p: PlayerProfile) => (p.birthDate ? Number(p.birthDate.slice(0, 4)) || null : null);
const meters = (cm: number) => `${Math.floor(cm / 100)},${String(cm % 100).padStart(2, '0')}`;
const tallFor = (pos: Position) => (pos === 'GOL' ? 190 : 185);
const shortFor = (pos: Position) => (pos === 'GOL' ? 185 : 175);

export const PICK_RULES: PickRule[] = [
  {
    id: 'estrangeiro', name: 'Sem conterrâneo', needsClub: true,
    text: 'não vale jogador do mesmo país do clube. Flamengo pede gringo, Real Madrid não aceita espanhol.',
    short: 'não pode ser do país do clube',
    words: ['sem conterraneo', 'sem conterraneos', 'estrangeiro', 'estrangeiros', 'so estrangeiro', 'so estrangeiros', 'gringos'],
    check: ({ profile, club }) => {
      const home = clubCountry(club?.id);
      return home && isFromNation(home, profile.nationality) ? `é conterrâneo do clube (${home.name}). Aqui só vale quem veio de fora` : null;
    },
  },
  {
    id: 'conterraneo', name: 'Só conterrâneo', needsClub: true,
    text: 'só vale jogador do mesmo país do clube. No Barcelona, só espanhol.',
    short: 'tem que ser do país do clube',
    words: ['so conterraneo', 'so conterraneos', 'conterraneo', 'conterraneos', 'da casa', 'prata da casa'],
    check: ({ profile, club }) => {
      const home = clubCountry(club?.id);
      return home && profile.nationality && !isFromNation(home, profile.nationality) ? `não é do país do clube (${home.name})` : null;
    },
  },
  {
    id: 'mundo', name: 'Volta ao Mundo', whole: true,
    text: 'cada jogador do seu time tem que ser de um país diferente.',
    short: 'nenhum país repetido no seu time',
    words: ['volta ao mundo', 'mundo', 'onu', 'sem repetir pais'],
    check: ({ profile, mates }) => {
      const key = nationKey(profile.nationality);
      const same = key && mates?.find((m) => m.nation === key);
      return same ? `é de ${nationName(key)}, e você já tem ${same.name} de lá` : null;
    },
  },
  {
    id: 'iniciais', name: 'Sem repetir inicial', whole: true,
    text: 'cada nome do seu time tem que começar com uma letra diferente.',
    short: 'nenhuma inicial repetida no seu time',
    words: ['iniciais', 'inicial', 'sem repetir inicial', 'sem repetir letra', 'letras'],
    check: ({ profile, mates }) => {
      const letter = normalize(profile.name)[0];
      const same = mates?.find((m) => normalize(m.name)[0] === letter);
      return same ? `começa com ${letter?.toUpperCase()}, e essa letra já é de ${same.name}` : null;
    },
  },
  {
    id: 'rodado', name: 'Só rodado', clash: ['clubsCount'],
    text: 'só vale jogador que passou por 6 clubes ou mais.',
    short: 'tem que ter 6 clubes ou mais',
    words: ['rodado', 'rodados', 'so rodado', 'so rodados', 'viajante', 'viajantes', 'cigano', 'ciganos'],
    check: ({ profile }) => (profile.clubs.length && profile.clubs.length < 6 ? `só passou por ${profile.clubs.length} clube${profile.clubs.length === 1 ? '' : 's'}` : null),
  },
  {
    id: 'fiel', name: 'Poucas casas', clash: ['clubsCount'],
    text: 'só vale jogador que passou por 3 clubes ou menos.',
    short: 'no máximo 3 clubes na carreira',
    words: ['fiel', 'fieis', 'so fiel', 'poucas casas', 'poucos clubes', 'ate 3 clubes'],
    check: ({ profile }) => (profile.clubs.length > 3 ? `passou por ${profile.clubs.length} clubes` : null),
  },
  {
    id: 'alto', name: 'Só gigante', clash: ['heightCm'],
    text: `só vale quem tem ${meters(185)} m ou mais (goleiro, ${meters(190)}).`,
    short: `${meters(185)} m ou mais (goleiro, ${meters(190)})`,
    words: ['gigante', 'gigantes', 'so gigante', 'so gigantes', 'alto', 'altos', 'so altos', 'poste', 'postes'],
    check: ({ profile, pos }) => (profile.heightCm && profile.heightCm < tallFor(pos) ? `tem ${meters(profile.heightCm)} m; precisa de ${meters(tallFor(pos))}` : null),
  },
  {
    id: 'baixinho', name: 'Só baixinho', clash: ['heightCm'],
    text: `só vale quem tem até ${meters(175)} m (goleiro, até ${meters(185)}).`,
    short: `até ${meters(175)} m (goleiro, até ${meters(185)})`,
    words: ['baixinho', 'baixinhos', 'so baixinho', 'so baixinhos', 'baixo', 'baixos'],
    check: ({ profile, pos }) => (profile.heightCm && profile.heightCm > shortFor(pos) ? `tem ${meters(profile.heightCm)} m; o limite é ${meters(shortFor(pos))}` : null),
  },
  {
    id: 'veterano', name: 'Das antigas', clash: ['age', 'debutYear', 'marketValueEurM'],
    text: 'só vale quem nasceu até 1980.',
    short: 'nascido até 1980',
    words: ['das antigas', 'antigas', 'veterano', 'veteranos', 'retro', 'vintage', 'nostalgia'],
    check: ({ profile }) => ((born(profile) ?? 0) > 1980 ? `nasceu em ${born(profile)}` : null),
  },
  {
    id: 'geracao', name: 'Nova geração', clash: ['age', 'debutYear', 'worldCupsPlayed'],
    text: 'só vale quem nasceu de 1995 para cá.',
    short: 'nascido de 1995 para cá',
    words: ['nova geracao', 'geracao', 'jovens', 'novinhos', 'molecada'],
    check: ({ profile }) => ((born(profile) ?? 9999) < 1995 ? `nasceu em ${born(profile)}` : null),
  },
  {
    id: 'teto', name: 'Teto salarial', whole: true, clash: ['peakValueEurM', 'marketValueEurM'],
    text: `a soma do pico de valor de mercado do seu time não passa de ${TETO_EUR_M} milhões de euros.`,
    short: `o time inteiro cabe em ${TETO_EUR_M} mi €`,
    words: ['teto', 'teto salarial', 'fair play', 'fair play financeiro', 'economico', 'baratinho'],
    check: ({ profile, mates }) => {
      if (!profile.peakValueEurM) return 'não tem valor de mercado registrado, e aqui o preço conta';
      const spent = (mates ?? []).reduce((a, m) => a + (m.strength ?? 0), 0);
      const left = Math.max(0, TETO_EUR_M - spent);
      return profile.peakValueEurM > left ? `custa ${Math.round(profile.peakValueEurM)} mi € e só sobram ${Math.round(left)}` : null;
    },
  },
];

export const getRule = (id: string | undefined): PickRule | undefined => PICK_RULES.find((r) => r.id === id);

export const SURPRISE_WORDS = ['surpresa', 'regra surpresa', 'maluco', 'maluca', 'regra maluca', 'uma regra por rodada'];

/** Tira a regra do texto: "sem conterraneo ia" → { rule: 'estrangeiro', rest: 'ia' }. Frases longas primeiro. */
export function extractRule(norm: string): { rest: string; rule?: RuleId | 'surpresa' } {
  const all = [
    ...PICK_RULES.flatMap((r) => r.words.map((w) => [w, r.id] as const)),
    ...SURPRISE_WORDS.map((w) => [w, 'surpresa'] as const),
  ].sort((a, b) => b[0].length - a[0].length);
  for (const [phrase, rule] of all) {
    const re = new RegExp(`(^| )${phrase}( |$)`);
    if (re.test(norm)) return { rest: norm.replace(re, ' ').replace(/\s+/g, ' ').trim(), rule };
  }
  return { rest: norm };
}

/** Sorteio de uma regra que caiba na rodada (posição, clube ou seleção, tema). */
export function drawRule(rng: () => number, o: { club?: Team; metric?: MetricKey; avoid?: string[] }): RuleId {
  const fits = PICK_RULES.filter(
    (r) =>
      !r.whole &&
      !(o.metric && r.clash?.includes(o.metric)) &&
      // País do clube só com gigante na rodada: sempre há dezenas de nomes dos dois lados.
      !(r.needsClub && (!o.club || o.club.tier > 1 || !clubCountry(o.club.id))),
  );
  const fresh = fits.filter((r) => !o.avoid?.includes(r.id));
  const pool = fresh.length ? fresh : fits;
  return pool[Math.floor(rng() * pool.length)].id;
}

export function rulesMenu(title: string, command: string): string {
  return [
    `*${title}*`,
    ...PICK_RULES.map((r) => `• *${r.words[0]}*: ${r.text}`),
    `• *surpresa*: uma regra diferente em cada rodada.`,
    '',
    `Exemplo: *${command} ${PICK_RULES[0].words[0]}*.`,
  ].join('\n');
}
