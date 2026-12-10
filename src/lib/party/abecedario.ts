import { CLUBS } from '../game/teams';
import { firstName, isChatter, normalize } from '../game/text';
import type { AbecedarioParty, IncomingMessage, Outgoing, PartyPlayer } from '../game/types';
import { safeName } from '../images/glyphs';
import { PARTY_CONFIG, PartyDeps, Save, answerMatches, award, freshFirst, normalizeAnswer, pendingResults, react, schedule, shuffle, text } from './common';
import { ABC_CIDADES_BR, ABC_JOGADORES_BR, ABC_NOMES_MENINA, ABC_NOMES_MENINO, ABC_TIMES, ABC_TIMES_BR, ABC_VERBOS } from './content/abecedario-listas';
import { STOP_CATEGORIES } from './content/stop';

/**
 * Abecedário (rodada 27, plano 52): um tema e as letras de A a Z, em ordem.
 * A letra A é do 1º da ordem, a B do 2º, a C do 3º... Acertou, a próxima
 * letra vai para o próximo. Errou, repetiu ou estourou o tempo: eliminado, e
 * a próxima letra vai para o próximo. Chegou no Z, volta para o A, com menos
 * tempo. Sobra 1.
 *
 * Só vale a mensagem de quem está na vez e que começa com a letra da vez: a
 * conversa do grupo (e a do próprio jogador) não elimina ninguém.
 */
export const ABC_CHAMPION_BONUS = 5;
/** Tempo por vez em cada volta (a partir da 4ª, 10 s). */
export const ABC_SECONDS = [25, 20, 15, 10];
export const ABC_MAX_LAPS = PARTY_CONFIG.abecedario.rounds!;
/** Uma letra só entra no tema se a lista tiver pelo menos tantas respostas com ela. */
export const ABC_MIN_PER_LETTER = 2;
/** Um tema só entra no sorteio se cobrir pelo menos tantas letras. */
export const ABC_MIN_LETTERS = 15;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
/** Jogador de futebol (busca da base): as letras com craque conhecido de sobra. */
const PLAYER_LETTERS = 'ABCDEFGHIJKLMNOPRSTVWZ'.split('');

export const secondsForLap = (lap: number) => ABC_SECONDS[Math.min(lap, ABC_SECONDS.length - 1)];

export const ABECEDARIO_RULES = [
  'Um tema (ex.: *Times*). Na ordem sorteada, o 1º diz um com A, o 2º um com B, o 3º um com C...',
  `Errou, falou algo que não existe, repetiu ou estourou o tempo: está fora, e a próxima letra vai para o próximo. Tempo: ${ABC_SECONDS.join(', ')} s conforme as voltas.`,
  'Só vale a mensagem de quem está na vez e que começa com a letra. Letras impossíveis no tema são puladas; no Z, volta para o A.',
  `O bot recusou uma resposta certa? O anfitrião ou o admin manda *vale* antes da próxima resposta. Sobra 1: +1 por acerto e +${ABC_CHAMPION_BONUS} para o campeão.`,
  'Com tema: *abrir abecedário times*, *frutas*, *países*... Só futebol: *abrir abecedário futebol*; sem futebol: *geral*. Lista: *temas do abecedário*.',
];

// ---------------------------------------------------------------- temas

export interface AbcTheme {
  id: string;
  label: string;
  futebol: boolean;
  /** Lista (+ IA para o que estiver fora) ou busca de jogadores da base. */
  kind: 'list' | 'player';
  words: string[];
  /** Como a categoria é descrita para a IA. */
  ai: string;
  /** Como o grupo chama o tema na abertura (já normalizado); o 1º é o do comando sugerido. */
  names: string[];
}

/** Apelidos dos temas do Stop no comando ("abrir abecedário frutas"). */
const STOP_NAMES: Record<string, string[]> = {
  pais: ['paises', 'selecoes', 'selecao'],
  cidade: ['cidades', 'cidades do mundo'],
  animal: ['animais', 'bichos', 'bicho'],
  fruta: ['frutas'],
  profissao: ['profissoes'],
  cor: ['cores'],
  comida: ['comidas'],
  marca: ['marcas'],
  objeto: ['objetos', 'coisas'],
  corpo: ['partes do corpo', 'corpo humano'],
  filme: ['filmes', 'series', 'filmes e series', 'filme ou serie'],
  carro: ['carros', 'marcas de carro'],
  bebida: ['bebidas'],
  esporte: ['esportes'],
  artista: ['cantores', 'bandas', 'cantor', 'banda', 'musica', 'musicos', 'cantor ou banda'],
  tecnico: ['tecnicos', 'treinadores', 'treinador', 'tecnico de futebol'],
  estadio: ['estadios'],
  goleiro: ['goleiros'],
  narrador: ['narradores', 'comentaristas'],
  historico: ['personagens historicos', 'personagem historico', 'historia'],
  anime: ['animes', 'personagens de anime', 'personagem de anime'],
  roupa: ['roupas', 'roupa ou acessorio'],
  transporte: ['transportes', 'meios de transporte', 'meio de transporte'],
  brinquedo: ['brinquedos', 'brincadeiras', 'brinquedo ou brincadeira'],
  videogame: ['videogames', 'games', 'jogos de videogame'],
  app: ['apps', 'aplicativos', 'sites', 'app ou site'],
  turismo: ['pontos turisticos', 'ponto turistico'],
  famoso: ['famosos', 'famosos da tv', 'famoso da tv', 'tv'],
  instrumento: ['instrumentos', 'instrumentos musicais', 'instrumento musical'],
  competicao: ['competicoes', 'campeonatos', 'torneios'],
  giria: ['girias', 'girias do futebol', 'lances', 'giria ou lance do futebol'],
  doce: ['doces', 'sobremesas'],
  planta: ['plantas', 'flores', 'flor ou planta'],
  ave: ['aves', 'passaros'],
  desenho: ['desenhos', 'personagens de desenho', 'personagem de desenho'],
  heroi: ['herois', 'viloes', 'herois e viloes', 'heroi ou vilao'],
  novela: ['novelas'],
  argentino: ['argentinos', 'jogadores argentinos', 'jogador argentino'],
  gringo: ['gringos', 'gringos que jogaram no brasil', 'gringo que jogou no brasil'],
};

const clubNames = CLUBS.flatMap((t) => [t.name]);

const NEW_THEMES: AbcTheme[] = [
  {
    id: 'times', label: 'Time de futebol', futebol: true, kind: 'list', words: [...ABC_TIMES, ...clubNames], ai: 'Time de futebol (clube)',
    names: ['times', 'time', 'clubes', 'clube', 'times de futebol', 'time de futebol', 'full times'],
  },
  {
    id: 'times-br', label: 'Time brasileiro', futebol: true, kind: 'list', words: ABC_TIMES_BR, ai: 'Time de futebol brasileiro',
    names: ['times brasileiros', 'time brasileiro', 'times do brasil', 'clubes brasileiros', 'clube brasileiro', 'brasileirao'],
  },
  {
    id: 'jogador-br', label: 'Jogador brasileiro', futebol: true, kind: 'list', words: ABC_JOGADORES_BR, ai: 'Jogador de futebol brasileiro',
    names: ['jogadores brasileiros', 'jogador brasileiro', 'craques brasileiros', 'brasileiros'],
  },
  {
    id: 'jogador', label: 'Jogador de futebol', futebol: true, kind: 'player', words: [], ai: 'Jogador de futebol',
    names: ['jogadores', 'jogador', 'craques', 'craque', 'jogadores de futebol', 'jogador de futebol'],
  },
  {
    id: 'menino', label: 'Nome de menino', futebol: false, kind: 'list', words: ABC_NOMES_MENINO, ai: 'Nome próprio masculino',
    names: ['nomes de menino', 'nome de menino', 'menino', 'meninos', 'nomes masculinos', 'nome masculino', 'nomes de homem'],
  },
  {
    id: 'menina', label: 'Nome de menina', futebol: false, kind: 'list', words: ABC_NOMES_MENINA, ai: 'Nome próprio feminino',
    names: ['nomes de menina', 'nome de menina', 'menina', 'meninas', 'nomes femininos', 'nome feminino', 'nomes de mulher'],
  },
  { id: 'verbo', label: 'Verbo', futebol: false, kind: 'list', words: ABC_VERBOS, ai: 'Verbo da língua portuguesa (no infinitivo)', names: ['verbos', 'verbo'] },
  {
    id: 'cidade-br', label: 'Cidade brasileira', futebol: false, kind: 'list', words: ABC_CIDADES_BR, ai: 'Cidade do Brasil',
    names: ['cidades brasileiras', 'cidade brasileira', 'cidades do brasil'],
  },
];

/** Letras com respostas suficientes (lista) ou as letras fixas dos craques. */
export function themeLetters(theme: AbcTheme): string[] {
  if (theme.kind === 'player') return PLAYER_LETTERS;
  const keys = new Set(theme.words.map((w) => normalizeAnswer(w)));
  return ALPHABET.filter((l) => [...keys].filter((k) => k.startsWith(l.toLowerCase())).length >= ABC_MIN_PER_LETTER);
}

/** Todos os temas: os novos e os do Stop que vão de A a Z (15+ letras). */
export const ABC_THEMES: AbcTheme[] = [
  ...NEW_THEMES,
  ...STOP_CATEGORIES.filter((c) => c.kind === 'list' && c.id !== 'time').map<AbcTheme>((c) => ({
    id: c.id, label: c.label, futebol: Boolean(c.futebol), kind: 'list', words: c.words ?? [], ai: c.label,
    names: [...(STOP_NAMES[c.id] ?? []), c.id, normalize(c.label)],
  })),
].filter((t) => themeLetters(t).length >= ABC_MIN_LETTERS);

export const getAbcTheme = (id: string | null) => ABC_THEMES.find((t) => t.id === id);

/** "times", "frutas", "nomes de menina"... (sem "de"/"do" no começo). */
export function findAbcTheme(raw: string): AbcTheme | undefined {
  const q = normalize(raw).replace(/^(de|do|da|dos|das|com) /, '').trim();
  if (!q) return undefined;
  return ABC_THEMES.find((t) => t.names.includes(q)) ?? ABC_THEMES.find((t) => t.names.some((n) => n.length >= 4 && (q.startsWith(n) || n.startsWith(q) && q.length >= 4)));
}

/** Como cada tema aparece na lista (com acento; o comando aceita sem). */
const DISPLAY: Record<string, string> = {
  pais: 'países', profissao: 'profissões', tecnico: 'técnicos', giria: 'gírias', historico: 'personagens históricos', turismo: 'pontos turísticos',
  corpo: 'partes do corpo', artista: 'cantores', 'cidade-br': 'cidades brasileiras',
};

export function abcThemesText(lead = ''): string {
  const line = (futebol: boolean) =>
    ABC_THEMES.filter((t) => t.futebol === futebol)
      .map((t) => DISPLAY[t.id] ?? t.names[0])
      .join(', ');
  return [
    lead,
    `🔤 *Temas do Abecedário* (${ABC_THEMES.length})`,
    `⚽ Futebol: ${line(true)}`,
    `🌎 Geral: ${line(false)}`,
    'Mande *abrir abecedário* + tema (ex.: *abrir abecedário times*). Sem tema, sai um sorteado; *futebol* ou *geral* sorteiam só daquele tipo.',
  ].filter(Boolean).join('\n');
}

// ---------------------------------------------------------------- partida

export function newAbecedario(
  theme: string | null = null,
  pack: AbecedarioParty['pack'] = null,
): Pick<AbecedarioParty, 'game' | 'theme' | 'pack' | 'order' | 'letters' | 'letter' | 'lap' | 'turn' | 'log' | 'used' | 'out' | 'appeal' | 'hits'> {
  return { game: 'abecedario', theme, pack, order: [], letters: [], letter: 0, lap: 0, turn: 0, log: [], used: [], out: [], appeal: null, hits: {} };
}

const nameOf = (state: AbecedarioParty, jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
const isOut = (state: AbecedarioParty, jid: string) =>
  state.out.some((o) => o.jid === jid) || (state.players.find((p) => p.jid === jid)?.missed ?? 0) >= 99;
export const aliveOf = (state: AbecedarioParty) => state.order.filter((jid) => !isOut(state, jid));

export const currentLetter = (state: AbecedarioParty) => state.letters[state.letter];
export const currentPlayer = (state: AbecedarioParty) => state.order[state.turn];
const themeOf = (state: AbecedarioParty) => getAbcTheme(state.theme)!;

export function startAbecedario(state: AbecedarioParty, deps: PartyDeps): Outgoing[] {
  if (!state.theme) {
    const pool = ABC_THEMES.filter((t) => (state.pack === null ? true : state.pack === 'futebol' ? t.futebol : !t.futebol));
    state.theme = freshFirst(pool.map((t) => t.id), deps.rng, deps.seen)[0];
  }
  const theme = themeOf(state);
  state.letters = themeLetters(theme);
  state.order = shuffle(state.players.map((p) => p.jid), deps.rng);
  state.letter = 0;
  state.lap = 0;
  state.turn = 0;
  state.log = [];
  state.used = [];
  state.out = [];
  state.appeal = null;
  state.hits = Object.fromEntries(state.players.map((p) => [p.jid, 0]));
  state.status = 'PLAYING';
  const skipped = ALPHABET.filter((l) => !state.letters.includes(l));
  const board: Outgoing = {
    type: 'image',
    image: {
      kind: 'textBoard', game: 'abecedario', title: theme.label, subtitle: `De A a Z · ${state.order.length} jogadores · ${secondsForLap(0)}s por vez`,
      rows: [
        { head: 'Ordem da vez', lines: state.order.map((jid, i) => `${i + 1}. ${safeName(nameOf(state, jid))} · começa com ${state.letters[i % state.letters.length]}`) },
        { head: `Letras (${state.letters.length})`, lines: [state.letters.join(' '), skipped.length ? `Puladas: ${skipped.join(' ')}` : 'Todas as letras valem.'] },
      ],
    },
    caption:
      `🔤 *Abecedário* valendo! Tema: *${theme.label}*.\n` +
      'Na sua vez, mande uma resposta com a sua letra. Errou, repetiu ou estourou o tempo: está fora. ' +
      (skipped.length ? `Neste tema ficam de fora: ${skipped.join(', ')}.` : 'Todas as letras valem.'),
  };
  return [board, ...turnPrompt(state, deps)];
}

function turnPrompt(state: AbecedarioParty, deps: PartyDeps, lead = ''): Outgoing[] {
  const seconds = secondsForLap(state.lap);
  const line = `🔤 *${currentLetter(state)}* · vez de *${nameOf(state, currentPlayer(state))}* (${seconds}s) · ${themeOf(state).label} com ${currentLetter(state)}`;
  return [text(lead ? `${lead}\n${line}` : line), schedule(state, seconds, deps.now.getTime(), 'abc')];
}

const key = (raw: string) => normalizeAnswer(raw);

/** Confere a resposta: letra, tema (lista, base de clubes, busca de craques ou IA). Devolve a forma guardada, ou null. */
export async function abcCheck(theme: AbcTheme, letter: string, raw: string, deps: Pick<PartyDeps, 'lookup' | 'checkWords'>): Promise<string | null> {
  const k = key(raw);
  if (!k || !k.startsWith(letter.toLowerCase())) return null;
  if (theme.kind === 'player') {
    try {
      const found = await deps.lookup(raw);
      return found ? normalize(found.name) : null;
    } catch {
      return null;
    }
  }
  const hit = theme.words.find((w) => answerMatches([w], k));
  if (hit) return normalizeAnswer(hit);
  if (!deps.checkWords) return null;
  try {
    return (await deps.checkWords(letter, [{ category: theme.ai, word: raw }]))[0] === true ? k : null;
  } catch (error) {
    console.error('abecedario word check failed', error);
    return null;
  }
}

export async function abecedarioAnswer(state: AbecedarioParty, player: PartyPlayer, msg: IncomingMessage, deps: PartyDeps, save: Save): Promise<Outgoing[]> {
  if (state.status !== 'PLAYING' || currentPlayer(state) !== player.jid) return [];
  const raw = msg.text.trim();
  // Conversa (pergunta, frase comprida, "kkk") não elimina: só a mensagem que começa com a letra da vez.
  if (!raw || raw.length > 50 || /[?\n]/.test(raw) || isChatter(raw) || key(raw).split(' ').length > 5) return [];
  const letter = currentLetter(state);
  if (!key(raw).startsWith(letter.toLowerCase()) && !normalize(raw).startsWith(letter.toLowerCase())) return [];
  const token = state.timerToken;
  const theme = themeOf(state);
  player.missed = 0;
  // Repetiu algo já dito na partida (a lista dá a forma única: "Flamengo" e "flamengo" são o mesmo).
  const known = theme.words.find((w) => answerMatches([w], key(raw)));
  const usedKey = known ? normalizeAnswer(known) : key(raw);
  if (state.used.includes(usedKey)) return save([react(msg, '🔁'), ...eliminate(state, deps, player.jid, 'repetida', raw, usedKey)]);
  const canonical = await abcCheck(theme, letter, raw, deps);
  // A IA pode demorar: se o tempo acabou nesse meio-tempo, a resposta não vale mais.
  if (state.status !== 'PLAYING' || state.timerToken !== token || currentPlayer(state) !== player.jid) return [];
  if (!canonical) return save([react(msg, '❌'), ...eliminate(state, deps, player.jid, 'erro', raw, usedKey)]);
  if (state.used.includes(canonical)) return save([react(msg, '🔁'), ...eliminate(state, deps, player.jid, 'repetida', raw, canonical)]);
  state.used.push(canonical);
  state.log.push({ letter, jid: player.jid, word: raw.slice(0, 30), lap: state.lap });
  state.hits[player.jid] = (state.hits[player.jid] ?? 0) + 1;
  award(player, 1, deps.now.getTime());
  state.appeal = null;
  return save([react(msg, '✅'), ...advance(state, deps)]);
}

/** Tira o jogador e passa a vez (a próxima letra vai para o próximo). */
function eliminate(state: AbecedarioParty, deps: PartyDeps, jid: string, why: 'erro' | 'repetida' | 'tempo', word?: string, wordKey?: string): Outgoing[] {
  const letter = currentLetter(state);
  state.out.push({ jid, letter, why, ...(word ? { word: word.slice(0, 30) } : {}) });
  state.appeal = why === 'erro' && word ? { jid, word: word.slice(0, 30), key: wordKey ?? key(word), letter, lap: state.lap, log: state.log.length, out: state.out.length } : null;
  const who = `*${nameOf(state, jid)}*`;
  const lead =
    why === 'tempo'
      ? `⏰ Tempo! ${who} está fora (letra ${letter}).`
      : why === 'repetida'
        ? `🔁 "${word}" já foi dito. ${who} está fora.`
        : `❌ "${word}" não vale para ${themeOf(state).label} com ${letter}. ${who} está fora.`;
  const appealNote = why === 'erro' ? '\n(O bot errou? O anfitrião ou o admin manda *vale*.)' : '';
  return advance(state, deps, lead + appealNote);
}

/** Próxima letra para o próximo vivo; no fim das letras, nova volta (com menos tempo). */
function advance(state: AbecedarioParty, deps: PartyDeps, lead = ''): Outgoing[] {
  const alive = aliveOf(state);
  if (alive.length <= 1) return finishAbecedario(state, lead);
  let note = lead;
  state.letter += 1;
  if (state.letter >= state.letters.length) {
    state.letter = 0;
    state.lap += 1;
    if (state.lap >= ABC_MAX_LAPS) return finishAbecedario(state, [lead, `Foram ${ABC_MAX_LAPS} voltas de A a Z!`].filter(Boolean).join('\n'));
    note = [lead, `🔁 *Fim da volta ${state.lap}!* De novo do A, sem repetir resposta, agora com ${secondsForLap(state.lap)}s.`].filter(Boolean).join('\n');
  }
  state.turn = nextAlive(state, state.turn);
  return turnPrompt(state, deps, note);
}

function nextAlive(state: AbecedarioParty, from: number): number {
  const n = state.order.length;
  for (let step = 1; step <= n; step++) {
    const i = (from + step) % n;
    if (!isOut(state, state.order[i])) return i;
  }
  return from;
}

export function abecedarioTimeout(state: AbecedarioParty, deps: PartyDeps): Outgoing[] {
  if (state.status !== 'PLAYING') return [];
  const jid = currentPlayer(state);
  const p = state.players.find((x) => x.jid === jid);
  if (p && p.missed < 99) p.missed += 1;
  return eliminate(state, deps, jid, 'tempo');
}

/** "pular" do anfitrião: a letra passa sem ninguém cair (ex.: letra impossível). */
export function skipAbecedario(state: AbecedarioParty, deps: PartyDeps): Outgoing[] {
  if (state.status !== 'PLAYING') return [];
  state.appeal = null;
  return advance(state, deps, `⏭️ Letra *${currentLetter(state)}* pulada pelo anfitrião.`);
}

/**
 * "vale" (anfitrião ou admin): desfaz a última eliminação por resposta
 * recusada, se ninguém respondeu nem caiu depois. null = não há o que desfazer.
 */
export function abecedarioAppeal(state: AbecedarioParty, deps: PartyDeps): Outgoing[] | null {
  const a = state.appeal;
  if (state.status !== 'PLAYING' || !a || state.log.length !== a.log || state.out.length !== a.out) return null;
  state.out = state.out.filter((o, i) => !(i === a.out - 1 && o.jid === a.jid));
  state.used.push(a.key);
  state.log.push({ letter: a.letter, jid: a.jid, word: a.word, lap: a.lap });
  state.hits[a.jid] = (state.hits[a.jid] ?? 0) + 1;
  const p = state.players.find((x) => x.jid === a.jid);
  if (p) award(p, 1, deps.now.getTime());
  state.appeal = null;
  return [text(`✅ *Vale!* "${a.word}" conta na letra ${a.letter}, e *${nameOf(state, a.jid)}* volta para o jogo. A vez continua com *${nameOf(state, currentPlayer(state))}* (${currentLetter(state)}).`)];
}

export const VALE_COMMAND = /^(vale|valeu a resposta|essa vale|vale sim|aceita|aceitar resposta)$/;

/** Classificação: quem ficou de pé, depois quem caiu por último. */
export function abecedarioStandings(state: AbecedarioParty): string[] {
  const alive = aliveOf(state);
  const fallen = [...state.out].reverse().map((o) => o.jid);
  const left = state.order.filter((jid) => !alive.includes(jid) && !fallen.includes(jid));
  return [...alive.sort((a, b) => (state.hits[b] ?? 0) - (state.hits[a] ?? 0)), ...fallen, ...left];
}

export function finishAbecedario(state: AbecedarioParty, reason: string): Outgoing[] {
  if (state.status === 'FINISHED') return [];
  state.status = 'FINISHED';
  state.deadline = null;
  state.timerToken = null;
  state.appeal = null;
  const alive = state.order.length ? aliveOf(state) : [];
  // Vence quem ficou de pé; se ninguém caiu, só vale depois das voltas todas (encerrar no começo não dá vitória).
  const winners = alive.length && (alive.length < state.order.length || state.lap >= ABC_MAX_LAPS) ? alive : [];
  for (const jid of winners) {
    const p = state.players.find((x) => x.jid === jid);
    if (p) p.score += ABC_CHAMPION_BONUS;
  }
  const ranked = abecedarioStandings(state);
  pendingResults.set(
    state,
    ranked
      .map((jid) => state.players.find((p) => p.jid === jid))
      .filter((p): p is PartyPlayer => Boolean(p))
      .map((p) => ({ player: { jid: p.jid, name: p.name }, result: winners.includes(p.jid) ? (winners.length > 1 ? 'draw' : 'win') : 'loss' })),
  );
  const headline = !winners.length
    ? alive.length ? 'Partida encerrada antes de alguém cair.' : 'Ninguém ficou de pé.'
    : winners.length > 1
      ? `🏆 Empate entre os que ficaram de pé: ${winners.map((j) => `*${nameOf(state, j)}*`).join(', ')} (+${ABC_CHAMPION_BONUS}).`
      : `🏆 *${nameOf(state, winners[0])}* é o último de pé! (+${ABC_CHAMPION_BONUS})`;
  const outOf = (jid: string) => state.out.find((o) => o.jid === jid);
  const whyText = (o: NonNullable<ReturnType<typeof outOf>>) =>
    o.why === 'tempo' ? `caiu no ${o.letter} (tempo)` : o.why === 'repetida' ? `caiu no ${o.letter} (repetiu)` : `caiu no ${o.letter}${o.word ? ` com "${o.word}"` : ''}`;
  const rows = ranked.slice(0, 12).map((jid, i) => {
    const o = outOf(jid);
    const hits = state.hits[jid] ?? 0;
    return {
      head: `${i + 1}º ${safeName(nameOf(state, jid))}`,
      lines: [`${hits} acerto${hits === 1 ? '' : 's'} · ${o ? whyText(o) : winners.includes(jid) ? 'de pé até o fim' : 'saiu da sala'}`],
      highlight: winners.includes(jid),
    };
  });
  const theme = getAbcTheme(state.theme);
  return [
    {
      type: 'image',
      image: {
        kind: 'textBoard', game: 'abecedario', title: 'Resultado final',
        subtitle: `${theme?.label ?? 'Abecedário'} · ${state.log.length} resposta${state.log.length === 1 ? '' : 's'} certa${state.log.length === 1 ? '' : 's'} · ${state.lap + 1} volta${state.lap === 0 ? '' : 's'}`,
        rows,
      },
      caption: [reason, headline, 'Mande *abrir abecedário* para jogar de novo.'].filter(Boolean).join('\n\n'),
    },
  ];
}

/** Placar do meio da partida ("placar"). */
export function abecedarioBoard(state: AbecedarioParty, final: boolean): Outgoing {
  if (final) return finishPreview(state);
  const rows = state.order.map((jid) => {
    const o = state.out.find((x) => x.jid === jid);
    const hits = state.hits[jid] ?? 0;
    return {
      head: safeName(nameOf(state, jid)),
      lines: [`${hits} acerto${hits === 1 ? '' : 's'} · ${o ? `fora (${o.letter})` : jid === currentPlayer(state) ? `na vez (${currentLetter(state)})` : 'de pé'}`],
      highlight: jid === currentPlayer(state),
    };
  });
  return {
    type: 'image',
    image: { kind: 'textBoard', game: 'abecedario', title: themeOf(state).label, subtitle: `Volta ${state.lap + 1} · letra ${currentLetter(state)} · ${aliveOf(state).length} de pé`, rows },
  };
}

function finishPreview(state: AbecedarioParty): Outgoing {
  const rows = abecedarioStandings(state).slice(0, 12).map((jid, i) => ({ head: `${i + 1}º ${safeName(nameOf(state, jid))}`, lines: [`${state.hits[jid] ?? 0} acertos`] }));
  return { type: 'image', image: { kind: 'textBoard', game: 'abecedario', title: 'Resultado final', subtitle: getAbcTheme(state.theme)?.label ?? '', rows } };
}

