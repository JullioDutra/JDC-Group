import type { ReactElement } from 'react';
import { getTeam } from '../game/teams';
import { firstName } from '../game/text';
import type { GuerraParty } from '../game/types';
import { guerraMode, guerraRuleLine, guerraTitle, guerraValue, isMata, isNationWar, outRound } from '../party/guerra';
import { PLAYER_COLORS } from './party';
import { BODY, C, DISPLAY, box, brand, fit, pill, stage, txt } from './theme';

/** Imagens da Guerra de Clubes: sorteio, rodada, revelação e final. */

const upper = (s: string) => s.toLocaleUpperCase('pt-BR');
const INNER = 968;

/** Texto legível sobre a cor do clube (claro sobre escuro e vice-versa). */
function inkOn(hex: string): string {
  const m = hex.replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  if (!m) return C.white;
  const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55 ? C.ink : C.white;
}

function clubChip(teamId: string | undefined, size: number): ReactElement {
  const team = getTeam(teamId);
  const [bg, second] = team?.colors ?? ['#1C3A29', '#F4F8F1'];
  return box(
    { alignItems: 'center', gap: 8, backgroundColor: bg, border: `2px solid ${second}`, borderRadius: 10, padding: `2px ${Math.round(size * 0.5)}px`, flexShrink: 0 },
    txt(upper(fit(team?.name ?? '?', 20)), { fontFamily: DISPLAY, fontSize: size, color: inkOn(bg), letterSpacing: 0.5 }),
  );
}

type Phase = 'sorteio' | 'rodada' | 'revelacao' | 'final';

export function guerraBoard(spec: { phase: Phase; state: GuerraParty }): ReactElement {
  const { phase, state } = spec;
  const round = Math.max(0, state.round);
  const mode = state.themes[round] ? guerraMode(state, round) : null;
  const colorOf = (jid: string) => PLAYER_COLORS[Math.max(0, state.players.findIndex((p) => p.jid === jid)) % PLAYER_COLORS.length];
  const players = phase === 'final' ? [...state.players].sort((a, b) => b.score - a.score) : state.players;
  const mata = isMata(state);
  const roundWinners = phase === 'revelacao' && !mata ? (state.winners[round] ?? []) : [];
  // Mata-Mata: quem saiu nesta rodada e quem já estava fora antes dela.
  const outNow = phase === 'revelacao' && mata ? (state.fora?.[round] ?? []) : [];
  const outBefore = (jid: string) => {
    const r = outRound(state, jid);
    return mata && r >= 0 && (r < round || (r === round && phase !== 'revelacao'));
  };
  const leader = players[0];
  const champion = phase === 'final' && leader && leader.score > 0 && players.filter((p) => p.score === leader.score).length === 1 ? leader : null;

  const what = isNationWar(state) ? 'SELEÇÕES' : state.classico ? 'CLÁSSICOS' : 'CLUBES';
  const pillLabel =
    phase === 'sorteio' ? (isNationWar(state) ? 'SORTEIO DAS SELEÇÕES' : `SORTEIO DOS ${what}`) : phase === 'rodada' ? `RODADA ${round + 1} DE ${state.totalRounds}` : phase === 'revelacao' ? `RESULTADO · RODADA ${round + 1}` : 'RESULTADO FINAL';
  const title = phase === 'sorteio' || phase === 'final' ? upper(guerraTitle(state)) : upper(mode?.name ?? '');
  const pairs = (state.classicos ?? []).filter((c) => c.jids.length > 1).map((c) => c.name);
  const subtitle =
    phase === 'sorteio'
      ? pairs.length
        ? pairs.join(' · ')
        : mata
          ? `Cada um defende ${isNationWar(state) ? 'a sua seleção' : 'o seu clube'} · o pior valor de cada rodada sai`
          : `Cada um defende ${isNationWar(state) ? 'a sua seleção' : 'o seu clube'} até o fim · melhor de ${state.totalRounds}`
      : phase === 'final'
        ? champion && mata
          ? `Último de pé: ${firstName(champion.name)} (${getTeam(state.clubs[champion.jid])?.name ?? ''})`
          : champion
          ? `Campeão: ${firstName(champion.name)} (${getTeam(state.clubs[champion.jid])?.name ?? ''}), com ${champion.score} rodada${champion.score === 1 ? '' : 's'}`
          : 'Empate no topo'
        : mode
          ? guerraRuleLine(mode, mata)
          : '';

  const rowH = Math.max(76, Math.min(150, Math.floor(840 / Math.max(1, players.length)) - 10));
  const dots = (jid: string) =>
    box(
      { gap: 6, flexShrink: 0 },
      ...Array.from({ length: state.totalRounds }, (_, r) => {
        const done = r < round || (r === round && (phase === 'revelacao' || phase === 'final'));
        const won = done && (state.winners[r] ?? []).includes(jid);
        return box({
          width: 22, height: 22, borderRadius: 11,
          backgroundColor: won ? C.lime : done ? 'rgba(255,255,255,0.10)' : 'transparent',
          border: `2px solid ${won ? C.lime : 'rgba(255,255,255,0.25)'}`,
        });
      }),
    );

  // Mata-Mata: no lugar das bolinhas, a situação de cada um (de pé ou fora desde a rodada X).
  const status = (jid: string) => {
    const r = outRound(state, jid);
    const fora = r >= 0 && (r < round || phase === 'revelacao' || phase === 'final');
    return txt(fora ? (r === round && phase === 'revelacao' ? 'ELIMINADO' : `FORA · R${r + 1}`) : 'DE PÉ', {
      fontFamily: DISPLAY, fontSize: 20, flexShrink: 0, padding: '2px 12px', borderRadius: 8,
      color: fora ? C.white : C.ink, backgroundColor: fora ? '#E5484D' : C.lime,
    });
  };

  const row = (p: GuerraParty['players'][number], i: number) => {
    const pick = state.picks[p.jid]?.[round] ?? null;
    const won = roundWinners.includes(p.jid) || (champion?.jid === p.jid);
    const dead = outNow.includes(p.jid);
    const gone = outBefore(p.jid);
    const middle =
      gone && phase !== 'final'
        ? box({ flexGrow: 1, width: 300 }, txt('ASSISTINDO', { fontSize: 20, fontWeight: 700, letterSpacing: 2, color: C.muted }))
        : phase === 'revelacao' && mode
        ? box(
            { flexDirection: 'column', flexGrow: 1, width: 300 },
            txt(fit(pick?.name ?? 'Sem resposta', 26), { fontSize: 26, fontWeight: 700, color: pick?.value === null ? C.muted : C.white }),
            txt(guerraValue(mode, pick?.value ?? null), { fontSize: 22, fontWeight: 500, color: dead ? '#FF8A8D' : won ? C.lime : C.muted }),
          )
        : phase === 'rodada'
          ? box({ flexGrow: 1, width: 300 }, txt(pick ? 'JÁ JOGOU' : 'ESPERANDO', { fontSize: 20, fontWeight: 700, letterSpacing: 2, color: pick ? C.lime : C.muted }))
          : phase === 'final'
            ? box({ flexGrow: 1, width: 300, alignItems: 'baseline', gap: 8 }, txt(String(p.score), { fontFamily: DISPLAY, fontSize: 44, color: won ? C.lime : C.white }), txt(mata ? `rodada${p.score === 1 ? '' : 's'} de pé` : `rodada${p.score === 1 ? '' : 's'}`, { fontSize: 20, color: C.muted, fontWeight: 700 }))
            : box({ flexGrow: 1, width: 300 });
    return box(
      {
        alignItems: 'center', gap: 16, height: rowH, padding: '0 20px 0 0', borderRadius: 18, flexShrink: 0,
        backgroundColor: dead ? 'rgba(229,72,77,0.16)' : won ? 'rgba(200,255,62,0.12)' : gone ? 'rgba(255,255,255,0.03)' : C.panel,
        border: `2px solid ${dead ? '#E5484D' : won ? C.lime : C.panelLine}`,
      },
      // Sem overflow 'hidden' na linha (máscara cara no satori): a faixa arredonda os
      // próprios cantos (16 = raio da linha menos a borda).
      box({ width: 12, height: rowH - 4, backgroundColor: colorOf(p.jid), flexShrink: 0, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }),
      ...(phase === 'final' ? [txt(`${i + 1}º`, { fontFamily: BODY, fontWeight: 700, fontSize: 30, color: won ? C.lime : C.muted, width: 46, flexShrink: 0 })] : []),
      box(
        { flexDirection: 'column', gap: 6, width: 300, flexShrink: 0 },
        txt(upper(fit(firstName(p.name), 14)), { fontFamily: DISPLAY, fontSize: rowH > 96 ? 34 : 28, lineHeight: 1 }),
        clubChip(state.clubs[p.jid], rowH > 96 ? 20 : 17),
      ),
      middle,
      ...(won && phase === 'revelacao' ? [txt('LEVOU', { fontFamily: DISPLAY, fontSize: 22, color: C.ink, backgroundColor: C.lime, padding: '2px 12px', borderRadius: 8, flexShrink: 0 })] : []),
      mata ? status(p.jid) : dots(p.jid),
    );
  };

  // Mata-Mata: faixa com as rodadas jogadas e quem saiu em cada uma (as últimas 6).
  const played = Array.from({ length: round + (phase === 'revelacao' || phase === 'final' ? 1 : phase === 'rodada' ? 1 : 0) }, (_, r) => r).slice(-6);
  const mataStrip = box(
    { gap: 8, marginTop: 14 },
    ...played.map((r) => {
      const m = guerraMode(state, r);
      const done = r < round || phase === 'revelacao' || phase === 'final';
      const left = done ? (state.fora?.[r] ?? []).map((jid) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '')).join(' e ') || 'ninguém' : 'em jogo';
      return box(
        {
          flexDirection: 'column', width: (INNER - 8 * (Math.max(1, played.length) - 1)) / Math.max(1, played.length), padding: '8px 10px', borderRadius: 12,
          backgroundColor: done ? C.panel : 'rgba(200,255,62,0.14)', border: `2px solid ${done ? C.panelLine : C.lime}`,
        },
        txt(`R${r + 1} · SAIU`, { fontSize: 16, fontWeight: 700, color: C.muted, letterSpacing: 1 }),
        txt(upper(fit(m.name, 14)), { fontFamily: DISPLAY, fontSize: 20, lineHeight: 1.1 }),
        txt(fit(left, 16), { fontFamily: BODY, fontSize: 16, fontWeight: 700, color: done ? '#FF8A8D' : C.lime }),
      );
    }),
  );

  // Faixa das rodadas: o tema de cada uma e quem levou (a próxima ainda é surpresa).
  const strip = box(
    { gap: 8, marginTop: 14 },
    ...Array.from({ length: state.totalRounds }, (_, r) => {
      const shown = r < round || (r === round && phase !== 'sorteio');
      const m = shown ? guerraMode(state, r) : null;
      const done = r < round || (r === round && (phase === 'revelacao' || phase === 'final'));
      const who = done ? (state.winners[r] ?? []).map((jid) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '')).join(' e ') || '—' : '';
      const current = r === round && phase === 'rodada';
      return box(
        {
          flexDirection: 'column', width: (INNER - 8 * (state.totalRounds - 1)) / state.totalRounds, padding: '8px 10px', borderRadius: 12,
          backgroundColor: current ? 'rgba(200,255,62,0.14)' : C.panel, border: `2px solid ${current ? C.lime : C.panelLine}`,
        },
        txt(`R${r + 1}`, { fontSize: 16, fontWeight: 700, color: C.muted, letterSpacing: 1 }),
        txt(m ? upper(fit(m.name, 14)) : '?', { fontFamily: DISPLAY, fontSize: 20, lineHeight: 1.1 }),
        txt(fit(who, 16), { fontFamily: BODY, fontSize: 16, fontWeight: 700, color: C.lime }),
      );
    }),
  );

  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.7), pill(pillLabel, phase === 'final' || phase === 'revelacao' ? C.lime : C.panel, phase === 'final' || phase === 'revelacao' ? C.ink : C.lime, 22)),
    txt(title, { fontFamily: DISPLAY, fontSize: title.length > 18 ? 60 : 72, lineHeight: title.includes('Ç') ? 1.25 : 1.05, marginTop: 18 }),
    txt(fit(subtitle, 80), { fontSize: 26, color: C.muted, fontWeight: 500, marginBottom: 16 }),
    box({ flexDirection: 'column', gap: 10, flexGrow: 1 }, ...players.map(row)),
    mata ? (played.length ? mataStrip : box({})) : strip,
  );
}
