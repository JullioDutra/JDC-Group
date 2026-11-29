import type { ReactElement } from 'react';
import { firstName } from '../game/text';
import type { DuplasParty } from '../game/types';
import { DUPLAS_COLORS, giverOf, secretOf, teamScores } from '../party/duplas';
import { BODY, C, DISPLAY, box, brand, fit, pill, stage, txt } from './theme';

/** Imagens das Duplas: sorteio, rodada (dicas até agora), resultado da rodada e final. */

const upper = (s: string) => s.toLocaleUpperCase('pt-BR');
const INNER = 968;
type Phase = 'sorteio' | 'rodada' | 'resultado' | 'final';

export function duplasBoard(spec: { phase: Phase; state: DuplasParty }): ReactElement {
  const { phase, state } = spec;
  const round = Math.max(0, state.round);
  const scores = teamScores(state);
  const nameOf = (jid: string) => firstName(state.players.find((p) => p.jid === jid)?.name ?? '?');
  const secret = state.secrets[round] ? secretOf(state, round) : undefined;
  const best = Math.max(0, ...scores);
  const champions = phase === 'final' && best > 0 ? scores.map((s, t) => (s === best ? t : -1)).filter((t) => t >= 0) : [];
  const roundWinners = phase === 'resultado' ? (state.winners[round] ?? []) : [];

  const pillLabel =
    phase === 'sorteio' ? 'SORTEIO DAS DUPLAS' : phase === 'rodada' ? `RODADA ${round + 1} DE ${state.totalRounds}` : phase === 'resultado' ? `RESULTADO · RODADA ${round + 1}` : 'RESULTADO FINAL';
  const title = phase === 'sorteio' || phase === 'final' ? 'DUPLAS' : phase === 'resultado' && secret ? upper(fit(secret.name, 22)) : upper(secret?.theme ?? '');
  const subtitle =
    phase === 'sorteio'
      ? `Um dá a dica, o outro adivinha · ${state.totalRounds} rodadas`
      : phase === 'rodada'
        ? 'Quem acertar primeiro leva a rodada'
        : phase === 'resultado'
          ? `Tema: ${secret?.theme ?? ''}`
          : champions.length === 1
            ? `Venceu a dupla ${champions[0] + 1}, com ${best} rodada${best === 1 ? '' : 's'}`
            : champions.length > 1
              ? 'Empate no topo'
              : 'Ninguém pontuou';

  const n = state.teams.length;
  const rowH = n <= 2 ? 150 : n === 3 ? 120 : 100;
  const showRoles = phase === 'rodada' || phase === 'resultado';
  const nameChip = (jid: string, team: number) => {
    const giver = showRoles && giverOf(state, team) === jid;
    return box(
      { alignItems: 'center', gap: 8 },
      txt(upper(fit(nameOf(jid), 12)), { fontFamily: DISPLAY, fontSize: rowH > 110 ? 36 : 30, lineHeight: 1 }),
      ...(giver ? [txt('DICA', { fontSize: 14, fontWeight: 700, letterSpacing: 1.5, color: C.ink, backgroundColor: C.lime, padding: '2px 8px', borderRadius: 6 })] : []),
    );
  };
  const dots = (team: number) =>
    box(
      { gap: 6, flexShrink: 0 },
      ...Array.from({ length: state.totalRounds }, (_, r) => {
        const done = r < round || (r === round && (phase === 'resultado' || phase === 'final'));
        const won = done && (state.winners[r] ?? []).includes(team);
        return box({
          width: 22, height: 22, borderRadius: 11,
          backgroundColor: won ? C.lime : done ? 'rgba(255,255,255,0.10)' : 'transparent',
          border: `2px solid ${won ? C.lime : 'rgba(255,255,255,0.25)'}`,
        });
      }),
    );

  const rows = state.teams.map((jids, t) => {
    const hot = roundWinners.includes(t) || champions.includes(t);
    return box(
      {
        alignItems: 'center', gap: 18, height: rowH, padding: '0 20px 0 0', borderRadius: 18, flexShrink: 0,
        backgroundColor: hot ? 'rgba(200,255,62,0.12)' : C.panel, border: `2px solid ${hot ? C.lime : C.panelLine}`,
      },
      box({ width: 14, height: rowH - 4, backgroundColor: DUPLAS_COLORS[t % DUPLAS_COLORS.length], flexShrink: 0, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }),
      box(
        { flexDirection: 'column', gap: 8, flexGrow: 1, width: 600 },
        txt(`DUPLA ${t + 1}`, { fontSize: 16, fontWeight: 700, letterSpacing: 2, color: C.muted }),
        box({ alignItems: 'center', gap: 14 }, nameChip(jids[0], t), txt('&', { fontSize: 26, color: C.muted, fontWeight: 700 }), nameChip(jids[1], t)),
      ),
      ...(hot && phase === 'resultado' ? [txt('LEVOU', { fontFamily: DISPLAY, fontSize: 22, color: C.ink, backgroundColor: C.lime, padding: '2px 12px', borderRadius: 8, flexShrink: 0 })] : []),
      ...(phase === 'final' ? [txt(String(scores[t]), { fontFamily: DISPLAY, fontSize: 44, color: hot ? C.lime : C.white, flexShrink: 0 })] : []),
      dots(t),
    );
  });

  // Dicas da rodada: quem deu, a dica e o palpite que veio depois.
  const clues = phase === 'rodada' || phase === 'resultado' ? state.clues.slice(-10) : [];
  const clueList = clues.length
    ? box(
        { flexDirection: 'column', gap: 8, marginTop: 16, padding: '16px 20px', borderRadius: 18, backgroundColor: C.panel, border: `2px solid ${C.panelLine}` },
        txt('DICAS DA RODADA', { fontSize: 16, fontWeight: 700, letterSpacing: 2, color: C.muted }),
        ...clues.map((c) =>
          box(
            { alignItems: 'center', gap: 12 },
            box({ width: 12, height: 12, borderRadius: 6, backgroundColor: DUPLAS_COLORS[c.team % DUPLAS_COLORS.length], flexShrink: 0 }),
            txt(`D${c.team + 1}`, { fontFamily: BODY, fontWeight: 700, fontSize: 20, color: C.muted, width: 40, flexShrink: 0 }),
            txt(fit(c.text ?? '(sem dica)', 26), { fontSize: 24, fontWeight: 700, color: c.text ? C.white : C.muted, width: 420, flexShrink: 0 }),
            txt(c.guess ? `palpite: ${fit(c.guess, 20)}` : '', { fontSize: 22, color: C.muted, fontWeight: 500 }),
          ),
        ),
      )
    : null;

  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.7), pill(pillLabel, phase === 'final' || phase === 'resultado' ? C.lime : C.panel, phase === 'final' || phase === 'resultado' ? C.ink : C.lime, 22)),
    txt(title, { fontFamily: DISPLAY, fontSize: title.length > 18 ? 58 : 72, lineHeight: 1.05, marginTop: 18 }),
    txt(fit(subtitle, 80), { fontSize: 26, color: C.muted, fontWeight: 500, marginBottom: 16 }),
    box({ flexDirection: 'column', gap: 10, width: INNER }, ...rows),
    ...(clueList ? [clueList] : []),
  );
}
