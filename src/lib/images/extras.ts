import { createElement, type ReactElement } from 'react';
import type { ImageSpec } from '../game/types';
import { C, DISPLAY, H, W, box, brand, fit, pill, stage, txt, BODY } from './theme';

/** Imagens do relançamento (plano 65): Retrospectiva, Cinturão e o cartaz genérico. */

type Spec<K extends ImageSpec['kind']> = Extract<ImageSpec, { kind: K }>;
const upper = (s: string) => s.toLocaleUpperCase('pt-BR');
const GOLD = '#FFD54A';
const el = (tag: string, props: Record<string, unknown>, ...children: ReactElement[]) => createElement(tag, props, ...children);

/** Tamanho do Anton que cabe na largura (maiúscula ≈ 0,46 em). */
const display = (s: string, width: number, max: number, min = 34) => Math.max(min, Math.min(max, Math.floor(width / (Math.max(1, s.length) * 0.475))));

// ---------- Retrospectiva ----------

/** Arquibancada em faixas: dá o clima de pôster sem competir com o texto. */
function rays(color: string): ReactElement {
  const beams = Array.from({ length: 13 }, (_, i) => {
    const a = (Math.PI / 12) * i;
    const far = 1700;
    const w = 0.055;
    const p = (t: number) => `${540 + Math.cos(t) * far},${430 + Math.sin(t) * far}`;
    return el('polygon', { key: i, points: `540,430 ${p(a - w)} ${p(a + w)}`, fill: color, opacity: i % 2 ? 0.05 : 0.09 });
  });
  return el('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, style: { position: 'absolute', top: 0, left: 0 } }, ...beams);
}

export function retroImage(spec: Spec<'retro'>): ReactElement {
  const person = spec.scope === 'pessoa';
  const accent = person ? C.lime : GOLD;
  const title = upper(spec.title);
  const titleSize = display(title, 960, 128, 52);
  const row = (l: Spec<'retro'>['lines'][number], i: number) =>
    box(
      { alignItems: 'center', justifyContent: 'space-between', height: spec.lines.length > 5 ? 100 : 118, borderTop: i ? `2px solid ${C.panelLine}` : 'none', gap: 20 },
      box(
        { flexDirection: 'column', flexGrow: 1 },
        txt(l.label, { fontSize: 24, fontWeight: 700, color: C.muted }),
        txt(fit(l.value, 26), { fontFamily: DISPLAY, fontSize: 40, lineHeight: 1.1, color: C.white }),
      ),
      txt(l.note, { fontSize: 26, fontWeight: 700, color: accent, flexShrink: 0 }),
    );
  return box(
    { width: W, height: H, position: 'relative', flexDirection: 'column', fontFamily: BODY, color: C.white, backgroundColor: C.night, backgroundImage: `linear-gradient(180deg, ${person ? '#134A2B' : '#4A3A0C'} 0%, ${C.night} 58%)`, padding: 56 },
    rays(accent),
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(`RETROSPECTIVA ${spec.year}`, accent, C.ink, 26)),
    txt(person ? upper(fit(spec.name, 22)) : upper(fit(spec.group, 26)), { fontFamily: DISPLAY, fontSize: 46, color: C.white, marginTop: 34, lineHeight: 1.1 }),
    txt(title, { fontFamily: DISPLAY, fontSize: titleSize, color: accent, lineHeight: 1.08, marginTop: 4 }),
    txt(spec.why, { fontSize: 32, fontWeight: 500, color: C.white, marginTop: 6 }),
    box(
      { marginTop: 28, gap: 16 },
      ...spec.stats.map((s) =>
        box(
          { flexDirection: 'column', alignItems: 'center', width: 312, padding: '14px 0 16px', borderRadius: 22, backgroundColor: 'rgba(6,19,12,0.72)', border: `2px solid ${C.panelLine}` },
          txt(s.value, { fontFamily: DISPLAY, fontSize: 84, lineHeight: 1.05, color: C.white }),
          txt(s.label, { fontSize: 26, fontWeight: 700, color: C.muted }),
        ),
      ),
    ),
    box({ flexDirection: 'column', marginTop: 22, borderRadius: 22, padding: '6px 28px', backgroundColor: 'rgba(12,32,22,0.88)', border: `2px solid ${C.panelLine}` }, ...spec.lines.map(row)),
    box({ flexGrow: 1 }),
    txt(spec.footer, { fontSize: 24, fontWeight: 500, color: C.muted, justifyContent: 'center' }),
  );
}

// ---------- Cinturão ----------

/** O cinturão: tira de couro, placa central com a bola e duas placas laterais. */
function belt(width: number, alive: boolean): ReactElement {
  const gold = alive ? GOLD : '#5E6C62';
  const dark = alive ? '#B8860B' : '#3C4941';
  const light = alive ? '#FFF1B8' : '#8FA296';
  const leather = alive ? '#5B1A1A' : '#1C2A22';
  const plate = (cx: number, r: number, key: string) =>
    el(
      'g',
      { key },
      el('ellipse', { key: 'a', cx, cy: 210, rx: r, ry: r * 1.12, fill: dark }),
      el('ellipse', { key: 'b', cx, cy: 204, rx: r - 6, ry: r * 1.12 - 6, fill: gold }),
      el('ellipse', { key: 'c', cx, cy: 204, rx: r - 22, ry: r * 1.12 - 22, fill: 'none', stroke: dark, strokeWidth: 5 }),
    );
  const star = (cx: number, cy: number, r: number, key: string) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (Math.PI / 5) * i;
      const q = i % 2 ? r * 0.44 : r;
      return `${(cx + Math.cos(a) * q).toFixed(1)},${(cy + Math.sin(a) * q).toFixed(1)}`;
    }).join(' ');
    return el('polygon', { key, points: pts, fill: dark });
  };
  const stud = (x: number, i: number) =>
    el('g', { key: `s${i}` }, el('circle', { key: 1, cx: x, cy: 150, r: 9, fill: gold }), el('circle', { key: 2, cx: x, cy: 262, r: 9, fill: gold }));
  return el(
    'svg',
    { width, height: Math.round(width * 0.42), viewBox: '0 0 1000 420' },
    // Couro com as pontas subindo, como cinturão erguido.
    el('path', { key: 'l1', d: 'M20,96 Q250,150 500,150 Q750,150 980,96 L980,232 Q750,286 500,286 Q250,286 20,232 Z', fill: '#000', opacity: 0.35, transform: 'translate(0,14)' }),
    el('path', { key: 'l2', d: 'M20,96 Q250,130 500,130 Q750,130 980,96 L980,232 Q750,284 500,284 Q250,284 20,232 Z', fill: leather }),
    el('path', { key: 'l3', d: 'M20,112 Q250,146 500,146 Q750,146 980,112', fill: 'none', stroke: light, strokeWidth: 3, strokeDasharray: '14 10', opacity: 0.6 }),
    el('path', { key: 'l4', d: 'M20,218 Q250,268 500,268 Q750,268 980,218', fill: 'none', stroke: light, strokeWidth: 3, strokeDasharray: '14 10', opacity: 0.6 }),
    ...[90, 130, 870, 910].map(stud),
    plate(250, 78, 'p1'),
    plate(750, 78, 'p2'),
    star(250, 204, 38, 'e1'),
    star(750, 204, 38, 'e2'),
    // Placa central: escudo com a bola do bot.
    el('path', { key: 'c1', d: 'M500,18 L640,58 L662,206 Q640,344 500,404 Q360,344 338,206 L360,58 Z', fill: dark }),
    el('path', { key: 'c2', d: 'M500,30 L630,68 L650,206 Q630,334 500,390 Q370,334 350,206 L370,68 Z', fill: gold }),
    el('path', { key: 'c3', d: 'M500,30 L630,68 L640,140 Q560,96 372,190 L350,206 L370,68 Z', fill: light, opacity: 0.55 }),
    el('circle', { key: 'b1', cx: 500, cy: 206, r: 104, fill: C.ink }),
    el('circle', { key: 'b2', cx: 500, cy: 206, r: 94, fill: alive ? C.lime : '#7E9187' }),
    el('polygon', { key: 'b3', points: '500,166 538,194 524,240 476,240 462,194', fill: C.ink }),
    ...(
      [
        [500, 166, 500, 116],
        [538, 194, 586, 176],
        [524, 240, 554, 284],
        [476, 240, 446, 284],
        [462, 194, 414, 176],
      ] as const
    ).map(([x1, y1, x2, y2], i) => el('line', { key: `t${i}`, x1, y1, x2, y2, stroke: C.ink, strokeWidth: 11, strokeLinecap: 'round' })),
  );
}

export function beltImage(spec: Spec<'cinturao'>): ReactElement {
  const alive = spec.mode !== 'vago';
  const name = upper(fit(alive ? spec.holder : 'Sem dono', 20));
  const tag = { dono: 'O CINTURÃO', troca: 'TEMOS NOVO DONO', defesa: 'DEFESA FEITA', vago: 'O CINTURÃO' }[spec.mode];
  const stat = (value: string, label: string) =>
    box(
      { flexDirection: 'column', alignItems: 'center', width: 312 },
      txt(value, { fontFamily: DISPLAY, fontSize: 76, lineHeight: 1.05, color: GOLD }),
      txt(label, { fontSize: 26, fontWeight: 700, color: C.muted }),
    );
  return box(
    {
      width: W, height: H, flexDirection: 'column', alignItems: 'center', fontFamily: BODY, color: C.white, padding: 56, backgroundColor: '#120606',
      backgroundImage: alive ? 'radial-gradient(circle at 50% 30%, #7A1F1F 0%, #2A0C0C 46%, #0C0404 78%)' : 'radial-gradient(circle at 50% 30%, #1C3A29 0%, #0A1C12 50%, #06130C 80%)',
    },
    box({ width: '100%', justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(tag, GOLD, C.ink, 26)),
    box({ marginTop: 84 }, belt(960, alive)),
    ...(spec.headline ? [txt(spec.headline, { fontSize: 34, fontWeight: 700, color: C.white, marginTop: 18, textAlign: 'center' })] : []),
    txt(name, { fontFamily: DISPLAY, fontSize: display(name, 960, 132, 60), lineHeight: 1.1, color: C.white, marginTop: spec.headline ? 4 : 22 }),
    ...(alive
      ? [
          box(
            { marginTop: 34, width: '100%', justifyContent: 'space-between' },
            stat(String(spec.days), spec.days === 1 ? 'dia com ele' : 'dias com ele'),
            stat(String(spec.defenses), spec.defenses === 1 ? 'defesa' : 'defesas'),
            stat(spec.record ? String(spec.record.days) : '—', spec.record ? `recorde: ${fit(spec.record.name, 12)}` : 'sem recorde ainda'),
          ),
        ]
      : []),
    box({ flexGrow: 1 }),
    box(
      { width: '100%', flexDirection: 'column', gap: 6, borderRadius: 22, padding: '18px 28px', backgroundColor: 'rgba(0,0,0,0.42)', border: '2px solid rgba(255,213,74,0.35)' },
      ...spec.lines.slice(0, 5).map((l) => txt(fit(l, 62), { fontSize: 30, fontWeight: 500, lineHeight: 1.3 })),
    ),
  );
}

// ---------- Cartaz ----------

const ACCENT = { lime: C.lime, blue: C.host, orange: C.guest, gold: GOLD };

export function posterImage(spec: Spec<'cartaz'>): ReactElement {
  const accent = ACCENT[spec.accent ?? 'lime'];
  const title = upper(spec.title);
  const rows = spec.rows.slice(0, 14);
  const two = rows.length > 8;
  const perCol = two ? Math.ceil(rows.length / 2) : rows.length;
  const room = 820 - (spec.subtitle ? 40 : 0);
  const height = Math.min(two ? 116 : 150, Math.floor((room - (perCol - 1) * 12) / Math.max(1, perCol)));
  const width = two ? 476 : 968;
  const headSize = Math.min(two ? 36 : 46, Math.floor(height * 0.42));
  const row = (r: (typeof rows)[number]) => {
    const chars = Math.floor((width - (r.mark ? 100 : 30) - (r.value ? Math.max(90, r.value.length * headSize * 0.5) : 20)) / (headSize * 0.47));
    return box(
      {
        width, height, alignItems: 'center', gap: 18, borderRadius: 18, padding: '0 22px 0 14px',
        backgroundColor: r.highlight ? accent : C.panel, border: `2px solid ${r.highlight ? accent : C.panelLine}`, color: r.highlight ? C.ink : C.white,
      },
      ...(r.mark
        ? [txt(r.mark, { width: Math.min(76, height - 22), height: Math.min(76, height - 22), flexShrink: 0, borderRadius: 14, alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: Math.min(40, headSize), backgroundColor: r.highlight ? C.ink : 'rgba(255,255,255,0.08)', color: accent })]
        : [box({ width: 6 })]),
      box(
        { flexDirection: 'column', flexGrow: 1, justifyContent: 'center' },
        txt(fit(r.head, Math.max(8, chars)), { fontFamily: DISPLAY, fontSize: headSize, lineHeight: 1.12 }),
        ...(r.note && height >= 84 ? [txt(fit(r.note, Math.floor(((width - 130 - (r.value ? 120 : 0)) / (two ? 20 : 25)) * 2.1)), { fontSize: two ? 20 : 25, fontWeight: 500, color: r.highlight ? C.ink : C.muted })] : []),
      ),
      ...(r.value ? [txt(r.value, { fontFamily: DISPLAY, fontSize: headSize, flexShrink: 0, color: r.highlight ? C.ink : accent })] : []),
    );
  };
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(upper(spec.tag), accent, C.ink, 26)),
    txt(title, { fontFamily: DISPLAY, fontSize: display(title, 960, 112, 50), lineHeight: 1.1, marginTop: 26, color: C.white }),
    ...(spec.subtitle ? [txt(fit(spec.subtitle, 78), { fontSize: 30, fontWeight: 500, color: C.muted, marginTop: 2 })] : []),
    box({ flexWrap: 'wrap', gap: 12, marginTop: 24, alignContent: 'flex-start' }, ...rows.map(row)),
    box({ flexGrow: 1 }),
    ...(spec.footer ? [box({ justifyContent: 'center', borderRadius: 18, padding: '14px 20px', border: `2px solid ${accent}` }, txt(spec.footer, { fontSize: 30, fontWeight: 700, color: accent, textAlign: 'center' }))] : []),
  );
}
