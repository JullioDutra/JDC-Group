/* As 3 propostas de visual da Sexta-Feira, a assistente do grupo (plano, seção 49). Uso: npx tsx scripts/mascote-propostas.ts <pasta de saída>. Os desenhos daqui viram o módulo da mascote escolhida. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createElement as h, type CSSProperties, type ReactNode } from 'react';
import satori from 'satori';
import sharp from 'sharp';

const W = 1080;
const H = 1350;
const OUT = process.argv[2] ?? '.';
const LIME = '#C8FF3E';
const NIGHT = '#06130C';
const INK = '#0B1A12';
const PAPER = '#F4F8F1';
const PINK = '#FF4FA3';
const CYAN = '#38BDF8';
const GOLD = '#FFC83D';

async function fonts() {
  const dir = path.join(process.cwd(), 'assets', 'fonts');
  const f = (n: string) => readFile(path.join(dir, n));
  return [
    { name: 'Anton', data: await f('anton.woff'), weight: 400 as const, style: 'normal' as const },
    { name: 'Barlow', data: await f('barlow-500.woff'), weight: 500 as const, style: 'normal' as const },
    { name: 'Barlow', data: await f('barlow-700.woff'), weight: 700 as const, style: 'normal' as const },
  ];
}

const uri = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const box = (style: CSSProperties, ...children: ReactNode[]) => h('div', { style: { display: 'flex', ...style } }, ...children);
const txt = (s: string, style: CSSProperties = {}) => h('div', { style: { display: 'flex', ...style } }, s);
const abs = (left: number, top: number, style: CSSProperties, ...children: ReactNode[]) =>
  box({ position: 'absolute', left, top, ...style }, ...children);
const img = (svg: string, w: number, hh: number, style: CSSProperties = {}) => h('img', { src: uri(svg), width: w, height: hh, style });
const svgDoc = (w: number, hh: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}">${body}</svg>`;
const tag = (label: string, bg: string, color: string) =>
  txt(label, { backgroundColor: bg, color, fontFamily: 'Barlow', fontWeight: 700, fontSize: 24, letterSpacing: 3, padding: '8px 20px', borderRadius: 999 });
const nameChip = (bg: string, fg: string, sub: string) =>
  box({ flexDirection: 'column', backgroundColor: bg, padding: '10px 22px', borderRadius: 16, transform: 'rotate(-3deg)' },
    txt('SEXTA-FEIRA', { fontFamily: 'Anton', fontSize: 46, color: fg, lineHeight: 1.05, letterSpacing: 1 }),
    txt('a assistente do grupo', { fontSize: 24, fontWeight: 700, color: sub }));

// ---------- peças de desenho ----------
/** Acabamento do desenho: adesivo chapado, 3D de brinquedo ou base para pixel art (traço mais grosso). */
type Mode = 'flat' | 'toy' | 'pixel';
let MODE = 'flat' as Mode;
const S = (c: string, w = 5) => `stroke="${c}" stroke-width="${MODE === 'pixel' ? w * 1.8 : w}" stroke-linejoin="round" stroke-linecap="round"`;
const K = () => (MODE === 'toy' ? 'stroke="#000000" stroke-opacity="0.2" stroke-width="3" stroke-linejoin="round"' : S(INK));

/** No 3D, cada cor vira um degradê radial (luz em cima à esquerda) e a peça ganha volume. */
const toyColors = new Set<string>();
function fl(c: string): string {
  if (MODE !== 'toy') return c;
  toyColors.add(c);
  return `url(#t${c.slice(1)})`;
}
function mix(a: string, b: string, t: number): string {
  const p = (x: string) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const [ra, ga, ba] = p(a);
  const [rb, gb, bb] = p(b);
  return '#' + [ra + (rb - ra) * t, ga + (gb - ga) * t, ba + (bb - ba) * t].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}
const toyDefs = () =>
  [...toyColors].map((c) => `<radialGradient id="t${c.slice(1)}" cx="0.34" cy="0.28" r="0.85"><stop offset="0" stop-color="${mix(c, '#FFFFFF', 0.5)}"/><stop offset="0.45" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#000000', 0.38)}"/></radialGradient>`).join('');

function heart(cx: number, cy: number, s: number, fill: string): string {
  return `<path d="M${cx} ${cy + s * 0.9} C${cx - s * 0.2} ${cy + s * 0.7} ${cx - s} ${cy + s * 0.2} ${cx - s} ${cy - s * 0.3} C${cx - s} ${cy - s * 0.85} ${cx - s * 0.35} ${cy - s} ${cx} ${cy - s * 0.45} C${cx + s * 0.35} ${cy - s} ${cx + s} ${cy - s * 0.85} ${cx + s} ${cy - s * 0.3} C${cx + s} ${cy + s * 0.2} ${cx + s * 0.2} ${cy + s * 0.7} ${cx} ${cy + s * 0.9} Z" fill="${fill}" ${K()}/>`;
}

function star(cx: number, cy: number, r: number, fill: string, sw = 3): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" ${S(INK, sw)}/>`;
}

function sparkle(cx: number, cy: number, r: number, fill: string): string {
  return `<path d="M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z" fill="${fill}"/>`;
}

/** Pixels soltos: a Sexta-Feira é digital e "glitcha" nas pontas. */
function pixels(list: Array<[number, number, number, string]>): string {
  return list.map(([x, y, s, c]) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${c}" ${S(INK, 2.5)}/>`).join('');
}

let clipN = 0;
function eyeOpen(cx: number, cy: number, side: 1 | -1, dx = 0, dy = 0): string {
  const id = `eye${clipN++}`;
  const almond = `M${cx - 24} ${cy + 3} Q${cx} ${cy - 24} ${cx + 24} ${cy + 3} Q${cx} ${cy + 18} ${cx - 24} ${cy + 3} Z`;
  const o = cx + side * 25;
  return `<defs><clipPath id="${id}"><path d="${almond}"/></clipPath></defs>
  <path d="${almond}" fill="#FFFFFF"/>
  <g clip-path="url(#${id})">
    <circle cx="${cx + dx}" cy="${cy + dy}" r="13" fill="${LIME}" ${S(INK, 2.5)}/>
    <circle cx="${cx + dx}" cy="${cy + dy}" r="6.5" fill="${INK}"/>
    <circle cx="${cx + dx + 4.5}" cy="${cy + dy - 4.5}" r="3.6" fill="#FFFFFF"/>
  </g>
  <path d="M${cx - 26} ${cy + 3} Q${cx} ${cy - 27} ${cx + 26} ${cy + 3}" fill="none" ${S(INK, 6)}/>
  <path d="M${o} ${cy + 1} l${side * 13} -8 M${o - side * 7} ${cy - 8} l${side * 10} -12" fill="none" ${S(INK, 4.5)}/>`;
}

function eyeShut(cx: number, cy: number, side: 1 | -1): string {
  return `<path d="M${cx - 24} ${cy + 4} Q${cx} ${cy - 18} ${cx + 24} ${cy + 4}" fill="none" ${S(INK, 6.5)}/>
  <path d="M${cx + side * 24} ${cy + 4} l${side * 11} -6" ${S(INK, 4.5)}/>`;
}

const brow = (cx: number, cy: number, raise: number, c: string) =>
  `<path d="M${cx - 23} ${cy + 4} Q${cx} ${cy - 9 - raise} ${cx + 23} ${cy + 1}" fill="none" ${S(c, 6.5)}/>`;

function head(skin: string, skinD: string): string {
  return `<ellipse cx="216" cy="352" rx="17" ry="26" fill="${skin}" ${K()}/>
  <ellipse cx="384" cy="352" rx="17" ry="26" fill="${skin}" ${K()}/>
  <path d="M218 312 C218 214 382 214 382 312 L380 362 C376 424 342 458 300 458 C258 458 224 424 220 362 Z" fill="${skin}" ${K()}/>
  <path d="M382 312 L380 362 C376 424 342 458 300 458 C334 440 356 410 362 360 L366 312 Z" fill="${skinD}" opacity="0.45"/>`;
}

const nose = (c: string) => `<path d="M296 364 Q290 378 300 381 Q309 381 306 372" fill="none" ${S(c, 4)}/>`;
const blush = `<ellipse cx="243" cy="386" rx="20" ry="11" fill="#FF6F91" opacity="0.38"/><ellipse cx="357" cy="386" rx="20" ry="11" fill="#FF6F91" opacity="0.38"/>`;

/** Contorno branco de figurinha recortada + sombra. */
const STICKER = `<filter id="stk" x="-15%" y="-15%" width="130%" height="130%">
  <feMorphology in="SourceAlpha" operator="dilate" radius="11" result="d"/>
  <feFlood flood-color="#FFFFFF"/><feComposite in2="d" operator="in" result="w"/>
  <feOffset in="d" dx="10" dy="12" result="o"/><feFlood flood-color="${INK}" flood-opacity="0.28"/><feComposite in2="o" operator="in" result="s"/>
  <feMerge><feMergeNode in="s"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>`;

// ============================================================
// Visual 1: POP (coques limão, óculos de coração, língua de fora e "paz")
// ============================================================
function lookPop(): string {
  const skin = '#F0C29E';
  const skinD = '#D99A74';
  const hair = '#2A1C2E';
  const bun = (cx: number) => `<circle cx="${cx}" cy="196" r="58" fill="${LIME}" ${K()}/>
    <path d="M${cx - 32} 192 C${cx - 26} 158 ${cx + 24} 152 ${cx + 32} 184 C${cx + 38} 212 ${cx + 6} 232 ${cx - 12} 220 C${cx - 28} 208 ${cx - 14} 184 ${cx + 4} 192" fill="none" ${S('#7DB80F', 5)}/>`;
  return `
  ${pixels([[128, 132, 18, LIME], [104, 160, 12, CYAN], [140, 104, 10, PINK], [96, 120, 14, LIME], [80, 150, 8, LIME], [118, 84, 8, CYAN]])}
  ${bun(220)}${bun(380)}
  <ellipse cx="248" cy="240" rx="28" ry="13" fill="${PINK}" ${K()} transform="rotate(-35 248 240)"/>
  <ellipse cx="352" cy="240" rx="28" ry="13" fill="${PINK}" ${K()} transform="rotate(35 352 240)"/>
  <path d="M274 436 L326 436 L330 516 L270 516 Z" fill="${skinD}" ${K()}/>
  <path d="M60 720 C72 612 144 560 236 540 L364 540 C456 560 528 612 540 720 Z" fill="${INK}" ${K()}/>
  <path d="M246 538 L300 604 L354 538" fill="none" ${S(LIME, 16)}/>
  <path d="M110 646 L136 720 M200 600 L214 640" ${S(PINK, 10)}/>
  ${star(176, 650, 24, LIME)}
  ${head(skin, skinD)}
  <path d="M214 322 C206 236 256 200 300 200 C344 200 394 236 386 322 C378 282 356 254 326 248 L300 226 L274 248 C244 254 222 282 214 322 Z" fill="${hair}" ${K()}/>
  <path d="M222 296 C206 340 208 396 228 434 C232 404 226 356 236 318 Z" fill="${hair}" ${K()}/>
  <path d="M378 296 C394 340 392 396 372 434 C368 404 374 356 364 318 Z" fill="${hair}" ${K()}/>
  <circle cx="212" cy="400" r="23" fill="none" ${S(GOLD, 7)}/><circle cx="388" cy="400" r="23" fill="none" ${S(GOLD, 7)}/>
  ${heart(266, 246, 30, PINK)}${heart(334, 246, 30, PINK)}
  <path d="M292 242 Q300 234 308 242" fill="none" ${K()}/>
  <path d="M252 236 q8 -8 16 -4 M320 236 q8 -8 16 -4" fill="none" ${S('#FFFFFF', 4)} opacity="0.85"/>
  ${brow(262, 306, 0, hair)}${brow(338, 300, 9, hair)}
  ${eyeShut(262, 342, -1)}
  ${eyeOpen(338, 340, 1, 1, 0)}
  ${star(234, 380, 10, LIME, 2.5)}${star(252, 398, 6.5, PINK, 2)}
  ${[[276, 366], [284, 373], [318, 368], [326, 375], [333, 365]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="5" fill="#C27A56"/>`).join('')}
  ${nose('#B8805C')}
  ${blush}
  <path d="M268 402 Q300 446 332 402 Q300 412 268 402 Z" fill="#5A1630" ${S(INK, 4)}/>
  <path d="M276 404 Q300 412 324 404 L321 413 Q300 419 279 413 Z" fill="#FFFFFF"/>
  <path d="M287 419 C285 454 317 454 315 419 Q301 425 287 419 Z" fill="#FF6F91" ${S(INK, 4)}/>
  <path d="M301 425 L301 442" ${S('#E0446E', 3)}/>
  <path d="M456 470 L436 384" ${S(INK, 31)}/><path d="M456 470 L436 384" ${S(skin, 21)}/>
  <path d="M480 470 L498 382" ${S(INK, 31)}/><path d="M480 470 L498 382" ${S(skin, 21)}/>
  <circle cx="437.5" cy="390" r="7" fill="${LIME}" ${S(INK, 2.5)}/><circle cx="497" cy="388" r="7" fill="${PINK}" ${S(INK, 2.5)}/>
  <path d="M448 514 L502 516 L526 650 L470 650 Z" fill="${skin}" ${K()}/>
  <path d="M462 640 L530 640 L548 720 L444 720 Z" fill="${INK}" ${K()}/>
  <path d="M466 646 L528 646" ${S(PINK, 8)}/>
  <path d="M440 516 C430 490 438 462 462 458 C486 454 508 468 508 494 C508 520 490 534 470 534 C454 534 446 528 440 516 Z" fill="${skin}" ${K()}/>
  <path d="M458 482 q14 -7 28 0 M456 500 q14 -7 28 0" fill="none" ${S(skinD, 4)}/>
  <path d="M446 498 C430 492 430 474 448 472" fill="none" ${S(INK, 4)}/>`;
}

// ============================================================
// Visual 2: Y2K (cabelo bicolor, piranhas de borboleta, oclinhos rosa na ponta do nariz)
// ============================================================
function lookY2K(): string {
  const skin = '#C98E66';
  const skinD = '#A9714B';
  const dark = '#1B1F2A';
  const fly = (cx: number, cy: number, rot: number, c: string) => `<g transform="rotate(${rot} ${cx} ${cy})">
    <ellipse cx="${cx - 11}" cy="${cy - 6}" rx="12" ry="10" fill="${c}" ${S(INK, 3)}/><ellipse cx="${cx + 11}" cy="${cy - 6}" rx="12" ry="10" fill="${c}" ${S(INK, 3)}/>
    <ellipse cx="${cx - 8}" cy="${cy + 8}" rx="8" ry="7" fill="${c}" ${S(INK, 3)}/><ellipse cx="${cx + 8}" cy="${cy + 8}" rx="8" ry="7" fill="${c}" ${S(INK, 3)}/>
    <rect x="${cx - 3}" y="${cy - 14}" width="6" height="28" rx="3" fill="${INK}"/></g>`;
  const bolt = (x: number) => `<path d="M${x} 378 L${x - 11} 404 L${x + 2} 404 L${x - 9} 432 L${x + 15} 397 L${x + 2} 397 L${x + 10} 378 Z" fill="${LIME}" ${S(INK, 3)}/>`;
  return `
  <defs><linearGradient id="iri" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#D9C8FF"/><stop offset="0.45" stop-color="#A8ECFF"/><stop offset="0.75" stop-color="#E6FFB0"/><stop offset="1" stop-color="#FFC4E6"/>
  </linearGradient></defs>
  <path d="M300 176 C232 176 198 226 198 304 C196 420 186 540 178 640 C210 664 250 664 272 640 L276 470 L300 470 Z" fill="${LIME}" ${K()}/>
  <path d="M300 176 C368 176 402 226 402 304 C404 420 414 540 422 640 C390 664 350 664 328 640 L324 470 L300 470 Z" fill="${dark}" ${K()}/>
  <path d="M276 436 L324 436 L328 500 L272 500 Z" fill="${skinD}" ${K()}/>
  <path d="M40 720 C46 596 126 532 232 516 L368 516 C474 532 554 596 560 720 Z" fill="url(#iri)" ${K()}/>
  <path d="M70 640 C190 604 410 604 530 640 M54 700 C190 664 410 664 546 700" fill="none" ${S('#FFFFFF', 4)} opacity="0.8"/>
  <path d="M300 566 V720" ${S(INK, 4)}/>
  <path d="M228 468 C258 490 342 490 372 468 L392 566 C330 592 270 592 208 566 Z" fill="url(#iri)" ${K()}/>
  <path d="M236 500 C270 518 330 518 364 500" fill="none" ${S('#FFFFFF', 4)} opacity="0.8"/>
  ${head(skin, skinD)}
  <path d="M300 198 C252 198 216 232 214 304 C212 350 218 392 226 422 C234 368 240 306 264 266 C278 244 292 236 300 234 Z" fill="${LIME}" ${K()}/>
  <path d="M300 198 C348 198 384 232 386 304 C388 350 382 392 374 422 C366 368 360 306 336 266 C322 244 308 236 300 234 Z" fill="${dark}" ${K()}/>
  <path d="M286 214 C262 226 244 252 236 290 M314 214 C338 226 356 252 364 290" fill="none" ${S('#7DB80F', 3)}/>
  ${fly(240, 250, -20, CYAN)}${fly(366, 262, 18, PINK)}
  ${pixels([[176, 182, 16, LIME], [150, 208, 12, CYAN], [166, 150, 10, PINK], [136, 176, 12, LIME], [124, 210, 8, LIME], [146, 134, 8, LIME]])}
  ${bolt(214)}${bolt(386)}
  ${brow(262, 306, 2, dark)}${brow(338, 296, 13, dark)}
  ${eyeOpen(262, 340, -1, 4, -4)}
  ${eyeOpen(338, 340, 1, 4, -4)}
  ${nose('#8E5A3A')}
  <ellipse cx="270" cy="374" rx="23" ry="12" fill="${PINK}" fill-opacity="0.85" ${S(INK, 4)}/>
  <ellipse cx="330" cy="374" rx="23" ry="12" fill="${PINK}" fill-opacity="0.85" ${S(INK, 4)}/>
  <path d="M293 372 Q300 366 307 372 M247 372 L230 362 M353 372 L370 362" fill="none" ${S(INK, 4)}/>
  <path d="M258 370 l8 -4 M318 370 l8 -4" ${S('#FFFFFF', 3)} opacity="0.9"/>
  ${sparkle(238, 352, 9, '#FFFFFF')}${sparkle(364, 350, 7, CYAN)}${sparkle(226, 330, 5, '#FFFFFF')}
  <path d="M276 404 Q290 397 300 401 Q312 395 328 397 Q324 412 300 415 Q284 415 276 404 Z" fill="#D14A7A" ${S(INK, 3.5)}/>
  <path d="M278 405 Q302 410 327 398" fill="none" ${S('#8E2350', 3)}/>
  <ellipse cx="292" cy="410" rx="7" ry="2.8" fill="#FFFFFF" opacity="0.85"/>
  <path d="M332 394 q6 4 4 11" fill="none" ${S('#8E5A3A', 3.5)}/>`;
}

// ============================================================
// Visual 3: TORCEDORA (black power com faixa, pintura no rosto, fone no pescoço, mão de espuma)
// ============================================================
function lookTorcedora(): string {
  const skin = '#8A5A3C';
  const skinD = '#6E452C';
  const hair = '#2A1C16';
  const toy = MODE === 'toy';
  let curls = '';
  for (let a = 150; a <= 390; a += 16) {
    const r = (a * Math.PI) / 180;
    curls += `<circle cx="${(300 + 166 * Math.cos(r)).toFixed(1)}" cy="${(262 + 150 * Math.sin(r)).toFixed(1)}" r="${a % 32 ? 38 : 34}" fill="${fl(hair)}" ${toy ? K() : S(INK, 4)}/>`;
  }
  const limeCurls = [[196, 200, 22], [300, 136, 18], [398, 214, 20]].map(([x, y, r]) => star(x, y, r, fl(LIME), 3.5)).join('');
  const shine = toy
    ? `<g filter="url(#blur5)" opacity="0.75">
    <ellipse cx="262" cy="282" rx="34" ry="12" fill="#FFFFFF" transform="rotate(-18 262 282)"/>
    <ellipse cx="236" cy="168" rx="40" ry="16" fill="#FFFFFF" opacity="0.45" transform="rotate(-30 236 168)"/>
    <ellipse cx="132" cy="190" rx="8" ry="46" fill="#FFFFFF"/>
    <ellipse cx="112" cy="356" rx="10" ry="30" fill="#FFFFFF"/>
    <ellipse cx="256" cy="240" rx="30" ry="6" fill="#FFFFFF" transform="rotate(-24 256 240)"/></g>
  <ellipse cx="300" cy="462" rx="56" ry="14" fill="#000000" opacity="0.3" filter="url(#blur5)"/>`
    : '';
  return `
  ${curls}
  <ellipse cx="300" cy="262" rx="166" ry="150" fill="${fl(hair)}"/>
  ${limeCurls}
  ${pixels([[430, 120, 16, LIME], [458, 98, 12, CYAN], [454, 136, 9, PINK], [484, 112, 10, LIME], [476, 80, 8, LIME]])}
  <path d="M274 436 L326 436 L330 516 L270 516 Z" fill="${fl(skinD)}" ${K()}/>
  <path d="M60 720 C72 612 144 560 236 540 L364 540 C456 560 528 612 540 720 Z" fill="${fl(LIME)}" ${K()}/>
  <path d="M244 538 L300 590 L356 538" fill="none" ${S(INK, 14)}/>
  <path d="M140 600 L170 720 M460 600 L430 720" ${S('#128A45', 12)}/>
  <path d="M252 560 C272 612 328 612 348 560" fill="none" stroke="${GOLD}" stroke-width="6" stroke-dasharray="1 10" stroke-linecap="round"/>
  <circle cx="300" cy="612" r="15" fill="${fl('#FFFFFF')}" ${S(INK, 3.5)}/><path d="M300 603 L308 609 L305 619 L295 619 L292 609 Z" fill="${INK}"/>
  <path d="M226 508 C232 566 368 566 374 508" fill="none" ${S(INK, 18)}/><path d="M226 508 C232 566 368 566 374 508" fill="none" ${S(LIME, 8)}/>
  <rect x="192" y="480" width="46" height="66" rx="18" fill="${fl(INK)}"/><rect x="204" y="494" width="22" height="38" rx="10" fill="${fl(LIME)}"/>
  <rect x="362" y="480" width="46" height="66" rx="18" fill="${fl(INK)}"/><rect x="374" y="494" width="22" height="38" rx="10" fill="${fl(LIME)}"/>
  ${head(skin, skinD)}
  <circle cx="214" cy="380" r="7" fill="${fl(GOLD)}" ${S(INK, 2.5)}/><circle cx="386" cy="380" r="7" fill="${fl(GOLD)}" ${S(INK, 2.5)}/>
  <path d="M220 290 C250 246 350 246 380 290 L386 262 C352 212 248 212 214 262 Z" fill="${fl(LIME)}" ${K()}/>
  <path d="M218 276 C252 230 348 230 382 276" fill="none" ${S(INK, 6)}/>
  ${brow(262, 304, 8, hair)}${brow(338, 304, 8, hair)}
  ${eyeShut(262, 342, -1)}${eyeShut(338, 342, 1)}
  <path d="M232 372 L258 362 M342 362 L368 372" ${S(LIME, 8)}/>
  <path d="M234 388 L260 378 M340 378 L366 388" ${S('#128A45', 8)}/>
  ${nose('#4E2F1C')}
  <path d="M262 398 Q300 462 338 398 Q300 410 262 398 Z" fill="#4A1020" ${S(INK, 4)}/>
  <path d="M270 401 Q300 410 330 401 L327 412 Q300 419 273 412 Z" fill="#FFFFFF"/>
  <path d="M282 436 Q300 420 318 436 Q300 446 282 436 Z" fill="#FF6F91"/>
  <g transform="translate(-60 0)">
  <path d="M112 492 L198 492 L214 720 L96 720 Z" fill="${fl(skin)}" ${K()}/>
  <path d="M100 640 L212 640 L216 720 L92 720 Z" fill="${fl(LIME)}" ${K()}/>
  <rect x="118" y="112" width="56" height="226" rx="28" fill="${fl(LIME)}" ${K()}/>
  <path d="M86 340 C86 300 110 292 150 292 L190 292 C226 292 234 316 234 344 L234 430 C234 462 214 476 184 476 L124 476 C98 476 86 458 86 430 Z" fill="${fl(LIME)}" ${K()}/>
  <ellipse cx="236" cy="372" rx="26" ry="44" fill="${fl(LIME)}" ${K()} transform="rotate(-12 236 372)"/>
  <path d="M184 316 h40 M184 352 h44 M184 388 h42" fill="none" ${toy ? S('#6F9A12', 4) : S(INK, 4)}/>
  <path d="M120 384 L144 366 L144 446 M124 446 L164 446" fill="none" ${S(INK, 11)}/>
  <rect x="100" y="468" width="112" height="34" rx="8" fill="${fl(INK)}"/><path d="M106 485 H206" ${S(PINK, 6)}/>
  </g>
  ${shine}`;
}

// ============================================================
// Telas
// ============================================================
function rays(cx: number, cy: number, n: number, r: number, color: string, op: number): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i * 2 * Math.PI) / n;
    const a1 = a0 + Math.PI / n;
    const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    s += `<path d="M${cx} ${cy} L${p(a0)} L${p(a1)} Z" fill="${color}" opacity="${op}"/>`;
  }
  return s;
}

function popArt(): string {
  return svgDoc(W, H, `
  <defs>${STICKER}<pattern id="ht" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="3.2" fill="${INK}" opacity="0.12"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="${LIME}"/>
  ${rays(540, 880, 28, 1600, PINK, 0.9)}
  <rect width="${W}" height="${H}" fill="url(#ht)"/>
  <circle cx="540" cy="900" r="380" fill="${LIME}" ${S(INK, 7)}/>
  <circle cx="540" cy="900" r="380" fill="url(#ht)"/>
  ${star(110, 560, 34, '#FFFFFF', 5)}${star(980, 620, 26, CYAN, 5)}${sparkle(940, 500, 26, '#FFFFFF')}${sparkle(150, 760, 20, INK)}
  <g filter="url(#stk)" transform="translate(150 410) scale(1.3)">${lookPop()}</g>`);
}

function imagePop() {
  return box(
    { width: W, height: H, position: 'relative', fontFamily: 'Barlow', color: INK },
    img(popArt(), W, H, { position: 'absolute', left: 0, top: 0 }),
    abs(56, 44, { justifyContent: 'space-between', width: W - 112, alignItems: 'center' },
      tag('PROPOSTA 1 · POP', INK, LIME),
      txt('ABERTURA DE JOGO', { fontWeight: 700, fontSize: 22, letterSpacing: 4 })),
    abs(56, 108, { flexDirection: 'column', width: W - 112, backgroundColor: PAPER, border: `6px solid ${INK}`, borderRadius: 34, padding: '22px 30px', boxShadow: `10px 10px 0 ${INK}` },
      txt('PROTOCOLO IMPOSTOR NO AR, CHEFE!', { fontFamily: 'Anton', fontSize: 66, lineHeight: 1.05 }),
      txt('9 jogadores, 1 mentiroso. Eu já sei quem é, mas não conto. Às 21:30.', { fontSize: 32, fontWeight: 700, lineHeight: 1.25, marginTop: 8 })),
    abs(60, 1214, {}, nameChip(INK, LIME, PAPER)),
  );
}

function y2kArt(): string {
  let grid = '';
  for (let y = 40; y < H; y += 54) for (let x = 30; x < W; x += 54) grid += `<circle cx="${x}" cy="${y}" r="2.2" fill="#FFFFFF" opacity="0.55"/>`;
  return svgDoc(W, H, `
  <defs>${STICKER}
    <linearGradient id="sky" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#CBB8FF"/><stop offset="0.5" stop-color="#9FE8FF"/><stop offset="1" stop-color="${LIME}"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${grid}
  <circle cx="560" cy="1010" r="400" fill="#FFFFFF" opacity="0.45"/>
  ${sparkle(130, 640, 40, '#FFFFFF')}${sparkle(960, 560, 30, '#FFFFFF')}${sparkle(990, 900, 18, PINK)}${sparkle(90, 940, 22, CYAN)}${star(900, 720, 22, PINK, 4)}
  <g filter="url(#stk)" transform="translate(165 470) scale(1.25)">${lookY2K()}</g>`);
}

function imageY2K() {
  return box(
    { width: W, height: H, position: 'relative', fontFamily: 'Barlow', color: INK },
    img(y2kArt(), W, H, { position: 'absolute', left: 0, top: 0 }),
    abs(56, 44, { justifyContent: 'space-between', width: W - 112, alignItems: 'center' },
      tag('PROPOSTA 2 · Y2K', INK, LIME),
      txt('AVISO NO PRIVADO', { fontWeight: 700, fontSize: 22, letterSpacing: 4 })),
    abs(56, 108, {}, txt('FALTAM 5 MINUTOS!', { fontFamily: 'Anton', fontSize: 110, lineHeight: 1 })),
    abs(56, 252, {
      flexDirection: 'column', width: W - 112, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 30, padding: '20px 28px', gap: 6,
      border: `5px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`,
    },
      box({ alignItems: 'center', gap: 14 },
        txt('S', { width: 46, height: 46, borderRadius: 14, backgroundColor: PINK, color: '#FFFFFF', fontFamily: 'Anton', fontSize: 30, alignItems: 'center', justifyContent: 'center' }),
        txt('SEXTA-FEIRA', { fontWeight: 700, fontSize: 26, letterSpacing: 3 }),
        txt('agora', { fontSize: 24, color: '#5B6B60' })),
      txt('O Impostor começa às 21:30 no grupo.', { fontSize: 36, fontWeight: 700, marginTop: 4 }),
      txt('Pelos meus cálculos, 3 de vocês vão chegar atrasados. Não seja um deles, tá?', { fontSize: 32, fontWeight: 500, lineHeight: 1.25 })),
    abs(60, 1214, {}, nameChip(PINK, '#FFFFFF', '#FFFFFF')),
  );
}

function torcidaArt(): string {
  const colors = [LIME, PINK, CYAN, '#FFFFFF', GOLD];
  let confetti = '';
  for (let i = 0; i < 46; i++) {
    const x = (i * 197) % W;
    const y = 20 + ((i * 113) % 800);
    const r = (i * 47) % 180;
    confetti += `<rect x="${x}" y="${y}" width="${10 + (i % 3) * 4}" height="${18 + (i % 4) * 4}" rx="2" fill="${colors[i % colors.length]}" transform="rotate(${r} ${x} ${y})" opacity="0.9"/>`;
  }
  return svgDoc(W, H, `
  <defs>${STICKER}<radialGradient id="spot" cx="0.5" cy="0.4" r="0.5"><stop offset="0" stop-color="${LIME}" stop-opacity="0.35"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></radialGradient></defs>
  <circle cx="540" cy="460" r="520" fill="url(#spot)"/>
  ${confetti}
  <g filter="url(#stk)" transform="translate(250 74) scale(1.05)">${lookTorcedora()}</g>`);
}

function imageTorcida() {
  const row = (pos: string, name: string, pts: string, first = false) =>
    box({ alignItems: 'center', gap: 18, backgroundColor: first ? LIME : '#E6EDE2', borderRadius: 14, padding: '8px 20px' },
      txt(pos, { fontSize: 34, fontWeight: 700, width: 56 }),
      txt(name, { fontSize: 34, fontWeight: 700, flexGrow: 1 }),
      txt(pts, { fontFamily: 'Anton', fontSize: 34 }));
  return box(
    {
      width: W, height: H, position: 'relative', fontFamily: 'Barlow', color: PAPER, backgroundColor: NIGHT,
      backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(200,255,62,0.20) 0%, rgba(6,19,12,0) 42%), radial-gradient(circle at 100% 0%, rgba(56,189,248,0.16) 0%, rgba(6,19,12,0) 42%), linear-gradient(180deg, #0A2114 0%, #06130C 70%)',
    },
    img(torcidaArt(), W, H, { position: 'absolute', left: 0, top: 0 }),
    abs(56, 30, { justifyContent: 'space-between', width: W - 112, alignItems: 'center' },
      tag('PROPOSTA 3 · TORCEDORA', LIME, NIGHT),
      txt('RESULTADO DA RODADA', { fontWeight: 700, fontSize: 22, letterSpacing: 4, color: '#93AD9C' })),
    abs(56, 880, { width: W - 112, flexDirection: 'column', backgroundColor: PAPER, color: NIGHT, borderRadius: 28, padding: '22px 30px', gap: 10, border: `5px solid ${LIME}` },
      txt('Rodada encerrada! Os números, chefe:', { fontSize: 34, fontWeight: 700 }),
      row('1º', 'Carlão', '42 PTS', true),
      row('2º', 'Fernanda', '38 PTS'),
      row('3º', 'Juninho', '31 PTS'),
      txt('Juninho, amei a coragem. Os números, nem tanto.', { fontSize: 28, fontWeight: 500, color: '#3E4E44', marginTop: 4 })),
    abs(700, 790, {}, nameChip(LIME, NIGHT, NIGHT)),
  );
}

// ============================================================
// Torcedora em PIXEL ART: a tela inteira é desenhada e depois vira pixel (1 pixel = 6x6)
// ============================================================
const PIX = 6;
const PIX_PAL = [
  '#06130C', '#0B1A12', '#10163A', '#1F2A6B', '#34408F', '#2A2F4A', '#454B6E', '#128A45', '#0F7A3C',
  LIME, '#7DB80F', '#FFFFFF', '#8A5A3C', '#6E452C', '#2A1C16', '#4A1020', '#FF6F91', PINK, CYAN, GOLD,
].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));

function pixelArt(): string {
  let stars = '';
  for (let i = 0; i < 40; i++) stars += `<rect x="${(i * 211) % W}" y="${(i * 97) % 560}" width="${i % 3 ? 7 : 12}" height="${i % 3 ? 7 : 12}" fill="#FFFFFF"/>`;
  let crowd = '';
  for (let row = 0; row < 3; row++) for (let x = -20; x < W + 40; x += 44) {
    const c = (x / 44 + row) % 7 === 0 ? (row % 2 ? PINK : LIME) : row % 2 ? '#454B6E' : '#2A2F4A';
    crowd += `<circle cx="${x + row * 22}" cy="${820 + row * 46}" r="24" fill="${c}"/>`;
  }
  const tower = (x: number) => `<rect x="${x + 34}" y="420" width="22" height="520" fill="#2A2F4A"/>
    <rect x="${x}" y="360" width="90" height="70" fill="#454B6E"/>
    ${[0, 1, 2].map((i) => [0, 1].map((j) => `<rect x="${x + 8 + i * 27}" y="${368 + j * 30}" width="20" height="22" fill="${LIME}"/>`).join('')).join('')}`;
  return svgDoc(W, H, `
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10163A"/><stop offset="0.6" stop-color="#1F2A6B"/><stop offset="1" stop-color="#34408F"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  ${stars}
  ${tower(40)}${tower(W - 130)}
  ${crowd}
  ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="0" y="${960 + i * 70}" width="${W}" height="70" fill="${i % 2 ? '#0F7A3C' : '#128A45'}"/>`).join('')}
  <g transform="translate(250 300)">${lookTorcedora()}</g>`);
}

/** Fundo, personagem e a moldura da caixa de diálogo (o texto vem em outra camada). */
function imagePixelBase() {
  return box(
    { width: W, height: H, position: 'relative' },
    img(pixelArt(), W, H, { position: 'absolute', left: 0, top: 0 }),
    abs(36, 1032, { width: W - 72, height: 282, backgroundColor: '#06130C', border: '12px solid #FFFFFF' }),
  );
}

/** Só o texto, em fundo transparente: vira pixel com corte seco (sem borrão de cor). */
function imagePixelText() {
  return box(
    { width: W, height: H, position: 'relative', fontFamily: 'Barlow', color: '#FFFFFF' },
    abs(0, 96, { width: W, flexDirection: 'column', alignItems: 'center' },
      txt('PROTOCOLO IMPOSTOR', { fontFamily: 'Anton', fontSize: 120, lineHeight: 1, color: LIME }),
      txt('APERTE START, CHEFE', { fontFamily: 'Anton', fontSize: 58, marginTop: 14, letterSpacing: 6 })),
    abs(78, 1062, { width: W - 156, flexDirection: 'column' },
      txt('SEXTA-FEIRA', { fontFamily: 'Anton', fontSize: 60, color: LIME, lineHeight: 1.05, letterSpacing: 3 }),
      txt('Protocolo Impostor no ar!', { fontSize: 52, fontWeight: 700, lineHeight: 1.2 }),
      txt('9 jogadores, 1 mentiroso. Às 21:30.', { fontSize: 52, fontWeight: 700, lineHeight: 1.2 })),
  );
}

/** Texto em pixel de 4x4: acende ou apaga (sem meio-tom) e ganha sombra dura. */
async function pixelText(png: Buffer): Promise<Buffer> {
  const f = 4;
  const w = W / f;
  const hh = Math.round(H / f);
  const { data } = await sharp(png).resize(w, hh, { kernel: 'mitchell' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(w * hh * 4);
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < hh && data[(y * w + x) * 4 + 3] >= 110;
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (on(x, y)) {
      const white = data[i + 2] > 150;
      out[i] = white ? 255 : 200; out[i + 1] = 255; out[i + 2] = white ? 255 : 62; out[i + 3] = 255;
    } else if (on(x - 1, y - 1)) {
      out[i] = 11; out[i + 1] = 26; out[i + 2] = 18; out[i + 3] = 255;
    }
  }
  const up = await sharp(out, { raw: { width: w, height: hh, channels: 4 } }).resize(W, hh * f, { kernel: 'nearest' }).png().toBuffer();
  return sharp(up).extract({ left: 0, top: 0, width: W, height: Math.min(H, hh * f) }).png().toBuffer();
}

/** Reduz a tela a uma grade de pixels de 6x6 com a paleta fechada, como num jogo de 16 bits. */
async function pixelate(png: Buffer): Promise<Buffer> {
  const w = W / PIX;
  const hh = Math.round(H / PIX);
  const { data } = await sharp(png).resize(w, hh, { kernel: 'mitchell' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 3) {
    let best = PIX_PAL[0];
    let bd = Infinity;
    for (const c of PIX_PAL) {
      const d = (c[0] - data[i]) ** 2 * 0.3 + (c[1] - data[i + 1]) ** 2 * 0.59 + (c[2] - data[i + 2]) ** 2 * 0.11;
      if (d < bd) { bd = d; best = c; }
    }
    data[i] = best[0]; data[i + 1] = best[1]; data[i + 2] = best[2];
  }
  return sharp(data, { raw: { width: w, height: hh, channels: 3 } }).resize(W, hh * PIX, { kernel: 'nearest' }).png().toBuffer();
}

// ============================================================
// Torcedora em 3D DE BRINQUEDO (boneca de vinil): volume, brilho e sombra macia
// ============================================================
function toyArt(): string {
  const ball3d = (cx: number, cy: number, r: number) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#ballG)"/>
    <path d="M${cx} ${cy - r * 0.32} L${cx + r * 0.3} ${cy - r * 0.08} L${cx + r * 0.19} ${cy + r * 0.28} L${cx - r * 0.19} ${cy + r * 0.28} L${cx - r * 0.3} ${cy - r * 0.08} Z" fill="#1B1F2A" opacity="0.85"/>
    <ellipse cx="${cx - r * 0.35}" cy="${cy - r * 0.45}" rx="${r * 0.3}" ry="${r * 0.16}" fill="#FFFFFF" opacity="0.8" transform="rotate(-30 ${cx - r * 0.35} ${cy - r * 0.45})"/>`;
  const conf = [[120, 300, 20, PINK], [940, 260, -30, CYAN], [880, 640, 40, LIME], [170, 760, -15, GOLD], [980, 900, 25, PINK], [90, 520, 60, LIME]]
    .map(([x, y, r, c]) => `<rect x="${x}" y="${y}" width="22" height="44" rx="8" fill="${fl(String(c))}" transform="rotate(${r} ${x} ${y})"/>`).join('');
  const body = lookTorcedora();
  return svgDoc(W, H, `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#EDE6FF"/><stop offset="0.55" stop-color="#DDF7FF"/><stop offset="1" stop-color="#E9FFD0"/></linearGradient>
    <radialGradient id="ballG" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.6" stop-color="#E7ECEF"/><stop offset="1" stop-color="#9AA6AE"/></radialGradient>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${LIME}" stop-opacity="0.75"/><stop offset="1" stop-color="${LIME}" stop-opacity="0"/></radialGradient>
    <filter id="blur5" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="drop" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="16"/><feOffset dy="22" result="o"/><feFlood flood-color="#3B2A6B" flood-opacity="0.32"/><feComposite in2="o" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    ${toyDefs()}
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <circle cx="540" cy="600" r="430" fill="url(#halo)"/>
  ${ball3d(150, 470, 54)}${ball3d(935, 450, 40)}${ball3d(970, 800, 26)}
  ${conf}
  <g filter="url(#drop)" transform="translate(250 250)">${body}</g>`);
}

function imageToy() {
  const item = (head: string, line: string, color: string) =>
    box({ alignItems: 'center', gap: 20, backgroundColor: '#FFFFFF', borderRadius: 26, padding: '16px 24px', boxShadow: '0 12px 28px rgba(59,42,107,0.18)' },
      box({ width: 58, height: 58, borderRadius: 29, backgroundColor: color, flexShrink: 0 }),
      box({ flexDirection: 'column' },
        txt(head, { fontFamily: 'Anton', fontSize: 36, color: INK, letterSpacing: 1 }),
        txt(line, { fontSize: 28, fontWeight: 500, color: '#3E4E44' })));
  return box(
    { width: W, height: H, position: 'relative', fontFamily: 'Barlow', color: INK },
    img(toyArt(), W, H, { position: 'absolute', left: 0, top: 0 }),
    abs(56, 44, { justifyContent: 'space-between', width: W - 112, alignItems: 'center' },
      tag('TORCEDORA · ARTE 3D', INK, LIME),
      txt('NOVIDADES', { fontWeight: 700, fontSize: 22, letterSpacing: 4 })),
    abs(56, 110, { flexDirection: 'column' },
      txt('NOVIDADES, CHEFE!', { fontFamily: 'Anton', fontSize: 104, lineHeight: 1 })),
    abs(56, 1000, { width: W - 112, flexDirection: 'column', gap: 14 },
      item('A SEXTA-FEIRA CHEGOU', 'Agora o bot tem rosto. E opinião.', LIME),
      item('AVISOS NO PRIVADO', 'Eu aviso 5 minutos antes. De nada.', PINK)),
    abs(760, 900, {}, nameChip(INK, LIME, PAPER)),
  );
}

async function pixelTag(): Promise<Buffer> {
  const el = box({ width: 520, height: 60, alignItems: 'center' }, tag('TORCEDORA · PIXEL ART', LIME, NIGHT));
  const svg = await satori(el as never, { width: 520, height: 60, fonts: await fonts() });
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const f = await fonts();
  const pages: Array<[string, unknown]> = [
    ['sexta-1-pop', imagePop()],
    ['sexta-2-y2k', imageY2K()],
    ['sexta-3-torcedora', imageTorcida()],
  ];
  MODE = 'toy';
  pages.push(['sexta-3b-torcedora-3d', imageToy()]);
  MODE = 'pixel';
  const pixelBase = imagePixelBase();
  MODE = 'flat';
  for (const [name, el] of pages) {
    const svg = await satori(el as never, { width: W, height: H, fonts: f });
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    await writeFile(path.join(OUT, `${name}.png`), png);
    console.log(name, png.length);
  }
  const render = async (el: unknown) => sharp(Buffer.from(await satori(el as never, { width: W, height: H, fonts: f }))).png().toBuffer();
  const words = await pixelText(await render(imagePixelText()));
  const pix = await sharp(await pixelate(await render(pixelBase)))
    .composite([{ input: words, left: 0, top: 0 }, { input: await pixelTag(), left: 56, top: 30 }]).png().toBuffer();
  await writeFile(path.join(OUT, 'sexta-3c-torcedora-pixel.png'), pix);
  console.log('sexta-3c-torcedora-pixel', pix.length);
}

main();
