/* As 3 propostas de mascote (plano, seção 49). Uso: npx tsx scripts/mascote-propostas.ts <pasta de saída>. Os desenhos daqui viram o módulo do mascote escolhido. */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { createElement as h, type CSSProperties, type ReactNode } from 'react';
import satori from 'satori';
import sharp from 'sharp';

const W = 1080;
const H = 1350;
const OUT = process.argv[2] ?? '.';

async function fonts() {
  const dir = path.join(process.cwd(), 'assets', 'fonts');
  const f = (n: string) => readFile(path.join(dir, n));
  return [
    { name: 'Anton', data: await f('anton.woff'), weight: 400 as const, style: 'normal' as const },
    { name: 'Barlow', data: await f('barlow-500.woff'), weight: 500 as const, style: 'normal' as const },
    { name: 'Barlow', data: await f('barlow-700.woff'), weight: 700 as const, style: 'normal' as const },
    { name: 'Playfair', data: await f('playfair-700.woff'), weight: 700 as const, style: 'normal' as const },
    { name: 'Playfair', data: await f('playfair-400-italic.woff'), weight: 400 as const, style: 'italic' as const },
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

const GRAIN = (id: string, r: number, g: number, b: number, a: number) =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 ${a} 0"/></filter>`;

// ============================================================
// 1) SEU BRITO, O LOCUTOR: pôster de rádio AM (serigrafia retrô)
// ============================================================
const A = { paper: '#F2E8D0', ink: '#0F2A1C', ink2: '#16392A', lime: '#C8FF3E', orange: '#FF8A3D', skin: '#C68A5C', skinD: '#A56C42', hair: '#17120E' };

function locutor(): string {
  const o = `stroke="${A.ink}" stroke-width="5" stroke-linejoin="round"`;
  return `
  <g ${o}>
    <path d="M40 720 C52 610 120 548 222 524 L378 524 C480 548 548 610 560 720 Z" fill="${A.ink}"/>
    <path d="M258 430 L342 430 L346 532 C320 550 280 550 254 532 Z" fill="${A.skinD}"/>
    <path d="M238 524 L300 640 L362 524 Z" fill="${A.paper}"/>
    <path d="M284 552 L316 552 L326 650 L300 684 L274 650 Z" fill="${A.lime}"/>
    <path d="M282 526 L318 526 L312 556 L288 556 Z" fill="${A.lime}"/>
    <path d="M222 524 L300 664 L246 604 L190 562 Z" fill="${A.ink2}"/>
    <path d="M378 524 L300 664 L354 604 L410 562 Z" fill="${A.ink2}"/>
    <g transform="rotate(-9 446 636)">
      <rect x="398" y="604" width="98" height="66" rx="8" fill="${A.paper}"/>
      <rect x="398" y="604" width="98" height="18" rx="4" fill="${A.lime}"/>
      <path d="M410 640 H484 M410 656 H460" stroke-width="5"/>
    </g>
    <path d="M414 560 L440 604" stroke-width="4"/>
    <ellipse cx="206" cy="340" rx="22" ry="32" fill="${A.skin}"/>
    <ellipse cx="394" cy="340" rx="22" ry="32" fill="${A.skin}"/>
    <path d="M212 300 C212 196 388 196 388 300 L386 366 C382 436 344 474 300 474 C256 474 218 436 214 366 Z" fill="${A.skin}"/>
    <path d="M206 318 C192 214 254 168 318 172 C386 178 410 236 396 318 C388 276 366 250 326 246 C296 242 262 256 232 240 C218 262 210 290 206 318 Z" fill="${A.hair}"/>
    <path d="M258 196 C300 180 350 186 376 212" stroke="#4A4038" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M300 178 C296 200 300 226 316 244" stroke="#4A4038" stroke-width="4" fill="none"/>
    <path d="M184 336 C176 146 424 146 416 336" fill="none" stroke="${A.ink}" stroke-width="20"/>
    <rect x="164" y="298" width="52" height="94" rx="22" fill="${A.ink2}"/>
    <rect x="384" y="298" width="52" height="94" rx="22" fill="${A.ink2}"/>
    <rect x="178" y="316" width="14" height="58" rx="7" fill="${A.lime}" stroke="none"/>
    <rect x="408" y="316" width="14" height="58" rx="7" fill="${A.lime}" stroke="none"/>
    <path d="M236 290 Q262 266 292 286" stroke="${A.hair}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M308 286 Q338 266 364 290" stroke="${A.hair}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <ellipse cx="264" cy="322" rx="18" ry="21" fill="#FFFFFF"/>
    <ellipse cx="336" cy="322" rx="18" ry="21" fill="#FFFFFF"/>
    <circle cx="266" cy="320" r="9" fill="${A.hair}" stroke="none"/>
    <circle cx="334" cy="320" r="9" fill="${A.hair}" stroke="none"/>
    <circle cx="269" cy="316" r="3" fill="#FFFFFF" stroke="none"/>
    <circle cx="337" cy="316" r="3" fill="#FFFFFF" stroke="none"/>
    <circle cx="242" cy="378" r="17" fill="#D9765A" opacity="0.55" stroke="none"/>
    <circle cx="358" cy="378" r="17" fill="#D9765A" opacity="0.55" stroke="none"/>
    <path d="M300 334 C292 360 288 376 300 383 C310 388 318 384 321 376" fill="none" stroke="#7E4E2C" stroke-width="6" stroke-linecap="round"/>
    <path d="M256 404 C266 476 334 476 344 404 Z" fill="#4A1414"/>
    <path d="M264 406 L336 406 L332 421 L268 421 Z" fill="#FFFFFF" stroke="none"/>
    <path d="M280 452 C292 438 310 438 322 452 C312 462 290 462 280 452 Z" fill="#E06B6B" stroke="none"/>
    <path d="M240 404 C254 378 284 376 300 392 C316 376 346 378 360 404 C346 412 326 412 300 402 C274 412 254 412 240 404 Z" fill="${A.hair}"/>
    <path d="M30 720 C38 632 88 574 160 548 L216 612 C172 632 142 672 132 720 Z" fill="${A.ink}"/>
    <path d="M70 690 C82 640 110 606 150 588" stroke="${A.ink2}" stroke-width="6" fill="none"/>
    <rect x="178" y="494" width="26" height="84" rx="6" fill="#2B2B2B"/>
    <rect x="144" y="394" width="92" height="116" rx="42" fill="#DAD8CC"/>
    <path d="M156 424 H224 M150 446 H230 M150 490 H230" stroke="#8C8A80" stroke-width="5"/>
    <rect x="144" y="458" width="92" height="20" fill="${A.lime}"/>
    <path d="M168 404 C162 420 160 440 162 462" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M150 566 C150 540 172 530 192 532 C214 534 230 548 230 570 C230 600 208 612 188 610 C166 608 150 594 150 566 Z" fill="${A.skin}"/>
    <path d="M166 552 C178 548 196 550 210 556 M162 572 C176 568 196 570 214 576 M166 592 C178 590 194 592 206 596" stroke="${A.skinD}" stroke-width="4" fill="none"/>
  </g>`;
}

function posterA(): string {
  const mouth = { x: 460, y: 944 };
  const arc = (r: number) => {
    const a0 = (-58 * Math.PI) / 180;
    const a1 = (-22 * Math.PI) / 180;
    const p = (a: number) => `${(mouth.x + r * Math.cos(a)).toFixed(1)} ${(mouth.y + r * Math.sin(a)).toFixed(1)}`;
    return `<path d="M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}" fill="none" stroke="${A.ink}" stroke-width="10" stroke-linecap="round"/>`;
  };
  return svgDoc(W, H, `
  <defs>
    <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="4" fill="#D9601F"/></pattern>
    <radialGradient id="fade" cx="0.5" cy="0.5" r="0.5"><stop offset="0.45" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
    <mask id="m"><circle cx="460" cy="930" r="460" fill="url(#fade)"/></mask>
    ${GRAIN('grain', 0.06, 0.16, 0.1, 0.12)}
  </defs>
  <rect width="${W}" height="${H}" fill="${A.paper}"/>
  ${rays(460, 930, 44, 1600, A.lime, 0.5)}
  <circle cx="460" cy="930" r="460" fill="${A.orange}" stroke="${A.ink}" stroke-width="8"/>
  <circle cx="460" cy="930" r="460" fill="url(#dots)" mask="url(#m)"/>
  <circle cx="460" cy="930" r="424" fill="none" stroke="${A.ink}" stroke-width="4" stroke-dasharray="3 16" stroke-linecap="round"/>
  ${arc(250)}${arc(300)}${arc(350)}
  <path d="M640 372 H1000 Q1028 372 1028 400 V576 Q1028 604 1000 604 H790 L672 700 L726 604 H640 Q612 604 612 576 V400 Q612 372 640 372 Z" fill="#FFFDF4" stroke="${A.ink}" stroke-width="7" stroke-linejoin="round"/>
  <g transform="translate(40 342) scale(1.4)">${locutor()}</g>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>`);
}

function imageA() {
  return box(
    { width: W, height: H, position: 'relative', fontFamily: 'Barlow', color: A.ink },
    img(posterA(), W, H, { position: 'absolute', left: 0, top: 0 }),
    abs(56, 44, { justifyContent: 'space-between', width: W - 112, alignItems: 'center' },
      tag('PROPOSTA 1 · O LOCUTOR', A.ink, A.lime),
      txt('RÁDIO DUELO AM · NO AR', { fontWeight: 700, fontSize: 24, letterSpacing: 4 })),
    abs(56, 118, { flexDirection: 'column' },
      txt('ATENÇÃO,', { fontFamily: 'Anton', fontSize: 128, lineHeight: 1 }),
      txt('GALERA DO GRUPO!', { fontFamily: 'Anton', fontSize: 104, lineHeight: 1.08 })),
    abs(644, 394, { flexDirection: 'column', width: 360 },
      txt('Vai começar o', { fontSize: 34, fontWeight: 500 }),
      txt('IMPOSTOR!', { fontFamily: 'Anton', fontSize: 64, lineHeight: 1.05 }),
      txt('Às 21:30, aqui no grupo. Quem tá dentro?', { fontSize: 30, fontWeight: 700, lineHeight: 1.2 })),
    abs(760, 1190, { flexDirection: 'column', backgroundColor: A.ink, padding: '12px 24px', borderRadius: 14, transform: 'rotate(-4deg)', border: `4px solid ${A.lime}` },
      txt('SEU BRITO', { fontFamily: 'Anton', fontSize: 52, color: A.lime, lineHeight: 1.05 }),
      txt('o locutor do grupo', { fontSize: 26, fontWeight: 700, color: A.paper })),
  );
}

// ============================================================
// 2) MESTRE DAMIÃO, O JUIZ DE VÁRZEA: capa de cordel (xilogravura)
// ============================================================
const B = { paper: '#ECE0C2', ink: '#1E1A14', lime: '#C8FF3E' };

function sun(cx: number, cy: number): string {
  let r = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI * 2) / 16;
    const w = Math.PI / 30;
    const p = (rad: number, ang: number) => `${(cx + rad * Math.cos(ang)).toFixed(1)} ${(cy + rad * Math.sin(ang)).toFixed(1)}`;
    r += `<path d="M${p(80, a - w)} L${p(i % 2 ? 112 : 128, a)} L${p(80, a + w)} Z" fill="${B.ink}"/>`;
  }
  return `${r}<circle cx="${cx}" cy="${cy}" r="70" fill="${B.ink}"/>
  <circle cx="${cx}" cy="${cy}" r="52" fill="none" stroke="${B.paper}" stroke-width="5"/>
  <path d="M${cx - 22} ${cy - 8} q8 -8 16 0 M${cx + 6} ${cy - 8} q8 -8 16 0 M${cx - 18} ${cy + 16} q18 14 36 0" stroke="${B.paper}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}

function cactus(x: number, base: number): string {
  const k = B.ink;
  const p = B.paper;
  return `<path d="M${x - 22} ${base} V${base - 230} Q${x - 22} ${base - 262} ${x} ${base - 262} Q${x + 22} ${base - 262} ${x + 22} ${base - 230} V${base} Z" fill="${k}"/>
  <path d="M${x - 22} ${base - 110} H${x - 54} Q${x - 70} ${base - 110} ${x - 70} ${base - 126} V${base - 176} Q${x - 70} ${base - 194} ${x - 56} ${base - 194} Q${x - 42} ${base - 194} ${x - 42} ${base - 176} V${base - 136} H${x - 22} Z" fill="${k}"/>
  <path d="M${x + 22} ${base - 150} H${x + 50} V${base - 206} Q${x + 50} ${base - 222} ${x + 63} ${base - 222} Q${x + 76} ${base - 222} ${x + 76} ${base - 206} V${base - 140} Q${x + 76} ${base - 126} ${x + 62} ${base - 126} H${x + 22} Z" fill="${k}"/>
  <path d="M${x - 8} ${base - 240} V${base - 10} M${x + 8} ${base - 240} V${base - 10} M${x - 56} ${base - 180} V${base - 126} M${x + 63} ${base - 208} V${base - 140}" stroke="${p}" stroke-width="3" stroke-dasharray="14 8"/>`;
}

function juiz(): string {
  const k = B.ink;
  const p = B.paper;
  const o = `stroke="${k}" stroke-linejoin="round" stroke-linecap="round"`;
  return `
  <!-- braço erguido com o cartão -->
  <g transform="rotate(-12 268 76)"><rect x="232" y="22" width="74" height="104" rx="6" fill="${B.lime}" stroke="${k}" stroke-width="8"/>
    <path d="M246 44 L292 44" stroke="${k}" stroke-width="3" opacity="0.5"/></g>
  <path d="M300 248 L270 150 L296 140 L326 236 Z" fill="${p}" ${o} stroke-width="6"/>
  <path d="M282 196 l12 -4 M286 214 l12 -4" ${o} stroke-width="3"/>
  <path d="M258 140 C250 116 262 98 282 98 C302 98 312 112 308 134 C304 152 284 160 270 156 C262 154 260 148 258 140 Z" fill="${p}" ${o} stroke-width="6"/>
  <path d="M266 112 C276 108 292 108 302 114 M264 126 C276 122 292 122 304 128" ${o} stroke-width="3" fill="none"/>
  <path d="M350 316 L300 238 L276 256 L318 340 Z" fill="${k}"/>
  <path d="M298 262 L320 300" stroke="${p}" stroke-width="3"/>
  <!-- outro braço na cintura, com relógio -->
  <path d="M520 300 L574 350 L556 374 L508 334 Z" fill="${k}"/>
  <path d="M560 354 L598 410 L556 466 L536 446 L568 410 L544 372 Z" fill="${p}" ${o} stroke-width="6"/>
  <rect x="566" y="394" width="34" height="20" rx="4" fill="${k}" transform="rotate(50 583 404)"/>
  <circle cx="583" cy="404" r="5" fill="${p}"/>
  <!-- tronco e barriga -->
  <path d="M330 330 C338 298 376 284 410 284 L450 284 C484 284 522 298 530 330 L548 450 C560 520 300 520 312 450 Z" fill="${k}"/>
  <ellipse cx="430" cy="446" rx="124" ry="74" fill="${k}"/>
  <path d="M360 352 C372 384 372 414 362 446 M500 352 C488 384 490 414 500 446" stroke="${p}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M370 470 C404 494 456 494 490 470 M386 448 C414 462 446 462 474 448 M400 426 C420 434 440 434 460 426" stroke="${p}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <rect x="452" y="344" width="44" height="40" fill="none" stroke="${p}" stroke-width="4"/>
  <path d="M462 344 L470 318 L478 344" fill="${p}"/>
  <circle cx="430" cy="350" r="5" fill="${p}"/><circle cx="430" cy="378" r="5" fill="${p}"/>
  <path d="M404 286 L430 320 L456 286 L474 292 L446 336 L430 324 L414 336 L386 292 Z" fill="${p}" ${o} stroke-width="5"/>
  <!-- calção, pernas e chuteiras -->
  <path d="M324 492 L536 492 L548 548 L446 548 L430 520 L414 548 L312 548 Z" fill="${k}"/>
  <path d="M334 504 H526" stroke="${p}" stroke-width="4"/>
  <path d="M346 546 L392 546 L388 600 L354 600 Z" fill="${p}" ${o} stroke-width="6"/>
  <path d="M468 546 L514 546 L506 600 L472 600 Z" fill="${p}" ${o} stroke-width="6"/>
  <path d="M352 566 H390 L388 600 H354 Z M470 566 H510 L506 600 H472 Z" fill="${k}"/>
  <path d="M354 578 H388 M472 578 H508 M354 590 H388 M472 590 H508" stroke="${p}" stroke-width="3"/>
  <ellipse cx="366" cy="606" rx="38" ry="15" fill="${k}"/><ellipse cx="494" cy="606" rx="38" ry="15" fill="${k}"/>
  <!-- pescoço e cabeça -->
  <path d="M408 262 L452 262 L454 292 L406 292 Z" fill="${p}" ${o} stroke-width="7"/>
  <path d="M374 168 C350 158 348 212 376 214" fill="${p}" ${o} stroke-width="7"/>
  <path d="M486 168 C510 158 512 212 484 214" fill="${p}" ${o} stroke-width="7"/>
  <path d="M372 160 C372 98 488 98 488 160 L486 202 C482 252 460 274 430 274 C400 274 378 252 374 202 Z" fill="${p}" ${o} stroke-width="8"/>
  <path d="M376 182 C368 164 370 146 380 134 L388 138 C380 152 380 166 386 180 Z M484 182 C492 164 490 146 480 134 L472 138 C480 152 480 166 474 180 Z" fill="${k}"/>
  <path d="M370 170 q-4 -14 4 -26 M490 170 q4 -14 -4 -26" ${o} stroke-width="4" fill="none"/>
  <path d="M404 118 q26 -12 52 0 M412 106 q18 -6 36 0" ${o} stroke-width="3" fill="none"/>
  <path d="M390 150 L424 160 L422 171 L388 162 Z M436 160 L472 148 L474 160 L438 171 Z" fill="${k}"/>
  <path d="M398 182 Q409 172 421 182 Q409 190 398 182 Z M439 182 Q451 172 462 182 Q451 190 439 182 Z" fill="${k}"/>
  <circle cx="410" cy="181" r="2.6" fill="${p}"/><circle cx="450" cy="181" r="2.6" fill="${p}"/>
  <path d="M430 182 C426 200 418 212 424 220 C430 224 440 222 444 214" fill="none" ${o} stroke-width="6"/>
  <path d="M470 200 l12 7 M466 212 l13 7 M464 224 l12 6 M384 206 l-10 7 M388 218 l-10 7" ${o} stroke-width="3"/>
  <path d="M392 230 C404 216 420 216 430 224 C440 216 456 216 468 230 C476 238 486 238 492 230 C488 248 468 250 456 242 C446 238 438 238 430 240 C422 238 414 238 404 242 C392 250 372 248 368 230 C374 238 384 238 392 230 Z" fill="${k}"/>
  <path d="M404 228 L396 240 M416 226 L410 238 M444 226 L450 238 M456 228 L464 240" stroke="${p}" stroke-width="2.5"/>
  <rect x="420" y="244" width="46" height="16" rx="6" fill="${k}"/>
  <circle cx="456" cy="252" r="3.5" fill="${p}"/>
  <path d="M464 256 C480 276 476 300 452 312" stroke="${k}" stroke-width="4" fill="none"/>
  <path d="M484 236 q10 -6 18 -2 M488 248 q12 -2 20 4 M486 224 q8 -10 18 -10" ${o} stroke-width="3" fill="none"/>`;
}

function cordelArt(): string {
  const k = B.ink;
  const p = B.paper;
  let grass = '';
  for (let x = 40; x < 880; x += 34) grass += `<path d="M${x} ${628 - (x % 3) * 4} l8 -16 l8 16" stroke="${p}" stroke-width="3" fill="none"/>`;
  let sky = '';
  for (const [x, y, w] of [[60, 70, 150], [120, 96, 110], [520, 60, 120], [560, 84, 80]]) sky += `<path d="M${x} ${y} h${w}" stroke="${k}" stroke-width="5" stroke-linecap="round"/>`;
  let net = '';
  for (let i = 0; i < 9; i++) net += `<path d="M${84 + i * 20} 268 L${84 + i * 20 + 50} 596" stroke="${k}" stroke-width="2"/><path d="M${84 + i * 20 + 50} 268 L${84 + i * 20} 596" stroke="${k}" stroke-width="2"/>`;
  return `
  <defs>
    <filter id="rough" x="-3%" y="-3%" width="106%" height="106%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <clipPath id="frame"><rect x="20" y="20" width="860" height="620"/></clipPath>
  </defs>
  <g filter="url(#rough)">
    <rect x="0" y="0" width="900" height="660" fill="${p}" stroke="${k}" stroke-width="16"/>
    <rect x="22" y="22" width="856" height="616" fill="none" stroke="${k}" stroke-width="4"/>
    <g clip-path="url(#frame)">
      ${sky}
      ${sun(770, 132)}
      <path d="M70 600 V258 H262 V600" fill="none" stroke="${k}" stroke-width="16"/>
      <g opacity="0.85">${net}</g>
      ${cactus(800, 600)}
      <path d="M20 604 C160 588 300 600 450 596 C600 592 740 604 880 594 V640 H20 Z" fill="${k}"/>
      ${grass}
      <circle cx="660" cy="572" r="28" fill="${p}" stroke="${k}" stroke-width="7"/>
      <path d="M660 558 L672 567 L668 581 L652 581 L648 567 Z" fill="${k}"/>
      <path d="M622 560 h-26 M624 574 h-40 M622 588 h-24" stroke="${k}" stroke-width="5" stroke-linecap="round"/>
      ${juiz()}
    </g>
  </g>`;
}

function posterB(): string {
  return svgDoc(W, H, `
  <defs>${GRAIN('grain', 0.33, 0.25, 0.12, 0.22)}</defs>
  <rect width="${W}" height="${H}" fill="${B.paper}"/>
  <path d="M90 382 H990" stroke="${B.ink}" stroke-width="4"/>
  <g transform="translate(90 400)">${cordelArt()}</g>
  <rect x="0" y="1262" width="${W}" height="88" fill="${B.ink}"/>
  <rect width="${W}" height="${H}" filter="url(#grain)"/>`);
}

function imageB() {
  const verse = (a: string, b: string) =>
    box({ flexDirection: 'column', alignItems: 'center' },
      txt(a, { fontFamily: 'Playfair', fontStyle: 'italic', fontSize: 40, lineHeight: 1.25 }),
      txt(b, { fontFamily: 'Playfair', fontStyle: 'italic', fontSize: 40, lineHeight: 1.25 }));
  return box(
    { width: W, height: H, position: 'relative', fontFamily: 'Barlow', color: B.ink },
    img(posterB(), W, H, { position: 'absolute', left: 0, top: 0 }),
    abs(56, 40, { justifyContent: 'space-between', width: W - 112, alignItems: 'center' },
      tag('PROPOSTA 2 · O JUIZ DE VÁRZEA', B.ink, B.lime),
      txt('FOLHETO Nº 1', { fontWeight: 700, fontSize: 24, letterSpacing: 5 })),
    abs(0, 112, { width: W, flexDirection: 'column', alignItems: 'center' },
      txt('O APITO DAS NOVE E MEIA', { fontFamily: 'Anton', fontSize: 96, lineHeight: 1.05 }),
      txt('ou: quem chegar atrasado fica no banco', { fontFamily: 'Playfair', fontStyle: 'italic', fontSize: 38, marginTop: 6 }),
      txt('versos de Mestre Damião, o juiz do grupo', { fontSize: 26, fontWeight: 700, letterSpacing: 2, marginTop: 14 })),
    abs(112, 424, { transform: 'rotate(-8deg)', border: `6px solid ${B.ink}`, backgroundColor: B.lime, padding: '8px 18px', flexDirection: 'column', alignItems: 'center' },
      txt('FALTAM', { fontFamily: 'Anton', fontSize: 34, lineHeight: 1 }),
      txt('5 MIN', { fontFamily: 'Anton', fontSize: 64, lineHeight: 1 })),
    abs(0, 1080, { width: W, justifyContent: 'center', gap: 70 },
      verse('Às nove e meia em ponto', 'o apito vai soar;'),
      verse('quem chegar atrasado', 'no banco vai ficar.')),
    abs(0, 1278, { width: W, justifyContent: 'center' },
      txt('IMPOSTOR NO GRUPO · HOJE ÀS 21:30', { fontFamily: 'Anton', fontSize: 46, color: B.paper, letterSpacing: 2 })),
  );
}

// ============================================================
// 3) TIA NEIDE, A DONA DO BOLÃO: figurinha de álbum
// ============================================================
const T = { skin: '#8A5A3C', skinD: '#6E452C', hair: '#241B16', gray: '#BDB6AC', frame: '#E0463E', lips: '#A8324A', lime: '#C8FF3E', ink: '#0B1A12', green: '#0F2A1C', gold: '#E8B93A' };

function tia(): string {
  const o = `stroke="${T.ink}" stroke-width="5" stroke-linejoin="round"`;
  let curls = '';
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (0.95 + (i / 12) * 1.1);
    const r = 128;
    curls += `<circle cx="${(300 + r * Math.cos(a)).toFixed(1)}" cy="${(312 + r * 0.92 * Math.sin(a)).toFixed(1)}" r="${i % 2 ? 44 : 50}" fill="${T.hair}"/>`;
  }
  const front = [[236, 222, 34], [282, 206, 36], [330, 208, 34], [372, 230, 30], [214, 262, 26]]
    .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i === 2 || i === 3 ? T.gray : T.hair}" stroke="${T.ink}" stroke-width="4"/>`)
    .join('');
  return `
  <g ${o}>${curls}</g>
  <path d="M254 430 L346 430 L352 560 L248 560 Z" fill="${T.skinD}" ${o}/>
  <path d="M40 720 C50 604 124 534 216 512 L246 508 L300 574 L300 720 Z" fill="${T.lime}" ${o}/>
  <path d="M560 720 C550 604 476 534 384 512 L354 508 L300 574 L300 720 Z" fill="${T.lime}" ${o}/>
  <path d="M242 506 L300 576 L358 506" stroke="${T.green}" stroke-width="16" fill="none" stroke-linejoin="round"/>
  <circle cx="420" cy="612" r="22" fill="${T.green}"/>
  <path d="M420 598 L432 607 L428 621 L412 621 L408 607 Z" fill="${T.lime}"/>
  <g ${o}>
    <ellipse cx="206" cy="350" rx="20" ry="28" fill="${T.skin}"/>
    <ellipse cx="394" cy="350" rx="20" ry="28" fill="${T.skin}"/>
    <path d="M214 300 C214 202 386 202 386 300 L384 360 C380 432 344 470 300 470 C256 470 220 432 216 360 Z" fill="${T.skin}"/>
    ${front}
  </g>
  <circle cx="204" cy="394" r="22" fill="none" stroke="${T.gold}" stroke-width="7"/>
  <circle cx="396" cy="394" r="22" fill="none" stroke="${T.gold}" stroke-width="7"/>
  <g transform="rotate(-24 420 300)"><rect x="412" y="226" width="16" height="122" rx="3" fill="#F5C518" stroke="${T.ink}" stroke-width="4"/>
    <rect x="412" y="226" width="16" height="22" rx="3" fill="#F28AA0" stroke="${T.ink}" stroke-width="4"/>
    <path d="M412 348 L420 370 L428 348 Z" fill="#E9C9A0" stroke="${T.ink}" stroke-width="4" stroke-linejoin="round"/></g>
  <path d="M240 302 Q262 294 284 304" stroke="${T.hair}" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M316 292 Q340 278 362 292" stroke="${T.hair}" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M244 344 Q262 330 280 344" stroke="${T.hair}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="338" cy="338" rx="13" ry="15" fill="#FFFFFF"/>
  <circle cx="340" cy="340" r="7.5" fill="${T.hair}"/><circle cx="342" cy="337" r="2.5" fill="#FFFFFF"/>
  <circle cx="262" cy="338" r="34" fill="#FFFFFF" fill-opacity="0.12" stroke="${T.frame}" stroke-width="8"/>
  <circle cx="338" cy="338" r="34" fill="#FFFFFF" fill-opacity="0.12" stroke="${T.frame}" stroke-width="8"/>
  <path d="M296 334 Q300 326 304 334" stroke="${T.frame}" stroke-width="7" fill="none"/>
  <path d="M228 334 L212 330 M372 334 L388 330" stroke="${T.frame}" stroke-width="6"/>
  <path d="M300 352 C294 372 292 384 302 388 C310 390 316 386 318 380" stroke="#4E2F1C" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="246" cy="392" r="16" fill="#C4705A" opacity="0.5"/><circle cx="356" cy="392" r="16" fill="#C4705A" opacity="0.5"/>
  <path d="M262 410 C274 456 326 456 338 410 Q300 420 262 410 Z" fill="${T.lips}" stroke="${T.ink}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M272 414 Q300 422 328 414 L324 426 Q300 432 276 426 Z" fill="#FFFFFF"/>
  <circle cx="344" cy="430" r="3.5" fill="${T.hair}"/>
  <path d="M214 338 C186 430 214 540 300 566 C386 540 414 430 386 338" stroke="${T.gold}" stroke-width="7" fill="none" stroke-dasharray="0.1 13" stroke-linecap="round"/>
  <g transform="rotate(-10 230 640)">
    <rect x="140" y="566" width="180" height="150" rx="10" fill="#FFF6DC" stroke="${T.ink}" stroke-width="5"/>
    <path d="M164 610 H296 M164 636 H296 M164 662 H270 M164 688 H286" stroke="#7FA8D8" stroke-width="4"/>
    <path d="M164 610 L204 610" stroke="${T.frame}" stroke-width="5"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${164 + i * 27}" cy="566" r="8" fill="none" stroke="${T.ink}" stroke-width="4"/>`).join('')}
  </g>
  <path d="M118 650 C112 622 130 604 152 606 C170 608 180 626 176 650 C172 674 152 684 136 680 C124 676 120 664 118 650 Z" fill="${T.skin}" ${o}/>
`;
}

function cardArt(w: number, hh: number): string {
  let spots = '';
  for (let i = 0; i < 5; i++) spots += `<circle cx="${60 + i * 120}" cy="40" r="10" fill="#F4F8F1" opacity="0.8"/>`;
  return svgDoc(w, hh, `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A2114"/><stop offset="0.55" stop-color="#0F7A3C"/><stop offset="1" stop-color="#128A45"/></linearGradient>
    <pattern id="ht" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="#C8FF3E" opacity="0.35"/></pattern>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F8F1" stop-opacity="0.35"/><stop offset="1" stop-color="#F4F8F1" stop-opacity="0"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.45" r="0.5"><stop offset="0" stop-color="#C8FF3E" stop-opacity="0.45"/><stop offset="1" stop-color="#C8FF3E" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${w}" height="${hh}" fill="url(#bg)"/>
  <rect width="${w}" height="${hh}" fill="url(#ht)"/>
  <path d="M60 40 L-40 ${hh} H180 Z M300 40 L220 ${hh} H420 Z M540 40 L460 ${hh} H660 Z" fill="url(#beam)"/>
  ${spots}
  <circle cx="${w / 2}" cy="${hh * 0.48}" r="${w * 0.48}" fill="url(#glow)"/>
  <g transform="translate(${(w - 600 * 0.92) / 2} ${hh - 720 * 0.92}) scale(0.92)">${tia()}</g>`);
}

function imageC() {
  const cw = 560;
  const ch = 640;
  const row = (pos: string, name: string, pts: string, first = false) =>
    box({ alignItems: 'center', gap: 18, backgroundColor: first ? '#C8FF3E' : '#E6EDE2', borderRadius: 14, padding: '8px 20px' },
      txt(pos, { fontSize: 36, fontWeight: 700, width: 60 }),
      txt(name, { fontSize: 36, fontWeight: 700, flexGrow: 1 }),
      txt(pts, { fontFamily: 'Anton', fontSize: 36 }));
  return box(
    {
      width: W, height: H, position: 'relative', fontFamily: 'Barlow', color: '#F4F8F1', backgroundColor: '#06130C',
      backgroundImage: 'radial-gradient(circle at 0% 0%, rgba(200,255,62,0.20) 0%, rgba(6,19,12,0) 42%), radial-gradient(circle at 100% 0%, rgba(56,189,248,0.16) 0%, rgba(6,19,12,0) 42%), linear-gradient(180deg, #0A2114 0%, #06130C 70%)',
    },
    abs(56, 44, { justifyContent: 'space-between', width: W - 112, alignItems: 'center' },
      tag('PROPOSTA 3 · A TIA DO BOLÃO', '#C8FF3E', '#06130C'),
      txt('FIGURINHA Nº 10', { fontWeight: 700, fontSize: 24, letterSpacing: 4, color: '#93AD9C' })),
    // a figurinha
    abs(250, 120, {
      flexDirection: 'column', width: cw + 32, padding: 16, borderRadius: 34, transform: 'rotate(-3deg)',
      backgroundImage: 'linear-gradient(135deg, #C8FF3E 0%, #F4F8F1 22%, #38BDF8 45%, #F4F8F1 62%, #C8FF3E 80%, #FF8A3D 100%)',
    },
      box({ flexDirection: 'column', borderRadius: 22, overflow: 'hidden', backgroundColor: '#06130C', position: 'relative' },
        img(cardArt(cw, ch), cw, ch),
        abs(20, 18, { width: 92, height: 92, borderRadius: 46, backgroundColor: '#C8FF3E', border: '5px solid #06130C', alignItems: 'center', justifyContent: 'center' },
          txt('10', { fontFamily: 'Anton', fontSize: 50, color: '#06130C' })),
        abs(cw - 196, 30, { backgroundColor: 'rgba(6,19,12,0.8)', borderRadius: 999, padding: '6px 16px' },
          txt('DUELO DE CRAQUES', { fontSize: 18, fontWeight: 700, letterSpacing: 2, color: '#C8FF3E' })),
        box({ flexDirection: 'column', alignItems: 'center', backgroundColor: '#06130C', padding: '14px 0 18px' },
          txt('TIA NEIDE', { fontFamily: 'Anton', fontSize: 64, lineHeight: 1, color: '#F4F8F1', letterSpacing: 2 }),
          txt('DONA DO BOLÃO DO GRUPO', { fontSize: 24, fontWeight: 700, letterSpacing: 3, color: '#C8FF3E', marginTop: 6 })))),
    // a fala
    abs(80, 980, { width: 920, flexDirection: 'column', backgroundColor: '#F4F8F1', color: '#06130C', borderRadius: 28, padding: '26px 34px', gap: 12 },
      txt('Rodada fechada! Tá tudo anotado no caderninho:', { fontSize: 34, fontWeight: 700 }),
      row('1º', 'Carlão', '42 PTS', true),
      row('2º', 'Fernanda', '38 PTS'),
      row('3º', 'Juninho', '31 PTS')),
    abs(470, 952, { width: 56, height: 56, backgroundColor: '#F4F8F1', transform: 'rotate(45deg)' }),
  );
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const f = await fonts();
  for (const [name, el] of [['proposta-1-locutor', imageA()], ['proposta-2-juiz-cordel', imageB()], ['proposta-3-tia-do-bolao', imageC()]] as const) {
    const svg = await satori(el as never, { width: W, height: H, fonts: f });
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    await writeFile(path.join(OUT, `${name}.png`), png);
    console.log(name, png.length);
  }
}

main();
