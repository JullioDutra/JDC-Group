import type { ReactElement, ReactNode } from 'react';
import type { EleicaoChapaView, ImageSpec } from '../game/types';
import { BODY, DISPLAY, H, W, box, fit, txt } from './theme';

/**
 * Eleições ADM (plano 47): visual de "urna", diferente dos jogos e da gala
 * dos Melhores do Ano. Azul-noite, amarelo de destaque e cada chapa com a
 * sua cor (Entretenimento roxo, Cartola laranja, Gestão verde-água).
 *
 * No resultado, barras horizontais por chapa (uma série só, sem legenda):
 * o eleito na cor da chapa e os demais em cinza; votos e % em texto claro.
 */

export type EleicaoSpec = Extract<ImageSpec, { kind: 'eleicao' }>;

const URNA = {
  bg: '#0B1022',
  panel: '#131B35',
  panel2: '#1A2342',
  line: '#2A3560',
  ink: '#EEF2FF',
  muted: '#9AA6C8',
  accent: '#FFD166',
  dark: '#0B1022',
  barOther: '#3B4670',
};

const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const HEAD: Record<EleicaoSpec['phase'], { title: string; sub: string }> = {
  abertura: { title: 'AS 3 CHAPAS', sub: 'Quem vai ajudar a cuidar do grupo?' },
  candidatos: { title: 'CANDIDATOS', sub: 'Candidaturas abertas' },
  fechada: { title: 'CANDIDATOS', sub: 'Candidaturas encerradas' },
  cedula: { title: 'CÉDULA', sub: 'Voto secreto · um número por chapa' },
  confirmado: { title: 'VOTO CONFIRMADO', sub: 'Seu voto foi guardado, sem o seu nome' },
  parcial: { title: 'VOTAÇÃO ABERTA', sub: 'O resultado só sai no fim' },
  resultado: { title: 'OS ELEITOS', sub: 'Resultado das Eleições ADM' },
};

const page = (...children: ReactNode[]): ReactElement =>
  box(
    {
      width: W,
      height: H,
      flexDirection: 'column',
      backgroundColor: URNA.bg,
      backgroundImage: 'radial-gradient(ellipse 900px 520px at 50% 0%, rgba(255,209,102,0.16), rgba(11,16,34,0) 70%)',
      padding: '50px 56px 44px',
      fontFamily: BODY,
      color: URNA.ink,
    },
    ...children,
  );

/** O "selo" da urna: um quadrado com a fenda, desenhado só com caixas. */
const seal = (): ReactElement =>
  box(
    { width: 64, height: 64, borderRadius: 14, border: `4px solid ${URNA.accent}`, alignItems: 'center', justifyContent: 'center' },
    box({ width: 32, height: 6, borderRadius: 3, backgroundColor: URNA.accent }),
  );

function header(spec: EleicaoSpec): ReactElement {
  const head = HEAD[spec.phase];
  const title = head.title;
  return box(
    { flexDirection: 'column', marginBottom: 26 },
    box(
      { alignItems: 'center', gap: 18 },
      seal(),
      box(
        { flexDirection: 'column' },
        txt(`ELEIÇÕES ADM${spec.group ? ` · ${fit(spec.group.toUpperCase(), 30)}` : ''}`, { fontSize: 24, fontWeight: 700, letterSpacing: 4, color: URNA.accent }),
        txt(head.sub, { fontSize: 28, fontWeight: 500, color: URNA.muted }),
      ),
    ),
    txt(title, { fontFamily: DISPLAY, fontSize: title.length > 12 ? 92 : 112, lineHeight: 1.05, marginTop: 14, color: URNA.ink }),
  );
}

function footer(label: string): ReactElement {
  return box(
    { marginTop: 22, padding: '18px 26px', borderRadius: 20, backgroundColor: URNA.panel2, border: `2px solid ${URNA.line}`, justifyContent: 'center' },
    txt(label, { fontSize: 28, fontWeight: 700, color: URNA.ink, textAlign: 'center', justifyContent: 'center' }),
  );
}

const pillTag = (label: string, color: string, solid = false) =>
  box(
    { padding: '6px 16px', borderRadius: 999, backgroundColor: solid ? color : rgba(color, 0.16), border: `2px solid ${color}`, flexShrink: 0 },
    txt(label, { fontSize: 22, fontWeight: 700, letterSpacing: 1.5, color: solid ? URNA.dark : color }),
  );

/** Cartão de uma chapa: faixa da cor à esquerda, nome e etiqueta em cima. */
function card(c: EleicaoChapaView, tag: ReactElement | null, ...content: ReactNode[]): ReactElement {
  return box(
    { flexGrow: 1, flexBasis: 0, backgroundColor: URNA.panel, borderRadius: 22, border: `2px solid ${URNA.line}`, overflow: 'hidden' },
    box({ width: 14, backgroundColor: c.color, flexShrink: 0 }),
    box(
      // Largura fixa: sem ela, a linha de fichas que quebra empurra a etiqueta para fora.
      { flexDirection: 'column', width: CARD_INNER, flexShrink: 0, padding: '18px 26px 18px 24px', gap: 10 },
      box(
        { justifyContent: 'space-between', alignItems: 'center', gap: 16 },
        txt(c.name.toUpperCase(), { fontFamily: DISPLAY, fontSize: 48, lineHeight: 1.05, color: c.color }),
        ...(tag ? [tag] : []),
      ),
      ...content,
    ),
  );
}

/** Largura útil do cartão: página menos margens, bordas e a faixa da cor. */
const CARD_INNER = W - 112 - 4 - 14;

/** As funções da chapa no pé do cartão (lembra o que cada uma faz). */
const dutiesFoot = (c: EleicaoChapaView) => [
  box({ flexGrow: 1 }),
  txt(c.duties.join(' · '), { fontSize: 22, fontWeight: 500, color: URNA.muted }),
];

/** "Ana, Bia e Caio". */
const joinE = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}` : xs[0] ?? '');

const muted = (label: string, size = 28) => txt(label, { fontSize: size, fontWeight: 500, color: URNA.muted });

/** Número dentro de um quadrado na cor da chapa (cédula e quadro de candidatos). */
const numBox = (n: number, color: string, size = 42) =>
  box(
    { width: size, height: size, borderRadius: 10, backgroundColor: color, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    txt(n, { fontSize: Math.round(size * 0.62), fontWeight: 700, color: URNA.dark }),
  );

/** Candidatos em "fichas" que quebram linha (quadro de candidatos). */
function chips(c: EleicaoChapaView): ReactElement {
  const many = c.candidates.length > 5;
  return box(
    { flexWrap: 'wrap', gap: 10 },
    ...c.candidates.map((x) =>
      box(
        {
          alignItems: 'center',
          gap: 10,
          padding: '6px 14px 6px 6px',
          borderRadius: 12,
          backgroundColor: x.isNew ? rgba(c.color, 0.28) : URNA.panel2,
          border: `2px solid ${x.isNew ? c.color : URNA.line}`,
        },
        numBox(x.n, c.color, many ? 34 : 38),
        txt(fit(x.name, many ? 14 : 18), { fontSize: many ? 26 : 30, fontWeight: 700, color: URNA.ink }),
        ...(x.isNew ? [txt('NOVO', { fontSize: 18, fontWeight: 700, letterSpacing: 1.5, color: c.color })] : []),
      ),
    ),
  );
}

function abertura(spec: EleicaoSpec): ReactElement {
  const cmd = (c: EleicaoChapaView) => (c.id === 'gestao' ? 'gestão' : c.id);
  return page(
    header(spec),
    box(
      { flexDirection: 'column', gap: 20, flexGrow: 1 },
      ...spec.chapas.map((c) =>
        card(
          c,
          null,
          box(
            { flexDirection: 'column', gap: 6 },
            ...c.duties.map((d) => box({ alignItems: 'center', gap: 14 }, box({ width: 12, height: 12, borderRadius: 3, backgroundColor: c.color }), txt(d, { fontSize: 32, fontWeight: 500, color: URNA.ink }))),
          ),
          box({ flexGrow: 1 }),
          box(
            { alignSelf: 'flex-start', padding: '6px 16px', borderRadius: 10, backgroundColor: rgba(c.color, 0.16), border: `2px dashed ${c.color}` },
            txt(`candidatar chapa ${cmd(c)}`, { fontSize: 24, fontWeight: 700, color: c.color }),
          ),
        ),
      ),
    ),
    footer('Uma chapa por pessoa · o admin encerra as candidaturas'),
  );
}

function quadro(spec: EleicaoSpec): ReactElement {
  const closed = spec.phase === 'fechada';
  const tagOf = (c: EleicaoChapaView) => {
    const n = c.candidates.length;
    if (!closed) return pillTag(n === 1 ? '1 CANDIDATO' : `${n} CANDIDATOS`, c.color);
    if (c.status === 'disputa') return pillTag('EM DISPUTA', c.color, true);
    if (c.status === 'aclamacao') return pillTag('ACLAMAÇÃO', c.color);
    return pillTag('VAGA', URNA.muted);
  };
  return page(
    header(spec),
    box(
      { flexDirection: 'column', gap: 20, flexGrow: 1 },
      ...spec.chapas.map((c) =>
        card(
          c,
          tagOf(c),
          c.candidates.length
            ? chips(c)
            : muted(closed ? 'Sem candidato: a chapa fica vaga' : 'Ninguém ainda. Seja o primeiro!'),
          ...(closed && c.status === 'aclamacao' ? [muted('Candidato único: eleito por aclamação', 24)] : []),
          ...dutiesFoot(c),
        ),
      ),
    ),
    footer(closed ? 'A votação começa quando o admin mandar' : 'candidatar chapa entretenimento | cartola | gestão'),
  );
}

function cedula(spec: EleicaoSpec): ReactElement {
  const inGroup = spec.note === 'grupo';
  const disputa = spec.chapas.filter((c) => c.status === 'disputa');
  const example = disputa.map((_, i) => String((i % 2) + 1)).join(' ');
  return page(
    header(spec),
    box(
      { flexDirection: 'column', gap: 20, flexGrow: 1 },
      ...spec.chapas.map((c) => {
        if (c.status !== 'disputa') {
          return card(
            c,
            pillTag(c.status === 'aclamacao' ? 'ACLAMAÇÃO' : 'VAGA', c.status === 'aclamacao' ? c.color : URNA.muted),
            muted(c.status === 'aclamacao' ? `Sem votação: ${c.candidates[0]?.name ?? ''} é eleito por aclamação` : 'Sem candidato: não entra na cédula'),
            ...dutiesFoot(c),
          );
        }
        const two = c.candidates.length > 4;
        const per = two ? Math.ceil(c.candidates.length / 2) : c.candidates.length;
        const col = (items: EleicaoChapaView['candidates']) =>
          box(
            { flexDirection: 'column', gap: 8, width: two ? 420 : 840 },
            ...items.map((x) => box({ alignItems: 'center', gap: 14 }, numBox(x.n, c.color, two ? 40 : 44), txt(fit(x.name, two ? 18 : 30), { fontSize: two ? 28 : 32, fontWeight: 700, color: URNA.ink }))),
          );
        return card(
          c,
          pillTag(`${c.order}º NÚMERO DO VOTO`, c.color, true),
          box({ gap: 20 }, col(c.candidates.slice(0, per)), ...(two ? [col(c.candidates.slice(per))] : [])),
          // Com 4 linhas de candidatos não sobra espaço para as funções.
          ...(per <= 3 ? dutiesFoot(c) : []),
        );
      }),
    ),
    footer(inGroup ? 'Mande votar no grupo · a cédula chega no seu privado' : `Responda aqui: ${example}${disputa.length > 1 ? ' (um número por chapa)' : ''} · 0 = branco`),
  );
}

function confirmado(spec: EleicaoSpec): ReactElement {
  return page(
    header(spec),
    box(
      { flexDirection: 'column', gap: 20, flexGrow: 1 },
      ...spec.chapas.map((c) =>
        card(
          c,
          c.choice ? pillTag('SEU VOTO', c.color, true) : pillTag(c.status === 'aclamacao' ? 'ACLAMAÇÃO' : 'VAGA', URNA.muted),
          c.choice
            ? txt(fit(c.choice, 24), { fontFamily: DISPLAY, fontSize: 64, lineHeight: 1.1, color: c.choice === 'Branco' ? URNA.muted : URNA.ink })
            : muted(c.status === 'aclamacao' ? `Sem votação (${c.candidates[0]?.name ?? ''})` : 'Sem votação nesta chapa'),
          ...dutiesFoot(c),
        ),
      ),
    ),
    footer('O resultado sai no grupo quando o admin encerrar'),
  );
}

function parcial(spec: EleicaoSpec): ReactElement {
  const voters = spec.voters ?? 0;
  return page(
    header(spec),
    box(
      { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '26px 0', marginBottom: 20, borderRadius: 26, backgroundColor: URNA.panel, border: `2px solid ${URNA.line}` },
      txt(voters, { fontFamily: DISPLAY, fontSize: 190, lineHeight: 1.1, color: URNA.accent }),
      txt(voters === 1 ? 'pessoa já votou' : 'pessoas já votaram', { fontSize: 38, fontWeight: 700, color: URNA.ink }),
    ),
    box(
      { flexDirection: 'column', gap: 16, flexGrow: 1 },
      ...spec.chapas.map((c) =>
        card(
          c,
          pillTag(c.status === 'disputa' ? `${c.candidates.length} CANDIDATOS` : c.status === 'aclamacao' ? 'ACLAMAÇÃO' : 'VAGA', c.status === 'vaga' ? URNA.muted : c.color),
          muted(c.candidates.length ? fit(c.candidates.map((x) => x.name.split(' ')[0]).join(' · '), 60) : 'Sem candidato', 26),
          ...dutiesFoot(c),
        ),
      ),
    ),
    footer('Ainda não votou? Mande votar no grupo'),
  );
}

function resultado(spec: EleicaoSpec): ReactElement {
  const barMax = 520;
  return page(
    header(spec),
    box(
      { flexDirection: 'column', gap: 18, flexGrow: 1 },
      ...spec.chapas.map((c) => {
        const winners = c.candidates.filter((x) => x.win);
        if (c.status === 'vaga') return card(c, pillTag('VAGA', URNA.muted), muted('Sem candidato nesta eleição'), ...dutiesFoot(c));
        if (c.status === 'aclamacao') {
          return card(c, pillTag('ACLAMAÇÃO', c.color, true), txt(fit(c.candidates[0]?.name ?? '', 24), { fontFamily: DISPLAY, fontSize: 60, lineHeight: 1.1, color: URNA.ink }), muted('Candidato único', 24), ...dutiesFoot(c));
        }
        const top = Math.max(1, ...c.candidates.map((x) => x.votes ?? 0));
        const shown = c.candidates.slice(0, 3);
        const rest = c.candidates.length - shown.length;
        return card(
          c,
          pillTag(winners.length > 1 ? 'EMPATE' : winners.length ? 'ELEITO' : 'SEM VOTOS', c.color, winners.length === 1),
          txt(winners.length ? fit(winners.length > 1 ? joinE(winners.map((w) => w.name.split(' ')[0])) : winners[0].name, 30) : 'Ninguém recebeu voto', {
            fontFamily: DISPLAY, fontSize: winners.length > 1 ? 44 : 50, lineHeight: 1.1, color: URNA.ink,
          }),
          box(
            { flexDirection: 'column', gap: 4, marginTop: 4 },
            ...shown.map((x) =>
              box(
                { alignItems: 'center', gap: 14, height: 32 },
                txt(fit(x.name, 16), { fontSize: 24, fontWeight: 700, color: URNA.ink, width: 230, flexShrink: 0 }),
                // Barra: ponta arredondada, base reta; o eleito na cor da chapa.
                box({ width: Math.max(6, Math.round(((x.votes ?? 0) / top) * barMax)), height: 22, borderRadius: '0 6px 6px 0', backgroundColor: x.win ? c.color : URNA.barOther }),
                txt(`${x.votes ?? 0} · ${(x.pct ?? 0).toLocaleString('pt-BR')}%`, { fontSize: 22, fontWeight: 700, color: URNA.muted }),
              ),
            ),
          ),
          ...(rest > 0 || c.brancos ? [muted([rest > 0 ? `+${rest} candidato${rest === 1 ? '' : 's'}` : '', c.brancos ? `${c.brancos} em branco` : ''].filter(Boolean).join(' · '), 22)] : []),
        );
      }),
    ),
    footer(`${spec.voters ?? 0} ${spec.voters === 1 ? 'pessoa votou' : 'pessoas votaram'}${spec.chapas.some((c) => c.tie) ? ' · empate: o admin decide' : ''}`),
  );
}

export function eleicaoBoard(spec: EleicaoSpec): ReactElement {
  switch (spec.phase) {
    case 'abertura':
      return abertura(spec);
    case 'candidatos':
    case 'fechada':
      return quadro(spec);
    case 'cedula':
      return cedula(spec);
    case 'confirmado':
      return confirmado(spec);
    case 'parcial':
      return parcial(spec);
    case 'resultado':
      return resultado(spec);
  }
}

/** Texto de reserva (se a imagem não sair). */
export function eleicaoText(spec: EleicaoSpec): string {
  const head = `🗳️ *Eleições ADM*: ${HEAD[spec.phase].title.toLowerCase()}`;
  const lines = spec.chapas.map((c) => {
    if (spec.phase === 'abertura') return `*${c.name}*: ${c.duties.join(', ')}`;
    if (spec.phase === 'confirmado') return `*${c.name}*: ${c.choice ?? 'sem votação'}`;
    if (spec.phase === 'resultado') {
      if (c.status === 'vaga') return `*${c.name}*: vaga`;
      const wins = c.candidates.filter((x) => x.win).map((x) => x.name);
      return `*${c.name}*: ${wins.length ? wins.join(' e ') : 'sem votos'}${c.status === 'aclamacao' ? ' (aclamação)' : wins.length > 1 ? ' (empate)' : ''}`;
    }
    return `*${c.name}*: ${c.candidates.length ? c.candidates.map((x) => `${x.n}. ${x.name}`).join(' · ') : 'sem candidato'}`;
  });
  return [head, ...(spec.phase === 'parcial' ? [`${spec.voters ?? 0} já votaram.`] : []), ...lines].join('\n');
}
