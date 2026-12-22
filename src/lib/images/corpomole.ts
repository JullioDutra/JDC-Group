import { type ReactElement } from 'react';
import type { CorpoMolePlay, ImageSpec } from '../game/types';
import { cmName } from '../party/corpomole';
import { getRivalCm } from '../party/content/corpomole';
import { safeName } from './glyphs';
import { C, DISPLAY, box, brand, fit, pill, stage, txt } from './theme';

/** Corpo Mole: placar, lances e, no replay, quem amarelou em cada um. */
const RED = '#FF5A4F';
const upper = (s: string) => s.toLocaleUpperCase('pt-BR');

const outcome = (p: CorpoMolePlay) =>
  p.goal === null ? { label: 'A JOGAR', color: C.muted } : p.kind === 'ataque' ? (p.goal ? { label: 'GOL!', color: C.lime } : { label: 'PERDEU', color: C.muted }) : p.goal ? { label: 'GOL DELES', color: RED } : { label: 'SALVOU', color: C.lime };

export function corpoMoleImage(spec: Extract<ImageSpec, { kind: 'corpomole' }>): ReactElement {
  const s = spec.state;
  const replay = spec.view === 'replay';
  const rival = getRivalCm(s.rival);
  const rivalName = upper(fit(rival.name, 22));
  const shirt = (jid: string, soft: boolean) =>
    box(
      { alignItems: 'center', gap: 8, padding: '4px 12px 4px 4px', borderRadius: 14, backgroundColor: soft ? RED : 'rgba(255,255,255,0.09)' },
      txt(String(s.shirts[jid]), { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontSize: 24, color: C.ink, backgroundColor: soft ? C.white : C.lime }),
      txt(fit(safeName(cmName(s, jid), 10), 10), { fontSize: 24, fontWeight: 700, color: C.white }),
    );
  const row = (p: CorpoMolePlay) => {
    const end = outcome(p);
    const soft = p.picked.filter((j) => p.choices[j] === 'amarela');
    return box(
      { height: 118, alignItems: 'center', gap: 18, padding: '0 20px', borderRadius: 18, backgroundColor: C.panel, border: `2px solid ${replay && soft.length ? RED : C.panelLine}`, opacity: p.goal === null ? 0.45 : 1 },
      txt(`${p.minute}'`, { width: 84, fontFamily: DISPLAY, fontSize: 44, color: C.white }),
      box(
        { flexDirection: 'column', flexGrow: 1, gap: 6 },
        txt(fit(p.name, 30), { fontSize: 24, fontWeight: 700, color: C.muted }),
        box({ gap: 8 }, ...(p.picked.length ? p.picked.map((j) => shirt(j, replay && soft.includes(j))) : [txt(' ', { fontSize: 24 })])),
      ),
      txt(end.label, { fontFamily: DISPLAY, fontSize: 32, color: end.color, flexShrink: 0 }),
    );
  };
  const moles = s.moles.map((j) => `${s.shirts[j]} ${safeName(cmName(s, j), 14)}`);
  const status = replay ? 'REPLAY' : spec.view === 'var' ? 'INTERVALO' : `LANCE ${Math.min(s.round + 1, s.totalRounds)} DE ${s.totalRounds}`;
  const pens = s.shootout ? `Pênaltis: ${s.shootout.us} x ${s.shootout.them}` : s.expelled ? `Expulsa no intervalo: camisa ${s.shirts[s.expelled]}` : ' ';
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill(status, replay ? RED : C.lime, replay ? C.white : C.ink, 24)),
    txt('CORPO MOLE', { fontFamily: DISPLAY, fontSize: 84, lineHeight: 1.1, marginTop: 12 }),
    box(
      { alignItems: 'center', justifyContent: 'space-between', marginTop: 4, marginBottom: 6 },
      txt('NÓS', { width: 330, fontFamily: DISPLAY, fontSize: 44, color: C.lime }),
      txt(`${s.goals[0]} x ${s.goals[1]}`, { fontFamily: DISPLAY, fontSize: 96, lineHeight: 1.05 }),
      txt(rivalName, { width: 330, justifyContent: 'flex-end', textAlign: 'right', fontFamily: DISPLAY, fontSize: rivalName.length > 14 ? 32 : 44, lineHeight: 1.1, color: C.white }),
    ),
    txt(pens, { fontSize: 26, fontWeight: 700, color: C.muted, marginBottom: 14 }),
    box({ flexDirection: 'column', gap: 10 }, ...s.plays.map(row)),
    box(
      { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
      replay && moles.length
        ? txt(`A mala: ${moles.join(' e ')}`, { fontFamily: DISPLAY, fontSize: moles.length > 1 ? 40 : 48, color: RED })
        : txt(spec.note ?? 'Quem está fazendo corpo mole?', { fontFamily: DISPLAY, fontSize: 42, color: C.lime }),
    ),
  );
}
