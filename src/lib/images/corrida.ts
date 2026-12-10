import type { ReactElement } from 'react';
import { firstName } from '../game/text';
import type { CorridaParty } from '../game/types';
import { CHOICE_LABEL, CORRIDA_FINISH, corridaCat } from '../party/corrida';
import { glyphSafe, safeFirstName, safeName } from './glyphs';
import { PLAYER_COLORS } from './party';
import { C, DISPLAY, box, brand, fit, pill, stage, txt } from './theme';

/**
 * Corrida de Craques: a pista. Uma linha por piloto, com o craque dele, as
 * casas, o carro na casa atual e a coluna quadriculada da chegada (como nos
 * vídeos de corrida de jogadores).
 */

type Phase = 'largada' | 'rodada' | 'revelacao' | 'final';

const upper = (s: string) => s.toLocaleUpperCase('pt-BR');
const INNER = 968;
const LEFT = 292;
const START_W = 64;
const FLAG_W = 92;
const GAP = 6;
const CELLS = CORRIDA_FINISH - 1;
const CELL_W = Math.floor((INNER - LEFT - START_W - FLAG_W - GAP * (CELLS + 2)) / CELLS);

/** Duas letras do craque para o carro: "Cristiano Ronaldo" → CR; "Neymar" → NE. */
export function carInitials(name: string): string {
  const words = glyphSafe(name).replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 1 && !/^(de|da|do|dos|das|van|von|el|al|di|le)$/i.test(w));
  if (!words.length) return '?';
  const two = words.length > 1 ? `${words[0][0]}${words.at(-1)![0]}` : words[0].slice(0, 2);
  return upper(two);
}

function car(name: string, color: string, size: number, faded = false): ReactElement {
  return box(
    {
      width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      backgroundColor: faded ? 'transparent' : color,
      border: faded ? `3px dashed ${color}` : `4px solid ${C.white}`,
      opacity: faded ? 0.55 : 1,
    },
    faded ? box({}) : txt(carInitials(name), { fontFamily: DISPLAY, fontSize: Math.round(size * 0.42), color: C.ink, lineHeight: 1 }),
  );
}

/** Coluna da chegada: quadriculado preto e branco. */
function checkered(height: number, children?: ReactElement): ReactElement {
  const sq = 18;
  const cols = Math.floor(FLAG_W / sq);
  const rows = Math.ceil(height / sq);
  return box(
    { width: FLAG_W, height, position: 'relative', flexShrink: 0, borderRadius: 10, flexDirection: 'column', overflow: 'hidden' },
    ...Array.from({ length: rows }, (_, r) =>
      box({ flexShrink: 0 }, ...Array.from({ length: cols + 1 }, (_, c) => box({ width: sq, height: sq, flexShrink: 0, backgroundColor: (r + c) % 2 ? '#111111' : '#F4F4F4' }))),
    ),
    ...(children ? [box({ position: 'absolute', top: 0, left: 0, width: FLAG_W, height, alignItems: 'center', justifyContent: 'center' }, children)] : []),
  );
}

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `${n}` : '0');

export function corridaBoard(spec: { phase: Phase; state: CorridaParty }): ReactElement {
  const { phase, state } = spec;
  const round = Math.max(0, state.round);
  const cat = state.cats[round] ? corridaCat(state, round) : null;
  const racers = state.players.filter((p) => p.jid in state.cars);
  const ordered = phase === 'final' ? [...racers].sort((a, b) => (state.pos[b.jid] ?? 0) - (state.pos[a.jid] ?? 0)) : racers;
  const colorOf = (jid: string) => PLAYER_COLORS[Math.max(0, state.players.findIndex((p) => p.jid === jid)) % PLAYER_COLORS.length];
  const entry = phase === 'revelacao' ? state.log[round] : undefined;
  const winners = phase === 'final' ? (state.winners ?? []) : [];

  const pillLabel = phase === 'largada' ? 'LARGADA' : phase === 'rodada' ? `RODADA ${round + 1} DE ${state.totalRounds}` : phase === 'revelacao' ? `RESULTADO · RODADA ${round + 1}` : 'BANDEIRADA';
  const title = phase === 'largada' || phase === 'final' ? 'CORRIDA DE CRAQUES' : upper(cat?.name ?? '');
  const champ = winners.length === 1 ? winners[0] : null;
  const subtitle =
    phase === 'largada'
      ? `${racers.length} pilotos · ${CORRIDA_FINISH} casas até a bandeira · ${state.totalRounds} categorias`
      : phase === 'final'
        ? champ
          ? `Venceu: ${safeFirstName(state.players.find((p) => p.jid === champ)?.name ?? '')}, com ${safeName(state.cars[champ].name, 24)}`
          : winners.length
            ? 'Empate na frente'
            : 'Ninguém saiu da largada'
        : cat?.line ?? '';

  const rowH = Math.max(110, Math.min(176, Math.floor(900 / Math.max(1, ordered.length)) - 12));
  const carSize = Math.min(64, rowH - 40);

  const row = (p: CorridaParty['players'][number]) => {
    const pos = Math.max(0, state.pos[p.jid] ?? 0);
    const e = entry?.[p.jid];
    const prev = e ? Math.max(0, pos - e.move) : null;
    const color = colorOf(p.jid);
    const won = winners.includes(p.jid);
    const craque = state.cars[p.jid];
    const cellAt = (i: number) => (i >= CORRIDA_FINISH ? CORRIDA_FINISH : i);
    const here = cellAt(pos);
    const ghost = prev !== null && cellAt(prev) !== here ? cellAt(prev) : null;
    const tokenAt = (i: number) => (i === here ? car(craque.name, color, carSize) : i === ghost ? car(craque.name, color, carSize - 10, true) : null);

    // Linha de baixo do nome: o que aconteceu na rodada.
    const info =
      phase === 'revelacao' && e && cat
        ? box(
            { gap: 8, alignItems: 'center' },
            txt(`${e.rank}º`, { fontFamily: DISPLAY, fontSize: 22, color: e.move > 0 ? C.lime : e.move < 0 ? '#FF6B6B' : C.muted }),
            txt(fit(cat.show(e.value), 16), { fontSize: 18, fontWeight: 600, color: C.muted }),
          )
        : phase === 'rodada'
          ? txt(state.choices[p.jid] ? 'JÁ ESCOLHEU' : 'ESPERANDO', { fontSize: 17, fontWeight: 700, letterSpacing: 2, color: state.choices[p.jid] ? C.lime : C.muted })
          : phase === 'final'
            ? txt(pos >= CORRIDA_FINISH ? 'CRUZOU A CHEGADA' : `CASA ${pos}`, { fontSize: 17, fontWeight: 700, letterSpacing: 2, color: won ? C.lime : C.muted })
            : txt(state.nitroUsed.includes(p.jid) ? 'SEM NITRO' : 'NITRO PRONTO', { fontSize: 17, fontWeight: 700, letterSpacing: 2, color: C.muted });
    const tag =
      phase === 'revelacao' && e
        ? txt(`${e.auto ? 'parado' : CHOICE_LABEL[e.choice]} ${signed(e.move)}`, {
            fontFamily: DISPLAY, fontSize: 18, letterSpacing: 0.5, padding: '1px 10px', borderRadius: 8,
            color: C.ink, backgroundColor: e.choice === 'nitro' ? '#FF8A3D' : e.move > 0 ? C.lime : e.move < 0 ? '#FF6B6B' : C.muted,
          })
        : phase === 'rodada' && !state.nitroUsed.includes(p.jid)
          ? txt('NITRO', { fontFamily: DISPLAY, fontSize: 16, color: '#FF8A3D', border: '2px solid #FF8A3D', padding: '0 8px', borderRadius: 8 })
          : null;

    const cellBox = (i: number) =>
      box(
        {
          width: CELL_W, height: rowH - 12, borderRadius: 10, flexShrink: 0, alignItems: 'center', justifyContent: 'center',
          backgroundColor: i <= pos && i > 0 ? 'rgba(200,255,62,0.07)' : 'rgba(255,255,255,0.04)',
          border: `2px solid ${i === here ? color : 'rgba(255,255,255,0.10)'}`,
        },
        tokenAt(i) ?? txt(String(i), { fontFamily: DISPLAY, fontSize: 20, color: 'rgba(255,255,255,0.16)' }),
      );

    return box(
      {
        alignItems: 'center', gap: GAP, height: rowH, flexShrink: 0, borderRadius: 18, paddingRight: 8,
        backgroundColor: won ? 'rgba(200,255,62,0.12)' : C.panel, border: `2px solid ${won ? C.lime : C.panelLine}`,
      },
      box({ width: 12, height: rowH - 4, backgroundColor: color, flexShrink: 0, borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }),
      box(
        { flexDirection: 'column', gap: 4, width: LEFT - 24, flexShrink: 0, paddingLeft: 6 },
        box(
          { alignItems: 'center', gap: 8 },
          txt(upper(safeFirstName(firstName(p.name), 11)), { fontFamily: DISPLAY, fontSize: rowH > 130 ? 30 : 26, lineHeight: 1 }),
          ...(tag ? [tag] : []),
        ),
        txt(safeName(craque.name, 22), { fontSize: rowH > 130 ? 22 : 19, fontWeight: 700, color: color, lineHeight: 1.1 }),
        info,
      ),
      // Largada
      box(
        { width: START_W, height: rowH - 12, borderRadius: 10, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRight: '4px solid rgba(255,255,255,0.55)' },
        tokenAt(0) ?? box({}),
      ),
      ...Array.from({ length: CELLS }, (_, k) => cellBox(k + 1)),
      checkered(rowH - 12, tokenAt(CORRIDA_FINISH) ?? undefined),
    );
  };

  const legend = box(
    { gap: 10, marginTop: 14, flexWrap: 'wrap' },
    ...[
      ['1º', 'acelera +3 · segura +1'],
      ['METADE DE CIMA', 'acelera +2 · segura +1'],
      ['METADE DE BAIXO', 'acelera -1 · segura 0'],
      ['NITRO', 'acelera em dobro'],
    ].map(([k, v]) =>
      box(
        { gap: 8, alignItems: 'center', padding: '6px 12px', borderRadius: 10, backgroundColor: C.panel, border: `2px solid ${C.panelLine}` },
        txt(k, { fontFamily: DISPLAY, fontSize: 18, color: k === 'NITRO' ? '#FF8A3D' : C.lime }),
        txt(v, { fontSize: 18, fontWeight: 600, color: C.white }),
      ),
    ),
  );

  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.7), pill(pillLabel, phase === 'final' || phase === 'revelacao' ? C.lime : C.panel, phase === 'final' || phase === 'revelacao' ? C.ink : C.lime, 22)),
    txt(title, { fontFamily: DISPLAY, fontSize: title.length > 18 ? 62 : 74, lineHeight: 1.1, marginTop: 16 }),
    txt(fit(subtitle, 78), { fontSize: 26, color: C.muted, fontWeight: 500, marginBottom: 14 }),
    box({ flexDirection: 'column', gap: 10, flexGrow: 1 }, ...ordered.map(row)),
    legend,
  );
}
