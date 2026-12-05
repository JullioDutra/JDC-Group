import type { ImageSpec, IncomingMessage, Outgoing } from '../game/types';
import { normalize } from '../game/text';
import { siteUrl } from '../sim/data';
import type { Store } from '../store/types';
import { EDITION_ID, brasilia, effectiveStatus, tally } from './logic';
import { changeStatus, loadEdition } from './service';
import type { CategoryTally, VoteEdition } from './types';

/**
 * Melhores do Ano no WhatsApp (plano 43.1, fases 2 e 4). A votação é na web;
 * aqui o admin anuncia, lembra, encerra e revela o resultado com as imagens de
 * gala. Quem não é admin só pede o link (*votação*).
 */

export const VOTE_PATH = '/melhores-do-ano';
export const voteLink = () => `${siteUrl()}${VOTE_PATH}`;

export type AnnouncePhase = 'aberta' | 'lembrete' | 'encerrada';

export function announceSpec(edition: VoteEdition, phase: AnnouncePhase, voters: number): ImageSpec {
  return {
    kind: 'votoAnuncio',
    phase,
    name: edition.name,
    categories: edition.categories.length,
    voters,
    logo: edition.logoId ?? null,
    ...(edition.endsAt && phase !== 'encerrada' ? { deadline: brasilia(edition.endsAt) } : {}),
  };
}

export function categorySpec(edition: VoteEdition, t: CategoryTally, index: number): ImageSpec {
  return {
    kind: 'votoCategoria',
    edition: edition.name,
    index: index + 1,
    total: edition.categories.length,
    name: t.category.name,
    rows: t.rows.map((r) => ({ name: r.nominee.name, votes: r.votes, pct: r.pct })),
    votes: t.total,
    logo: edition.logoId ?? null,
  };
}

export function summarySpec(edition: VoteEdition, tallies: CategoryTally[], voters: number): ImageSpec {
  return {
    kind: 'votoResumo',
    edition: edition.name,
    voters,
    logo: edition.logoId ?? null,
    winners: tallies
      .filter((t) => t.leaders.length)
      .map((t) => {
        const names = t.rows.filter((r) => t.leaders.includes(r.nominee.id)).map((r) => r.nominee.name);
        return { category: t.category.name, name: names.join(' e '), pct: t.rows[0]?.pct ?? 0, ...(names.length > 1 ? { tie: true } : {}) };
      }),
  };
}

export function announceCaption(edition: VoteEdition, phase: AnnouncePhase): string {
  const link = voteLink();
  if (phase === 'aberta') {
    return [
      `🏆 *${edition.name}*: a votação está aberta!`,
      `${edition.categories.length} categorias, um voto por pessoa${edition.endsAt ? `, até ${brasilia(edition.endsAt)}` : ''}.`,
      '',
      `Vote aqui: ${link}`,
    ].join('\n');
  }
  if (phase === 'lembrete') {
    return [`⏳ Ainda dá tempo de votar nos *${edition.name}*${edition.endsAt ? ` (fecha ${brasilia(edition.endsAt)})` : ''}.`, '', `Vote aqui: ${link}`].join('\n');
  }
  return `Votação dos *${edition.name}* encerrada. O resultado sai em breve, aqui no grupo.`;
}

const text = (t: string): Outgoing => ({ type: 'text', text: t });

const OPEN = /^(iniciar|abrir|comecar) (a )?votacao( (dos )?melhores do ano)?$/;
const REMIND = /^lembrete (da )?votacao$/;
const CLOSE = /^(encerrar|fechar) (a )?votacao( (dos )?melhores do ano)?$/;
const REVEAL = /^revelar (\d{1,2}|proxima|proximo|todos|todas)$/;
const SUMMARY = /^(resultado|resultados|vencedores) (da )?votacao$/;
const LINK = /^(votacao|link (da )?votacao|votar melhores do ano|melhores do ano votacao)$/;

/** null = não é comando da votação. */
export async function handleVotacao(msg: IncomingMessage, store: Store, admin: boolean, now: Date): Promise<Outgoing[] | null> {
  const norm = normalize(msg.text);
  const isAdminCommand = OPEN.test(norm) || REMIND.test(norm) || CLOSE.test(norm) || REVEAL.test(norm) || SUMMARY.test(norm);
  if (!isAdminCommand && !LINK.test(norm)) return null;

  const edition = await loadEdition(store);
  const status = effectiveStatus(edition, now);

  if (LINK.test(norm)) {
    // Sem votação montada, o comando não existe (pode ser conversa).
    if (status === 'rascunho') return null;
    if (status === 'agendada') return [text(`🏆 A votação dos *${edition.name}* abre ${brasilia(edition.startsAt)}. O link: ${voteLink()}`)];
    if (status === 'aberta') return [text(announceCaption(edition, 'aberta'))];
    return [text(edition.published ? `🏆 Resultado dos *${edition.name}*: ${voteLink()}` : announceCaption(edition, 'encerrada'))];
  }
  // Comandos do admin: quem não é admin não recebe nada (pode estar só conversando).
  if (!admin) return null;

  const ballots = () => store.listBallots(EDITION_ID);
  const voters = async () => (await ballots()).filter((b) => !b.voided).length;

  if (OPEN.test(norm)) {
    if (status !== 'aberta') {
      const result = await changeStatus(store, 'abrir', now);
      if ('error' in result) return [text(result.error)];
      return [{ type: 'image', image: announceSpec(result.edition, 'aberta', 0), caption: announceCaption(result.edition, 'aberta') }];
    }
    return [{ type: 'image', image: announceSpec(edition, 'aberta', await voters()), caption: announceCaption(edition, 'aberta') }];
  }
  if (REMIND.test(norm)) {
    if (status !== 'aberta') return [text('A votação não está aberta.')];
    return [{ type: 'image', image: announceSpec(edition, 'lembrete', await voters()), caption: announceCaption(edition, 'lembrete') }];
  }
  if (CLOSE.test(norm)) {
    const result = status === 'encerrada' ? { edition } : await changeStatus(store, 'encerrar', now);
    if ('error' in result) return [text(result.error)];
    return [{ type: 'image', image: announceSpec(result.edition, 'encerrada', await voters()), caption: announceCaption(result.edition, 'encerrada') }];
  }

  // Revelação: só depois de encerrar.
  if (status !== 'encerrada') return [text('Encerre a votação antes de revelar (*encerrar votação*).')];
  const all = await ballots();
  const tallies = tally(edition, all);
  if (SUMMARY.test(norm)) {
    return [{ type: 'image', image: summarySpec(edition, tallies, all.filter((b) => !b.voided).length), caption: `🏆 Os vencedores dos *${edition.name}*` }];
  }
  const which = norm.match(REVEAL)![1];
  const revealed = edition.revealed ?? [];
  let indexes: number[];
  if (which === 'todos' || which === 'todas') indexes = tallies.map((_, i) => i);
  else if (which.startsWith('proxim')) {
    const next = tallies.findIndex((t) => !revealed.includes(t.category.id));
    if (next < 0) return [text(`Todas as ${tallies.length} categorias já foram reveladas. *resultado votação* manda o resumo.`)];
    indexes = [next];
  } else {
    const n = Number(which);
    if (n < 1 || n > tallies.length) return [text(`Diga o número da categoria, de 1 a ${tallies.length}.`)];
    indexes = [n - 1];
  }
  edition.revealed = [...new Set([...revealed, ...indexes.map((i) => tallies[i].category.id)])];
  await store.saveVoteEdition(edition);
  return indexes.map((i) => ({ type: 'image', image: categorySpec(edition, tallies[i], i), caption: `🏆 *${tallies[i].category.name}*` }));
}
