import { createElement as h, type ReactElement } from 'react';
import type { ExplainExample, ExplainSpec, SextaPose } from '../game/types';
import { BODY, C, DISPLAY, H, W, ball, box, brand, fit, txt } from './theme';

/**
 * Sexta-Feira, a mascote do bot (plano 49): a Torcedora em adesivo chapado
 * (contorno preto, borda branca de figurinha). O desenho é SVG puro, em
 * coordenadas de 600×720 (busto, cortado embaixo), com poses e expressões.
 * Aparece só nas novidades, quando marcam o bot e no comando do admin.
 */

const LIME = C.lime;
const NIGHT = C.night;
const INK = '#0B1A12';
const PAPER = C.white;
const PINK = '#FF4FA3';
const CYAN = '#38BDF8';
const GOLD = '#FFC83D';
const GREEN = '#128A45';
const SKIN = '#8A5A3C';
const SKIN_D = '#6E452C';
const HAIR = '#2A1C16';
const MOUTH = '#4A1020';
const NOSE = '#4E2F1C';

const S = (c: string, w = 5) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const K = S(INK);
const uri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

/** Membro grosso com contorno: um traço preto largo e, por cima, a cor. */
function limb(d: string, w: number, color: string): string {
  return `<path d="${d}" fill="none" ${S(INK, w + 10)}/><path d="${d}" fill="none" ${S(color, w)}/>`;
}

function star(cx: number, cy: number, r: number, fill: string, sw = 3.5): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" ${S(INK, sw)}/>`;
}

/** Pixels soltos: ela é digital e "glitcha" nas pontas. */
function pixels(list: Array<[number, number, number, string]>): string {
  return list.map(([x, y, s, c]) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${c}" ${S(INK, 2.5)}/>`).join('');
}

// ---------- rosto ----------

let clipN = 0;
/** Olho aberto (íris verde-limão, o sinal de IA). lid: pálpebra baixa (0 a 1). dx/dy: para onde olha. */
function eyeOpen(cx: number, cy: number, side: 1 | -1, dx = 0, dy = 0, lid = 0): string {
  const id = `sxe${clipN++}`;
  const almond = `M${cx - 24} ${cy + 3} Q${cx} ${cy - 24} ${cx + 24} ${cy + 3} Q${cx} ${cy + 18} ${cx - 24} ${cy + 3} Z`;
  const o = cx + side * 25;
  const lidY = cy - 10 + lid * 20;
  const cover = lid
    ? `<path d="M${cx - 30} ${cy - 30} H${cx + 30} V${lidY + 3} Q${cx} ${lidY - 5} ${cx - 30} ${lidY + 3} Z" fill="${SKIN}"/>`
    : '';
  const upper = lid
    ? `<path d="M${cx - 26} ${lidY + 4} Q${cx} ${lidY - 5} ${cx + 26} ${lidY + 4}" fill="none" ${S(INK, 6)}/>`
    : `<path d="M${cx - 26} ${cy + 3} Q${cx} ${cy - 27} ${cx + 26} ${cy + 3}" fill="none" ${S(INK, 6)}/>`;
  return `<defs><clipPath id="${id}"><path d="${almond}"/></clipPath></defs>
  <path d="${almond}" fill="#FFFFFF"/>
  <g clip-path="url(#${id})">
    <circle cx="${cx + dx}" cy="${cy + dy}" r="13" fill="${LIME}" ${S(INK, 2.5)}/>
    <circle cx="${cx + dx}" cy="${cy + dy}" r="6.5" fill="${INK}"/>
    <circle cx="${cx + dx + 4.5}" cy="${cy + dy - 4.5}" r="3.6" fill="#FFFFFF"/>
    ${cover}
  </g>
  ${upper}
  <path d="M${o} ${cy + 1} l${side * 13} -8 M${o - side * 7} ${cy - 6 + lid * 8} l${side * 10} -12" fill="none" ${S(INK, 4.5)}/>`;
}

function eyeShut(cx: number, cy: number, side: 1 | -1): string {
  return `<path d="M${cx - 24} ${cy + 4} Q${cx} ${cy - 18} ${cx + 24} ${cy + 4}" fill="none" ${S(INK, 6.5)}/>
  <path d="M${cx + side * 24} ${cy + 4} l${side * 11} -6" ${S(INK, 4.5)}/>`;
}

const brow = (cx: number, cy: number, raise: number) =>
  `<path d="M${cx - 23} ${cy + 4} Q${cx} ${cy - 9 - raise} ${cx + 23} ${cy + 1}" fill="none" ${S(HAIR, 6.5)}/>`;

const MOUTHS = {
  riso: `<path d="M262 398 Q300 462 338 398 Q300 410 262 398 Z" fill="${MOUTH}" ${S(INK, 4)}/>
  <path d="M270 401 Q300 410 330 401 L327 412 Q300 419 273 412 Z" fill="#FFFFFF"/>
  <path d="M282 436 Q300 420 318 436 Q300 446 282 436 Z" fill="#FF6F91"/>`,
  sorriso: `<path d="M268 402 Q300 446 332 402 Q300 412 268 402 Z" fill="${MOUTH}" ${S(INK, 4)}/>
  <path d="M275 405 Q300 412 325 405 L322 414 Q300 420 278 414 Z" fill="#FFFFFF"/>`,
  lado: `<path d="M272 408 Q308 444 336 398 Q306 416 272 408 Z" fill="${MOUTH}" ${S(INK, 4)}/>
  <path d="M280 410 Q306 416 330 404 L327 413 Q306 422 283 418 Z" fill="#FFFFFF"/>`,
  aberta: `<path d="M276 400 Q300 456 324 400 Q300 392 276 400 Z" fill="${MOUTH}" ${S(INK, 4)}/>
  <path d="M281 401 Q300 396 319 401 L317 409 Q300 405 283 409 Z" fill="#FFFFFF"/>
  <path d="M286 434 Q300 421 314 434 Q300 445 286 434 Z" fill="#FF6F91"/>`,
  canto: `<path d="M276 414 Q302 424 328 404" fill="none" ${S(INK, 5.5)}/><path d="M325 400 Q334 403 332 412" fill="none" ${S(INK, 4)}/>`,
  leve: `<path d="M280 410 Q300 426 320 410" fill="none" ${S(INK, 5.5)}/>`,
};

type Expr = 'riso' | 'sorriso' | 'piscada' | 'desconfiada' | 'falando' | 'confiante' | 'baixo' | 'marrenta';

function expression(e: Expr): string {
  switch (e) {
    case 'riso':
      return brow(262, 304, 8) + brow(338, 304, 8) + eyeShut(262, 342, -1) + eyeShut(338, 342, 1) + MOUTHS.riso;
    case 'sorriso':
      return brow(262, 304, 7) + brow(338, 304, 7) + eyeOpen(262, 342, -1, 0, 1) + eyeOpen(338, 342, 1, 0, 1) + MOUTHS.sorriso;
    case 'piscada':
      return brow(262, 308, -2) + brow(338, 302, 11) + eyeShut(262, 344, -1) + eyeOpen(338, 342, 1, -2, 1) + MOUTHS.lado;
    case 'desconfiada':
      return brow(262, 309, -3) + brow(338, 298, 16) + eyeOpen(262, 342, -1, 8, -2, 0.42) + eyeOpen(338, 342, 1, 8, -2, 0.25) + MOUTHS.canto;
    case 'falando':
      return brow(262, 302, 11) + brow(338, 302, 11) + eyeOpen(262, 342, -1, 0, -1) + eyeOpen(338, 342, 1, 0, -1) + MOUTHS.aberta;
    case 'confiante':
      return brow(262, 306, 3) + brow(338, 302, 10) + eyeOpen(262, 342, -1, 0, 1, 0.45) + eyeOpen(338, 342, 1, 0, 1, 0.45) + MOUTHS.canto;
    case 'baixo':
      return brow(262, 304, 5) + brow(338, 304, 7) + eyeOpen(262, 342, -1, 3, 7, 0.38) + eyeOpen(338, 342, 1, 3, 7, 0.38) + MOUTHS.leve;
    case 'marrenta':
      // Uma sobrancelha lá em cima, olhar de canto por cima da pálpebra, meio sorriso e bola de chiclete.
      return brow(262, 311, -5) + brow(338, 294, 20) + eyeOpen(262, 342, -1, -6, 2, 0.5) + eyeOpen(338, 342, 1, -6, 1, 0.32) +
        `<path d="M270 416 Q290 424 312 414" fill="none" ${S(INK, 5.5)}/>
        <circle cx="336" cy="414" r="25" fill="#FF7EB9" ${S(INK, 4)}/>
        <ellipse cx="328" cy="405" rx="8" ry="5" fill="#FFFFFF" opacity="0.85" transform="rotate(-30 328 405)"/>`;
  }
}

// ---------- corpo ----------

function hairBack(): string {
  let curls = '';
  for (let a = 150; a <= 390; a += 16) {
    const r = (a * Math.PI) / 180;
    curls += `<circle cx="${(300 + 166 * Math.cos(r)).toFixed(1)}" cy="${(262 + 150 * Math.sin(r)).toFixed(1)}" r="${a % 32 ? 38 : 34}" fill="${HAIR}" ${S(INK, 4)}/>`;
  }
  return `${curls}
  <ellipse cx="300" cy="262" rx="166" ry="150" fill="${HAIR}"/>
  ${star(196, 200, 22, LIME)}${star(300, 136, 18, LIME)}${star(398, 214, 20, LIME)}
  ${pixels([[430, 120, 16, LIME], [458, 98, 12, CYAN], [454, 136, 9, PINK], [484, 112, 10, LIME], [476, 80, 8, LIME]])}`;
}

function torso(): string {
  return `<path d="M274 436 L326 436 L330 516 L270 516 Z" fill="${SKIN_D}" ${K}/>
  <path d="M60 720 C72 612 144 560 236 540 L364 540 C456 560 528 612 540 720 Z" fill="${LIME}" ${K}/>
  <path d="M244 538 L300 590 L356 538" fill="none" ${S(INK, 14)}/>
  <path d="M140 600 L170 720 M460 600 L430 720" ${S(GREEN, 12)}/>
  <path d="M252 560 C272 612 328 612 348 560" fill="none" stroke="${GOLD}" stroke-width="6" stroke-dasharray="1 10" stroke-linecap="round"/>
  <circle cx="300" cy="612" r="15" fill="#FFFFFF" ${S(INK, 3.5)}/><path d="M300 603 L308 609 L305 619 L295 619 L292 609 Z" fill="${INK}"/>
  <path d="M226 508 C232 566 368 566 374 508" fill="none" ${S(INK, 18)}/><path d="M226 508 C232 566 368 566 374 508" fill="none" ${S(LIME, 8)}/>
  <rect x="192" y="480" width="46" height="66" rx="18" fill="${INK}"/><rect x="204" y="494" width="22" height="38" rx="10" fill="${LIME}"/>
  <rect x="362" y="480" width="46" height="66" rx="18" fill="${INK}"/><rect x="374" y="494" width="22" height="38" rx="10" fill="${LIME}"/>`;
}

function head(e: Expr): string {
  return `<ellipse cx="216" cy="352" rx="17" ry="26" fill="${SKIN}" ${K}/>
  <ellipse cx="384" cy="352" rx="17" ry="26" fill="${SKIN}" ${K}/>
  <path d="M218 312 C218 214 382 214 382 312 L380 362 C376 424 342 458 300 458 C258 458 224 424 220 362 Z" fill="${SKIN}" ${K}/>
  <path d="M382 312 L380 362 C376 424 342 458 300 458 C334 440 356 410 362 360 L366 312 Z" fill="${SKIN_D}" opacity="0.45"/>
  <circle cx="214" cy="380" r="7" fill="${GOLD}" ${S(INK, 2.5)}/><circle cx="386" cy="380" r="7" fill="${GOLD}" ${S(INK, 2.5)}/>
  <path d="M220 290 C250 246 350 246 380 290 L386 262 C352 212 248 212 214 262 Z" fill="${LIME}" ${K}/>
  <path d="M218 276 C252 230 348 230 382 276" fill="none" ${S(INK, 6)}/>
  <path d="M232 372 L258 362 M342 362 L368 372" ${S(LIME, 8)}/>
  <path d="M234 388 L260 378 M340 378 L366 388" ${S(GREEN, 8)}/>
  <path d="M296 364 Q290 378 300 381 Q309 381 306 372" fill="none" ${S(NOSE, 4)}/>
  ${expression(e)}`;
}

// ---------- mãos (origem no pulso, dedos para cima) ----------

const at = (x: number, y: number, rot: number, body: string, scale = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})${scale !== 1 ? ` scale(${scale})` : ''}">${body}</g>`;

/** Mão aberta, palma para a frente (tchau). */
const OPEN_HAND = `
  <ellipse cx="-46" cy="-50" rx="15" ry="34" transform="rotate(-34 -46 -50)" fill="${SKIN}" ${K}/>
  <rect x="-42" y="-150" width="23" height="80" rx="11.5" transform="rotate(-8 -30 -80)" fill="${SKIN}" ${K}/>
  <rect x="-16" y="-164" width="24" height="90" rx="12" fill="${SKIN}" ${K}/>
  <rect x="10" y="-156" width="23" height="84" rx="11.5" transform="rotate(7 21 -80)" fill="${SKIN}" ${K}/>
  <rect x="32" y="-130" width="20" height="62" rx="10" transform="rotate(16 42 -80)" fill="${SKIN}" ${K}/>
  <path d="M-42 -4 C-48 -40 -46 -90 -6 -94 C36 -96 54 -70 48 -30 C46 -2 30 14 2 14 C-22 14 -38 10 -42 -4 Z" fill="${SKIN}" ${K}/>
  <path d="M-16 -38 Q4 -28 24 -44" fill="none" ${S(SKIN_D, 4)}/>`;

/** Punho fechado visto de frente (nós dos dedos para o leitor). */
const FIST = `
  <rect x="-42" y="-48" width="84" height="80" rx="28" fill="${SKIN}" ${K}/>
  <path d="M-16 -46 V-16 M6 -48 V-14 M27 -44 V-16" fill="none" ${S(INK, 4)}/>
  <path d="M-40 4 Q-4 -12 30 2" fill="none" ${S(INK, 4.5)}/>`;

/** Joinha: polegar para cima, dedos dobrados de lado. */
const THUMB_UP = `
  <rect x="-36" y="-124" width="32" height="92" rx="16" fill="${SKIN}" ${K}/>
  <path d="M-30 -114 h18" ${S(SKIN_D, 4)}/>
  <rect x="-46" y="-54" width="88" height="90" rx="26" fill="${SKIN}" ${K}/>
  <rect x="8" y="-52" width="46" height="24" rx="12" fill="${SKIN}" ${K}/>
  <rect x="8" y="-29" width="48" height="24" rx="12" fill="${SKIN}" ${K}/>
  <rect x="8" y="-6" width="46" height="24" rx="12" fill="${SKIN}" ${K}/>
  <rect x="8" y="17" width="40" height="22" rx="11" fill="${SKIN}" ${K}/>`;

/** Indicador para cima ("atenção!"). */
const POINT_UP = `
  <rect x="-24" y="-158" width="27" height="118" rx="13.5" fill="${SKIN}" ${K}/>
  <path d="M-18 -148 h14" ${S(SKIN_D, 4)}/>
  <rect x="-44" y="-58" width="88" height="90" rx="28" fill="${SKIN}" ${K}/>
  <path d="M10 -40 h30 M10 -16 h32 M10 8 h28" fill="none" ${S(INK, 4)}/>
  <path d="M-40 -6 Q-14 -24 12 -12" fill="none" ${S(INK, 4.5)}/>`;

/** Pulseira preta com fio rosa (a marca do pulso dela). */
const wristband = (x: number, y: number, rot: number, w = 76) =>
  at(x, y, rot, `<rect x="${-w / 2}" y="-15" width="${w}" height="30" rx="8" fill="${INK}"/><path d="M${-w / 2 + 6} 0 H${w / 2 - 6}" ${S(PINK, 6)}/>`);

/** Antebraço que sobe da borda de baixo até o pulso, com a manga da camisa no fim. */
function forearm(wx: number, wy: number, bx: number, bw = 64): string {
  const by = 760;
  const t = 0.78;
  const sx = wx + (bx - wx) * t;
  const sy = wy + (by - wy) * t;
  return limb(`M${wx} ${wy} L${bx} ${by}`, bw, SKIN) + limb(`M${sx.toFixed(1)} ${sy.toFixed(1)} L${bx} ${by}`, bw + 26, LIME);
}

// ---------- poses ----------

interface PoseArt {
  expr: Expr;
  /** Entre o cabelo e o tronco (braço que sai de dentro da camisa). */
  back?: string;
  /** Na frente de tudo. */
  front: string;
  /** Detalhes soltos em volta (traços de movimento etc.). */
  extra?: string;
}

/** A pose original: luva de espuma "nº 1". */
const NUMERO1 = `<g transform="translate(-60 0)">
  <path d="M112 492 L198 492 L214 760 L96 760 Z" fill="${SKIN}" ${K}/>
  <path d="M100 640 L212 640 L218 760 L90 760 Z" fill="${LIME}" ${K}/>
  <rect x="118" y="112" width="56" height="226" rx="28" fill="${LIME}" ${K}/>
  <path d="M86 340 C86 300 110 292 150 292 L190 292 C226 292 234 316 234 344 L234 430 C234 462 214 476 184 476 L124 476 C98 476 86 458 86 430 Z" fill="${LIME}" ${K}/>
  <ellipse cx="236" cy="372" rx="26" ry="44" fill="${LIME}" ${K} transform="rotate(-12 236 372)"/>
  <path d="M184 316 h40 M184 352 h44 M184 388 h42" fill="none" ${S(INK, 4)}/>
  <path d="M120 384 L144 366 L144 446 M124 446 L164 446" fill="none" ${S(INK, 11)}/>
  <rect x="100" y="468" width="112" height="34" rx="8" fill="${INK}"/><path d="M106 485 H206" ${S(PINK, 6)}/>
</g>`;

const MIC = `
  <defs><clipPath id="sxmic"><circle cx="0" cy="-36" r="32"/></clipPath></defs>
  <rect x="-14" y="-12" width="28" height="140" rx="11" fill="#33443B" ${K}/>
  <circle cx="0" cy="-36" r="32" fill="#D9E0DC" ${K}/>
  <g clip-path="url(#sxmic)"><path d="M-34 -50 H34 M-34 -36 H34 M-34 -22 H34 M-14 -70 V0 M0 -70 V0 M14 -70 V0" ${S('#8C9A93', 3)}/></g>
  <circle cx="0" cy="-36" r="32" fill="none" ${K}/>
  <rect x="-19" y="-6" width="38" height="20" rx="5" fill="${LIME}" ${K}/>`;

const PHONE = `
  <rect x="-58" y="-94" width="116" height="188" rx="20" fill="#1B2A22" ${K}/>
  <rect x="-47" y="-81" width="94" height="160" rx="12" fill="#163524"/>
  <rect x="-38" y="-68" width="58" height="18" rx="9" fill="${PAPER}"/>
  <rect x="-14" y="-42" width="54" height="18" rx="9" fill="${LIME}"/>
  <rect x="-38" y="-16" width="44" height="18" rx="9" fill="${PAPER}"/>
  <rect x="-10" y="10" width="50" height="18" rx="9" fill="${LIME}"/>
  <circle cx="-26" cy="52" r="4" fill="${PAPER}"/><circle cx="-12" cy="52" r="4" fill="${PAPER}"/><circle cx="2" cy="52" r="4" fill="${PAPER}"/>`;

function pose(p: SextaPose): PoseArt {
  switch (p) {
    case 'numero1':
      return { expr: 'riso', front: NUMERO1 };
    case 'tchau':
      return {
        expr: 'sorriso',
        front: forearm(118, 400, 150) + wristband(119, 404, -6) + at(116, 392, -12, OPEN_HAND),
        extra: `<path d="M24 210 Q8 250 20 292 M44 182 Q22 236 36 296" fill="none" ${S(LIME, 7)}/><path d="M196 190 Q214 230 206 270" fill="none" ${S(LIME, 7)}/>`,
      };
    case 'joinha':
      return {
        expr: 'piscada',
        front: forearm(494, 470, 462) + wristband(494, 474, 6, 80) + at(494, 452, 6, THUMB_UP),
        extra: `${star(560, 300, 16, LIME, 3)}${star(430, 330, 11, PAPER, 3)}`,
      };
    case 'atencao':
      return {
        expr: 'falando',
        front: forearm(488, 432, 456) + wristband(488, 436, 6, 80) + at(488, 412, 4, POINT_UP),
        extra: `<path d="M536 200 l26 -16 M548 236 l30 0 M536 272 l26 14" ${S(LIME, 7)}/>`,
      };
    case 'pensando':
      return {
        expr: 'desconfiada',
        front:
          limb('M372 520 L440 760', 64, SKIN) + limb('M424 704 L440 760', 90, LIME) + wristband(376, 530, 16, 74) +
          at(354, 486, -8, `<rect x="4" y="-112" width="24" height="94" rx="12" transform="rotate(10 16 -20)" fill="${SKIN}" ${K}/>
          <rect x="-44" y="-38" width="86" height="72" rx="26" fill="${SKIN}" ${K}/>
          <path d="M-36 -10 Q-8 -26 14 -16" fill="none" ${S(INK, 4.5)}/><path d="M-30 12 h40 M-28 24 h36" fill="none" ${S(SKIN_D, 4)}/>`),
        extra: pixels([[468, 300, 14, LIME], [500, 268, 11, LIME], [528, 240, 8, LIME]]),
      };
    case 'microfone':
      return {
        expr: 'falando',
        front: forearm(420, 540, 466) + wristband(422, 560, 10, 74) + at(392, 476, -26, MIC) +
          at(418, 530, -26, `<rect x="-36" y="-32" width="72" height="70" rx="24" fill="${SKIN}" ${K}/><path d="M-32 -12 h52 M-32 6 h54 M-32 24 h48" fill="none" ${S(INK, 4)}/>`),
        extra: `<path d="M448 360 q22 -14 40 0 M458 330 q34 -22 62 0" fill="none" ${S(LIME, 7)}/>`,
      };
    case 'comemorando':
      return {
        expr: 'riso',
        back: limb('M160 660 L84 440 L104 262', 62, SKIN) + limb('M440 660 L516 440 L496 262', 62, SKIN),
        front:
          wristband(103, 280, 6, 74) + wristband(497, 280, -6, 74) +
          at(104, 222, -6, FIST) + at(496, 222, 6, FIST),
        extra: `${star(40, 130, 18, LIME, 3)}${star(560, 120, 16, PAPER, 3)}${star(300, 70, 14, GOLD, 3)}`,
      };
    case 'celular':
      return {
        expr: 'baixo',
        front:
          limb('M232 660 L190 760', 62, SKIN) + limb('M368 656 L410 760', 62, SKIN) +
          limb('M206 722 L190 760', 88, LIME) + limb('M394 722 L410 760', 88, LIME) +
          at(300, 604, -6, PHONE) +
          at(236, 650, -20, `<rect x="-34" y="-36" width="64" height="66" rx="22" fill="${SKIN}" ${K}/><path d="M-6 -34 V-6 M12 -32 V-8" fill="none" ${S(INK, 4)}/>`) +
          at(364, 644, 16, `<rect x="-30" y="-36" width="64" height="66" rx="22" fill="${SKIN}" ${K}/><path d="M-6 -34 V-6 M12 -32 V-8" fill="none" ${S(INK, 4)}/>`) +
          `<ellipse cx="258" cy="612" rx="12" ry="20" transform="rotate(24 258 612)" fill="${SKIN}" ${K}/><ellipse cx="342" cy="604" rx="12" ry="20" transform="rotate(-20 342 604)" fill="${SKIN}" ${K}/>`,
      };
    case 'bracos':
      return {
        expr: 'confiante',
        front:
          limb('M148 600 L120 700', 80, LIME) + limb('M452 600 L480 700', 80, LIME) +
          limb('M112 690 L398 626', 62, SKIN) + wristband(372, 632, -12, 70) +
          limb('M488 690 L204 628', 62, SKIN) + wristband(228, 633, 12, 70),
      };
  }
}

/** Contorno branco de figurinha recortada + sombra. */
const STICKER = `<filter id="sxstk" x="-15%" y="-15%" width="130%" height="130%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="11" result="d"/>
  <feFlood flood-color="#FFFFFF"/><feComposite in2="d" operator="in" result="w"/>
  <feOffset in="d" dx="10" dy="12" result="o"/><feFlood flood-color="${INK}" flood-opacity="0.28"/><feComposite in2="o" operator="in" result="s"/>
  <feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>`;

/** Área do desenho: 640×740 (a figura em 600×720 + folga para o contorno; o corte de baixo é reto). */
export const ART_W = 640;
export const ART_H = 740;

/** SVG da Sexta-Feira na pose pedida (adesivo, cortado reto embaixo). */
export function sextaSvg(p: SextaPose): string {
  return characterSvg(pose(p));
}

/** Óculos escuros apoiados na faixa da cabeça (acessório da foto de perfil). */
const SHADES = `<g transform="rotate(-4 300 206)">
  <path d="M226 206 Q300 188 374 206" fill="none" ${S(INK, 7)}/>
  <rect x="228" y="190" width="64" height="40" rx="16" fill="${INK}" ${S(INK, 4)}/>
  <rect x="308" y="190" width="64" height="40" rx="16" fill="${INK}" ${S(INK, 4)}/>
  <path d="M240 200 l18 0 M320 200 l18 0" ${S(LIME, 5)}/>
  <path d="M292 206 h16" ${S(INK, 7)}/></g>`;

/**
 * Foto de perfil (quadrada, pensada para o recorte redondo do WhatsApp):
 * a Sexta marrenta, de braços cruzados, óculos na cabeça e chiclete.
 */
export function sextaPerfilSvg(size = 1080): string {
  const art = pose('bracos');
  const scale = (size / 1080) * 1.52;
  const w = ART_W * scale;
  const hgt = ART_H * scale;
  const left = (size - w) / 2;
  const top = size - hgt + 6 * scale;
  const c = size / 2;
  const u = size / 1080;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <radialGradient id="pfglow" cx="0.5" cy="0.42" r="0.55"><stop offset="0" stop-color="${LIME}" stop-opacity="0.55"/><stop offset="0.6" stop-color="${LIME}" stop-opacity="0.12"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></radialGradient>
    <pattern id="pfdots" width="${26 * u}" height="${26 * u}" patternUnits="userSpaceOnUse"><circle cx="${13 * u}" cy="${13 * u}" r="${4 * u}" fill="${LIME}"/></pattern>
    <radialGradient id="pffade" cx="1" cy="0" r="0.75"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.5"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    <mask id="pfmask"><rect width="${size}" height="${size}" fill="url(#pffade)"/></mask>
  </defs>
  <rect width="${size}" height="${size}" fill="${NIGHT}"/>
  <rect width="${size}" height="${size}" fill="url(#pfdots)" mask="url(#pfmask)"/>
  <circle cx="${c}" cy="${c * 0.92}" r="${c}" fill="url(#pfglow)"/>
  <circle cx="${c}" cy="${c}" r="${c - 22 * u}" fill="none" stroke="${LIME}" stroke-width="${12 * u}"/>
  <circle cx="${c}" cy="${c}" r="${c - 44 * u}" fill="none" stroke="${LIME}" stroke-width="${3 * u}" stroke-dasharray="${2 * u} ${16 * u}" stroke-linecap="round"/>
  ${pixels([[150, 250, 22, LIME], [118, 300, 14, CYAN], [178, 318, 12, PINK], [880, 760, 18, LIME], [920, 720, 12, CYAN]].map(([x, y, sz, col]) => [Number(x) * u, Number(y) * u, Number(sz) * u, String(col)] as [number, number, number, string]))}
  ${star(890 * u, 300 * u, 26 * u, LIME, 3)}${star(196 * u, 760 * u, 18 * u, PAPER, 3)}
  <svg x="${left}" y="${top}" width="${w}" height="${hgt}" viewBox="-20 -20 ${ART_W} ${ART_H}">${characterBody({ ...art, expr: 'marrenta', front: art.front + SHADES })}</svg>
</svg>`;
}

function characterSvg(art: PoseArt): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ART_W}" height="${ART_H}" viewBox="-20 -20 ${ART_W} ${ART_H}">${characterBody(art)}</svg>`;
}

function characterBody(art: PoseArt): string {
  clipN = 0;
  return `
  <defs>${STICKER}<clipPath id="sxcut"><rect x="-200" y="-200" width="1000" height="920"/></clipPath></defs>
  <g filter="url(#sxstk)"><g clip-path="url(#sxcut)">
    ${hairBack()}${art.back ?? ''}${torso()}${head(art.expr)}${art.front}
  </g></g>
  ${art.extra ?? ''}`;
}

const artImg = (p: SextaPose, scale: number, left: number, top: number) =>
  h('img', { src: uri(sextaSvg(p)), width: Math.round(ART_W * scale), height: Math.round(ART_H * scale), style: { position: 'absolute', left, top } });

// ---------- telas ----------

type Rect = [number, number, number, number];
const inside = (x: number, y: number, [x0, y0, x1, y1]: Rect) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

/** Luz verde atrás dela e confete só na área `zone`, fora dos retângulos `avoid` (onde há texto). */
function confettiSvg(cx: number, cy: number, spot: number, zone: Rect, avoid: Rect[] = []): string {
  const colors = [LIME, PINK, CYAN, '#FFFFFF', GOLD];
  let confetti = '';
  for (let i = 0; i < 90; i++) {
    const x = (i * 197) % W;
    const y = 20 + ((i * 113) % (H - 80));
    if (!inside(x, y, zone) || avoid.some((a) => inside(x, y, a))) continue;
    const r = (i * 47) % 180;
    confetti += `<rect x="${x}" y="${y}" width="${10 + (i % 3) * 4}" height="${18 + (i % 4) * 4}" rx="2" fill="${colors[i % colors.length]}" transform="rotate(${r} ${x} ${y})" opacity="0.55"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><radialGradient id="spot" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${LIME}" stop-opacity="0.32"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="${spot}" fill="url(#spot)"/>${confetti}</svg>`;
}

const BG = {
  width: W, height: H, position: 'relative' as const, fontFamily: BODY, color: PAPER, backgroundColor: NIGHT,
  backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(200,255,62,0.18) 0%, rgba(6,19,12,0) 42%), radial-gradient(circle at 100% 0%, rgba(56,189,248,0.14) 0%, rgba(6,19,12,0) 42%), linear-gradient(180deg, #0A2114 0%, #06130C 70%)',
};

const nameChip = () =>
  box({ flexDirection: 'column', backgroundColor: LIME, padding: '10px 22px', borderRadius: 16, transform: 'rotate(-3deg)', border: `4px solid ${NIGHT}` },
    txt('SEXTA-FEIRA', { fontFamily: DISPLAY, fontSize: 46, color: NIGHT, lineHeight: 1.05, letterSpacing: 1 }),
    txt('a assistente do grupo', { fontSize: 24, fontWeight: 700, color: NIGHT }));

/** Rabinho do balão (triângulo), apontando para baixo ou para a direita. */
const tail = (dir: 'down' | 'right') =>
  dir === 'down'
    ? h('img', { src: uri(`<svg xmlns="http://www.w3.org/2000/svg" width="90" height="56" viewBox="0 0 90 56"><path d="M0 0 L90 0 L58 56 Z" fill="${PAPER}"/></svg>`), width: 90, height: 56 })
    : h('img', { src: uri(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="80" viewBox="0 0 56 80"><path d="M0 0 L56 40 L0 80 Z" fill="${PAPER}"/></svg>`), width: 56, height: 80 });

/** Tamanho da letra do balão pelo tamanho do texto. */
export function bubbleFont(text: string): number {
  const n = text.length + (text.split('\n').length - 1) * 30;
  return n <= 60 ? 66 : n <= 110 ? 60 : n <= 160 ? 54 : n <= 220 ? 48 : n <= 280 ? 42 : 38;
}

/** A Sexta-Feira falando: balão em cima, ela grande embaixo. */
export function sextaFala(p: SextaPose, text: string): ReactElement {
  const scale = 1.2;
  const font = bubbleFont(text);
  const lines = text.split('\n').map((l) => l.trim()).filter((l, i, all) => l || (i > 0 && all[i - 1]));
  return box(
    BG,
    h('img', { src: uri(confettiSvg(540, 1000, 540, [0, 640, W, H])), width: W, height: H, style: { position: 'absolute', left: 0, top: 0 } }),
    artImg(p, scale, Math.round((W - ART_W * scale) / 2), H - Math.round(ART_H * scale) + Math.round(20 * scale)),
    box({ position: 'absolute', left: 48, top: 34, width: W - 96, justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), nameChip()),
    box(
      { position: 'absolute', left: 48, top: 160, width: W - 96, height: 474, flexDirection: 'column', justifyContent: 'flex-end' },
      box(
        { position: 'relative', flexDirection: 'column', backgroundColor: PAPER, color: NIGHT, borderRadius: 40, padding: '30px 40px', border: `6px solid ${LIME}` },
        ...lines.map((l) => txt(l || ' ', { fontSize: font, fontWeight: 700, lineHeight: 1.18 })),
        box({ position: 'absolute', left: 448, bottom: -54 }, tail('down')),
      ),
    ),
  );
}

/** Novidades com a Sexta-Feira: ela no alto à direita, os itens no painel embaixo. */
export function sextaNovidades(p: SextaPose, spec: { title: string; tag: string; text: string; rows: Array<{ head: string; lines: string[] }>; footer?: string }): ReactElement {
  const rows = spec.rows;
  const two = rows.length > 4;
  const totalLines = rows.reduce((a, r) => a + r.lines.length + 1, 0) / (two ? 2 : 1);
  // Painel: 1000 de largura, borda 4 e respiro 22 dos dois lados → 948 por dentro.
  const width = two ? 467 : 948;
  const room = (font: number) => Math.floor(((width - 36) / (font * 0.37)) * 0.95);
  const longest = Math.max(0, ...rows.flatMap((r) => r.lines.map((l) => l.length)));
  const byHeight = totalLines > 21 ? 20 : totalLines > 14 ? 24 : 28;
  const font = [28, 24, 20].find((f) => f <= byHeight && longest <= room(f)) ?? 20;
  const headSize = font + 4;
  const card = (r: { head: string; lines: string[] }) =>
    box(
      { flexDirection: 'column', width, backgroundColor: C.panel, border: `2px solid ${C.panelLine}`, borderRadius: 18, padding: '12px 18px' },
      txt(fit(r.head.toUpperCase(), Math.floor((width - 36) / (headSize * 0.44))), { fontFamily: DISPLAY, fontSize: headSize, color: LIME }),
      ...r.lines.map((l) => txt(fit(l, room(font)), { fontSize: font, fontWeight: 500, lineHeight: 1.25 })),
    );
  const scale = 0.76;
  return box(
    BG,
    h('img', { src: uri(confettiSvg(820, 260, 360, [600, 0, W, 560])), width: W, height: H, style: { position: 'absolute', left: 0, top: 0 } }),
    artImg(p, scale, W - Math.round(ART_W * scale) + 6, 14),
    box({ position: 'absolute', left: 56, top: 40 }, brand(0.75)),
    box({ position: 'absolute', left: 56, top: 112 }, txt(spec.tag.toUpperCase(), { backgroundColor: LIME, color: NIGHT, fontWeight: 700, fontSize: 24, letterSpacing: 3, padding: '6px 18px', borderRadius: 999 })),
    txt(spec.title.toUpperCase(), { position: 'absolute', left: 56, top: 158, fontFamily: DISPLAY, fontSize: 96, lineHeight: 1.05 }),
    box(
      { position: 'absolute', left: 56, top: 290, width: 520, flexDirection: 'column' },
      box(
        { position: 'relative', backgroundColor: PAPER, color: NIGHT, borderRadius: 30, padding: '20px 26px', border: `5px solid ${LIME}` },
        txt(spec.text, { fontSize: 30, fontWeight: 700, lineHeight: 1.2 }),
        box({ position: 'absolute', right: -50, top: 34 }, tail('right')),
      ),
    ),
    box(
      { position: 'absolute', left: 40, top: 560, width: W - 80, bottom: 40, flexDirection: 'column', backgroundColor: 'rgba(6,19,12,0.92)', border: `4px solid ${LIME}`, borderRadius: 30, padding: '22px 22px 18px' },
      box({ width: 948, flexWrap: 'wrap', gap: 14, alignContent: 'flex-start', flexGrow: 1 }, ...rows.map(card)),
      spec.footer ? txt(spec.footer, { fontSize: 24, color: C.muted, fontWeight: 500, marginTop: 10 }) : null,
    ),
  );
}

/** Bolinhas de 0 a 10 (5 por linha), para mostrar quantos jogadores há na faixa. */
function dotGrid(n: number, color: string): ReactElement {
  return box(
    { gap: 3, flexWrap: 'wrap', width: 5 * 12, flexShrink: 0 },
    ...Array.from({ length: 10 }, (_, i) => box({ width: 9, height: 9, borderRadius: 5, backgroundColor: i < n ? color : 'rgba(255,255,255,0.12)' })),
  );
}

function exampleCard(ex: ExplainExample, width: number): ReactElement {
  const labelW = 92;
  const cellW = Math.floor((width - 36 - labelW - 34 - 30) / 2);
  const cell = (n: number, win: boolean, color: string) =>
    box(
      {
        width: cellW, height: 62, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 8, flexShrink: 0,
        backgroundColor: win ? 'rgba(200,255,62,0.14)' : 'rgba(255,255,255,0.04)',
        border: `2px solid ${win ? LIME : 'rgba(255,255,255,0.12)'}`,
      },
      txt(n, { fontFamily: DISPLAY, fontSize: 36, color: win ? PAPER : C.muted }),
      dotGrid(n, color),
      win ? ball(22) : null,
    );
  const head = (who: { name: string; tag: string }, color: string) =>
    box(
      { width: cellW, flexDirection: 'column', alignItems: 'center' },
      txt(fit(who.name.toLocaleUpperCase('pt-BR'), 10), { fontFamily: DISPLAY, fontSize: 30, color }),
      txt(who.tag, { fontSize: 22, fontWeight: 700, color: C.muted }),
    );
  return box(
    { flexDirection: 'column', width, backgroundColor: C.panel, border: `2px solid ${C.panelLine}`, borderRadius: 18, padding: '14px 18px', gap: 10 },
    txt(ex.title.toLocaleUpperCase('pt-BR'), { fontFamily: DISPLAY, fontSize: 30, color: LIME }),
    box({ alignItems: 'flex-end', gap: 10 }, box({ width: labelW }), head(ex.a, CYAN), box({ width: 34 }), head(ex.b, PINK)),
    ...ex.rows.map((r) =>
      box(
        { alignItems: 'center', gap: 10 },
        txt(r.label.toLocaleUpperCase('pt-BR'), { width: labelW, flexShrink: 0, fontFamily: DISPLAY, fontSize: 22, color: C.muted }),
        cell(r.a, r.a > r.b, CYAN),
        txt('x', { width: 34, justifyContent: 'center', fontFamily: DISPLAY, fontSize: 26, color: C.muted }),
        cell(r.b, r.b > r.a, PINK),
      ),
    ),
    txt(ex.result, { marginTop: 4, alignSelf: 'center', backgroundColor: LIME, color: NIGHT, fontFamily: DISPLAY, fontSize: 32, padding: '4px 22px', borderRadius: 999 }),
  );
}

/**
 * "Me explique, Sexta": a Sexta no alto, os passos do jogo à esquerda, um
 * confronto de exemplo à direita e as regras de ouro embaixo.
 */
export function sextaExplica(spec: ExplainSpec): ReactElement {
  const scale = 0.62;
  const colW = 466;
  const step = (st: { head: string; line: string }, i: number) =>
    box(
      { gap: 14, alignItems: 'flex-start' },
      txt(i + 1, { width: 44, height: 44, flexShrink: 0, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: LIME, color: NIGHT, fontFamily: DISPLAY, fontSize: 26 }),
      box(
        { flexDirection: 'column', width: colW - 58 },
        txt(st.head.toLocaleUpperCase('pt-BR'), { fontFamily: DISPLAY, fontSize: 27, color: PAPER, lineHeight: 1.15 }),
        txt(st.line, { fontSize: 22, fontWeight: 500, color: '#D5E3D9', lineHeight: 1.22 }),
      ),
    );
  const tip = (t: { head: string; line: string }) =>
    box(
      { flexDirection: 'column', width: colW, backgroundColor: C.panel, border: `2px solid ${C.panelLine}`, borderRadius: 16, padding: '10px 16px' },
      txt(t.head.toLocaleUpperCase('pt-BR'), { fontFamily: DISPLAY, fontSize: 26, color: LIME }),
      txt(t.line, { fontSize: 22, fontWeight: 500, lineHeight: 1.22 }),
    );
  return box(
    BG,
    h('img', { src: uri(confettiSvg(860, 230, 330, [640, 0, W, 470])), width: W, height: H, style: { position: 'absolute', left: 0, top: 0 } }),
    artImg(spec.pose, scale, W - Math.round(ART_W * scale) + 4, 10),
    box({ position: 'absolute', left: 56, top: 40 }, brand(0.75)),
    box({ position: 'absolute', left: 56, top: 112 }, txt(spec.tag.toLocaleUpperCase('pt-BR'), { backgroundColor: LIME, color: NIGHT, fontWeight: 700, fontSize: 24, letterSpacing: 3, padding: '6px 18px', borderRadius: 999 })),
    txt(spec.title.toLocaleUpperCase('pt-BR'), { position: 'absolute', left: 56, top: 156, fontFamily: DISPLAY, fontSize: 96, lineHeight: 1.05 }),
    box(
      { position: 'absolute', left: 56, top: 288, width: 560, flexDirection: 'column' },
      box(
        { position: 'relative', backgroundColor: PAPER, color: NIGHT, borderRadius: 28, padding: '16px 24px', border: `5px solid ${LIME}` },
        txt(spec.text, { fontSize: 27, fontWeight: 700, lineHeight: 1.2 }),
        box({ position: 'absolute', right: -50, top: 26 }, tail('right')),
      ),
    ),
    box(
      { position: 'absolute', left: 40, top: 478, width: W - 80, bottom: 36, flexDirection: 'column', backgroundColor: 'rgba(6,19,12,0.92)', border: `4px solid ${LIME}`, borderRadius: 30, padding: '20px 22px 16px', gap: 16 },
      box(
        { gap: 16, alignItems: 'flex-start' },
        box({ flexDirection: 'column', width: colW, gap: 12 }, txt('COMO JOGA', { fontFamily: DISPLAY, fontSize: 30, color: LIME }), ...spec.steps.map(step)),
        spec.example ? exampleCard(spec.example, colW) : null,
      ),
      box({ width: colW * 2 + 16, flexWrap: 'wrap', gap: 12 }, ...spec.tips.map(tip)),
      txt(spec.footer, { marginTop: 'auto', fontSize: 23, fontWeight: 700, color: LIME, lineHeight: 1.2 }),
    ),
  );
}

/** Folha com todas as poses e o nome de cada uma (para o admin escolher). */
export function sextaPoses(poses: Array<{ pose: SextaPose; word: string }>): ReactElement {
  const scale = 0.4;
  const cell = (p: { pose: SextaPose; word: string }) =>
    box(
      { position: 'relative', width: 316, height: 336, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', backgroundColor: C.panel, border: `2px solid ${C.panelLine}`, borderRadius: 22, overflow: 'hidden' },
      h('img', { src: uri(sextaSvg(p.pose)), width: Math.round(ART_W * scale), height: Math.round(ART_H * scale), style: { position: 'absolute', left: Math.round((316 - ART_W * scale) / 2), top: 4 } }),
      txt(p.word, { position: 'relative', backgroundColor: LIME, color: NIGHT, fontWeight: 700, fontSize: 28, padding: '4px 16px', borderRadius: 999, marginBottom: 12 }),
    );
  return box(
    { ...BG, flexDirection: 'column', padding: '40px 40px' },
    box({ justifyContent: 'space-between', alignItems: 'center' }, brand(0.75), nameChip()),
    txt('POSES DA SEXTA-FEIRA', { fontFamily: DISPLAY, fontSize: 64, marginTop: 6 }),
    txt('Mande no grupo: sexta joinha: texto (ou sexta: texto)', { fontSize: 28, color: C.muted, fontWeight: 500, marginBottom: 14 }),
    box({ flexWrap: 'wrap', gap: 16 }, ...poses.map(cell)),
  );
}
