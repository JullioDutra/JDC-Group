import type { ReactElement } from 'react';
import type { PiorPick, PiorTimeParty } from '../game/types';
import { getPiorClub } from '../party/content/piortime';
import { PIOR_SLOTS } from '../party/piortime';
import { BODY, C, DISPLAY, box, brand, fit, pill, stage, txt } from './theme';

/**
 * Pior Time do Século (plano 55): a votação de cada posição (4 fichas e o
 * time até ali) e o time final num campo 4-3-3, como no fim do vídeo.
 */

const upper = (s: string) => s.toLocaleUpperCase('pt-BR');

/** Texto legível sobre a cor do clube (preto no claro, branco no escuro). */
function onColor(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? C.ink : '#FFFFFF';
}

/** Faixa com as duas cores do clube. */
function clubStripe(colors: [string, string], height = 12): ReactElement {
  return box(
    { height, borderRadius: height / 2, marginTop: 14, marginBottom: 22, border: '2px solid rgba(255,255,255,0.25)' },
    box({ flexGrow: 1, backgroundColor: colors[0], borderRadius: `${height / 2}px 0 0 ${height / 2}px` }),
    box({ flexGrow: 1, backgroundColor: colors[1], borderRadius: `0 ${height / 2}px ${height / 2}px 0` }),
  );
}

function header(state: PiorTimeParty, right: string): ReactElement[] {
  const club = getPiorClub(state.clubId)!;
  return [
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(right, club.colors[0], onColor(club.colors[0]), 24)),
    box(
      { flexDirection: 'column', marginTop: 18 },
      txt(`O PIOR ${upper(club.name)}`, { fontFamily: DISPLAY, fontSize: club.name.length > 12 ? 78 : club.name.length > 9 ? 90 : 100, lineHeight: 1.02, color: C.white }),
      txt('DO SÉCULO XXI', { fontFamily: DISPLAY, fontSize: 52, lineHeight: 1.1, color: C.lime, letterSpacing: 1 }),
    ),
    clubStripe(club.colors),
  ];
}

const nameOf = (state: PiorTimeParty, p: PiorPick | undefined) => (p ? (p.cand >= 0 ? state.pool[p.cand].name : 'VAGA') : '');

// ---------- Votação de uma posição ----------

export function piorRound(state: PiorTimeParty): ReactElement {
  const slot = PIOR_SLOTS[Math.max(0, Math.min(state.round, PIOR_SLOTS.length - 1))];
  const club = getPiorClub(state.clubId)!;
  const n = state.offer.length;
  const cardH = n >= 5 ? 118 : n === 4 ? 150 : n === 3 ? 196 : 260;
  const ball = n >= 5 ? 92 : 116;
  const picked = state.picks.filter((p) => p.cand >= 0);
  return stage(
    ...header(state, `POSIÇÃO ${state.round + 1} DE ${PIOR_SLOTS.length}`),
    box(
      { alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 },
      txt(upper(slot.label), { fontFamily: DISPLAY, fontSize: 58, color: C.white, letterSpacing: 1 }),
      txt('QUEM É O PIOR?', { fontFamily: DISPLAY, fontSize: 40, color: C.muted, letterSpacing: 1 }),
    ),
    box(
      { flexDirection: 'column', gap: n >= 5 ? 12 : 16 },
      ...state.offer.map((cand, k) => {
        const c = state.pool[cand];
        const tags = [
          ...(state.improvised.includes(cand) ? [pill('IMPROVISADO', '#FF8A3D', C.ink, 20)] : []),
          ...(state.back.includes(cand) ? [pill('DE VOLTA', C.host, C.ink, 20)] : []),
        ];
        const sub = [c.years, c.note].filter(Boolean).join(' · ');
        return box(
          {
            height: cardH, alignItems: 'center', gap: 28, padding: '0 30px', borderRadius: 26,
            backgroundColor: C.panel, border: `3px solid ${C.panelLine}`,
          },
          box(
            { width: ball, height: ball, borderRadius: ball / 2, backgroundColor: club.colors[0], border: `5px solid ${club.colors[1]}`, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
            txt(k + 1, { fontFamily: DISPLAY, fontSize: n >= 5 ? 56 : 70, color: onColor(club.colors[0]) }),
          ),
          box(
            { flexDirection: 'column', flexGrow: 1, gap: 6 },
            box(
              { alignItems: 'center', gap: 14 },
              txt(fit(upper(c.name), 20), { fontFamily: DISPLAY, fontSize: (c.name.length > 15 ? 48 : 60) - (n >= 5 ? 6 : 0), color: C.white, lineHeight: 1.05 }),
              ...tags,
            ),
            ...(sub ? [txt(fit(sub, 62), { fontFamily: BODY, fontSize: 28, fontWeight: 500, color: C.muted, lineHeight: 1.25 })] : []),
          ),
        );
      }),
    ),
    box(
      { flexDirection: 'column', marginTop: 'auto', gap: 12 },
      picked.length
        ? box(
            { flexWrap: 'wrap', gap: 10 },
            txt('JÁ NO TIME:', { fontFamily: DISPLAY, fontSize: 26, color: C.lime, marginRight: 4, alignItems: 'center' }),
            ...picked.slice(-8).map((p) =>
              txt(`${PIOR_SLOTS.find((s) => s.id === p.slot)?.short ?? ''} ${fit(nameOf(state, p), 16)}`, {
                fontFamily: BODY, fontSize: 24, fontWeight: 700, color: C.white, backgroundColor: 'rgba(255,255,255,0.08)', padding: '4px 12px', borderRadius: 10,
              }),
            ),
          )
        : txt('O time começa a sair agora. Cada voto conta.', { fontFamily: BODY, fontSize: 26, fontWeight: 500, color: C.muted }),
      box(
        { justifyContent: 'space-between', alignItems: 'center' },
        txt(`Vote ${state.offer.map((_, k) => k + 1).join(', ').replace(/, (\d)$/, ' ou $1')}`, { fontFamily: BODY, fontSize: 32, fontWeight: 700, color: C.lime }),
        txt(state.fans.length ? 'Torcedor convocado vale 2' : 'Vale o último voto', { fontFamily: BODY, fontSize: 26, fontWeight: 500, color: C.muted }),
      ),
    ),
  );
}

// ---------- Time final (4-3-3) ----------

export function piorFinal(state: PiorTimeParty): ReactElement {
  const club = getPiorClub(state.clubId)!;
  const pick = (id: string) => state.picks.find((p) => p.slot === id);
  // Ataque em cima, goleiro embaixo, como na TV.
  const rows: string[][] = [['ATA1', 'ATA2', 'ATA3'], ['MEI1', 'VOL', 'MEI2'], ['LE', 'ZAG1', 'ZAG2', 'LD'], ['GOL']];
  const pitchH = 820;
  const rowH = Math.floor(pitchH / rows.length);
  const stripes = Array.from({ length: 8 }, (_, i) => {
    const color = i % 2 ? C.grassB : C.grassA;
    return `${color} ${i * 12.5}%, ${color} ${(i + 1) * 12.5}%`;
  }).join(', ');
  const full = state.picks.length >= PIOR_SLOTS.length;
  return stage(
    ...header(state, full ? 'ESCALAÇÃO FINAL' : `${state.picks.length} DE ${PIOR_SLOTS.length} POSIÇÕES`),
    box(
      {
        flexDirection: 'column', height: pitchH, borderRadius: 26, border: `4px solid ${C.line}`,
        backgroundImage: `linear-gradient(180deg, ${stripes})`,
      },
      ...rows.map((ids) =>
        box(
          { height: rowH, alignItems: 'center', justifyContent: 'space-around', padding: '0 8px' },
          ...ids.map((id) => {
            const p = pick(id);
            const slot = PIOR_SLOTS.find((s) => s.id === id)!;
            const name = nameOf(state, p);
            return box(
              { flexDirection: 'column', alignItems: 'center', gap: 4, width: ids.length === 4 ? 240 : 320 },
              txt(slot.short, {
                fontFamily: DISPLAY, fontSize: 22, letterSpacing: 1, color: onColor(club.colors[0]),
                backgroundColor: club.colors[0], border: `2px solid ${club.colors[1]}`, padding: '0 10px', borderRadius: 8,
              }),
              txt(name ? fit(name, ids.length === 4 ? 16 : 19) : '?', {
                fontFamily: DISPLAY, fontSize: ids.length === 4 ? (name.length > 13 ? 26 : 30) : name.length > 16 ? 30 : 36, color: name ? C.white : 'rgba(255,255,255,0.45)', letterSpacing: 0.5,
                backgroundColor: 'rgba(6,19,12,0.84)', padding: '6px 14px', borderRadius: 12,
              }),
              // Sempre a mesma altura (com ou sem a marca), para a linha não desalinhar.
              txt(p?.improvised ? 'improvisado' : ' ', { fontFamily: BODY, fontSize: 18, fontWeight: 700, color: '#FFB27A', height: 22 }),
            );
          }),
        ),
      ),
    ),
    box(
      { justifyContent: 'space-between', alignItems: 'center', marginTop: 22 },
      txt('Faltou quem? Mande FALTOU + nome', { fontFamily: BODY, fontSize: 30, fontWeight: 700, color: C.lime }),
      txt(state.fanNames.length ? `Convocados: ${fit(state.fanNames.map((n) => (n.startsWith('@') ? n : n.split(' ')[0])).join(', '), 30)}` : `Dia ${state.day.slice(8, 10)}/${state.day.slice(5, 7)}`, {
        fontFamily: BODY, fontSize: 24, fontWeight: 500, color: C.muted,
      }),
    ),
  );
}
