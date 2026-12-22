import { sameMember, targetsOf, digitsOf } from '../game/blocks';
import { rankingPoints } from '../game/points';
import { firstName, normalize } from '../game/text';
import type { MatchPlayer, Outgoing, RankingRow } from '../game/types';
import { react, text, type ExtrasCtx, type GroupMsg } from './contexto';
import { beltOf, holderDays } from './cinturao';
import { readState, updateState } from './estado';
import { idsOf } from './pessoas';
import { dayKey } from './tempo';

/**
 * Álbum do Grupo (plano 64.6): as figurinhas são as pessoas do próprio grupo.
 * Cada uma tem número (fixo), posição e nota, que vêm das partidas; feito
 * grande gera uma figurinha brilhante. 1 pacote por dia e 1 por vitória;
 * repetida só serve para trocar. Sem foto: foto de alguém só com a pessoa
 * mandando, e isso ficou de fora.
 */
interface Card {
  n: number;
  jid: string;
  name: string;
  /** Edição especial: o feito ("9 dias com o cinturão"). */
  shiny?: string;
}

interface Collector {
  name: string;
  /** Número da figurinha → quantas. */
  cards: Record<string, number>;
  /** Pacotes ganhos em vitórias. */
  packs: number;
  daily: string;
  done?: boolean;
}

interface Offer {
  from: MatchPlayer;
  to: string;
  give: number;
  want: number;
  at: number;
}

interface Album {
  cards: Card[];
  people: Record<string, Collector>;
  offers: Offer[];
}

const keyOf = (groupJid: string) => `album:${groupJid}`;
const empty = (): Album => ({ cards: [], people: {}, offers: [] });
export const PACK_SIZE = 3;
const MIN_GAMES = 3;
const MIN_CARDS = 5;
const MAX_PACKS = 10;
const OFFER_MS = 24 * 3600_000;

const POSITIONS: Array<[(r: RankingRow) => boolean, string]> = [
  [(r) => r.losses <= r.games * 0.3, 'Goleiro'],
  [(r) => r.draws >= r.games * 0.25, 'Volante'],
  [(r) => r.wins >= r.games * 0.45, 'Atacante'],
  [(r) => r.games >= 30, 'Meia'],
];
/** Posição pelo jeito de jogar: perde pouco = goleiro, empata muito = volante, ganha muito = atacante. */
export const positionOf = (r: RankingRow): string => POSITIONS.find(([test]) => test(r))?.[1] ?? 'Zagueiro';
/** Nota de 60 a 99: aproveitamento e rodagem. */
export const ratingOf = (r: RankingRow): number => Math.min(99, Math.round(60 + 28 * (rankingPoints(r) / Math.max(1, r.games * 3)) + Math.min(11, Math.sqrt(r.games))));

/** Põe no álbum quem já jogou o bastante (o número de quem entrou nunca muda). */
function refresh(a: Album, rows: RankingRow[]): void {
  for (const r of rows) {
    if (r.games < MIN_GAMES) continue;
    const c = a.cards.find((x) => !x.shiny && x.jid === r.jid);
    if (c) c.name = r.name;
    else a.cards.push({ n: a.cards.length + 1, jid: r.jid, name: r.name });
  }
}

const mine = (a: Album, ids: string[], me: MatchPlayer): Collector => {
  const key = Object.keys(a.people).find((j) => sameMember(ids, j)) ?? me.jid;
  const c = (a.people[key] ??= { name: me.name, cards: {}, packs: 0, daily: '' });
  c.name = me.name;
  return c;
};
const has = (c: Collector, n: number) => (c.cards[n] ?? 0) > 0;
const cardText = (c: Card) => `${c.n}. ${c.name}${c.shiny ? ` ✨ (${c.shiny})` : ''}`;
const progress = (a: Album, c: Collector) => a.cards.filter((x) => has(c, x.n)).length;

const PACK = /^(abrir (um )?pacote|pacote|abrir pacotinho|abrir figurinha)$/;
const SHOW = /^(meu album|album|album do grupo|minhas figurinhas|figurinhas)$/;
const TRADE = /^trocar (?:a )?(\d{1,3}) (?:por|pela) (?:a )?(\d{1,3})\b/;
const ACCEPT = /^(aceitar troca|aceito a troca|troca aceita)$/;

export async function handleAlbum(ctx: GroupMsg): Promise<Outgoing[] | null> {
  const { norm, msg, store, groupJid, nowMs, rng } = ctx;
  if (!PACK.test(norm) && !SHOW.test(norm) && !TRADE.test(norm) && !ACCEPT.test(norm)) return null;
  const rows = await store.getRanking(groupJid, 1000);
  const ids = idsOf(msg);
  const me: MatchPlayer = { jid: msg.senderJid, name: msg.senderName };
  const today = dayKey(nowMs);
  return updateState<Album, Outgoing[]>(store, keyOf(groupJid), empty, (a) => {
    refresh(a, rows);
    if (a.cards.length < MIN_CARDS) return [text(`O álbum abre quando ${MIN_CARDS} pessoas tiverem ${MIN_GAMES} partidas na temporada. Hoje são ${a.cards.length}.`)];
    const c = mine(a, ids, me);
    const name = firstName(me.name);
    a.offers = a.offers.filter((o) => nowMs - o.at < OFFER_MS);

    if (PACK.test(norm)) {
      if (c.daily !== today) c.daily = today;
      else if (c.packs > 0) c.packs -= 1;
      else return [text(`*${name}*, o pacote de hoje você já abriu. Cada vitória dá mais um, e amanhã tem outro.`)];
      const got: Array<{ card: Card; isNew: boolean }> = [];
      for (let i = 0; i < PACK_SIZE; i++) {
        // Brilhante é rara: entra no sorteio com 1/3 do peso.
        const bag = a.cards.flatMap((x) => (x.shiny ? [x] : [x, x, x]));
        const card = bag[Math.floor(rng() * bag.length) % bag.length];
        got.push({ card, isNew: !has(c, card.n) });
        c.cards[card.n] = (c.cards[card.n] ?? 0) + 1;
      }
      const full = progress(a, c) === a.cards.length && !c.done;
      if (full) c.done = true;
      return [
        {
          type: 'image',
          image: {
            kind: 'cartaz', tag: 'Álbum', title: 'Pacote aberto', subtitle: `${me.name} · ${progress(a, c)} de ${a.cards.length} no álbum`, accent: 'gold',
            rows: got.map(({ card, isNew }) => {
              const r = rows.find((x) => x.jid === card.jid);
              return { mark: String(card.n), head: card.name, value: r ? String(ratingOf(r)) : '–', highlight: Boolean(card.shiny), note: `${card.shiny ? `Brilhante: ${card.shiny}` : r ? positionOf(r) : 'Lenda do grupo'} · ${isNew ? 'nova' : 'repetida'}` };
            }),
            footer: c.packs ? `Mais ${c.packs} ${c.packs === 1 ? 'pacote' : 'pacotes'} para abrir` : 'Vitória dá pacote. Repetida? Troque: trocar 5 por 8 @pessoa',
          },
          ...(full ? { caption: `🏆 *${me.name}* completou o álbum do grupo!` } : {}),
        },
      ];
    }

    if (SHOW.test(norm)) {
      const missing = a.cards.filter((x) => !has(c, x.n));
      const repeated = a.cards.filter((x) => (c.cards[x.n] ?? 0) > 1);
      const left = (c.daily !== today ? 1 : 0) + c.packs;
      return [
        text(
          [
            `📒 *Álbum de ${me.name}*: ${progress(a, c)} de ${a.cards.length}`,
            missing.length ? `\n*Faltam:* ${missing.map(cardText).join(' · ')}` : '\nCompleto! 🏆',
            repeated.length ? `\n*Repetidas:* ${repeated.map((x) => `${cardText(x)} (${c.cards[x.n] - 1})`).join(' · ')}` : '',
            `\n${left ? `Você tem *${left} ${left === 1 ? 'pacote' : 'pacotes'}*: mande *abrir pacote*.` : 'Sem pacote agora: vença uma partida ou volte amanhã.'}`,
            repeated.length ? 'Para trocar: *trocar 5 por 8 @pessoa* (você dá a 5 e recebe a 8).' : '',
          ].filter(Boolean).join('\n'),
        ),
      ];
    }

    const trade = norm.match(TRADE);
    if (trade) {
      const [give, want] = [Number(trade[1]), Number(trade[2])];
      const target = targetsOf(msg)[0];
      if (!target) return [text('Marque a pessoa: *trocar 5 por 8 @pessoa* (você dá a 5 e recebe a 8).')];
      if (give === want || !a.cards.some((x) => x.n === give) || !a.cards.some((x) => x.n === want)) return [text('Confira os números das figurinhas em *meu álbum*.')];
      if ((c.cards[give] ?? 0) < 2) return [text(`Só repetida vai para troca, *${name}*, e a ${give} você ${has(c, give) ? 'só tem uma' : 'não tem'}.`)];
      if (target === digitsOf(me.jid)) return [text('Trocar com você mesmo eu não consigo.')];
      a.offers = [...a.offers.filter((o) => o.from.jid !== me.jid), { from: me, to: target, give, want, at: nowMs }];
      const card = (n: number) => cardText(a.cards.find((x) => x.n === n)!);
      return [{ type: 'text', text: `🔁 *${me.name}* oferece a *${card(give)}* pela sua *${card(want)}*, @${target}.\nPara fechar: *aceitar troca* (vale por 24 h).`, mentions: msg.mentions?.length ? msg.mentions : [`${target}@s.whatsapp.net`] }];
    }

    // Aceitar troca.
    const offer = a.offers.filter((o) => ids.some((id) => digitsOf(id) === o.to)).at(-1);
    if (!offer) return [text('Não há troca esperando você.')];
    const other = Object.entries(a.people).find(([j]) => j === offer.from.jid)?.[1];
    a.offers = a.offers.filter((o) => o !== offer);
    if (!other || (other.cards[offer.give] ?? 0) < 2) return [text('A outra pessoa não tem mais essa repetida. Troca cancelada.')];
    if ((c.cards[offer.want] ?? 0) < 2) return [text(`Você precisa ter a ${offer.want} repetida para trocar.`)];
    other.cards[offer.give] -= 1;
    other.cards[offer.want] = (other.cards[offer.want] ?? 0) + 1;
    c.cards[offer.want] -= 1;
    c.cards[offer.give] = (c.cards[offer.give] ?? 0) + 1;
    const done = [other, c].filter((x) => !x.done && progress(a, x) === a.cards.length);
    done.forEach((x) => (x.done = true));
    return [react(msg, '🤝'), text(`🤝 Troca feita: *${offer.from.name}* ficou com a ${offer.want}, e *${me.name}*, com a ${offer.give}.${done.length ? `\n🏆 Álbum completo: *${done.map((x) => x.name).join('* e *')}*!` : ''}`)];
  });
}

/** Vitória dá pacote; 7 dias com o cinturão ou 5 defesas criam a figurinha brilhante do dono. */
export async function albumAfterMatch(ctx: ExtrasCtx, rows: Array<{ player: MatchPlayer; result: 'win' | 'draw' | 'loss' }>): Promise<void> {
  const winners = rows.filter((r) => r.result === 'win').map((r) => r.player);
  const belt = ctx.on.includes('cinturao') ? await beltOf(ctx) : null;
  await updateState<Album, void>(ctx.store, keyOf(ctx.groupJid), empty, (a) => {
    for (const w of winners) {
      const c = mine(a, [w.jid], w);
      c.packs = Math.min(MAX_PACKS, c.packs + 1);
    }
    if (belt?.holder && a.cards.length >= MIN_CARDS) {
      const { jid, name, defenses } = belt.holder;
      const days = holderDays(belt, dayKey(ctx.nowMs));
      const feat = defenses >= 5 ? '5 defesas do cinturão' : days >= 7 ? 'uma semana com o cinturão' : null;
      if (feat && !a.cards.some((x) => x.jid === jid && x.shiny === feat)) a.cards.push({ n: a.cards.length + 1, jid, name, shiny: feat });
    }
  });
}

export const albumOf = (ctx: Pick<ExtrasCtx, 'store' | 'groupJid'>) => readState<Album>(ctx.store, keyOf(ctx.groupJid));
export const isAlbumCommand = (raw: string) => [PACK, SHOW, TRADE, ACCEPT].some((r) => r.test(normalize(raw)));
