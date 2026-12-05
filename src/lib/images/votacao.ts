import { createElement, type ReactElement, type ReactNode } from 'react';
import type { ImageSpec } from '../game/types';
import { BODY, H, SERIF, W, box, fit, txt } from './theme';

/**
 * Imagens dos Melhores do Ano (plano 43.1): visual de gala, diferente do
 * resto do Duelo de Craques. Preto profundo, dourado e títulos serifados.
 *
 * Gráfico do resultado: barras horizontais ordenadas (uma série só, sem
 * legenda). O vencedor em dourado e os demais em tom neutro; a % na ponta da
 * barra e os votos na linha do nome. Texto nunca na cor da barra.
 */

export const GALA = {
  bg: '#0A0A0C',
  panel: '#15130F',
  line: '#3A3222',
  gold: '#D4AF37',
  goldSoft: '#F1D88A',
  cream: '#F7F1E1',
  muted: '#A99F88',
  barOther: '#5E5646',
  track: '#211D16',
};

export type VotoAnuncioSpec = Extract<ImageSpec, { kind: 'votoAnuncio' }>;
export type VotoCategoriaSpec = Extract<ImageSpec, { kind: 'votoCategoria' }>;
export type VotoResumoSpec = Extract<ImageSpec, { kind: 'votoResumo' }>;

const page = (...children: ReactNode[]): ReactElement =>
  box(
    {
      width: W,
      height: H,
      flexDirection: 'column',
      alignItems: 'center',
      backgroundColor: GALA.bg,
      backgroundImage: 'radial-gradient(ellipse 900px 620px at 50% 0%, rgba(212,175,55,0.30), rgba(10,10,12,0) 70%)',
      padding: '64px 72px 56px',
      fontFamily: BODY,
      color: GALA.cream,
    },
    ...children,
  );

/** Linha dourada fina com um losango no meio (o "brasão" da gala). */
const ornament = (width = 420): ReactElement =>
  box(
    { alignItems: 'center', gap: 16, marginTop: 18, marginBottom: 18 },
    box({ width: width / 2 - 20, height: 2, backgroundImage: `linear-gradient(90deg, rgba(212,175,55,0), ${GALA.gold})` }),
    box({ width: 14, height: 14, backgroundColor: GALA.gold, transform: 'rotate(45deg)' }),
    box({ width: width / 2 - 20, height: 2, backgroundImage: `linear-gradient(90deg, ${GALA.gold}, rgba(212,175,55,0))` }),
  );

const logoOrName = (logo: string | null | undefined, maxW: number, maxH: number): ReactElement =>
  logo
    ? createElement('img', { src: logo, style: { maxWidth: maxW, maxHeight: maxH, objectFit: 'contain' } })
    : txt('CARTOLÂNDIA', { fontFamily: SERIF, fontWeight: 700, fontSize: Math.round(maxH * 0.42), letterSpacing: 6, color: GALA.goldSoft });

const kicker = (text: string, size = 24) => txt(text, { fontSize: size, fontWeight: 700, letterSpacing: 6, color: GALA.gold });

/** Título serifado que encolhe com o tamanho do texto. */
const title = (text: string, big = 96) =>
  txt(text, {
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: text.length > 34 ? Math.round(big * 0.58) : text.length > 22 ? Math.round(big * 0.74) : big,
    lineHeight: 1.08,
    textAlign: 'center',
    justifyContent: 'center',
    color: GALA.cream,
    maxWidth: W - 160,
  });

const italic = (text: string, size = 36, color = GALA.muted) =>
  txt(text, { fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: size, color, textAlign: 'center', justifyContent: 'center' });

export function votoAnuncio(spec: VotoAnuncioSpec): ReactElement {
  const head = spec.phase === 'aberta' ? 'A VOTAÇÃO ESTÁ ABERTA' : spec.phase === 'lembrete' ? 'AINDA DÁ TEMPO DE VOTAR' : 'VOTAÇÃO ENCERRADA';
  const voters = spec.voters ?? 0;
  const middle =
    spec.phase === 'encerrada'
      ? [italic('Obrigado a todos que votaram.', 40, GALA.cream), italic('O resultado sai em breve, aqui no grupo.', 34)]
      : spec.phase === 'lembrete'
        ? [
            box(
              { flexDirection: 'column', alignItems: 'center', marginTop: 8 },
              txt(String(voters), { fontFamily: SERIF, fontWeight: 700, fontSize: 150, lineHeight: 1.25, color: GALA.goldSoft }),
              txt(voters === 1 ? 'pessoa já votou' : 'pessoas já votaram', { fontSize: 32, fontWeight: 500, color: GALA.muted, marginTop: 4 }),
            ),
            spec.deadline ? italic(`A votação fecha ${spec.deadline}.`, 38, GALA.cream) : italic('Não fique de fora.', 38, GALA.cream),
          ]
        : [
            italic(`${spec.categories} categorias · um voto por pessoa`, 38, GALA.cream),
            spec.deadline ? italic(`Vote até ${spec.deadline}`, 34) : italic('Vote pelo link da mensagem', 34),
          ];
  return page(
    box({ height: 210, alignItems: 'center', justifyContent: 'center' }, logoOrName(spec.logo, 560, 200)),
    ornament(),
    kicker(head, 26),
    box({ marginTop: 26, marginBottom: 10, justifyContent: 'center' }, title(spec.name, 104)),
    ornament(300),
    box({ flexDirection: 'column', alignItems: 'center', gap: 18, flexGrow: 1, justifyContent: 'center' }, ...middle),
    spec.phase === 'encerrada'
      ? box({})
      : box(
          { alignItems: 'center', gap: 14, padding: '18px 34px', borderRadius: 999, border: `2px solid ${GALA.gold}`, backgroundColor: 'rgba(212,175,55,0.10)' },
          txt('VOTE PELO LINK DA MENSAGEM', { fontSize: 26, fontWeight: 700, letterSpacing: 3, color: GALA.goldSoft }),
        ),
  );
}

export function votoCategoria(spec: VotoCategoriaSpec): ReactElement {
  const rows = spec.rows.slice(0, 8);
  const top = rows[0]?.votes ?? 0;
  const winners = top > 0 ? rows.filter((r) => r.votes === top) : [];
  const tie = winners.length > 1;
  const barMax = 470;
  const rowH = rows.length > 6 ? 78 : 92;
  const bar = (r: (typeof rows)[number]) => {
    const lead = top > 0 && r.votes === top;
    const len = top > 0 ? Math.max(6, Math.round((r.votes / top) * barMax)) : 6;
    return box(
      { alignItems: 'center', height: rowH, width: W - 144, gap: 22 },
      box(
        { flexDirection: 'column', width: 300, flexShrink: 0 },
        txt(fit(r.name, 22), { fontSize: 30, fontWeight: 700, color: GALA.cream, lineHeight: 1.1 }),
        txt(`${r.votes} voto${r.votes === 1 ? '' : 's'}`, { fontSize: 22, fontWeight: 500, color: GALA.muted }),
      ),
      box(
        { alignItems: 'center', gap: 14, flexGrow: 1 },
        // Barra: 4px arredondados na ponta, reta na base; o vencedor em dourado.
        box({ width: len, height: 36, backgroundColor: lead ? GALA.gold : GALA.barOther, borderRadius: '0 8px 8px 0' }),
        txt(`${r.pct.toLocaleString('pt-BR')}%`, { fontSize: 28, fontWeight: 700, color: GALA.cream }),
      ),
    );
  };
  return page(
    box(
      { width: W - 144, justifyContent: 'space-between', alignItems: 'center' },
      box({ height: 84, alignItems: 'center', flexShrink: 1 }, logoOrName(spec.logo, 240, 84)),
      box({ flexShrink: 0 }, kicker(`CATEGORIA ${spec.index} DE ${spec.total}`, 22)),
    ),
    ornament(W - 144),
    box({ marginTop: 4, justifyContent: 'center' }, title(spec.name, 76)),
    box(
      { flexDirection: 'column', alignItems: 'center', marginTop: 26, marginBottom: 24, padding: '22px 40px', borderRadius: 24, border: `2px solid ${GALA.gold}`, backgroundColor: 'rgba(212,175,55,0.08)', width: W - 144 },
      kicker(tie ? 'EMPATE! O PRÊMIO VAI PARA' : 'E O PRÊMIO VAI PARA', 22),
      txt(winners.length ? winners.map((w) => w.name).join(' e ') : 'Ninguém votou', {
        fontFamily: SERIF, fontWeight: 700, fontSize: winners.length > 1 ? 52 : 66, color: GALA.cream, marginTop: 8, textAlign: 'center', justifyContent: 'center',
      }),
    ),
    box({ flexDirection: 'column', gap: 6 }, ...rows.map(bar)),
    box({ flexGrow: 1 }),
    italic(`${spec.votes} voto${spec.votes === 1 ? '' : 's'} nesta categoria · ${spec.edition}`, 28),
  );
}

export function votoResumo(spec: VotoResumoSpec): ReactElement {
  const list = spec.winners;
  const two = list.length > 11;
  const half = two ? Math.ceil(list.length / 2) : list.length;
  const col = (items: typeof list) =>
    box(
      { flexDirection: 'column', gap: two ? 8 : 14, width: two ? (W - 168) / 2 : W - 144 },
      ...items.map((w) =>
        box(
          { flexDirection: 'column', padding: two ? '8px 16px' : '14px 22px', borderRadius: 14, backgroundColor: GALA.panel, border: `1px solid ${GALA.line}` },
          txt(fit(w.category, two ? 34 : 50), { fontSize: two ? 17 : 22, fontWeight: 700, letterSpacing: 1.5, color: GALA.gold }),
          box(
            { justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
            txt(fit(w.name, two ? 22 : 36), { fontFamily: SERIF, fontWeight: 700, fontSize: two ? 26 : 34, color: GALA.cream }),
            txt(w.tie ? 'empate' : `${w.pct.toLocaleString('pt-BR')}%`, { fontSize: two ? 20 : 24, fontWeight: 700, color: GALA.muted }),
          ),
        ),
      ),
    );
  return page(
    box({ height: two ? 96 : 130, alignItems: 'center', marginBottom: 14 }, logoOrName(spec.logo, 420, two ? 96 : 130)),
    kicker('OS VENCEDORES', 24),
    box({ marginTop: 14, justifyContent: 'center' }, title(spec.edition, two ? 60 : 70)),
    ornament(W - 144),
    box({ gap: 24, width: W - 144 }, col(list.slice(0, half)), ...(two ? [col(list.slice(half))] : [])),
    box({ flexGrow: 1 }),
    italic(`${spec.voters} pessoa${spec.voters === 1 ? '' : 's'} votaram`, 28),
  );
}
