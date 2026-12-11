import type { ReactElement } from 'react';
import type { ImageSpec, RaraParty } from '../game/types';
import { criterionLabel, parseCriterion } from '../party/gridCriteria';
import { glyphSafe, safeFirstName, safeName } from './glyphs';
import { C, DISPLAY, box, brand, fit, pill, stage, txt } from './theme';

/**
 * Bingo de Craques e Grade Rara (plano 56): a cartela 4x4, a pedra cantada,
 * a grade do grupo com a casa da rodada e a revelação das respostas.
 */

const upper = (s: string) => glyphSafe(s).toLocaleUpperCase('pt-BR');
const BALL_GOLD = '#FACC15';
const PINK = '#F472B6';

type Spec<K extends ImageSpec['kind']> = Extract<ImageSpec, { kind: K }>;

// ---------- Bingo ----------

export function bingoCard(spec: Spec<'bingoCard'>): ReactElement {
  const size = 222;
  const cell = (i: number) => {
    const c = spec.cells[i];
    const marked = Boolean(c?.mark);
    return box(
      {
        width: size, height: size, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 20, padding: 10,
        backgroundColor: marked ? C.lime : 'rgba(255,255,255,0.05)', border: `3px solid ${marked ? C.lime : C.panelLine}`,
      },
      txt(c?.sub.split(' · ')[0] ?? '', { fontFamily: DISPLAY, fontSize: 26, color: marked ? C.ink : 'rgba(255,255,255,0.35)' }),
      txt(upper(fit(c?.name ?? '', 30)), {
        fontFamily: DISPLAY, fontSize: (c?.name.length ?? 0) > 18 ? 25 : (c?.name.length ?? 0) > 14 ? 28 : 34, lineHeight: 1.05, textAlign: 'center', justifyContent: 'center',
        color: marked ? C.ink : C.white, marginTop: 4,
      }),
      txt(marked ? safeName(c!.mark!, 18) : (c?.sub.split(' · ')[1] ?? ''), {
        fontSize: 20, fontWeight: 700, marginTop: 6, color: marked ? C.ink : C.muted, textAlign: 'center', justifyContent: 'center',
      }),
    );
  };
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.7), pill(spec.win ? 'BINGO!' : 'BINGO DE CRAQUES', spec.win ? BALL_GOLD : C.panel, spec.win ? C.ink : C.lime, 24)),
    txt(upper(spec.title), { fontFamily: DISPLAY, fontSize: 64, color: spec.win ? BALL_GOLD : C.white, marginTop: 14, lineHeight: 1.05 }),
    txt(glyphSafe(spec.subtitle), { fontSize: 28, fontWeight: 700, color: C.muted, marginBottom: 18 }),
    box(
      { flexDirection: 'column', gap: 12, alignItems: 'center' },
      ...[0, 1, 2, 3].map((r) => box({ gap: 12 }, ...[0, 1, 2, 3].map((c) => cell(r * 4 + c)))),
    ),
    txt(glyphSafe(spec.footer), { fontSize: 28, fontWeight: 700, color: spec.win ? BALL_GOLD : C.lime, marginTop: 22, justifyContent: 'center' }),
  );
}

export function bingoBall(spec: Spec<'bingoBall'>): ReactElement {
  const name = upper(spec.name);
  const nameSize = name.length > 22 ? 64 : name.length > 16 ? 78 : name.length > 11 ? 96 : 116;
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(`PEDRA ${spec.number}/${spec.total}`, C.panel, C.lime, 26)),
    box(
      { flexDirection: 'column', alignItems: 'center', marginTop: 40 },
      box(
        {
          width: 300, height: 300, borderRadius: 999, alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
          backgroundColor: BALL_GOLD, border: '10px solid #FFF3B0', boxShadow: '0 0 80px rgba(250,204,21,0.45)',
        },
        box(
          { width: 210, height: 210, borderRadius: 999, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' },
          txt('PEDRA', { fontFamily: DISPLAY, fontSize: 34, color: C.ink, letterSpacing: 3 }),
          txt(spec.number, { fontFamily: DISPLAY, fontSize: 110, color: C.ink, lineHeight: 1 }),
        ),
      ),
      txt(fit(name, 30), { fontFamily: DISPLAY, fontSize: nameSize, color: C.white, marginTop: 36, textAlign: 'center', justifyContent: 'center', lineHeight: 1.05 }),
      txt(glyphSafe(spec.footer), { fontSize: 32, fontWeight: 700, color: C.lime, marginTop: 14 }),
    ),
    box({ flexGrow: 1 }),
    spec.recent?.length
      ? box(
          { flexDirection: 'column', alignItems: 'center', marginBottom: 22 },
          txt('JÁ SAÍRAM', { fontFamily: DISPLAY, fontSize: 26, color: C.muted, letterSpacing: 2, marginBottom: 10 }),
          box(
            { flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
            ...spec.recent.map((n, i) =>
              txt(safeName(n, 22), {
                fontSize: 24, fontWeight: 700, padding: '6px 14px', borderRadius: 999,
                backgroundColor: i === 0 ? 'rgba(250,204,21,0.18)' : 'rgba(255,255,255,0.06)', color: i === 0 ? BALL_GOLD : 'rgba(255,255,255,0.75)',
              }),
            ),
          ),
        )
      : null,
    spec.leaders.length
      ? box(
          { flexDirection: 'column', backgroundColor: C.panel, borderRadius: 24, padding: '18px 26px', border: `2px solid ${C.panelLine}` },
          txt('CARTELAS', { fontFamily: DISPLAY, fontSize: 28, color: C.muted, letterSpacing: 2, marginBottom: 6 }),
          box(
            { flexWrap: 'wrap', gap: 14 },
            ...spec.leaders.map((l) =>
              box(
                {
                  alignItems: 'center', gap: 10, padding: '8px 16px', borderRadius: 999,
                  backgroundColor: l.near ? PINK : 'rgba(255,255,255,0.06)', color: l.near ? C.ink : C.white,
                },
                txt(safeFirstName(l.name, 12), { fontSize: 28, fontWeight: 700 }),
                txt(`${l.marks}/16${l.near ? ' · POR UMA!' : ''}`, { fontSize: 24, fontWeight: 700 }),
              ),
            ),
          ),
        )
      : null,
  );
}

// ---------- Grade Rara ----------

export function raraBoard(state: RaraParty, final: boolean): ReactElement {
  const active = final ? -1 : state.order[state.round] ?? -1;
  const played = new Set(state.order.slice(0, final ? state.order.length : state.round));
  const cellSize = 236;
  const head = 220;
  const rowLabel = (raw: string) => criterionLabel(parseCriterion(raw, 'club'));
  const colLabel = (raw: string) => criterionLabel(parseCriterion(raw, 'nation'));
  const header = (name: string, sub: string) =>
    box(
      { width: cellSize, height: 110, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: C.panel, padding: 6 },
      txt(upper(fit(name, 20)), { fontFamily: DISPLAY, fontSize: name.length > 13 ? 24 : 30, textAlign: 'center', justifyContent: 'center', lineHeight: 1.05 }),
      txt(sub, { fontSize: 18, fontWeight: 700, color: C.muted, marginTop: 4 }),
    );
  const rowHead = (name: string, sub: string) =>
    box(
      { width: head, height: cellSize, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: C.panel, padding: 8 },
      txt(upper(fit(name, 20)), { fontFamily: DISPLAY, fontSize: name.length > 12 ? 26 : 32, textAlign: 'center', justifyContent: 'center', lineHeight: 1.05 }),
      txt(sub, { fontSize: 18, fontWeight: 700, color: C.muted, marginTop: 4 }),
    );
  const cell = (i: number) => {
    const owner = state.owners[i];
    const isActive = i === active;
    const wasPlayed = played.has(i);
    const coord = `${['A', 'B', 'C'][Math.floor(i / 3)]}${(i % 3) + 1}`;
    const bg = isActive ? C.lime : owner ? 'rgba(244,114,182,0.9)' : wasPlayed ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)';
    return box(
      {
        width: cellSize, height: cellSize, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRadius: 18, padding: 10,
        backgroundColor: bg, border: `3px solid ${isActive ? C.lime : owner ? PINK : C.panelLine}`,
      },
      isActive
        ? box({ flexDirection: 'column', alignItems: 'center' }, txt(coord, { fontFamily: DISPLAY, fontSize: 44, color: C.ink }), txt('?', { fontFamily: DISPLAY, fontSize: 90, color: C.ink, lineHeight: 1 }))
        : owner
          ? box(
              { flexDirection: 'column', alignItems: 'center' },
              txt(upper(fit(owner.name, 26)), { fontFamily: DISPLAY, fontSize: owner.name.length > 14 ? 25 : 30, color: C.ink, textAlign: 'center', justifyContent: 'center', lineHeight: 1.08 }),
              txt(safeName(owner.who, 18), { fontSize: 22, fontWeight: 700, color: C.ink, marginTop: 6 }),
            )
          : txt(wasPlayed ? 'NINGUÉM' : coord, { fontFamily: DISPLAY, fontSize: wasPlayed ? 30 : 52, color: 'rgba(255,255,255,0.25)' }),
    );
  };
  const ranked = [...state.players].sort((a, b) => b.score - a.score).slice(0, 5);
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.72), pill(final ? 'A GRADE DO GRUPO' : `GRADE RARA · ${state.round + 1}/${state.totalRounds}`, final ? PINK : C.panel, final ? C.ink : C.lime, 24)),
    box(
      { gap: 16, marginTop: 14, marginBottom: 14, flexWrap: 'wrap', justifyContent: 'center' },
      ...ranked.map((p) => txt(`${safeFirstName(p.name, 12)} ${p.score}`, { fontSize: 26, fontWeight: 700, color: p.score ? C.white : C.muted })),
    ),
    box(
      { flexDirection: 'column', gap: 12, alignItems: 'center' },
      box({ gap: 12 }, box({ width: head, height: 110 }), ...state.cols.map((raw, i) => header(colLabel(raw).name, `${i + 1} · ${colLabel(raw).sub}`))),
      ...[0, 1, 2].map((r) => box({ gap: 12 }, rowHead(rowLabel(state.rows[r]).name, `${['A', 'B', 'C'][r]} · ${rowLabel(state.rows[r]).sub}`), ...[0, 1, 2].map((c) => cell(r * 3 + c)))),
    ),
    txt(final ? 'Em rosa: o dono da casa (a resposta mais rara)' : 'Mande o nome no PRIVADO do bot · quanto mais raro, mais pontos', {
      fontSize: 28, fontWeight: 700, color: final ? PINK : C.lime, marginTop: 20, justifyContent: 'center', textAlign: 'center',
    }),
  );
}

export function raraReveal(spec: Spec<'raraReveal'>): ReactElement {
  const rows = spec.groups.slice(0, 9);
  const more = spec.groups.length - rows.length;
  const row = (g: Spec<'raraReveal'>['groups'][number]) => {
    const unique = g.ok && g.count === 1;
    const herd = g.ok && g.count >= 3;
    const tag = glyphSafe(g.tag).trim();
    return box(
      {
        alignItems: 'center', gap: 18, padding: '14px 22px', borderRadius: 18,
        backgroundColor: !g.ok ? 'rgba(248,113,113,0.12)' : unique ? 'rgba(244,114,182,0.92)' : 'rgba(255,255,255,0.06)',
        border: `2px solid ${!g.ok ? 'rgba(248,113,113,0.5)' : unique ? PINK : C.panelLine}`,
      },
      box(
        { width: 92, height: 72, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: unique ? C.ink : herd ? '#E5E7EB' : C.panel },
        txt(`${g.count}x`, { fontFamily: DISPLAY, fontSize: 40, color: unique ? PINK : herd ? C.ink : C.white }),
      ),
      box(
        { flexDirection: 'column', flexGrow: 1, flexShrink: 1 },
        txt(upper(fit(g.name, 26)), { fontFamily: DISPLAY, fontSize: 36, color: unique ? C.ink : g.ok ? C.white : '#FCA5A5', lineHeight: 1.05 }),
        txt(fit(`${g.who.map((w) => safeFirstName(w, 12)).join(', ')}${tag ? ` · ${tag}` : ''}`, 60), { fontSize: 22, fontWeight: 700, color: unique ? C.ink : C.muted, marginTop: 4 }),
      ),
      g.ok ? txt(`+${g.pts}`, { fontFamily: DISPLAY, fontSize: 44, color: unique ? C.ink : C.lime }) : null,
    );
  };
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.72), pill(`GRADE RARA · ${spec.round}/${spec.total}`, C.panel, C.lime, 24)),
    txt(upper(fit(spec.cell, 46)), { fontFamily: DISPLAY, fontSize: spec.cell.length > 34 ? 44 : 54, lineHeight: 1.08, marginTop: 18, marginBottom: 18 }),
    rows.length
      ? box({ flexDirection: 'column', gap: 10 }, ...rows.map(row))
      : txt('Ninguém respondeu.', { fontSize: 34, fontWeight: 700, color: C.muted }),
    more > 0 ? txt(`+${more} respostas`, { fontSize: 24, fontWeight: 700, color: C.muted, marginTop: 8 }) : null,
    box({ flexGrow: 1 }),
    spec.missed
      ? box(
          { flexDirection: 'column', backgroundColor: C.panel, borderRadius: 22, padding: '16px 24px', border: `2px solid ${C.panelLine}` },
          txt('NINGUÉM LEMBROU DE', { fontFamily: DISPLAY, fontSize: 26, color: C.muted, letterSpacing: 2 }),
          txt(upper(fit(spec.missed, 30)), { fontFamily: DISPLAY, fontSize: 44, color: C.lime }),
        )
      : null,
  );
}

