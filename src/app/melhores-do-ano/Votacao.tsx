'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Página de quem vota nos Melhores do Ano (plano 43.1, fase 3): capa, uma
 * categoria por vez, revisão, nome + e-mail e confirmação. As escolhas ficam
 * guardadas no aparelho até confirmar; o voto vai inteiro, de uma vez.
 * Com o resultado publicado, a mesma página mostra os vencedores.
 */

type Status = 'rascunho' | 'agendada' | 'aberta' | 'encerrada';
interface Nominee { id: string; name: string; caption: string; photo: string | null }
interface Category { id: string; name: string; description: string; kind: string; nominees: Nominee[] }
interface Edition { name: string; intro: string; status: Status; startsAt: string | null; endsAt: string | null; logo: string | null; published: boolean; categories: Category[] }
interface Results { voters: number; categories: Array<{ id: string; name: string; total: number; leaders: string[]; rows: Array<{ id: string; name: string; votes: number; pct: number }> }> }
type Choices = Record<string, string | null>;
type Screen = 'capa' | 'cat' | 'revisao' | 'dados' | 'feito' | 'jaVotou';


const store = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* sem armazenamento: segue sem guardar */
    }
  },
  del(key: string) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignora */
    }
  },
};

const brt = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às');

function Logo({ src }: { src: string | null }) {
  return (
    <div className="gala-logo">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="Cartolândia" />
      ) : (
        <span className="gala-wordmark">CARTOLÂNDIA</span>
      )}
    </div>
  );
}

const Ornament = () => (
  <div className="gala-ornament" aria-hidden="true">
    <span />
  </div>
);

function Countdown({ to, label }: { to: string; label: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Date.parse(to) - now);
  const d = Math.floor(left / 86_400_000);
  const h = Math.floor((left % 86_400_000) / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  const parts = d > 0 ? [[d, 'dias'], [h, 'horas'], [m, 'min']] : [[h, 'horas'], [m, 'min'], [s, 'seg']];
  return (
    <div>
      <div className="gala-countdown" role="timer" aria-label={`${label}: ${d} dias, ${h} horas e ${m} minutos`}>
        {parts.map(([v, l]) => (
          <div key={l}>
            <strong>{String(v).padStart(2, '0')}</strong>
            <small>{l}</small>
          </div>
        ))}
      </div>
      <p className="gala-center gala-muted" style={{ fontSize: 15 }}>{label}</p>
    </div>
  );
}

export default function Votacao() {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [results, setResults] = useState<Results | null>(null);
  const [loadError, setLoadError] = useState('');
  const [preview, setPreview] = useState(false);
  const [screen, setScreen] = useState<Screen>('capa');
  const [index, setIndex] = useState(0);
  const [fromReview, setFromReview] = useState(false);
  const [choices, setChoices] = useState<Choices>({});
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const advance = useRef<ReturnType<typeof setTimeout> | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const keyOf = (suffix: string) => `mda:${edition?.name ?? ''}:${suffix}`;

  useEffect(() => {
    setPreview(new URLSearchParams(window.location.search).get('previa') === '1');
    fetch('/api/votacao', { cache: 'no-store' })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error ?? 'erro');
        setEdition(data.edition);
        setResults(data.results);
        const prefix = `mda:${data.edition.name}:`;
        if (store.get(`${prefix}voted`)) setScreen('jaVotou');
        const draft = store.get<{ choices: Choices; name: string; email: string }>(`${prefix}draft`);
        if (draft) {
          setChoices(draft.choices ?? {});
          setName(draft.name ?? '');
          setEmail(draft.email ?? '');
        }
      })
      .catch(() => setLoadError('Não consegui carregar a votação. Confira a internet e tente de novo.'));
  }, []);

  // Rascunho no aparelho: fechar a página sem querer não perde as escolhas.
  useEffect(() => {
    if (!edition || screen === 'feito' || screen === 'jaVotou') return;
    if (Object.keys(choices).length || name || email) store.set(keyOf('draft'), { choices, name, email });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choices, name, email, edition, screen]);

  useEffect(() => () => {
    if (advance.current) clearTimeout(advance.current);
  }, []);

  const go = (next: Screen, i = index) => {
    if (advance.current) clearTimeout(advance.current);
    setScreen(next);
    setIndex(i);
    setError('');
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  };

  if (loadError) {
    return (
      <main className="gala">
        <div className="gala-wrap gala-center" style={{ paddingTop: 80 }}>
          <p>{loadError}</p>
          <button className="gala-btn ghost" style={{ marginTop: 18 }} onClick={() => location.reload()}>Tentar de novo</button>
        </div>
      </main>
    );
  }
  if (!edition) {
    return (
      <main className="gala">
        <div className="gala-wrap">
          <Logo src={null} />
          <p className="gala-center gala-italic" style={{ marginTop: 40 }}>Carregando...</p>
        </div>
      </main>
    );
  }

  const cats = edition.categories;
  const open = edition.status === 'aberta' || preview;
  const answered = cats.filter((c) => choices[c.id] !== undefined).length;
  const picked = cats.filter((c) => typeof choices[c.id] === 'string').length;
  const minutes = Math.max(1, Math.round((cats.length * 8) / 60));

  const header = (
    <>
      {preview ? (
        <p className="gala-center" style={{ margin: 0, padding: '8px 0', fontSize: 14, color: '#1a1405', background: 'var(--g-gold)', borderRadius: '0 0 12px 12px' }}>
          Prévia do admin: nada é gravado.
        </p>
      ) : null}
      <div ref={top} />
    </>
  );

  // ----- Resultado publicado -----
  if (edition.published && results && !preview) {
    return (
      <main className="gala">
        {header}
        <div className="gala-wide">
          <Logo src={edition.logo} />
          <Ornament />
          <p className="gala-kicker">Os vencedores</p>
          <h1 className="gala-title">{edition.name}</h1>
          <p className="gala-center gala-italic" style={{ marginTop: 10, fontSize: 20 }}>
            {results.voters} pessoa{results.voters === 1 ? '' : 's'} votaram
          </p>
          {results.categories.map((c, i) => (
            <ResultCard key={c.id} index={i} total={results.categories.length} category={c} />
          ))}
        </div>
      </main>
    );
  }

  // ----- Fora do período de votação -----
  if (!open) {
    const message =
      edition.status === 'encerrada'
        ? { kicker: 'Votação encerrada', text: 'Obrigado a todos que votaram. O resultado sai em breve, no grupo.' }
        : edition.status === 'agendada'
          ? { kicker: 'A votação abre em breve', text: edition.startsAt ? `Começa ${brt(edition.startsAt)}.` : 'Fique de olho no grupo.' }
          : { kicker: 'Em breve', text: 'A votação ainda está sendo preparada. O link chega no grupo.' };
    return (
      <main className="gala">
        <div className="gala-wrap">
          <Logo src={edition.logo} />
          <Ornament />
          <p className="gala-kicker">{message.kicker}</p>
          <h1 className="gala-title">{edition.name}</h1>
          <Ornament />
          <p className="gala-center gala-italic" style={{ fontSize: 21, color: 'var(--g-cream)' }}>{message.text}</p>
          {edition.status === 'agendada' && edition.startsAt ? <Countdown to={edition.startsAt} label="para abrir" /> : null}
        </div>
      </main>
    );
  }

  // ----- Já votou neste aparelho -----
  if (screen === 'jaVotou') {
    return (
      <main className="gala">
        {header}
        <div className="gala-wrap gala-done">
          <Logo src={edition.logo} />
          <div className="gala-trophy" style={{ marginTop: 18 }}>
            <span aria-hidden="true">✓</span>
          </div>
          <h1 className="gala-h2">Seu voto já está registrado</h1>
          <p className="gala-italic" style={{ marginTop: 10, fontSize: 19 }}>O resultado sai no grupo depois do fim da votação.</p>
          <button
            className="gala-link"
            style={{ marginTop: 28 }}
            onClick={() => {
              store.del(keyOf('voted'));
              store.del(keyOf('draft'));
              setChoices({});
              setName('');
              setEmail('');
              go('capa', 0);
            }}
          >
            Outra pessoa vai votar neste aparelho
          </button>
        </div>
      </main>
    );
  }

  // ----- Voto confirmado -----
  if (screen === 'feito') {
    return (
      <main className="gala">
        {header}
        <div className="gala-wrap gala-done">
          <div className="gala-trophy">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <i key={i} className="gala-spark" style={{ left: `${12 + i * 16}%`, bottom: `${10 + (i % 3) * 12}%`, animationDelay: `${0.4 + i * 0.22}s` }} />
            ))}
            <span aria-hidden="true">✓</span>
          </div>
          <p className="gala-kicker">Voto confirmado</p>
          <h1 className="gala-h2" style={{ marginTop: 8 }}>Obrigado, {name.trim().split(' ')[0] || 'craque'}!</h1>
          <p className="gala-italic" style={{ marginTop: 12, fontSize: 19 }}>
            Você votou em {picked} de {cats.length} categorias. O resultado sai no grupo{edition.endsAt ? ` depois de ${brt(edition.endsAt)}` : ''}.
          </p>
          {preview ? <p className="gala-note">Prévia: este voto não foi gravado.</p> : null}
          <Ornament />
          <Logo src={edition.logo} />
        </div>
      </main>
    );
  }

  // ----- Capa -----
  if (screen === 'capa') {
    const started = answered > 0;
    return (
      <main className="gala">
        {header}
        <div className="gala-wrap">
          <Logo src={edition.logo} />
          <Ornament />
          <p className="gala-kicker">A votação está aberta</p>
          <h1 className="gala-title">{edition.name}</h1>
          {edition.intro ? <p className="gala-intro">{edition.intro}</p> : null}
          <Ornament />
          {edition.endsAt ? <Countdown to={edition.endsAt} label={`a votação fecha ${brt(edition.endsAt)}`} /> : null}
          <p className="gala-center gala-italic" style={{ fontSize: 20, color: 'var(--g-cream)', marginTop: 16 }}>
            {cats.length} categorias · uns {minutes} minuto{minutes === 1 ? '' : 's'}
          </p>
          <p className="gala-center gala-muted" style={{ fontSize: 16, marginTop: 4 }}>Um voto por pessoa. Dá para pular categorias.</p>
          <div className="gala-center" style={{ marginTop: 26 }}>
            <button
              className="gala-btn block"
              disabled={!cats.length}
              onClick={() => {
                const firstOpen = cats.findIndex((c) => choices[c.id] === undefined);
                if (firstOpen < 0 && started) go('revisao');
                else go('cat', Math.max(0, firstOpen));
              }}
            >
              {started ? 'Continuar' : 'Começar'}
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ----- Uma categoria por vez -----
  if (screen === 'cat' && cats[index]) {
    const c = cats[index];
    const choice = choices[c.id];
    const last = index === cats.length - 1;
    const choose = (value: string | null) => {
      const first = choices[c.id] === undefined;
      setChoices((prev) => ({ ...prev, [c.id]: value }));
      // Na primeira escolha segue sozinho para a próxima (dá para voltar).
      if (first && !fromReview) {
        if (advance.current) clearTimeout(advance.current);
        advance.current = setTimeout(() => (last ? go('revisao') : go('cat', index + 1)), 450);
      }
    };
    const next = () => {
      if (fromReview || last) {
        setFromReview(false);
        go('revisao');
      } else go('cat', index + 1);
    };
    return (
      <main className="gala">
        {header}
        <div className="gala-wrap">
          <div className="gala-progress">
            <div className="gala-progress-top">
              <span>Categoria {index + 1} de {cats.length}</span>
              <button className="gala-link" style={{ fontSize: 14, textTransform: 'none', letterSpacing: 0 }} onClick={() => go('capa')}>Capa</button>
            </div>
            <div className="gala-track">
              <span style={{ width: `${((index + 1) / cats.length) * 100}%` }} />
            </div>
          </div>
          {c.kind ? <p className="gala-kicker" style={{ textAlign: 'left', marginTop: 10 }}>{c.kind}</p> : null}
          <h1 className="gala-h2">{c.name}</h1>
          {c.description ? <p className="gala-italic" style={{ marginTop: 6, fontSize: 18 }}>{c.description}</p> : null}
          <div className="gala-options" role="radiogroup" aria-label={c.name}>
            {c.nominees.map((n) => (
              <button key={n.id} type="button" role="radio" aria-checked={choice === n.id} className="gala-card" onClick={() => choose(n.id)}>
                {n.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={n.photo} alt="" loading="lazy" />
                ) : null}
                <span className="gala-card-body">
                  <span className="gala-card-name" style={{ display: 'block' }}>{n.name}</span>
                  {n.caption ? <span className="gala-card-caption" style={{ display: 'block' }}>{n.caption}</span> : null}
                </span>
                <span className="gala-check" aria-hidden="true">✓</span>
              </button>
            ))}
            <button type="button" role="radio" aria-checked={choice === null} className="gala-card skip" onClick={() => choose(null)}>
              <span className="gala-card-body">
                <span className="gala-card-name">Prefiro não votar nesta</span>
              </span>
              <span className="gala-check" aria-hidden="true">✓</span>
            </button>
          </div>
          <div className="gala-nav">
            <button className="gala-btn ghost" onClick={() => (index === 0 ? go('capa') : go('cat', index - 1))}>Voltar</button>
            <button className="gala-btn" disabled={choice === undefined} onClick={next}>
              {fromReview ? 'Revisão' : last ? 'Revisar' : 'Próxima'}
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ----- Revisão -----
  if (screen === 'revisao') {
    const missing = cats.findIndex((c) => choices[c.id] === undefined);
    return (
      <main className="gala">
        {header}
        <div className="gala-wrap">
          <Ornament />
          <p className="gala-kicker">Revise seus votos</p>
          <h1 className="gala-h2 gala-center">{picked} de {cats.length} categorias</h1>
          <ul className="gala-review">
            {cats.map((c, i) => {
              const pick = choices[c.id];
              const nominee = c.nominees.find((n) => n.id === pick);
              return (
                <li key={c.id}>
                  <div>
                    <small>{i + 1}. {c.name}</small>
                    {nominee ? <strong>{nominee.name}</strong> : <em>{pick === null ? 'não votou nesta' : 'falta escolher'}</em>}
                  </div>
                  <button
                    className="gala-link"
                    onClick={() => {
                      setFromReview(true);
                      go('cat', i);
                    }}
                  >
                    Trocar
                  </button>
                </li>
              );
            })}
          </ul>
          {missing >= 0 ? (
            <p className="gala-error">Falta escolher em “{cats[missing].name}” (ou marcar que prefere não votar).</p>
          ) : picked === 0 ? (
            <p className="gala-error">Escolha alguém em pelo menos uma categoria.</p>
          ) : null}
          <div className="gala-nav">
            <button className="gala-btn" disabled={missing >= 0 || picked === 0} onClick={() => go('dados')}>Continuar</button>
          </div>
        </div>
      </main>
    );
  }

  // ----- Nome, e-mail e confirmação -----
  const submit = async () => {
    setError('');
    if (name.trim().length < 2) return setError('Escreva o seu nome.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('Confira o e-mail: ele parece incompleto.');
    if (preview) {
      go('feito');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/votacao', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, email, choices, device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'celular' : 'computador' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'Não consegui gravar o voto. Tente de novo.');
        return;
      }
      store.set(keyOf('voted'), { at: new Date().toISOString() });
      store.del(keyOf('draft'));
      go('feito');
    } catch {
      setError('Sem conexão. Confira a internet e tente de novo (suas escolhas estão guardadas).');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="gala">
      {header}
      <div className="gala-wrap">
        <Ornament />
        <p className="gala-kicker">Último passo</p>
        <h1 className="gala-h2 gala-center">Quem está votando?</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label className="gala-field">
            <span>Seu nome</span>
            <input type="text" autoComplete="name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="gala-field">
            <span>Seu e-mail</span>
            <input type="email" autoComplete="email" inputMode="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <p className="gala-note">Usamos só para garantir 1 voto por pessoa e apagamos depois do resultado. Ninguém vê em quem você votou.</p>
          {error ? <p className="gala-error" role="alert">{error}</p> : null}
          <div className="gala-nav">
            <button type="button" className="gala-btn ghost" onClick={() => go('revisao')}>Voltar</button>
            <button type="submit" className="gala-btn" disabled={sending}>{sending ? 'Enviando...' : 'Confirmar voto'}</button>
          </div>
        </form>
      </div>
    </main>
  );
}

/** Uma categoria do resultado: o envelope (vencedor) e as barras de todos, do maior para o menor. */
function ResultCard({ category: c, index, total }: { category: Results['categories'][number]; index: number; total: number }) {
  const [hover, setHover] = useState<string | null>(null);
  const top = c.rows[0]?.votes ?? 0;
  const winners = c.rows.filter((r) => c.leaders.includes(r.id));
  return (
    <section className="gala-result" aria-labelledby={`cat-${c.id}`}>
      <p className="gala-kicker" style={{ textAlign: 'left', fontSize: 12 }}>Categoria {index + 1} de {total}</p>
      <h2 id={`cat-${c.id}`} className="gala-h2" style={{ fontSize: 'clamp(22px, 6vw, 28px)' }}>{c.name}</h2>
      <div className="gala-winner">
        <p className="gala-kicker" style={{ fontSize: 12 }}>{winners.length > 1 ? 'Empate! O prêmio vai para' : 'E o prêmio vai para'}</p>
        <p className="gala-h2">{winners.length ? winners.map((w) => w.name).join(' e ') : 'Ninguém votou'}</p>
      </div>
      <div className="gala-bars" role="list">
        {c.rows.map((r) => {
          const lead = top > 0 && r.votes === top;
          const width = top > 0 ? (r.votes / top) * 100 : 0;
          return (
            <div key={r.id} className="gala-bar" role="listitem" onPointerEnter={() => setHover(r.id)} onPointerLeave={() => setHover(null)}>
              <span className="gala-bar-name">
                {r.name}
                <small>{r.votes} voto{r.votes === 1 ? '' : 's'}</small>
              </span>
              <span className="gala-bar-line">
                <i className={lead ? 'lead' : undefined} style={{ width: `max(4px, calc(${width}% - 60px))` }} />
                <b>{r.pct.toLocaleString('pt-BR')}%</b>
              </span>
              {hover === r.id ? (
                <span className="gala-tip" role="tooltip">
                  {r.name}: {r.votes} voto{r.votes === 1 ? '' : 's'} ({r.pct.toLocaleString('pt-BR')}%)
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="gala-muted" style={{ fontSize: 14, marginTop: 10 }}>{c.total} voto{c.total === 1 ? '' : 's'} nesta categoria</p>
    </section>
  );
}
