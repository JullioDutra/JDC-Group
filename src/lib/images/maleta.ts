import { createElement, type ReactElement } from 'react';
import { firstName } from '../game/text';
import { POSITION_LABEL, SLOTS, type MaletaParty } from '../game/types';
import { getMaletaTheme, maletaMix } from '../party/content/maletas';
import { lendasOf, maletaRanking } from '../party/maleta';
import { PLAYER_COLORS } from './party';
import { BODY, C, DISPLAY, box, brand, fit, pill, stage, txt } from './theme';

/** Imagens do Jogo da Maleta: o quadro das maletas e os times. */

const upper = (s: string) => s.toLocaleUpperCase('pt-BR');
const INNER = 968;
export const TIER_COLOR: Record<1 | 2 | 3, string> = { 3: '#FACC15', 2: '#34D399', 1: '#93C5FD' };
const LEATHER = '#8B5A2B';
const GOLD = '#D4A24C';

function star(size: number, color: string): ReactElement {
  return createElement(
    'svg',
    { width: size, height: size, viewBox: '0 0 24 24' },
    createElement('polygon', { points: '12,2 15,9 22,9.5 17,14.5 18.5,22 12,18 5.5,22 7,14.5 2,9.5 9,9', fill: color }),
  );
}


/** Maleta fechada: alça, corpo de couro e o número. */
function closedCase(n: number, w: number, h: number, highlight = false): ReactElement {
  const handle = box({ width: w * 0.34, height: 16, border: `5px solid ${GOLD}`, borderBottom: 'none', borderRadius: '10px 10px 0 0' });
  return box(
    { flexDirection: 'column', alignItems: 'center', width: w, height: h },
    handle,
    box(
      {
        width: w, height: h - 16, borderRadius: 16, backgroundColor: LEATHER, border: `4px solid ${highlight ? C.lime : GOLD}`,
        alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
      },
      box({ width: w - 30, height: 4, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 2, marginBottom: 6 }),
      txt(String(n), { fontFamily: DISPLAY, fontSize: Math.min(72, h * 0.5), color: '#FFF3D6', lineHeight: 1 }),
    ),
  );
}

/**
 * Maleta aberta durante a rodada: só o nome, sem a cor da faixa nem estrelas
 * (quem decide se troca é o conhecimento de cada um; a faixa sai no fim).
 */
function openCase(state: MaletaParty, i: number, w: number, h: number): ReactElement {
  const c = state.cases[i];
  const kept = c.status === 'kept';
  const opened = state.opened === i;
  const discarded = c.status === 'discarded';
  const ink = discarded ? C.muted : C.white;
  return box(
    {
      flexDirection: 'column', justifyContent: 'space-between', width: w, height: h, borderRadius: 16, padding: '10px 12px',
      backgroundColor: discarded ? 'rgba(255,255,255,0.03)' : opened ? 'rgba(200,255,62,0.12)' : 'rgba(255,255,255,0.10)',
      border: `4px solid ${opened ? C.lime : discarded ? C.panelLine : 'rgba(255,255,255,0.28)'}`,
    },
    txt(String(i + 1), { fontFamily: DISPLAY, fontSize: 24, color: ink }),
    txt(fit(c.name, 18), { fontFamily: DISPLAY, fontSize: 24, lineHeight: 1.05, color: ink }),
    txt(
      c.status === 'discarded' ? 'RECUSADA' : kept ? upper(fit(firstName(state.players.find((p) => p.jid === c.owner)?.name ?? ''), 12)) : 'ABERTA',
      { fontSize: 15, fontWeight: 700, letterSpacing: 1.5, color: discarded ? C.muted : opened ? C.lime : C.muted },
    ),
  );
}

export function maletaBoard(spec: { state: MaletaParty; focus?: number }): ReactElement {
  const { state, focus } = spec;
  const round = Math.max(0, state.round);
  const theme = getMaletaTheme(state.themes[round]);
  const mix = maletaMix(state.cases.length);
  const cols = 4;
  const rows = Math.ceil(state.cases.length / cols);
  const gap = 14;
  const w = Math.floor((INNER - gap * (cols - 1)) / cols);
  const focusCase = focus !== undefined ? state.cases[focus] : undefined;
  const gridH = focusCase ? 600 : 860;
  const h = Math.min(focusCase ? 220 : 260, Math.floor((gridH - gap * (rows - 1)) / rows));
  const turnJid = state.order[state.turn];

  // Destaque da maleta aberta: o nome grande e a situação, sem a faixa.
  const ownerName = focusCase?.owner ? firstName(state.players.find((p) => p.jid === focusCase.owner)?.name ?? '') : '';
  const status = !focusCase ? '' : focusCase.status === 'kept' ? `FICOU COM ${upper(fit(ownerName, 14))}` : 'OK OU TROCAR?';
  const hero = focusCase
    ? box(
        {
          alignItems: 'center', gap: 28, padding: '20px 28px', borderRadius: 22, marginBottom: 16,
          backgroundColor: 'rgba(255,255,255,0.04)', border: `4px solid ${C.lime}`,
        },
        box(
          { width: 150, height: 150, borderRadius: 75, backgroundColor: C.lime, alignItems: 'center', justifyContent: 'center', flexShrink: 0, flexDirection: 'column' },
          txt('MALETA', { fontSize: 16, fontWeight: 700, letterSpacing: 2, color: C.ink }),
          txt(String(focus! + 1), { fontFamily: DISPLAY, fontSize: 64, color: C.ink, lineHeight: 1 }),
        ),
        box(
          { flexDirection: 'column', gap: 8, flexGrow: 1, width: 600 },
          txt(upper(fit(focusCase.name, 22)), { fontFamily: DISPLAY, fontSize: 58, lineHeight: 1 }),
          txt(status, { fontSize: 26, fontWeight: 700, letterSpacing: 2, color: C.lime }),
        ),
      )
    : null;

  return stage(
    box(
      { justifyContent: 'space-between', alignItems: 'center' },
      brand(0.7),
      pill(`RODADA ${round + 1} DE ${state.totalRounds} · ${upper(POSITION_LABEL[SLOTS[round]])}`, C.panel, C.lime, 22),
    ),
    txt(upper(theme?.title ?? 'Jogo da Maleta'), { fontFamily: DISPLAY, fontSize: (theme?.title.length ?? 0) > 28 ? 44 : 56, lineHeight: 1.05, marginTop: 16 }),
    ...(theme?.hint ? [txt(fit(theme.hint, 60), { fontSize: 24, color: C.lime, fontWeight: 700, marginTop: 2 })] : []),
    txt(`${state.cases.length} maletas · ${mix.lendas} lenda${mix.lendas > 1 ? 's' : ''} · ${mix.bons} bo${mix.bons === 1 ? 'm' : 'ns'} · ${mix.frias} fria${mix.frias > 1 ? 's' : ''}`, {
      fontSize: 26, color: C.muted, fontWeight: 500, marginBottom: 16,
    }),
    ...(hero ? [hero] : []),
    box(
      { flexWrap: 'wrap', gap, alignContent: 'flex-start', flexGrow: 1 },
      ...state.cases.map((c, i) => (c.status === 'closed' && state.opened !== i ? closedCase(i + 1, w, h) : openCase(state, i, w, h))),
    ),
    box(
      { gap: 10, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' },
      txt('ORDEM', { fontSize: 18, fontWeight: 700, letterSpacing: 3, color: C.muted }),
      ...state.order.map((jid, k) =>
        txt(upper(fit(firstName(state.players.find((p) => p.jid === jid)?.name ?? ''), 10)), {
          fontFamily: DISPLAY, fontSize: 22, padding: '2px 12px', borderRadius: 8,
          color: jid === turnJid ? C.ink : k < state.turn ? C.muted : C.white,
          backgroundColor: jid === turnJid ? C.lime : 'rgba(255,255,255,0.06)',
        }),
      ),
    ),
  );
}

export function maletaTeams(spec: { state: MaletaParty; final: boolean }): ReactElement {
  const { state, final } = spec;
  const players = final ? maletaRanking(state) : state.players;
  const top = final ? players[0] : undefined;
  const winner = top && top.score > 0 && players.filter((p) => p.score === top.score && lendasOf(state, p.jid) === lendasOf(state, top.jid)).length === 1 ? top : undefined;
  const rowH = Math.max(120, Math.min(170, Math.floor(1000 / Math.max(1, players.length)) - 12));
  const chipW = Math.floor((INNER - 40 - 5 * 8) / 6);
  const colorOf = (jid: string) => PLAYER_COLORS[Math.max(0, state.players.findIndex((p) => p.jid === jid)) % PLAYER_COLORS.length];

  const row = (p: MaletaParty['players'][number], i: number) => {
    const team = state.teams[p.jid] ?? [];
    const isWinner = winner?.jid === p.jid;
    return box(
      {
        flexDirection: 'column', gap: 10, padding: '12px 18px', borderRadius: 18, height: rowH, flexShrink: 0,
        backgroundColor: isWinner ? 'rgba(200,255,62,0.12)' : C.panel, border: `2px solid ${isWinner ? C.lime : C.panelLine}`,
      },
      box(
        { alignItems: 'center', gap: 12 },
        box({ width: 16, height: 16, borderRadius: 8, backgroundColor: colorOf(p.jid) }),
        ...(final ? [txt(`${i + 1}º`, { fontFamily: BODY, fontWeight: 700, fontSize: 28, color: isWinner ? C.lime : C.muted })] : []),
        txt(upper(fit(firstName(p.name), 14)), { fontFamily: DISPLAY, fontSize: 30, flexGrow: 1 }),
        box({ alignItems: 'center', gap: 6 }, star(22, TIER_COLOR[3]), txt(`${lendasOf(state, p.jid)}`, { fontFamily: DISPLAY, fontSize: 26 })),
        ...(final ? [txt(`${p.score}`, { fontFamily: DISPLAY, fontSize: 40, color: isWinner ? C.lime : C.white, marginLeft: 14 }), txt('pts', { fontSize: 18, color: C.muted, fontWeight: 700 })] : []),
      ),
      box(
        { gap: 8, flexGrow: 1 },
        ...SLOTS.map((slot, k) => {
          const pick = team[k];
          return box(
            {
              flexDirection: 'column', justifyContent: 'space-between', width: chipW, padding: '6px 8px', borderRadius: 12,
              backgroundColor: pick ? TIER_COLOR[pick.tier] : 'rgba(255,255,255,0.04)', border: `2px solid ${pick ? TIER_COLOR[pick.tier] : C.panelLine}`,
            },
            txt(slot, { fontSize: 14, fontWeight: 700, letterSpacing: 1.5, color: pick ? C.ink : C.muted }),
            txt(pick ? fit(pick.name, 14) : '—', { fontFamily: DISPLAY, fontSize: 19, lineHeight: 1.05, color: pick ? C.ink : C.muted }),
            ...(final && pick ? [txt(String(pick.rating), { fontSize: 15, fontWeight: 700, color: C.ink })] : []),
          );
        }),
      ),
    );
  };

  return stage(
    box(
      { justifyContent: 'space-between', alignItems: 'center' },
      brand(0.7),
      pill(final ? 'RESULTADO FINAL' : `TIMES · RODADA ${state.round + 1} DE ${state.totalRounds}`, final ? C.lime : C.panel, final ? C.ink : C.lime, 22),
    ),
    txt(final ? 'O MELHOR TIME' : 'OS TIMES', { fontFamily: DISPLAY, fontSize: 72, lineHeight: 1.05, marginTop: 16 }),
    txt(
      final
        ? winner
          ? `${firstName(winner.name)} montou o melhor time: ${winner.score} pontos`
          : 'Empate no topo'
        : 'Lenda em amarelo · bom em verde · fria em azul',
      { fontSize: 26, color: C.muted, fontWeight: 500, marginBottom: 16 },
    ),
    box({ flexDirection: 'column', gap: 10, flexGrow: 1 }, ...players.map(row)),
  );
}
