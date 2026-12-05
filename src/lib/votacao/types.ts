/**
 * Melhores do Ano na web (plano, seção 43.1). Uma edição guarda tudo o que o
 * admin monta (nome, prazo, categorias e indicados); cada voto é uma cédula
 * com todas as escolhas, gravada de uma vez na confirmação.
 */

/** Estado salvo pelo admin. O estado "efetivo" também depende do relógio (ver effectiveStatus). */
export type VoteStatus = 'rascunho' | 'agendada' | 'aberta' | 'encerrada';

export interface VoteNominee {
  id: string;
  name: string;
  /** A frase, o lance ou o motivo. */
  caption?: string;
  /** Foto enviada pelo admin (id do arquivo guardado). */
  photoId?: string;
}

export interface VoteCategory {
  id: string;
  name: string;
  description?: string;
  /** Pessoa, frase/lance, nome do grupo... (só para mostrar). */
  kind?: string;
  nominees: VoteNominee[];
  /** Número da categoria no dossiê do WhatsApp (para sugerir as indicações). */
  dossier?: number;
}

export interface VoteEdition {
  id: string;
  name: string;
  intro?: string;
  status: VoteStatus;
  /** ISO (UTC). Sem início: abre só quando o admin mandar. */
  startsAt?: string | null;
  /** ISO (UTC). Sem fim: fecha só quando o admin mandar. */
  endsAt?: string | null;
  logoId?: string | null;
  categories: VoteCategory[];
  /** Resultado liberado na página pública (depois de encerrada). */
  published?: boolean;
  /** Categorias já reveladas no grupo (ids), na ordem. */
  revealed?: string[];
  updatedAt?: string;
}

/** Cédula: todas as escolhas de uma pessoa (categoria → indicado, ou null = preferiu não votar). */
export interface Ballot {
  id: string;
  editionId: string;
  name: string;
  email: string;
  choices: Record<string, string | null>;
  createdAt: string;
  ipHash?: string | null;
  device?: string | null;
  voided?: boolean;
}

export type BallotInput = Omit<Ballot, 'id' | 'createdAt' | 'voided'>;

/** Resultado de uma categoria: indicados do mais votado ao menos votado. */
export interface CategoryTally {
  category: VoteCategory;
  rows: Array<{ nominee: VoteNominee; votes: number; pct: number }>;
  /** Cédulas que escolheram alguém nesta categoria (sem as abstenções). */
  total: number;
  abstentions: number;
  /** Indicados empatados no topo (2+ = empate). */
  leaders: string[];
}
