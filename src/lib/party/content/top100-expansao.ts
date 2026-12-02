import type { Top100List } from './top100';
import { CRAVADA_WIKI } from './cravada-wiki';

/** Snapshots já pesquisados para a Cravada; não atualizar partidas antigas. */
const ranking = (id: string): Top100List => {
  const original = CRAVADA_WIKI.find((l) => l.id === id)!;
  return { id: `r23-${id}`, originId: id, category: original.category, kind: original.kind,
    title: id === 'artilheiros-copas' ? 'Top 100 e empatados: gols em Copas (até 2026)' : 'Top 100 e empatados: jogos por seleções (17/11/2026)',
    source: original.source, items: original.items.filter((i) => i.rank <= 100).map((i) => ({ ...i, aliases: i.aliases ? [...i.aliases] : undefined })) };
};

// Conferência de nomes e entradas omitidas pelo parser antigo. Capacidades do
// cadastro de novembro/2026, não uma promessa de lotação operacional atual.
// Fonte: https://en.wikipedia.org/wiki/List_of_association_football_stadiums_by_capacity
// Shah Alam demolido: https://www.bernama.com/en/news.php?id=2440621
// Nou Mestalla ainda em obras: https://www.valenciacf.com/the-nou-mestalla-is-making-progress-on-the-construction-of-the-main-roof-structure
const aliases: Record<string, string[]> = {
  'Rungrado 1st of May Stadium': ['Rungrado', 'Primeiro de Maio', 'Estádio Primeiro de Maio'],
  'FNB Stadium': ['Soccer City', 'FNB'],
  'New Capital Stadium': ['Egypt International Olympic City Stadium', 'Estádio da Nova Capital'],
  'Wembley Stadium': ['Wembley'], 'Cotton Bowl Stadium': ['Cotton Bowl'],
  'Lusail Stadium': ['Lusail'], 'Estadio Azteca': ['Azteca', 'Azteca Stadium'],
  'Estadio Mâs Monumental': ['Monumental de Núñez', 'Monumental de Nunez', 'Monumental do River', 'Antonio Vespucio Liberti'],
  'Estadio Santiago Bernabéu': ['Santiago Bernabéu', 'Bernabéu'],
  'Signal Iduna Park': ['Westfalenstadion', 'Westfalen'],
  'Grand Sports Arena of the Luzhniki Olympic Complex': ['Luzhniki', 'Estádio Luzhniki'],
  'Estadio Monumental': ['Monumental de Lima', 'Monumental do Universitario'],
  'Stadio Giuseppe Meazza': ['San Siro', 'Giuseppe Meazza'],
  'Beijing National Stadium': ['Ninho do Pássaro', 'Birds Nest'],
  'Atatürk Olimpiyat Stadyumu': ['Atatürk', 'Estádio Olímpico Atatürk'],
  'Estádio Nacional Mané Garrincha': ['Mané Garrincha', 'Estádio Nacional de Brasília'],
  'Stadio Olimpico': ['Olímpico de Roma', 'Olimpico di Roma'],
  'Nissan Stadium': ['Estádio de Yokohama', 'Yokohama', 'International Stadium Yokohama'],
  'Riyadh Air Metropolitano': ['Metropolitano', 'Wanda Metropolitano', 'Civitas Metropolitano'],
  'Olympic National Sports Complex Stadium': ['Olímpico de Kiev', 'Olímpico de Kyiv', 'NSC Olimpiyskiy'],
  'Bakı Olimpiya stadionu': ['Olímpico de Baku', 'Baku Olympic Stadium'],
  'Estádio do Sport Lisboa e Benfica': ['Estádio da Luz', 'Luz'],
  'Orange Vélodrome': ['Vélodrome', 'Velodrome'],
  'MorumBIS': ['Morumbi', 'Cícero Pompeu de Toledo', 'Estádio do Morumbi'],
  'Castelão': ['Castelão de Fortaleza', 'Arena Castelão', 'Governador Plácido Castelo'],
  'Estádio Governador Magalhães Pinto': ['Mineirão', 'Gigante da Pampulha'],
  'Estádio José do Rego Maciel': ['Arruda', 'Arrudão'],
  'Estadio Centenario': ['Centenário', 'Centenario de Montevideo'],
  'VELTINS-Arena': ['Arena AufSchalke', 'Veltins Arena'],
  'MHPArena': ['Mercedes-Benz Arena de Stuttgart', 'Gottlieb-Daimler-Stadion'],
};

const extra: Array<[string, number, string]> = [
  ['Olympiastadion Berlin', 74475, 'Berlim'], ['Celtic Park', 60411, 'Glasgow'],
  ['Stade Léopold Sédar Senghor', 60000, 'Dacar'], ['Al-Bayt Stadium', 60000, 'Al-Khor'],
  ['Benjamin Mkapa National Stadium', 60000, 'Dar es Salaam'], ['Hefei Olympic Sports Centre Stadium', 60000, 'Hefei'],
  ['Jaber al-Ahmad International Stadium', 60000, 'Kuwait'], ['Hammadi Agrebi Stadium', 60000, 'Túnis'],
  ['Jawaharlal Nehru Stadium', 60000, 'Nova Délhi'], ['Mogadishu Stadium', 60000, 'Mogadíscio'],
  ['National Heroes Stadium', 60000, 'Lusaka'], ['Odi Stadium', 60000, 'Mabopane'],
  ['Morodok Techo National Stadium', 60000, 'Phnom Penh'], ['Shenyang Olympic Sports Centre Stadium', 60000, 'Shenyang'],
  ['Optus Stadium', 60000, 'Perth'], ['National Sports Stadium', 60000, 'Harare'], ['Stade Tata Raphaël', 60000, 'Kinshasa'],
];

function stadiums(): Top100List {
  const original = CRAVADA_WIKI.find((l) => l.id === 'estadios-mundo')!;
  const rows = original.items.filter((i) => !['Shah Alam Stadium', 'Nou Mestalla'].includes(i.name)).map((i) => {
    let name = i.name;
    const capacity = Number(i.detail!.match(/^[\d.]+/)![0].replace(/\./g, ''));
    let city = (i.detail!.split(' · ')[1] ?? '').replace(/^\|+/, '');
    if (name === 'Estadio Santiago Bernabéu') city = 'Madri';
    if (name === 'München') name = 'Olympiastadion München';
    if (name === 'Olympic Stadium') name = city === 'Montreal' ? 'Estádio Olímpico de Montreal' : 'Estádio Olímpico de Atenas';
    if (name === 'National Stadium') name = 'Estádio Nacional de Tóquio';
    return { name, capacity, city, aliases: [...(i.aliases ?? []).filter((a) => a !== 'Olympic'), ...(aliases[i.name] ?? [])] };
  });
  rows.push(...extra.map(([name, capacity, city]) => ({ name, capacity, city, aliases: [] })));
  // Desempate de exibição por nome; pontuação permanece igual pela capacidade.
  rows.sort((a, b) => b.capacity - a.capacity || a.name.localeCompare(b.name, 'pt-BR'));
  const cutoff = rows[99].capacity;
  let rank = 1;
  return {
    id: 'r23-estadios-mundo', originId: 'estadios-mundo', category: 'futebol', kind: 'coisas',
    title: 'Top 100 e empatados: estádios por capacidade cadastrada (nov/2026)',
    source: 'Wikipédia, cadastro de nov/2026; nomes e extração revisados em 02/12/2026. Excluídos Shah Alam (demolido) e Nou Mestalla (em construção). Capacidade cadastrada, não lotação operacional.',
    items: rows.filter((r) => r.capacity >= cutoff).map((r, i) => {
      if (i && r.capacity !== rows[i - 1].capacity) rank = i + 1;
      return { rank, name: r.name, aliases: [...new Set(r.aliases)], detail: `${r.capacity.toLocaleString('pt-BR')} lugares · ${r.city}` };
    }),
  };
}

const johto = 'Chikorita, Bayleef, Meganium, Cyndaquil, Quilava, Typhlosion, Totodile, Croconaw, Feraligatr, Sentret, Furret, Hoothoot, Noctowl, Ledyba, Ledian, Spinarak, Ariados, Crobat, Chinchou, Lanturn, Pichu, Cleffa, Igglybuff, Togepi, Togetic, Natu, Xatu, Mareep, Flaaffy, Ampharos, Bellossom, Marill, Azumarill, Sudowoodo, Politoed, Hoppip, Skiploom, Jumpluff, Aipom, Sunkern, Sunflora, Yanma, Wooper, Quagsire, Espeon, Umbreon, Murkrow, Slowking, Misdreavus, Unown, Wobbuffet, Girafarig, Pineco, Forretress, Dunsparce, Gligar, Steelix, Snubbull, Granbull, Qwilfish, Scizor, Shuckle, Heracross, Sneasel, Teddiursa, Ursaring, Slugma, Magcargo, Swinub, Piloswine, Corsola, Remoraid, Octillery, Delibird, Mantine, Skarmory, Houndour, Houndoom, Kingdra, Phanpy, Donphan, Porygon2, Stantler, Smeargle, Tyrogue, Hitmontop, Smoochum, Elekid, Magby, Miltank, Blissey, Raikou, Entei, Suicune, Larvitar, Pupitar, Tyranitar, Lugia, Ho-Oh, Celebi';

export const TOP100_EXPANSAO: Top100List[] = [
  ranking('jogos-selecoes'), ranking('artilheiros-copas'), stadiums(),
  { id: 'r23-pokemon-johto', category: 'anime', kind: 'coisas', title: 'Os 100 Pokémon de Johto, em ordem na Pokédex (152–251)',
    source: 'Pokédex nacional — https://www.pokemon.com/pokedex/; geração II, Chikorita (#152) a Celebi (#251)',
    items: johto.split(', ').map((name, i) => ({ rank: i + 1, name, detail: `Pokédex #${152 + i}`, ...(name === 'Ho-Oh' ? { aliases: ['Ho Oh', 'Hooh'] } : name === 'Porygon2' ? { aliases: ['Porygon 2'] } : {}) })),
  },
];
