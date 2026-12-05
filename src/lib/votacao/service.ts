import sharp from 'sharp';
import { categoryLabel } from '../awards/categories';
import type { Store } from '../store/types';
import {
  EDITION_ID, VOTES_PER_IP_HOUR, dossierCategories, effectiveStatus, emptyEdition, lockedChange, newId, normalizeEmail, readinessProblems, sanitizeCategories,
  tally, turnout, validateChoices,
} from './logic';
import type { VoteEdition } from './types';

/**
 * Regras da votação usadas pelas rotas da web e pelos comandos do WhatsApp.
 * Erros de quem usa voltam como { error } com texto pronto para mostrar.
 */

export async function loadEdition(store: Store): Promise<VoteEdition> {
  return (await store.getVoteEdition(EDITION_ID)) ?? emptyEdition();
}

const iso = (v: unknown): string | null => {
  if (typeof v !== 'string' || !v.trim()) return null;
  const t = Date.parse(v);
  return Number.isNaN(t) ? null : new Date(t).toISOString();
};

/** O admin salva o formulário (nome, texto, prazo, categorias e indicados). */
export async function saveFromAdmin(store: Store, body: Record<string, unknown>): Promise<{ edition: VoteEdition } | { error: string }> {
  const edition = await loadEdition(store);
  const categories = body.categories === undefined ? edition.categories : sanitizeCategories(body.categories);
  const ballots = await store.listBallots(EDITION_ID);
  if (ballots.length) {
    const problem = lockedChange(edition.categories, categories);
    if (problem) return { error: problem };
  }
  const next: VoteEdition = {
    ...edition,
    name: typeof body.name === 'string' ? body.name.trim().slice(0, 80) || edition.name : edition.name,
    intro: typeof body.intro === 'string' ? body.intro.trim().slice(0, 400) : edition.intro,
    startsAt: body.startsAt === undefined ? edition.startsAt : iso(body.startsAt),
    endsAt: body.endsAt === undefined ? edition.endsAt : iso(body.endsAt),
    categories,
  };
  await store.saveVoteEdition(next);
  return { edition: next };
}

export type StatusAction = 'agendar' | 'abrir' | 'encerrar' | 'rascunho' | 'publicar' | 'despublicar' | 'reabrir';

/** Muda o estado da edição (com as checagens de cada passo). */
export async function changeStatus(store: Store, action: StatusAction, now: Date): Promise<{ edition: VoteEdition; message: string } | { error: string }> {
  const edition = await loadEdition(store);
  const current = effectiveStatus(edition, now);
  const ballots = await store.listBallots(EDITION_ID);
  const nowIso = now.toISOString();
  const ready = () => {
    const problems = readinessProblems(edition);
    return problems.length ? `Ainda não dá: ${problems.join(' ')}` : null;
  };
  let message = '';
  switch (action) {
    case 'agendar': {
      const problem = ready();
      if (problem) return { error: problem };
      if (!edition.startsAt) return { error: 'Para agendar, defina o início da votação.' };
      edition.status = 'agendada';
      message = 'Votação agendada: abre sozinha no início marcado.';
      break;
    }
    case 'abrir': {
      const problem = ready();
      if (problem) return { error: problem };
      if (current === 'aberta') return { error: 'A votação já está aberta.' };
      if (current === 'encerrada' && ballots.length) return { error: 'Esta votação já foi encerrada. Use "reabrir" se precisar.' };
      edition.status = 'aberta';
      if (!edition.startsAt || Date.parse(edition.startsAt) > now.getTime()) edition.startsAt = nowIso;
      if (edition.endsAt && Date.parse(edition.endsAt) <= now.getTime()) edition.endsAt = null;
      message = 'Votação aberta!';
      break;
    }
    case 'reabrir': {
      if (current !== 'encerrada') return { error: 'Só dá para reabrir uma votação encerrada.' };
      edition.status = 'aberta';
      edition.published = false;
      if (edition.endsAt && Date.parse(edition.endsAt) <= now.getTime()) edition.endsAt = null;
      message = 'Votação reaberta (sem prazo de fim: encerre quando quiser).';
      break;
    }
    case 'encerrar': {
      if (current !== 'aberta' && current !== 'agendada') return { error: 'A votação não está aberta.' };
      edition.status = 'encerrada';
      if (!edition.endsAt || Date.parse(edition.endsAt) > now.getTime()) edition.endsAt = nowIso;
      message = 'Votação encerrada.';
      break;
    }
    case 'rascunho': {
      if (ballots.length) return { error: 'Já há votos: a edição não volta para rascunho.' };
      edition.status = 'rascunho';
      message = 'Voltou para rascunho.';
      break;
    }
    case 'publicar': {
      if (current !== 'encerrada') return { error: 'Publique o resultado depois de encerrar a votação.' };
      edition.status = 'encerrada';
      edition.published = true;
      message = 'Resultado publicado na página.';
      break;
    }
    case 'despublicar': {
      edition.published = false;
      message = 'Resultado tirado da página.';
      break;
    }
  }
  await store.saveVoteEdition(edition);
  return { edition, message };
}

/** Começa pelas 22 categorias do dossiê do WhatsApp (só as que faltam). */
export async function importDossier(store: Store): Promise<{ edition: VoteEdition; added: number } | { error: string }> {
  const edition = await loadEdition(store);
  if ((await store.listBallots(EDITION_ID)).length) return { error: 'Já há votos: as categorias estão travadas.' };
  const have = new Set(edition.categories.map((c) => c.dossier).filter(Boolean));
  const add = dossierCategories().filter((c) => !have.has(c.dossier));
  edition.categories = [...edition.categories, ...add];
  await store.saveVoteEdition(edition);
  return { edition, added: add.length };
}

/** Indicações do WhatsApp, por categoria do dossiê (sugestões de indicados). */
export async function nominationSuggestions(store: Store): Promise<Array<{ category: number | null; label: string; text: string; author: string; by: string }>> {
  const list = await store.listAllNominations(500).catch(() => []);
  return list.map((n) => ({ category: n.category, label: categoryLabel(n.category), text: n.text, author: n.author, by: n.submittedName }));
}

/** Foto ou logo enviada pelo admin: reduzida e guardada (logo em PNG, mantém transparência; foto em JPEG). */
export async function uploadAsset(store: Store, base64: unknown, kind: 'logo' | 'foto'): Promise<{ id: string } | { error: string }> {
  if (typeof base64 !== 'string' || !base64) return { error: 'Mande a imagem.' };
  const raw = Buffer.from(base64.replace(/^data:image\/[a-z+.-]+;base64,/i, ''), 'base64');
  if (raw.length > 8 * 1024 * 1024) return { error: 'Imagem grande demais (máximo 8 MB).' };
  try {
    const img = sharp(raw, { failOn: 'none' }).rotate();
    const data =
      kind === 'logo'
        ? await img.resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true }).png().toBuffer()
        : await img.resize({ width: 640, height: 640, fit: 'cover', position: 'attention' }).jpeg({ quality: 82 }).toBuffer();
    const id = `${kind}-${newId()}`;
    await store.putVoteAsset(id, kind === 'logo' ? 'image/png' : 'image/jpeg', data);
    if (kind === 'logo') {
      const edition = await loadEdition(store);
      const old = edition.logoId;
      edition.logoId = id;
      await store.saveVoteEdition(edition);
      if (old) await store.deleteVoteAsset(old).catch(() => undefined);
    }
    return { id };
  } catch {
    return { error: 'Não consegui ler a imagem. Mande um JPG ou PNG.' };
  }
}

/** Voto de quem está na página. */
export async function castVote(
  store: Store,
  body: Record<string, unknown>,
  now: Date,
  ipHash: string | null,
): Promise<{ ok: true } | { error: string; status?: number }> {
  const edition = await loadEdition(store);
  const status = effectiveStatus(edition, now);
  if (status !== 'aberta') return { error: status === 'encerrada' ? 'A votação já foi encerrada.' : 'A votação ainda não abriu.', status: 403 };
  const name = typeof body.name === 'string' ? body.name.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
  if (name.length < 2) return { error: 'Escreva o seu nome.' };
  const email = normalizeEmail(typeof body.email === 'string' ? body.email : '');
  if (!email) return { error: 'Confira o e-mail: ele parece incompleto.' };
  const checked = validateChoices(edition, body.choices);
  if (!checked.ok) return { error: checked.error };
  if (ipHash) {
    const since = new Date(now.getTime() - 3600_000).toISOString();
    if ((await store.countBallotsByIp(EDITION_ID, ipHash, since)) >= VOTES_PER_IP_HOUR) {
      return { error: 'Muitos votos saindo desta internet agora. Tente de novo mais tarde.', status: 429 };
    }
  }
  const device = typeof body.device === 'string' ? body.device.slice(0, 40) : null;
  const result = await store.addBallot({ editionId: EDITION_ID, name, email, choices: checked.choices, ipHash, device });
  if (result === 'duplicate') return { error: 'Esse e-mail já votou. É 1 voto por pessoa.', status: 409 };
  return { ok: true };
}

/** Tudo o que a página do admin mostra: edição, prontidão, parciais, participação e eleitores. */
export async function adminSnapshot(store: Store, now: Date) {
  const edition = await loadEdition(store);
  const ballots = await store.listBallots(EDITION_ID);
  const valid = ballots.filter((b) => !b.voided);
  return {
    edition,
    status: effectiveStatus(edition, now),
    problems: readinessProblems(edition),
    voters: valid.length,
    voided: ballots.length - valid.length,
    tally: tally(edition, ballots).map((t) => ({
      categoryId: t.category.id,
      name: t.category.name,
      total: t.total,
      abstentions: t.abstentions,
      leaders: t.leaders,
      rows: t.rows.map((r) => ({ id: r.nominee.id, name: r.nominee.name, votes: r.votes, pct: r.pct })),
    })),
    turnout: turnout(ballots),
    ballots: ballots.map((b) => ({ id: b.id, name: b.name, email: b.email, createdAt: b.createdAt, voided: Boolean(b.voided) })),
  };
}
