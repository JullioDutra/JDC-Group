import type { ReactElement } from 'react';
import { firstName } from '../game/text';
import type { Lineup, PranchetaLine, PranchetaParty } from '../game/types';
import { FATIGUE_CAP, PRANCHETA_PLAYERS, capsFor, isDecision, pranchetaStandings, showLineup, signed } from '../party/prancheta';
import { safeFirstName } from './glyphs';
import { PLAYER_COLORS } from './party';
import { C, DISPLAY, box, brand, fit, pill, stage, txt } from './theme';

/**
 * Prancheta: o quadro tático. Três colunas (esquerda, centro, direita), uma
 * linha por técnico. Na abertura da rodada, só o cansaço e a tabela (as
 * escalações são segredo); na revelação, a escalação de todo mundo em bolinhas
 * (os 10 jogadores) e o resultado da rodada; no fim, a tabela completa.
 */

type Phase = 'rodada' | 'revelacao' | 'final';

const upper = (s: string) => s.toLocaleUpperCase('pt-BR');
const INNER = 968;
const NAME_W = 220;
const LANE_W = 148;
const GAP = 10;
const RIGHT_W = INNER - NAME_W - LANE_W * 3 - GAP * 4;
const LANE_LABEL = ['ESQUERDA', 'CENTRO', 'DIREITA'];
const ORANGE = '#FF8A3D';
const RED = '#FF6B6B';

function dots(n: number, color: string): ReactElement {
  return box(
    { gap: 3, flexWrap: 'wrap', width: 5 * 13, justifyContent: 'center' },
    ...Array.from({ length: PRANCHETA_PLAYERS }, (_, i) =>
      box({ width: 10, height: 10, borderRadius: 5, flexShrink: 0, backgroundColor: i < n ? color : 'rgba(255,255,255,0.10)' }),
    ),
  );
}

function laneCell(content: ReactElement[], height: number, highlight = false, tired = false): ReactElement {
  return box(
    {
      width: LANE_W, height, flexShrink: 0, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 10,
      backgroundColor: highlight ? 'rgba(200,255,62,0.10)' : 'rgba(255,255,255,0.04)',
      border: `2px solid ${tired ? ORANGE : highlight ? C.lime : 'rgba(255,255,255,0.10)'}`,
    },
    ...content,
  );
}

export function pranchetaBoard(spec: { phase: Phase; state: PranchetaParty }): ReactElement {
  const { phase, state } = spec;
  const r = Math.max(0, state.round);
  const colorOf = (jid: string) => PLAYER_COLORS[Math.max(0, state.players.findIndex((p) => p.jid === jid)) % PLAYER_COLORS.length];
  const nameOf = (jid: string) => upper(safeFirstName(firstName(state.players.find((p) => p.jid === jid)?.name ?? '?'), 11));
  const table = pranchetaStandings(state);
  const roundRes = phase === 'revelacao' ? state.log[r] : undefined;
  const winners = phase === 'final' ? (state.winners ?? []) : [];

  const order =
    phase === 'revelacao' && roundRes
      ? [...state.players].map((p) => p.jid).sort((a, b) => roundRes[b].pts - roundRes[a].pts || roundRes[b].gf - roundRes[b].ga - (roundRes[a].gf - roundRes[a].ga))
      : table.map((x) => x.jid);

  const decision = isDecision(state, r);
  const pillLabel = phase === 'final' ? 'FIM DE JOGO' : phase === 'revelacao' ? `RESULTADO · RODADA ${r + 1}` : decision ? 'DECISÃO · VALE O DOBRO' : `RODADA ${r + 1} DE ${state.totalRounds}`;
  const champ = winners.length === 1 ? winners[0] : null;
  const title = phase === 'final' ? (champ ? `${nameOf(champ)} VENCE` : winners.length ? 'EMPATE NO TOPO' : 'PRANCHETA') : 'PRANCHETA';
  const subtitle =
    phase === 'rodada'
      ? `Mande no privado do bot: esquerda centro direita (soma ${PRANCHETA_PLAYERS})`
      : phase === 'revelacao'
        ? `${decision ? 'Rodada decisiva, pontos em dobro' : `Rodada ${r + 1} de ${state.totalRounds}`} · todos contra todos`
        : `${state.players.length} técnicos · ${state.log.length} rodadas · pontos, saldo, gols`;

  const n = order.length;
  const rowH = Math.max(92, Math.min(132, Math.floor(860 / Math.max(1, n)) - GAP));

  const header = box(
    { gap: GAP, alignItems: 'center', paddingLeft: 12 + NAME_W + GAP, marginBottom: 6 },
    ...LANE_LABEL.map((l) => txt(l, { width: LANE_W, textAlign: 'center', fontFamily: DISPLAY, fontSize: 20, letterSpacing: 1, color: C.muted })),
    txt(phase === 'revelacao' ? 'RODADA' : 'TABELA', { width: RIGHT_W, textAlign: 'center', fontFamily: DISPLAY, fontSize: 20, letterSpacing: 1, color: C.muted }),
  );

  const lineOf = (jid: string): PranchetaLine => state.table[jid] ?? { pts: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 };

  const row = (jid: string, i: number) => {
    const color = colorOf(jid);
    const t = lineOf(jid);
    const won = winners.includes(jid);
    const lineup: Lineup | null = phase === 'rodada' ? null : (state.lineups[jid]?.[phase === 'final' ? state.log.length - 1 : r] ?? null);
    const caps = phase === 'rodada' ? capsFor(r > 0 ? state.lineups[jid]?.[r - 1] : null) : null;
    const auto = phase === 'revelacao' && state.autos[r]?.includes(jid);
    const cellH = rowH - 14;
    const best = lineup ? Math.max(...lineup) : -1;

    const lanes = [0, 1, 2].map((k) => {
      if (lineup) {
        const v = lineup[k];
        return laneCell([txt(String(v), { fontFamily: DISPLAY, fontSize: cellH > 90 ? 44 : 36, lineHeight: 1, color: v ? C.white : 'rgba(255,255,255,0.3)' }), dots(v, color)], cellH, v === best && v > 0);
      }
      const tired = caps ? caps[k] < PRANCHETA_PLAYERS : false;
      return laneCell([txt(tired ? `MÁX ${FATIGUE_CAP}` : 'LIVRE', { fontFamily: DISPLAY, fontSize: 22, color: tired ? ORANGE : 'rgba(255,255,255,0.25)' })], cellH, false, tired);
    });

    const pos = phase === 'revelacao' ? null : table.findIndex((x) => x.jid === jid) + 1;
    const right =
      phase === 'revelacao' && roundRes
        ? box(
            { width: RIGHT_W, flexDirection: 'column', alignItems: 'center', gap: 2 },
            txt(`${roundRes[jid].w}V ${roundRes[jid].d}E ${roundRes[jid].l}D`, { fontFamily: DISPLAY, fontSize: 26, color: C.white, lineHeight: 1.1 }),
            txt(`gols ${roundRes[jid].gf}:${roundRes[jid].ga}`, { fontSize: 18, fontWeight: 600, color: C.muted }),
            txt(`+${roundRes[jid].pts} · ${t.pts} no total`, {
              fontFamily: DISPLAY, fontSize: 18, color: C.ink, backgroundColor: roundRes[jid].pts ? C.lime : C.muted, padding: '0 10px', borderRadius: 8, marginTop: 2,
            }),
          )
        : box(
            { width: RIGHT_W, flexDirection: 'column', alignItems: 'center', gap: 2 },
            txt(`${t.pts} PTS`, { fontFamily: DISPLAY, fontSize: 30, color: won ? C.lime : C.white, lineHeight: 1.1 }),
            txt(`${t.w}V ${t.d}E ${t.l}D · saldo ${signed(t.gf - t.ga)}`, { fontSize: 17, fontWeight: 600, color: C.muted }),
          );

    return box(
      {
        alignItems: 'center', gap: GAP, height: rowH, flexShrink: 0, borderRadius: 16,
        backgroundColor: won ? 'rgba(200,255,62,0.12)' : C.panel, border: `2px solid ${won ? C.lime : C.panelLine}`,
      },
      box({ width: 12, height: rowH - 4, backgroundColor: color, flexShrink: 0, borderTopLeftRadius: 14, borderBottomLeftRadius: 14 }),
      box(
        { width: NAME_W - 12, flexDirection: 'column', gap: 4, flexShrink: 0 },
        box(
          { alignItems: 'center', gap: 8 },
          ...(pos ? [txt(`${pos}º`, { fontFamily: DISPLAY, fontSize: 22, color: pos === 1 ? C.lime : C.muted })] : [txt(`${i + 1}º`, { fontFamily: DISPLAY, fontSize: 22, color: i === 0 ? C.lime : C.muted })]),
          txt(nameOf(jid), { fontFamily: DISPLAY, fontSize: rowH > 110 ? 30 : 26, lineHeight: 1 }),
        ),
        lineup ? txt(showLineup(lineup), { fontSize: 20, fontWeight: 700, color }) : txt(phase === 'rodada' ? 'ESCALANDO...' : '', { fontSize: 16, fontWeight: 700, letterSpacing: 2, color: C.muted }),
        ...(auto ? [txt('NÃO MANDOU: REPETIU', { fontSize: 14, fontWeight: 700, letterSpacing: 1, color: RED })] : []),
      ),
      ...lanes,
      right,
    );
  };

  const footer = box(
    { gap: 10, marginTop: 14, flexWrap: 'wrap' },
    ...[
      ['FAIXA', 'mais jogadores nela = 1 gol'],
      ['JOGO', 'vitória 3 · empate 1'],
      ['CANSAÇO', `6+ numa faixa: máx ${FATIGUE_CAP} na próxima`],
      ['DECISÃO', 'última rodada vale o dobro'],
    ].map(([k, v]) =>
      box(
        { gap: 8, alignItems: 'center', padding: '6px 12px', borderRadius: 10, backgroundColor: C.panel, border: `2px solid ${C.panelLine}` },
        txt(k, { fontFamily: DISPLAY, fontSize: 18, color: k === 'CANSAÇO' ? ORANGE : C.lime }),
        txt(v, { fontSize: 18, fontWeight: 600, color: C.white }),
      ),
    ),
  );

  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.7), pill(pillLabel, phase === 'rodada' && !decision ? C.panel : decision && phase === 'rodada' ? ORANGE : C.lime, phase === 'rodada' && !decision ? C.lime : C.ink, 22)),
    txt(fit(title, 22), { fontFamily: DISPLAY, fontSize: title.length > 16 ? 62 : 74, lineHeight: 1.1, marginTop: 16 }),
    txt(fit(subtitle, 80), { fontSize: 26, color: C.muted, fontWeight: 500, marginBottom: 14 }),
    header,
    box({ flexDirection: 'column', gap: GAP, flexGrow: 1 }, ...order.map(row)),
    footer,
  );
}
