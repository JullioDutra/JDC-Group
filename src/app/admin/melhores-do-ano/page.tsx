'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { AdminShell, Notice, box, button, danger, ghost, input, muted, useAdminKey } from '../ui';

/**
 * Melhores do Ano na web, lado do admin (plano 43.1): monta a edição (nome,
 * prazo, logo, categorias e indicados), abre e encerra, acompanha as parciais
 * (só aqui), manda as imagens no grupo e cuida da lista de quem votou.
 */

type Status = 'rascunho' | 'agendada' | 'aberta' | 'encerrada';
interface Nominee { id: string; name: string; caption?: string; photoId?: string }
interface Category { id: string; name: string; description?: string; kind?: string; nominees: Nominee[]; dossier?: number }
interface Edition { name: string; intro?: string; status: Status; startsAt?: string | null; endsAt?: string | null; logoId?: string | null; categories: Category[]; published?: boolean; revealed?: string[] }
interface TallyRow { id: string; name: string; votes: number; pct: number }
interface Tally { categoryId: string; name: string; total: number; abstentions: number; leaders: string[]; rows: TallyRow[] }
interface Snapshot {
  edition: Edition;
  status: Status;
  problems: string[];
  voters: number;
  voided: number;
  tally: Tally[];
  turnout: Array<{ hour: string; votes: number; cumulative: number }>;
  ballots: Array<{ id: string; name: string; email: string; createdAt: string; voided: boolean }>;
  suggestions: Array<{ category: number | null; label: string; text: string; author: string; by: string }>;
  link: string;
}
interface Draft { name: string; intro: string; startsAt: string; endsAt: string; categories: Category[] }

const STATUS_LABEL: Record<Status, string> = { rascunho: 'Rascunho', agendada: 'Agendada', aberta: 'Aberta', encerrada: 'Encerrada' };
const KINDS = ['Pessoa', 'Lance/frase', 'Nome do grupo'];
const MAX_NOMINEES = 8;
const asset = (id?: string | null) => (id ? `/api/votacao/arquivo?id=${encodeURIComponent(id)}` : '');
const tempId = () => `n${Math.random().toString(36).slice(2, 12)}`;

/** ISO → valor do campo de data (hora do aparelho, que para o admin é Brasília). */
function toLocal(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
const fromLocal = (v: string) => (v ? new Date(v).toISOString() : null);
const when = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

function draftOf(e: Edition): Draft {
  return { name: e.name, intro: e.intro ?? '', startsAt: toLocal(e.startsAt), endsAt: toLocal(e.endsAt), categories: structuredClone(e.categories) };
}

/** Lê a imagem do aparelho e reduz (logo em PNG, para manter o fundo transparente). */
function readImage(file: File, maxSide: number, png: boolean): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(png ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não consegui abrir essa imagem. Use JPG ou PNG.'));
    };
    img.src = url;
  });
}

/** Sugestão do WhatsApp vira indicado conforme o tipo da categoria. */
function nomineeFromSuggestion(kind: string | undefined, s: { text: string; author: string }): Nominee {
  const clip = (t: string, n: number) => t.replace(/\s+/g, ' ').trim().slice(0, n);
  if (kind === 'Nome do grupo') return { id: tempId(), name: clip(s.text, 80), caption: clip(`sugestão de ${s.author}`, 240) };
  if (kind === 'Lance/frase') return { id: tempId(), name: clip(s.author, 80), caption: clip(`“${s.text}”`, 240) };
  return { id: tempId(), name: clip(s.author, 80), caption: clip(s.text, 240) };
}

const small: CSSProperties = { ...ghost, padding: '4px 10px', fontSize: 14 };
const label: CSSProperties = { display: 'block', fontSize: 15, marginBottom: 4, color: 'var(--muted)' };
const row: CSSProperties = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' };

export default function VotacaoAdmin() {
  const { key, setKey, api, image } = useAdminKey();
  const [snap, setSnap] = useState<Snapshot | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [groups, setGroups] = useState<Array<{ jid: string; name: string; size?: number }>>([]);
  const [group, setGroup] = useState('');
  const [preview, setPreview] = useState<{ url: string; title: string; send: Record<string, unknown> } | null>(null);
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;

  const load = useCallback(async () => {
    if (!key) return;
    try {
      const data = await api<Snapshot>('/api/admin/votacao');
      setSnap(data);
      if (!dirtyRef.current) setDraft(draftOf(data.edition));
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'erro');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    void load();
  }, [load]);

  // Parciais ao vivo enquanto a votação está aberta (a cada 15 s).
  useEffect(() => {
    if (snap?.status !== 'aberta') return;
    const t = setInterval(() => void load(), 15_000);
    return () => clearInterval(t);
  }, [snap?.status, load]);

  const run = async (fn: () => Promise<string | void>) => {
    setBusy(true);
    try {
      const out = await fn();
      if (out) setMsg(out);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'erro');
    } finally {
      setBusy(false);
    }
  };

  const edit = (fn: (d: Draft) => void) => {
    setDraft((d) => {
      if (!d) return d;
      const next = structuredClone(d);
      fn(next);
      return next;
    });
    setDirty(true);
  };

  const save = () =>
    run(async () => {
      if (!draft) return;
      const r = await api<{ result: string }>('/api/admin/votacao', {
        method: 'POST',
        body: { action: 'save', name: draft.name, intro: draft.intro, startsAt: fromLocal(draft.startsAt), endsAt: fromLocal(draft.endsAt), categories: draft.categories },
      });
      setDirty(false);
      dirtyRef.current = false;
      await load();
      return r.result;
    });

  const post = (body: Record<string, unknown>, after?: () => void) =>
    run(async () => {
      if (dirty && body.action !== 'upload') return 'Salve as mudanças antes (botão Salvar).';
      const r = await api<{ result: string }>('/api/admin/votacao', { method: 'POST', body });
      after?.();
      await load();
      return r.result;
    });

  const uploadLogo = (file: File) =>
    run(async () => {
      const data = await readImage(file, 1200, true);
      const r = await api<{ result: string }>('/api/admin/votacao', { method: 'POST', body: { action: 'upload', kind: 'logo', image: data } });
      await load();
      return r.result;
    });

  const uploadPhoto = (ci: number, ni: number, file: File) =>
    run(async () => {
      const data = await readImage(file, 1200, false);
      const r = await api<{ id: string; result: string }>('/api/admin/votacao', { method: 'POST', body: { action: 'upload', kind: 'foto', image: data } });
      edit((d) => {
        d.categories[ci].nominees[ni].photoId = r.id;
      });
      return r.result;
    });

  const loadGroups = () =>
    run(async () => {
      const r = await api<{ groups: Array<{ jid: string; name: string; size?: number }> }>('/api/admin/votacao?groups=1');
      setGroups(r.groups);
      if (r.groups.length === 1) setGroup(r.groups[0].jid);
      return r.groups.length ? '' : 'O bot não está em nenhum grupo (ou a Evolution não respondeu).';
    });

  const showImage = (title: string, params: Record<string, string | number>) =>
    run(async () => {
      const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
      const url = await image(`/api/admin/votacao?${qs}`);
      setPreview({ url, title, send: params });
    });

  const send = (params: Record<string, unknown>) =>
    run(async () => {
      if (!group) return 'Escolha o grupo (botão Carregar grupos).';
      const r = await api<{ result: string }>('/api/admin/votacao', { method: 'POST', body: { action: 'send', group, ...params } });
      await load();
      return r.result;
    });

  const locked = (snap?.ballots.length ?? 0) > 0;
  const status = snap?.status ?? 'rascunho';

  return (
    <AdminShell title="Melhores do Ano" current="/admin/melhores-do-ano" adminKey={key} onKey={setKey}>
      {!key ? <p style={muted}>Digite a ADMIN_KEY para começar.</p> : null}
      {key && !snap ? <p style={muted}>Carregando...</p> : null}

      {snap && draft ? (
        <>
          {/* Estado e ações */}
          <section style={box}>
            <div style={{ ...row, justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: 26 }}>
                {STATUS_LABEL[status]}
                {snap.edition.published ? ' · resultado publicado' : ''}
              </h2>
              <span style={{ fontSize: 22 }}>
                <strong>{snap.voters}</strong> <span style={muted}>voto{snap.voters === 1 ? '' : 's'}{snap.voided ? ` · ${snap.voided} anulado${snap.voided === 1 ? '' : 's'}` : ''}</span>
              </span>
            </div>
            <p style={{ margin: '8px 0', overflowWrap: 'anywhere' }}>
              Página de votação: <a href={snap.link} target="_blank" rel="noreferrer">{snap.link}</a> ·{' '}
              <a href="/melhores-do-ano?previa=1" target="_blank" rel="noreferrer">prévia</a>
            </p>
            {snap.problems.length ? (
              <ul style={{ margin: '8px 0', paddingLeft: 20, color: '#ffb86b', fontSize: 16 }}>
                {snap.problems.slice(0, 8).map((p) => (
                  <li key={p}>{p}</li>
                ))}
                {snap.problems.length > 8 ? <li>e mais {snap.problems.length - 8}.</li> : null}
              </ul>
            ) : status === 'rascunho' ? (
              <p style={{ color: 'var(--lime)', margin: '8px 0' }}>Pronta para abrir.</p>
            ) : null}
            <div style={row}>
              {status === 'rascunho' || status === 'agendada' ? (
                <button style={button} disabled={busy} onClick={() => post({ action: 'status', to: 'abrir' })}>Abrir agora</button>
              ) : null}
              {status === 'rascunho' ? (
                <button style={ghost} disabled={busy} onClick={() => post({ action: 'status', to: 'agendar' })}>Agendar pelo início</button>
              ) : null}
              {status === 'agendada' || (status === 'aberta' && !locked) ? (
                <button style={ghost} disabled={busy} onClick={() => post({ action: 'status', to: 'rascunho' })}>Voltar a rascunho</button>
              ) : null}
              {status === 'aberta' ? (
                <button style={danger} disabled={busy} onClick={() => confirm('Encerrar a votação agora?') && post({ action: 'status', to: 'encerrar' })}>Encerrar</button>
              ) : null}
              {status === 'encerrada' ? (
                <>
                  <button style={button} disabled={busy} onClick={() => post({ action: 'status', to: snap.edition.published ? 'despublicar' : 'publicar' })}>
                    {snap.edition.published ? 'Tirar resultado da página' : 'Publicar resultado na página'}
                  </button>
                  <button style={ghost} disabled={busy} onClick={() => confirm('Reabrir a votação?') && post({ action: 'status', to: 'reabrir' })}>Reabrir</button>
                </>
              ) : null}
            </div>
            <p style={{ ...muted, fontSize: 15, marginTop: 8 }}>
              No grupo: <strong>iniciar votação</strong>, <strong>lembrete votação</strong>, <strong>encerrar votação</strong>, <strong>revelar 3</strong>, <strong>revelar próxima</strong>, <strong>resultado votação</strong>.
            </p>
          </section>

          {/* Parciais */}
          {snap.voters > 0 ? (
            <section style={box}>
              <h2 style={{ fontSize: 26, marginBottom: 4 }}>Parciais</h2>
              <p style={{ ...muted, fontSize: 15, marginBottom: 12 }}>Só você vê. {status === 'aberta' ? 'Atualiza sozinho a cada 15 s.' : ''}</p>
              {snap.turnout.length > 1 ? <TurnoutChart points={snap.turnout} /> : null}
              {snap.tally.map((t, i) => (
                <TallyChart key={t.categoryId} index={i} tally={t} />
              ))}
            </section>
          ) : null}

          {/* Imagens para o WhatsApp */}
          <section style={box}>
            <h2 style={{ fontSize: 26, marginBottom: 8 }}>Imagens para o grupo</h2>
            <div style={{ ...row, marginBottom: 10 }}>
              <button style={small} disabled={busy} onClick={loadGroups}>Carregar grupos</button>
              {groups.length ? (
                <select style={{ ...input, width: 'auto', flex: 1 }} value={group} onChange={(e) => setGroup(e.target.value)}>
                  <option value="">Escolha o grupo</option>
                  {groups.map((g) => (
                    <option key={g.jid} value={g.jid}>{g.name}{g.size ? ` (${g.size})` : ''}</option>
                  ))}
                </select>
              ) : null}
            </div>
            <div style={row}>
              <button style={small} disabled={busy} onClick={() => showImage('Abertura', { img: 'anuncio', phase: 'aberta' })}>Abertura</button>
              <button style={small} disabled={busy} onClick={() => showImage('Lembrete', { img: 'anuncio', phase: 'lembrete' })}>Lembrete</button>
              <button style={small} disabled={busy} onClick={() => showImage('Encerramento', { img: 'anuncio', phase: 'encerrada' })}>Encerramento</button>
              {status === 'encerrada' ? (
                <button style={small} disabled={busy} onClick={() => showImage('Resumo dos vencedores', { img: 'resumo' })}>Resumo dos vencedores</button>
              ) : null}
            </div>
            {status === 'encerrada' ? (
              <div style={{ ...row, marginTop: 10 }}>
                <span style={{ ...muted, fontSize: 15 }}>Resultado por categoria:</span>
                {snap.tally.map((t, i) => (
                  <button
                    key={t.categoryId}
                    style={{ ...small, outline: snap.edition.revealed?.includes(t.categoryId) ? '2px solid var(--lime)' : undefined }}
                    disabled={busy}
                    title={t.name}
                    onClick={() => showImage(`${i + 1}. ${t.name}`, { img: 'categoria', i })}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            ) : null}
            {preview ? (
              <div style={{ marginTop: 12 }}>
                <div style={{ ...row, justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>{preview.title}</strong>
                  <div style={row}>
                    <a href={preview.url} download={`${preview.title}.png`} style={{ ...small, textDecoration: 'none' }}>Baixar</a>
                    <button style={button} disabled={busy || !group} onClick={() => send(preview.send)}>Mandar no grupo</button>
                    <button style={small} onClick={() => setPreview(null)}>Fechar</button>
                  </div>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview.url} alt={preview.title} style={{ width: '100%', maxWidth: 480, borderRadius: 10, display: 'block' }} />
              </div>
            ) : null}
          </section>

          {/* Edição */}
          <section style={box}>
            <h2 style={{ fontSize: 26, marginBottom: 10 }}>Edição</h2>
            <label style={label}>Nome</label>
            <input style={input} value={draft.name} maxLength={80} onChange={(e) => edit((d) => void (d.name = e.target.value))} />
            <label style={{ ...label, marginTop: 10 }}>Texto de abertura (aparece na capa)</label>
            <textarea style={{ ...input, minHeight: 70, fontFamily: 'inherit' }} value={draft.intro} maxLength={400} onChange={(e) => edit((d) => void (d.intro = e.target.value))} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginTop: 10 }}>
              <div>
                <label style={label}>Início (vazio = abre quando você mandar)</label>
                <input style={input} type="datetime-local" value={draft.startsAt} onChange={(e) => edit((d) => void (d.startsAt = e.target.value))} />
              </div>
              <div>
                <label style={label}>Fim (vazio = fecha quando você mandar)</label>
                <input style={input} type="datetime-local" value={draft.endsAt} onChange={(e) => edit((d) => void (d.endsAt = e.target.value))} />
              </div>
            </div>
            <p style={{ ...muted, fontSize: 14, marginTop: 6 }}>Horário do seu aparelho (Brasília).</p>
          </section>

          {/* Logo */}
          <section style={box}>
            <h2 style={{ fontSize: 26, marginBottom: 10 }}>Logo da Cartolândia</h2>
            <div style={row}>
              {snap.edition.logoId ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={asset(snap.edition.logoId)} alt="Logo" style={{ maxHeight: 90, maxWidth: 240, background: '#0A0A0C', padding: 8, borderRadius: 8 }} />
              ) : (
                <span style={muted}>Sem logo: as imagens usam o nome CARTOLÂNDIA.</span>
              )}
              <label style={{ ...button, display: 'inline-block' }}>
                {snap.edition.logoId ? 'Trocar logo' : 'Enviar logo'}
                <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && uploadLogo(e.target.files[0])} />
              </label>
            </div>
            <p style={{ ...muted, fontSize: 14, marginTop: 6 }}>PNG com fundo transparente fica melhor no fundo preto.</p>
          </section>

          {/* Categorias */}
          <section style={box}>
            <div style={{ ...row, justifyContent: 'space-between', marginBottom: 6 }}>
              <h2 style={{ fontSize: 26 }}>Categorias ({draft.categories.length})</h2>
              {!locked ? (
                <div style={row}>
                  <button style={small} disabled={busy} onClick={() => post({ action: 'dossier' })}>Começar pelo dossiê (22)</button>
                  <button
                    style={small}
                    onClick={() => edit((d) => void d.categories.push({ id: tempId(), name: '', kind: 'Pessoa', nominees: [{ id: tempId(), name: '' }, { id: tempId(), name: '' }] }))}
                  >
                    + Categoria
                  </button>
                </div>
              ) : null}
            </div>
            {locked ? <p style={{ ...muted, fontSize: 15, marginBottom: 8 }}>Já há votos: dá para corrigir textos e fotos, mas não incluir nem tirar categorias ou indicados.</p> : null}
            {snap.suggestions.some((s) => s.category === null) ? (
              <p style={{ ...muted, fontSize: 15, marginBottom: 8 }}>
                {snap.suggestions.filter((s) => s.category === null).length} indicação(ões) do WhatsApp ainda sem categoria: classifique no grupo para aparecerem aqui.
              </p>
            ) : null}
            {draft.categories.map((c, ci) => (
              <CategoryEditor
                key={c.id}
                category={c}
                index={ci}
                count={draft.categories.length}
                locked={locked}
                suggestions={c.dossier ? snap.suggestions.filter((s) => s.category === c.dossier) : []}
                edit={edit}
                onPhoto={(ni, f) => uploadPhoto(ci, ni, f)}
              />
            ))}
          </section>

          {/* Eleitores */}
          {snap.ballots.length ? (
            <section style={box}>
              <div style={{ ...row, justifyContent: 'space-between', marginBottom: 8 }}>
                <h2 style={{ fontSize: 26 }}>Quem votou ({snap.ballots.length})</h2>
                <div style={row}>
                  <button
                    style={small}
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        const res = await fetch('/api/admin/votacao?csv=1', { headers: { authorization: `Bearer ${key}` } });
                        if (!res.ok) throw new Error(`erro ${res.status}`);
                        const url = URL.createObjectURL(await res.blob());
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'melhores-do-ano-votos.csv';
                        a.click();
                      })
                    }
                  >
                    Baixar planilha
                  </button>
                  {status === 'encerrada' ? (
                    <button style={{ ...small, color: '#ff6b6b' }} disabled={busy} onClick={() => confirm('Apagar nome e e-mail de todos? Os votos continuam contando.') && post({ action: 'wipe' })}>
                      Apagar dados pessoais
                    </button>
                  ) : null}
                </div>
              </div>
              <div style={{ maxHeight: 420, overflowY: 'auto' }}>
                {snap.ballots.map((b) => (
                  <div key={b.id} style={{ ...row, justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--panel-line)', opacity: b.voided ? 0.5 : 1 }}>
                    <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                      <strong>{b.name}</strong> <span style={{ ...muted, fontSize: 15 }}>{b.email} · {when(b.createdAt)}</span>
                      {b.voided ? <span style={{ color: '#ff6b6b', fontSize: 15 }}> · anulado</span> : null}
                    </span>
                    <button style={small} disabled={busy} onClick={() => post({ action: 'void', id: b.id, voided: !b.voided })}>{b.voided ? 'Restaurar' : 'Anular'}</button>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {dirty ? (
            <div style={{ position: 'sticky', bottom: 12, zIndex: 6, ...box, borderColor: 'var(--lime)', display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Mudanças não salvas.</span>
              <div style={row}>
                <button
                  style={small}
                  onClick={() => {
                    setDirty(false);
                    dirtyRef.current = false;
                    setDraft(draftOf(snap.edition));
                  }}
                >
                  Desfazer
                </button>
                <button style={button} disabled={busy} onClick={save}>Salvar</button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}
      <Notice text={msg} onClose={() => setMsg('')} />
    </AdminShell>
  );
}

function CategoryEditor({
  category: c, index: ci, count, locked, suggestions, edit, onPhoto,
}: {
  category: Category;
  index: number;
  count: number;
  locked: boolean;
  suggestions: Snapshot['suggestions'];
  edit: (fn: (d: Draft) => void) => void;
  onPhoto: (ni: number, file: File) => void;
}) {
  const [open, setOpen] = useState(false);
  const [showSug, setShowSug] = useState(false);
  const used = new Set(c.nominees.map((n) => n.name.toLowerCase()));
  return (
    <div style={{ borderTop: '1px solid var(--panel-line)', padding: '10px 0' }}>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <button style={{ ...ghost, background: 'transparent', padding: 0, textAlign: 'left', flex: 1, whiteSpace: 'normal', fontFamily: 'inherit', fontSize: 17 }} onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? '▾' : '▸'} {ci + 1}. {c.name || <em style={muted}>sem nome</em>}{' '}
          <span style={{ ...muted, fontWeight: 500, fontSize: 15 }}>· {c.nominees.length} indicado{c.nominees.length === 1 ? '' : 's'}</span>
        </button>
        <div style={row}>
          <button style={small} disabled={ci === 0} aria-label="Subir" onClick={() => edit((d) => void d.categories.splice(ci - 1, 0, d.categories.splice(ci, 1)[0]))}>↑</button>
          <button style={small} disabled={ci === count - 1} aria-label="Descer" onClick={() => edit((d) => void d.categories.splice(ci + 1, 0, d.categories.splice(ci, 1)[0]))}>↓</button>
          {!locked ? (
            <button style={{ ...small, color: '#ff6b6b' }} aria-label="Tirar categoria" onClick={() => confirm(`Tirar "${c.name || 'sem nome'}"?`) && edit((d) => void d.categories.splice(ci, 1))}>✕</button>
          ) : null}
        </div>
      </div>
      {open ? (
        <div style={{ marginTop: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
            <div>
              <label style={label}>Nome</label>
              <input style={input} value={c.name} maxLength={80} onChange={(e) => edit((d) => void (d.categories[ci].name = e.target.value))} />
            </div>
            <div>
              <label style={label}>Tipo</label>
              <select style={input} value={c.kind ?? 'Pessoa'} onChange={(e) => edit((d) => void (d.categories[ci].kind = e.target.value))}>
                {KINDS.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </div>
          </div>
          <label style={{ ...label, marginTop: 8 }}>Descrição curta (opcional)</label>
          <input style={input} value={c.description ?? ''} maxLength={240} onChange={(e) => edit((d) => void (d.categories[ci].description = e.target.value))} />
          <p style={{ ...label, marginTop: 12 }}>Indicados (2 a {MAX_NOMINEES})</p>
          {c.nominees.map((n, ni) => (
            <div key={n.id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
              <label style={{ width: 56, height: 56, flexShrink: 0, borderRadius: 8, border: '1px dashed var(--panel-line)', display: 'grid', placeItems: 'center', cursor: 'pointer', overflow: 'hidden', fontSize: 12, color: 'var(--muted)' }} title="Foto (opcional)">
                {n.photoId ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={asset(n.photoId)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  'foto'
                )}
                <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onPhoto(ni, e.target.files[0])} />
              </label>
              <div style={{ flex: 1, minWidth: 0, display: 'grid', gap: 4 }}>
                <input style={input} placeholder="Nome" value={n.name} maxLength={80} onChange={(e) => edit((d) => void (d.categories[ci].nominees[ni].name = e.target.value))} />
                <input style={{ ...input, fontSize: 15 }} placeholder="Legenda: a frase, o lance ou o motivo (opcional)" value={n.caption ?? ''} maxLength={240} onChange={(e) => edit((d) => void (d.categories[ci].nominees[ni].caption = e.target.value))} />
              </div>
              <div style={{ display: 'grid', gap: 4 }}>
                {n.photoId ? <button style={small} aria-label="Tirar foto" onClick={() => edit((d) => void delete d.categories[ci].nominees[ni].photoId)}>sem foto</button> : null}
                {!locked ? <button style={{ ...small, color: '#ff6b6b' }} aria-label="Tirar indicado" onClick={() => edit((d) => void d.categories[ci].nominees.splice(ni, 1))}>✕</button> : null}
              </div>
            </div>
          ))}
          {!locked && c.nominees.length < MAX_NOMINEES ? (
            <button style={small} onClick={() => edit((d) => void d.categories[ci].nominees.push({ id: tempId(), name: '' }))}>+ Indicado</button>
          ) : null}
          {suggestions.length && !locked ? (
            <div style={{ marginTop: 10 }}>
              <button style={small} onClick={() => setShowSug(!showSug)}>{showSug ? 'Esconder' : 'Ver'} indicações do WhatsApp ({suggestions.length})</button>
              {showSug ? (
                <div style={{ marginTop: 6, maxHeight: 260, overflowY: 'auto' }}>
                  {suggestions.map((s, si) => {
                    const nom = nomineeFromSuggestion(c.kind, s);
                    return (
                      <div key={si} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '6px 0', borderBottom: '1px solid var(--panel-line)', fontSize: 15 }}>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          “{s.text}” <span style={muted}>— {s.author} · indicado por {s.by}</span>
                        </span>
                        <button
                          style={small}
                          disabled={c.nominees.length >= MAX_NOMINEES || used.has(nom.name.toLowerCase())}
                          onClick={() =>
                            edit((d) => {
                              const list = d.categories[ci].nominees;
                              const empty = list.findIndex((x) => !x.name.trim());
                              if (empty >= 0) list[empty] = nom;
                              else list.push(nom);
                            })
                          }
                        >
                          Usar
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Barras horizontais ordenadas: o líder em destaque, os outros neutros; % na ponta e dica com os votos. */
function TallyChart({ tally: t, index }: { tally: Tally; index: number }) {
  const [hover, setHover] = useState<string | null>(null);
  const top = t.rows[0]?.votes ?? 0;
  const tie = t.leaders.length > 1;
  return (
    <figure style={{ margin: '0 0 18px' }}>
      <figcaption style={{ fontWeight: 700, marginBottom: 6, display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <span>{index + 1}. {t.name}</span>
        <span style={{ ...muted, fontWeight: 500, fontSize: 15 }}>
          {t.total} voto{t.total === 1 ? '' : 's'}{t.abstentions ? ` · ${t.abstentions} não ${t.abstentions === 1 ? 'votou' : 'votaram'}` : ''}
          {tie ? <span style={{ color: '#ffb86b' }}> · empate no topo</span> : null}
        </span>
      </figcaption>
      <div role="list">
        {t.rows.map((r) => {
          const lead = top > 0 && r.votes === top;
          const pct = top > 0 ? (r.votes / top) * 100 : 0;
          return (
            <div
              key={r.id}
              role="listitem"
              style={{ display: 'grid', gridTemplateColumns: 'minmax(90px, 34%) 1fr', gap: 10, alignItems: 'center', padding: '3px 0', position: 'relative' }}
              onPointerEnter={() => setHover(r.id)}
              onPointerLeave={() => setHover(null)}
            >
              <span style={{ fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={r.name}>{r.name}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: `max(4px, calc(${pct}% - 56px))`, height: 18, borderRadius: '0 4px 4px 0',
                    background: lead ? 'var(--lime)' : '#4f6b5a', outline: hover === r.id ? '2px solid var(--white)' : undefined,
                  }}
                />
                <span style={{ fontSize: 15, fontVariantNumeric: 'tabular-nums' }}>{r.pct.toLocaleString('pt-BR')}%</span>
              </span>
              {hover === r.id ? (
                <span role="tooltip" style={{ position: 'absolute', right: 0, top: -26, background: '#06130c', border: '1px solid var(--panel-line)', borderRadius: 6, padding: '2px 8px', fontSize: 14, pointerEvents: 'none', zIndex: 2 }}>
                  {r.name}: {r.votes} voto{r.votes === 1 ? '' : 's'} ({r.pct.toLocaleString('pt-BR')}%)
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </figure>
  );
}

/** Participação ao longo do tempo: total acumulado de votos por hora (linha, com dica ao passar o dedo). */
function TurnoutChart({ points }: { points: Snapshot['turnout'] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640;
  const H = 180;
  const pad = { l: 36, r: 12, t: 12, b: 26 };
  const max = Math.max(1, ...points.map((p) => p.cumulative));
  const x = (i: number) => pad.l + (points.length === 1 ? 0 : (i / (points.length - 1)) * (W - pad.l - pad.r));
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const hourLabel = (h: string) => new Date(`${h}:00:00Z`).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit' }) + 'h';
  const ticks = [0, Math.round(max / 2), max];
  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    points.forEach((_, i) => {
      if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    });
    setHover(best);
  };
  const p = hover === null ? null : points[hover];
  return (
    <figure style={{ margin: '0 0 22px' }}>
      <figcaption style={{ fontWeight: 700, marginBottom: 6 }}>Participação (votos acumulados por hora)</figcaption>
      <div style={{ position: 'relative' }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block', touchAction: 'none' }} onPointerMove={onMove} onPointerLeave={() => setHover(null)} role="img" aria-label={`Participação: ${max} votos no total`}>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--panel-line)" strokeWidth={1} />
              <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" fontSize={12} fill="var(--muted)">{v}</text>
            </g>
          ))}
          <text x={pad.l} y={H - 6} fontSize={12} fill="var(--muted)">{hourLabel(points[0].hour)}</text>
          <text x={W - pad.r} y={H - 6} fontSize={12} fill="var(--muted)" textAnchor="end">{hourLabel(points[points.length - 1].hour)}</text>
          <polyline fill="none" stroke="var(--lime)" strokeWidth={2} strokeLinejoin="round" points={points.map((pt, i) => `${x(i)},${y(pt.cumulative)}`).join(' ')} />
          {hover !== null && p ? (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 3" />
              <circle cx={x(hover)} cy={y(p.cumulative)} r={5} fill="var(--lime)" stroke="var(--panel)" strokeWidth={2} />
            </>
          ) : null}
        </svg>
        {p && hover !== null ? (
          <span
            role="tooltip"
            style={{
              position: 'absolute', top: 0, left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > points.length / 2 ? '-105%' : '5%'})`,
              background: '#06130c', border: '1px solid var(--panel-line)', borderRadius: 6, padding: '2px 8px', fontSize: 14, pointerEvents: 'none', whiteSpace: 'nowrap',
            }}
          >
            {hourLabel(p.hour)}: +{p.votes} · total {p.cumulative}
          </span>
        ) : null}
      </div>
    </figure>
  );
}
