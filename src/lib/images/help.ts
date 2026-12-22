import type { ReactElement } from 'react';
import { CATEGORIES_LINE, DUEL_COMMANDS, GROUP_GAMES, IN_GAME_COMMANDS, NAMES_LINE } from '../game/commands';
import { C, DISPLAY, box, brand, pill, stage, txt } from './theme';

/** Imagem da ajuda: todos os comandos numa tela. */
const upper = (s: string) => s.toLocaleUpperCase('pt-BR');

function gameCard([command, what]: [string, string], compact: boolean, dense: boolean, tight: boolean, mini = false): ReactElement {
  return box(
    {
      flexDirection: 'column', justifyContent: 'center', width: 476, height: mini ? 34 : tight ? 38 : dense ? 42 : compact ? 47 : 54, padding: '0 16px', borderRadius: dense ? 10 : 12,
      backgroundColor: C.panel, border: `2px solid ${C.panelLine}`,
    },
    txt(upper(command), { fontFamily: DISPLAY, fontSize: mini ? 17 : tight ? 18 : dense ? 20 : compact ? 22 : 24, color: C.lime, lineHeight: 1.05 }),
    txt(what, { fontSize: mini ? 13 : tight ? 14 : dense ? 15 : compact ? 16 : 18, color: C.muted, fontWeight: 600, lineHeight: 1.1 }),
  );
}

function section(title: string, ...children: ReactElement[]): ReactElement {
  return box(
    { flexDirection: 'column', gap: 8, marginTop: 12 },
    txt(title, { fontSize: 22, fontWeight: 700, letterSpacing: 3, color: C.white }),
    ...children,
  );
}

export function helpMenu(): ReactElement {
  const half = Math.ceil(GROUP_GAMES.length / 2);
  // Com mais de 12 jogos por coluna, cartões e etiquetas mais baixos (tudo cabe na tela).
  const compact = half > 12;
  // Rodada 24: com mais de 15 por coluna, mais baixos ainda.
  const dense = half > 15;
  // Rodada 26: com mais de 18 por coluna, o mínimo que ainda se lê no celular.
  const tight = half > 18;
  // Rodada 31: com mais de 20 por coluna, cartões de 34 px.
  const mini = half > 20;
  const column = (list: typeof GROUP_GAMES) =>
    box({ flexDirection: 'column', gap: mini ? 2 : tight ? 3 : dense ? 4 : compact ? 5 : 6 }, ...list.map((g) => gameCard(g, compact, dense, tight, mini)));
  return stage(
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), pill('COMANDOS', C.lime, C.ink, 24)),
    section(
      'EM GRUPO · MANDE O COMANDO, DEPOIS ENTRAR E COMEÇAR',
      box({ gap: 16 }, column(GROUP_GAMES.slice(0, half)), column(GROUP_GAMES.slice(half))),
    ),
    section(
      '1 X 1',
      box({ gap: 10, flexWrap: 'wrap' }, ...DUEL_COMMANDS.map(([c, w]) =>
        box(
          { alignItems: 'center', gap: 10, padding: compact ? '5px 12px' : '8px 14px', borderRadius: 12, backgroundColor: C.panel, border: `2px solid ${C.panelLine}` },
          txt(upper(c), { fontFamily: DISPLAY, fontSize: compact ? 21 : 24, color: C.host }),
          txt(w, { fontSize: compact ? 17 : 19, color: C.muted, fontWeight: 600 }),
        ),
      )),
    ),
    section(
      'DURANTE O JOGO',
      box({ gap: 8, flexWrap: 'wrap' }, ...IN_GAME_COMMANDS.map((c) =>
        txt(upper(c), { fontFamily: DISPLAY, fontSize: compact ? 22 : 24, color: C.ink, backgroundColor: C.white, padding: compact ? '2px 12px' : '4px 14px', borderRadius: 10 }),
      )),
    ),
    box(
      { flexDirection: 'column', gap: 6, marginTop: 'auto', paddingTop: 14 },
      txt(CATEGORIES_LINE, { fontSize: 21, color: C.muted, fontWeight: 600, lineHeight: 1.2 }),
      txt(NAMES_LINE, { fontSize: 21, color: C.lime, fontWeight: 700, lineHeight: 1.2 }),
      txt('Também: REGRAS · MODOS · REGRAS EXTRAS · LIGAS · NOVIDADES · RANKING · RANKING B · FICHA <JOGADOR>', { fontSize: 21, color: C.white, fontWeight: 700 }),
    ),
  );
}
