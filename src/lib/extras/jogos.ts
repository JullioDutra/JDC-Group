import type { IncomingMessage, MatchPlayer, Outgoing, PartyGame } from '../game/types';
import { PARTY_CONFIG } from '../party/common';

/** Catálogo dos jogos que o plano 65 abre ou sugere: o comando e uma linha de convite. */
export interface GameEntry {
  id: PartyGame;
  command: string;
  pitch: string;
  /** Rápido e com placar por pessoa: serve para a Noite do Jogo. */
  quick?: boolean;
}

export const GAMES: GameEntry[] = [
  { id: 'relampago', command: 'abrir relâmpago', pitch: 'pergunta curta, dedo rápido', quick: true },
  { id: 'emoji', command: 'abrir emoji', pitch: 'adivinhe pelo emoji', quick: true },
  { id: 'rosto', command: 'abrir rosto borrado', pitch: 'quem é o craque da foto?', quick: true },
  { id: 'quetime', command: 'abrir que time é esse', pitch: 'escalação histórica', quick: true },
  { id: 'quemeh', command: 'abrir quem é', pitch: 'dicas até acertar', quick: true },
  { id: 'intruso', command: 'abrir intruso', pitch: 'um não pertence', quick: true },
  { id: 'anagrama', command: 'abrir anagrama', pitch: 'desembaralhe primeiro', quick: true },
  { id: 'fato', command: 'abrir fato ou fake', pitch: 'verdade ou mentira?', quick: true },
  { id: 'bandeira', command: 'abrir bandeiraço', pitch: 'de que país é?', quick: true },
  { id: 'carreira', command: 'abrir carreira', pitch: 'os clubes entregam o craque', quick: true },
  { id: 'chute', command: 'abrir chute certo', pitch: 'quem chega mais perto', quick: true },
  { id: 'linha', command: 'abrir linha do tempo', pitch: 'o que veio antes?', quick: true },
  { id: 'cravada', command: 'abrir cravada', pitch: 'em que posição ficou?', quick: true },
  { id: 'conexoes', command: 'abrir conexões', pitch: '16 nomes, 4 grupos' },
  { id: 'impostor', command: 'abrir impostor', pitch: 'quem está mentindo?' },
  { id: 'cao', command: 'abrir caô', pitch: 'invente a mentira perfeita' },
  { id: 'maria', command: 'abrir maria vai com as outras', pitch: 'pense igual à maioria' },
  { id: 'batata', command: 'abrir batata quente', pitch: 'não deixe estourar na sua mão' },
  { id: 'proibida', command: 'abrir palavra proibida', pitch: 'explique sem falar' },
  { id: 'telefone', command: 'abrir telefone sem fio', pitch: 'a palavra que se perde' },
  { id: 'corrida', command: 'abrir corrida de craques', pitch: 'o seu craque na pista' },
  { id: 'guerra', command: 'abrir guerra de clubes', pitch: 'o seu clube contra todos' },
  { id: 'prancheta', command: 'abrir prancheta', pitch: 'tática secreta' },
  { id: 'leilao', command: 'abrir leilão', pitch: 'monte o time no lance' },
  { id: 'bingo', command: 'abrir bingo', pitch: 'cartela de craques' },
  { id: 'rara', command: 'abrir grade rara', pitch: 'a resposta que ninguém deu' },
  { id: 'abecedario', command: 'abrir abecedário', pitch: 'de A a Z, errou caiu' },
  { id: 'top10', command: 'abrir top 10', pitch: 'complete a lista' },
  { id: 'stop', command: 'abrir stop', pitch: 'o clássico' },
  { id: 'sobrevivente', command: 'abrir sobrevivente', pitch: 'errou, saiu' },
  { id: 'desafiotimes', command: 'abrir desafio dos times', pitch: 'mata-mata com clube sorteado' },
  { id: 'corpomole', command: 'abrir corpo mole', pitch: 'tem um sabotador no time' },
];

export const gameEntry = (id: string): GameEntry | undefined => GAMES.find((g) => g.id === id);
export const nameOf = (id: string): string => PARTY_CONFIG[id as PartyGame]?.name ?? id;

/** Manda uma mensagem pelo motor como se fosse da pessoa (é assim que o bot abre partidas sozinho). */
export type SendAs = (msg: IncomingMessage) => Promise<Outgoing[]>;

let serial = 0;
const fake = (groupJid: string, groupName: string, p: MatchPlayer, text: string): IncomingMessage => ({
  id: `auto-${Date.now()}-${(serial += 1)}`, groupJid, groupName, senderJid: p.jid, senderName: p.name, text,
});

/**
 * Abre a sala, coloca todo mundo dentro e começa. Só o último passo vai para o
 * grupo (o resto seria repetição). As reações somem: a mensagem não existe.
 */
export async function autoStart(send: SendAs, room: { jid: string; name: string }, players: MatchPlayer[], command: string, oneOnOne: boolean): Promise<Outgoing[]> {
  const [host, ...rest] = players;
  await send(fake(room.jid, room.name, host, command));
  let out: Outgoing[] = [];
  for (const p of rest) out = await send(fake(room.jid, room.name, p, oneOnOne ? 'aceitar' : 'entrar'));
  if (!oneOnOne) out = await send(fake(room.jid, room.name, host, 'começar'));
  return out.filter((o) => o.type !== 'react');
}
