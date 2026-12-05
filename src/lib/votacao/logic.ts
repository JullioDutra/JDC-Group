import { createHash, randomUUID } from 'node:crypto';
import { AWARD_CATEGORIES } from '../awards/categories';
import type { Ballot, CategoryTally, VoteCategory, VoteEdition, VoteNominee, VoteStatus } from './types';

/** A edição atual (uma por vez; a do ano seguinte reaproveita a página). */
export const EDITION_ID = 'atual';
/** Indicados por categoria. */
export const MIN_NOMINEES = 2;
export const MAX_NOMINEES = 8;
/** Votos por hora vindos da mesma rede (folgado: uma casa com várias pessoas consegue votar). */
export const VOTES_PER_IP_HOUR = 6;

export const newId = () => randomUUID().replace(/-/g, '').slice(0, 12);

export function emptyEdition(year = new Date().getUTCFullYear()): VoteEdition {
  return { id: EDITION_ID, name: `Melhores do Ano ${year}`, intro: '', status: 'rascunho', startsAt: null, endsAt: null, logoId: null, categories: [], published: false, revealed: [] };
}

/** As 22 categorias do dossiê do WhatsApp, sem indicados (o admin escolhe). */
export function dossierCategories(): VoteCategory[] {
  return AWARD_CATEGORIES.map(([name, kind], i) => ({ id: newId(), name, kind, nominees: [], dossier: i + 1 }));
}

/**
 * Estado que vale agora: "agendada" abre sozinha no início; "aberta" fecha
 * sozinha no fim. Rascunho e encerrada não mudam com o relógio.
 */
export function effectiveStatus(edition: Pick<VoteEdition, 'status' | 'startsAt' | 'endsAt'>, now: Date): VoteStatus {
  const t = now.getTime();
  const starts = edition.startsAt ? Date.parse(edition.startsAt) : NaN;
  const ends = edition.endsAt ? Date.parse(edition.endsAt) : NaN;
  if (edition.status === 'agendada') {
    if (!Number.isNaN(ends) && t >= ends) return 'encerrada';
    return !Number.isNaN(starts) && t >= starts ? 'aberta' : 'agendada';
  }
  if (edition.status === 'aberta' && !Number.isNaN(ends) && t >= ends) return 'encerrada';
  return edition.status;
}

/** O que falta para a edição poder abrir (vazio = pronta). */
export function readinessProblems(edition: VoteEdition): string[] {
  const out: string[] = [];
  if (!edition.name.trim()) out.push('Falta o nome da edição.');
  if (!edition.categories.length) out.push('Falta pelo menos uma categoria.');
  for (const c of edition.categories) {
    if (!c.name.trim()) out.push('Há uma categoria sem nome.');
    if (c.nominees.length < MIN_NOMINEES) out.push(`"${c.name || 'Sem nome'}" precisa de pelo menos ${MIN_NOMINEES} indicados.`);
    if (c.nominees.length > MAX_NOMINEES) out.push(`"${c.name}" tem mais de ${MAX_NOMINEES} indicados.`);
    if (c.nominees.some((n) => !n.name.trim())) out.push(`"${c.name}" tem indicado sem nome.`);
  }
  if (edition.startsAt && edition.endsAt && Date.parse(edition.endsAt) <= Date.parse(edition.startsAt)) out.push('O fim precisa ser depois do início.');
  return out;
}

/** Limpa o que veio do formulário do admin (textos aparados, ids novos onde faltar, limites). */
export function sanitizeCategories(raw: unknown): VoteCategory[] {
  if (!Array.isArray(raw)) return [];
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
  return raw.slice(0, 40).map((c) => {
    const cat = (c ?? {}) as Partial<VoteCategory>;
    const nominees = (Array.isArray(cat.nominees) ? cat.nominees : []).slice(0, MAX_NOMINEES).map((n) => {
      const nom = (n ?? {}) as Partial<VoteNominee>;
      return {
        id: typeof nom.id === 'string' && nom.id ? nom.id.slice(0, 40) : newId(),
        name: text(nom.name, 80),
        ...(text(nom.caption, 240) ? { caption: text(nom.caption, 240) } : {}),
        ...(typeof nom.photoId === 'string' && nom.photoId ? { photoId: nom.photoId.slice(0, 60) } : {}),
      };
    });
    return {
      id: typeof cat.id === 'string' && cat.id ? cat.id.slice(0, 40) : newId(),
      name: text(cat.name, 80),
      ...(text(cat.description, 240) ? { description: text(cat.description, 240) } : {}),
      ...(text(cat.kind, 40) ? { kind: text(cat.kind, 40) } : {}),
      ...(typeof cat.dossier === 'number' ? { dossier: cat.dossier } : {}),
      nominees,
    };
  });
}

/**
 * Com votos já dados, a lista de categorias e de indicados fica travada:
 * dá para corrigir texto e foto, mas não incluir nem tirar ninguém.
 * Devolve o problema (ou null se a mudança é permitida).
 */
export function lockedChange(before: VoteCategory[], after: VoteCategory[]): string | null {
  const ids = (cats: VoteCategory[]) => cats.map((c) => `${c.id}:${c.nominees.map((n) => n.id).sort().join(',')}`).sort().join('|');
  return ids(before) === ids(after) ? null : 'Já há votos: dá para corrigir textos e fotos, mas não incluir nem tirar categorias ou indicados.';
}

/** E-mail para a regra de 1 voto: minúsculas; no Gmail, pontos e "+algo" contam como o mesmo. */
export function normalizeEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  const m = email.match(/^([^\s@]+)@([^\s@]+\.[^\s@]{2,})$/);
  if (!m) return null;
  let [, user, domain] = m;
  if (domain === 'googlemail.com') domain = 'gmail.com';
  if (domain === 'gmail.com') user = user.split('+')[0].replace(/\./g, '');
  return user ? `${user}@${domain}` : null;
}

/** Marca da rede (nunca o IP em si): sha256 do IP com o segredo do servidor. */
export function ipHash(ip: string | null | undefined, secret: string): string | null {
  if (!ip) return null;
  return createHash('sha256').update(`${secret}:${ip.trim()}`).digest('hex').slice(0, 24);
}

/** Confere a cédula contra a edição: toda categoria respondida (indicado válido ou null). */
export function validateChoices(edition: VoteEdition, choices: unknown): { ok: true; choices: Record<string, string | null> } | { ok: false; error: string } {
  if (!choices || typeof choices !== 'object') return { ok: false, error: 'Faltam as escolhas.' };
  const raw = choices as Record<string, unknown>;
  const out: Record<string, string | null> = {};
  for (const c of edition.categories) {
    const pick = raw[c.id];
    if (pick === undefined) return { ok: false, error: `Falta votar em "${c.name}".` };
    if (pick === null) {
      out[c.id] = null;
      continue;
    }
    if (typeof pick !== 'string' || !c.nominees.some((n) => n.id === pick)) return { ok: false, error: `Escolha inválida em "${c.name}".` };
    out[c.id] = pick;
  }
  if (!Object.values(out).some((v) => v !== null)) return { ok: false, error: 'Escolha alguém em pelo menos uma categoria.' };
  return { ok: true, choices: out };
}

/** Contagem por categoria (só cédulas válidas), do mais votado ao menos votado. */
export function tally(edition: VoteEdition, ballots: Ballot[]): CategoryTally[] {
  const valid = ballots.filter((b) => !b.voided);
  return edition.categories.map((category) => {
    const counts = new Map<string, number>(category.nominees.map((n) => [n.id, 0]));
    let abstentions = 0;
    for (const b of valid) {
      const pick = b.choices[category.id];
      if (pick === null || pick === undefined) {
        if (pick === null) abstentions += 1;
        continue;
      }
      if (counts.has(pick)) counts.set(pick, counts.get(pick)! + 1);
    }
    const total = [...counts.values()].reduce((a, b) => a + b, 0);
    const rows = category.nominees
      .map((nominee) => ({ nominee, votes: counts.get(nominee.id) ?? 0, pct: total ? Math.round(((counts.get(nominee.id) ?? 0) / total) * 1000) / 10 : 0 }))
      .sort((a, b) => b.votes - a.votes || a.nominee.name.localeCompare(b.nominee.name, 'pt-BR'));
    const top = rows[0]?.votes ?? 0;
    return { category, rows, total, abstentions, leaders: top > 0 ? rows.filter((r) => r.votes === top).map((r) => r.nominee.id) : [] };
  });
}

/** Participação ao longo do tempo: cédulas válidas por hora (para o gráfico do admin). */
export function turnout(ballots: Ballot[]): Array<{ hour: string; votes: number; cumulative: number }> {
  const byHour = new Map<string, number>();
  for (const b of ballots.filter((x) => !x.voided)) {
    const hour = new Date(b.createdAt).toISOString().slice(0, 13);
    byHour.set(hour, (byHour.get(hour) ?? 0) + 1);
  }
  let cumulative = 0;
  return [...byHour.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([hour, votes]) => ({ hour, votes, cumulative: (cumulative += votes) }));
}

/** Data e hora de Brasília para mostrar ("12/12 às 20:00"). */
export function brasilia(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(Date.parse(iso) - 3 * 3600_000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)} às ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

/** Visão pública da edição (sem votos, sem e-mails). */
export function publicEdition(edition: VoteEdition, now: Date) {
  const status = effectiveStatus(edition, now);
  return {
    name: edition.name,
    intro: edition.intro ?? '',
    status,
    startsAt: edition.startsAt ?? null,
    endsAt: edition.endsAt ?? null,
    logo: edition.logoId ? `/api/votacao/arquivo?id=${encodeURIComponent(edition.logoId)}` : null,
    published: Boolean(edition.published) && status === 'encerrada',
    categories: edition.categories.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description ?? '',
      kind: c.kind ?? '',
      nominees: c.nominees.map((n) => ({ id: n.id, name: n.name, caption: n.caption ?? '', photo: n.photoId ? `/api/votacao/arquivo?id=${encodeURIComponent(n.photoId)}` : null })),
    })),
  };
}
