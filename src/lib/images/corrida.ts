import type { ReactElement } from 'react';
import { firstName } from '../game/text';
import type { CorridaParty } from '../game/types';
import { CHOICE_LABEL, CORRIDA_FINISH, CORRIDA_TABLE, NITRO_FROM_ROUND, VACUO_GAP, corridaCat } from '../party/corrida';
import { glyphSafe, safeFirstName, safeName } from './glyphs';
import { PLAYER_COLORS } from './party';
import { C, DISPLAY, box, brand, fit, pill, stage, txt } from './theme';

/**
 * Corrida de Craques: a pista. Uma linha por piloto, com o craque dele, uma
 * faixa contínua de 20 casas (marca a cada 5), o carro na casa atual, a sombra
 * da casa anterior e a coluna quadriculada da chegada.
 */

type Phase = 'largada' | 'rodada' | 'revelacao' | 'final';

const upper = (s: string) => s.toLocaleUpperCase('pt-BR');
const INNER = 968;
const LEFT = 292;
const FLAG_W = 46;
const GAP = 6;
/** Largura da faixa (da largada até o fim da bandeira). */
const TRACK_W = INNER - LEFT - 12 - GAP * 2 - 16;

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
  const sq = 12;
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
    const clamp = (i: number) => Math.max(0, Math.min(CORRIDA_FINISH, i));
    const here = clamp(pos);
    const ghost = prev !== null && clamp(prev) !== here ? clamp(prev) : null;

    // Linha de baixo do nome: o que aconteceu na rodada.
    const info =
      phase === 'revelacao' && e && cat
        ? box(
            { gap: 8, alignItems: 'center' },
            txt(`${e.rank}º`, { fontFamily: DISPLAY, fontSize: 22, color: e.move > 0 ? C.lime : e.move < 0 ? '#FF6B6B' : C.muted }),
            txt(fit(cat.show(e.value), 16), { fontSize: 18, fontWeight: 600, color: C.muted }),
            ...(e.vacuo ? [txt('VÁCUO +1', { fontFamily: DISPLAY, fontSize: 15, color: '#7FD8FF', border: '2px solid #7FD8FF', padding: '0 6px', borderRadius: 6 })] : []),
          )
        : phase === 'rodada'
          ? txt(state.choices[p.jid] ? 'JÁ ESCOLHEU' : 'ESPERANDO', { fontSize: 17, fontWeight: 700, letterSpacing: 2, color: state.choices[p.jid] ? C.lime : C.muted })
          : phase === 'final'
            ? txt(pos >= CORRIDA_FINISH ? 'CRUZOU A CHEGADA' : `CASA ${pos}`, { fontSize: 17, fontWeight: 700, letterSpacing: 2, color: won ? C.lime : C.muted })
            : txt(state.nitroUsed.includes(p.jid) ? 'SEM NITRO' : `NITRO NA RODADA ${NITRO_FROM_ROUND}`, { fontSize: 17, fontWeight: 700, letterSpacing: 2, color: C.muted });
    const tag =
      phase === 'revelacao' && e
        ? txt(`${e.auto ? 'parado' : CHOICE_LABEL[e.choice]} ${signed(e.move)}`, {
            fontFamily: DISPLAY, fontSize: 18, letterSpacing: 0.5, padding: '1px 10px', borderRadius: 8,
            color: C.ink, backgroundColor: e.choice === 'nitro' ? '#FF8A3D' : e.move > 0 ? C.lime : e.move < 0 ? '#FF6B6B' : C.muted,
          })
        : phase === 'rodada' && round + 1 >= NITRO_FROM_ROUND && !state.nitroUsed.includes(p.jid)
          ? txt('NITRO', { fontFamily: DISPLAY, fontSize: 16, color: '#FF8A3D', border: '2px solid #FF8A3D', padding: '0 8px', borderRadius: 8 })
          : null;

    // Faixa: casa 0 (largada) no começo, casa 20 no meio da bandeira.
    const trackH = rowH - 12;
    const x0 = carSize / 2 + 4;
    const x1 = TRACK_W - FLAG_W / 2;
    const xAt = (i: number) => Math.round(x0 + (clamp(i) / CORRIDA_FINISH) * (x1 - x0));
    const ticks = Array.from({ length: CORRIDA_FINISH - 1 }, (_, k) => k + 1).map((i) =>
      box({
        position: 'absolute', left: xAt(i) - 1, top: i % 5 === 0 ? 8 : trackH / 2 - 8, width: i % 5 === 0 ? 3 : 2, height: i % 5 === 0 ? trackH - 38 : 16,
        backgroundColor: i % 5 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.12)',
      }),
    );
    const labels = [5, 10, 15].map((i) =>
      txt(String(i), { position: 'absolute', left: xAt(i) - 15, width: 30, bottom: 4, justifyContent: 'center', fontFamily: DISPLAY, fontSize: 16, lineHeight: 1, color: 'rgba(255,255,255,0.42)' }),
    );
    const token = (i: number, faded: boolean) => {
      const size = faded ? carSize - 12 : carSize;
      return box({ position: 'absolute', left: xAt(i) - size / 2, top: (trackH - size) / 2 }, car(craque.name, color, size, faded));
    };
    const track = box(
      { position: 'relative', width: TRACK_W, height: trackH, flexShrink: 0, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.04)', border: '2px solid rgba(255,255,255,0.10)' },
      // Caminho já percorrido.
      box({ position: 'absolute', left: x0, top: trackH / 2 - 5, width: Math.max(0, xAt(here) - x0), height: 10, borderRadius: 5, backgroundColor: color, opacity: 0.45 }),
      // Linha da largada.
      box({ position: 'absolute', left: x0 - 2, top: 6, width: 4, height: trackH - 12, backgroundColor: 'rgba(255,255,255,0.55)' }),
      ...ticks,
      ...labels,
      box({ position: 'absolute', right: 0, top: 0 }, checkered(trackH - 4)),
      ...(ghost !== null ? [token(ghost, true)] : []),
      token(here, false),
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
      track,
    );
  };

  const legend = box(
    { gap: 10, marginTop: 14, flexWrap: 'wrap' },
    ...[
      ['1º', `segura +${CORRIDA_TABLE.segura[0]} · acelera +${CORRIDA_TABLE.acelera[0]} · nitro +${CORRIDA_TABLE.nitro[0]}`],
      ['CIMA', `segura +${CORRIDA_TABLE.segura[1]} · acelera +${CORRIDA_TABLE.acelera[1]} · nitro +${CORRIDA_TABLE.nitro[1]}`],
      ['BAIXO', `segura +${CORRIDA_TABLE.segura[2]} · acelera ${CORRIDA_TABLE.acelera[2]} · nitro ${CORRIDA_TABLE.nitro[2]}`],
      ['NITRO', `1 por corrida, da rodada ${NITRO_FROM_ROUND} em diante`],
      ['VÁCUO', `${VACUO_GAP}+ casas atrás do líder: +1`],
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
