import type { ContentCategory, Top10Item } from '../../game/types';
import { TOP100_R24 } from './top100-r24';
import { TOP100_R28 } from './top100-r28';
import { TOP100_WIKI } from './top100-wiki';

/**
 * Top 100: listas de 100. Cada acerto vale a posição do item (o 87º vale 87
 * pontos). Fonte e data no título, como no Top 10. Desde a rodada 28, cada
 * grupo joga quantas vezes quiser e não repete lista até passar por todas.
 */
export interface Top100List {
  id: string;
  category: ContentCategory;
  title: string;
  source: string;
  /** 'pessoas': vale o sobrenome (regra de nomes do jogo); 'coisas': nome exato ou apelido. */
  kind: 'pessoas' | 'coisas';
  items: Top10Item[];
}

/** "A, B|apelido, C" → itens 1, 2, 3... */
const ordered = (list: string): Top10Item[] =>
  list.split(',').map((raw, i) => {
    const [name, ...aliases] = raw.split('|').map((x) => x.trim());
    return { rank: i + 1, name, ...(aliases.length ? { aliases } : {}) };
  });

const ELEMENTOS: Top100List = {
  id: 'elementos-1-100',
  category: 'geral',
  title: 'Os 100 primeiros elementos da tabela periódica (pelo número atômico)',
  source: 'IUPAC',
  kind: 'coisas',
  items: ordered(
    'Hidrogênio, Hélio, Lítio, Berílio, Boro, Carbono, Nitrogênio|azoto, Oxigênio, Flúor, Neônio|neon, Sódio, Magnésio, Alumínio, Silício, Fósforo, Enxofre, Cloro, Argônio|argon, Potássio, Cálcio, ' +
      'Escândio, Titânio, Vanádio, Cromo, Manganês, Ferro, Cobalto, Níquel, Cobre, Zinco, Gálio, Germânio, Arsênio|arsenico, Selênio, Bromo, Criptônio|kriptonio|cripton, Rubídio, Estrôncio, Ítrio, Zircônio, ' +
      'Nióbio, Molibdênio, Tecnécio, Rutênio, Ródio, Paládio, Prata, Cádmio, Índio, Estanho, Antimônio, Telúrio, Iodo, Xenônio|xenon, Césio, Bário, Lantânio, Cério, Praseodímio, Neodímio, ' +
      'Promécio, Samário, Európio, Gadolínio, Térbio, Disprósio, Hólmio, Érbio, Túlio, Itérbio, Lutécio, Háfnio, Tântalo, Tungstênio|volframio|wolfram, Rênio, Ósmio, Irídio, Platina, Ouro, Mercúrio, ' +
      'Tálio, Chumbo, Bismuto, Polônio, Astato, Radônio|radon, Frâncio, Rádio, Actínio, Tório, Protactínio, Urânio, Netúnio, Plutônio, Amerício, Cúrio, Berquélio, Califórnio, Einstênio, Férmio',
  ),
};

const POKEMON: Top100List = {
  id: 'pokemon-1-100',
  category: 'anime',
  title: 'Os 100 primeiros Pokémon da Pokédex',
  source: 'Pokédex nacional (Kanto)',
  kind: 'coisas',
  items: ordered(
    'Bulbasaur, Ivysaur, Venusaur, Charmander, Charmeleon, Charizard, Squirtle, Wartortle, Blastoise, Caterpie, Metapod, Butterfree, Weedle, Kakuna, Beedrill, Pidgey, Pidgeotto, Pidgeot, Rattata, Raticate, ' +
      'Spearow, Fearow, Ekans, Arbok, Pikachu, Raichu, Sandshrew, Sandslash, Nidoran fêmea|nidoran f, Nidorina, Nidoqueen, Nidoran macho|nidoran m, Nidorino, Nidoking, Clefairy, Clefable, Vulpix, Ninetales, Jigglypuff, Wigglytuff, ' +
      'Zubat, Golbat, Oddish, Gloom, Vileplume, Paras, Parasect, Venonat, Venomoth, Diglett, Dugtrio, Meowth, Persian, Psyduck, Golduck, Mankey, Primeape, Growlithe, Arcanine, Poliwag, ' +
      'Poliwhirl, Poliwrath, Abra, Kadabra, Alakazam, Machop, Machoke, Machamp, Bellsprout, Weepinbell, Victreebel, Tentacool, Tentacruel, Geodude, Graveler, Golem, Ponyta, Rapidash, Slowpoke, Slowbro, ' +
      "Magnemite, Magneton, Farfetch'd|farfetchd, Doduo, Dodrio, Seel, Dewgong, Grimer, Muk, Shellder, Cloyster, Gastly, Haunter, Gengar, Onix, Drowzee, Hypno, Krabby, Kingler, Voltorb",
  ),
};

/**
 * Ordem do rodízio: alterna futebol, música e "geral" para dois dias seguidos
 * não caírem no mesmo assunto. Lista nova que não estiver aqui entra no fim.
 */
const ROTATION = [
  'afi-100-filmes',
  'estadios-brasil',
  'rs-100-discos-br',
  'paises-area',
  'pokemon-101-200',
  'maior-brasileiro-2012',
  'bilheteria-filmes-br',
  'rs-100-musicas',
  'medalhas-olimpicas',
  'abraccine-100-filmes',
  'rs-100-artistas',
  'municipios-2022',
  'elementos-1-100',
  'rs-100-vozes',
  'pib-2026',
  'pokemon-1-100',
  'paises-populacao',
];
/** Primeiro dia (Brasília) desta ordem: ROTATION[0] cai nele. Rodada 24: as 5 listas novas entram a partir de 08/12. */
const ROTATION_START = '2026-12-08';

const ALL_LISTS: Top100List[] = [...TOP100_WIKI, ELEMENTOS, POKEMON, ...TOP100_R24, ...TOP100_R28];
export const TOP100_LISTS: Top100List[] = [
  ...ROTATION.map((id) => ALL_LISTS.find((l) => l.id === id)).filter((l): l is Top100List => Boolean(l)),
  ...ALL_LISTS.filter((l) => !ROTATION.includes(l.id)),
];

export function getTop100(id: string | null): Top100List | undefined {
  return TOP100_LISTS.find((l) => l.id === id);
}

/** Dia no horário de Brasília (AAAA-MM-DD): o "hoje" do jogo. */
export function dayKey(now: Date): string {
  return new Date(now.getTime() - 3 * 3600_000).toISOString().slice(0, 10);
}

/** Lista do dia: a mesma para todos os grupos; gira pela lista inteira. É a 1ª escolha quando o grupo ainda não a jogou. */
export function listOfDay(now: Date): Top100List {
  const days = Math.round((Date.parse(`${dayKey(now)}T00:00:00Z`) - Date.parse(`${ROTATION_START}T00:00:00Z`)) / 86_400_000);
  const n = TOP100_LISTS.length;
  return TOP100_LISTS[((days % n) + n) % n];
}
