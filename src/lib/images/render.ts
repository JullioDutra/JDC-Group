import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import satori from 'satori';
import type { ImageSpec } from '../game/types';
import { glyphSafe } from './glyphs';
import { buildImage } from './templates';
import sharp from 'sharp';
import { blurredFaces, rostoSource, type Face } from './facePhoto';
import { PHOTO_MAX_H, PHOTO_MAX_W } from './rosto';
import { BODY, DISPLAY, H, SERIF, W } from './theme';
import { getStore } from '../store';

type Font = { name: string; data: Buffer; weight: 400 | 500 | 700; style: 'normal' | 'italic' };

let fontsPromise: Promise<Font[]> | undefined;

/** Fontes carregadas uma vez por instância (ficam em memória entre chamadas). */
function loadFonts(): Promise<Font[]> {
  fontsPromise ??= (async () => {
    const dir = path.join(process.cwd(), 'assets', 'fonts');
    const [anton, barlow500, barlow700, playfair700, playfairItalic] = await Promise.all([
      readFile(path.join(dir, 'anton.woff')),
      readFile(path.join(dir, 'barlow-500.woff')),
      readFile(path.join(dir, 'barlow-700.woff')),
      // Melhores do Ano (visual de gala): Playfair Display, licença SIL OFL (assets/fonts/PLAYFAIR-OFL.txt).
      readFile(path.join(dir, 'playfair-700.woff')),
      readFile(path.join(dir, 'playfair-400-italic.woff')),
    ]);
    return [
      { name: DISPLAY, data: anton, weight: 400, style: 'normal' },
      { name: BODY, data: barlow500, weight: 500, style: 'normal' },
      { name: BODY, data: barlow700, weight: 700, style: 'normal' },
      { name: SERIF, data: playfair700, weight: 700, style: 'normal' },
      { name: SERIF, data: playfairItalic, weight: 400, style: 'italic' },
    ];
  })();
  return fontsPromise;
}

/** O filtro de glifos em todo texto dos dados da imagem (nomes de jogadores, palpites...). */
export function glyphSafeSpec<T>(value: T): T {
  if (typeof value === 'string') return glyphSafe(value) as T;
  if (Array.isArray(value)) return value.map(glyphSafeSpec) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, glyphSafeSpec(v)])) as T;
  }
  return value;
}

/** E de novo na árvore pronta: pega o texto montado no próprio template. */
export function glyphSafeTree(node: ReactNode): ReactNode {
  if (typeof node === 'string') return glyphSafe(node);
  if (Array.isArray(node)) return node.map(glyphSafeTree);
  if (isValidElement(node)) {
    const children = (node.props as { children?: ReactNode }).children;
    if (children === undefined || children === null) return node;
    const next = Array.isArray(children) ? children.map(glyphSafeTree) : [glyphSafeTree(children)];
    return cloneElement(node, undefined, ...next);
  }
  return node;
}

/**
 * Renderiza uma imagem do jogo em PNG. Todo texto passa pelo filtro de glifos:
 * nada de baixar fonte ou emoji da internet na hora (ver glyphs.ts).
 */
export async function renderImage(spec: ImageSpec): Promise<Buffer> {
  // Imagens que não mudam (ajuda, temas, novidades...) saem da memória da instância.
  const key = cacheKey(spec);
  const hit = key ? cache.get(key) : undefined;
  if (hit) return hit;
  let safe = glyphSafeSpec(spec);
  // Rosto Borrado: a foto entra pronta (borrada) depois do filtro de glifos.
  if (safe.kind === 'faceQuiz') safe = { ...safe, ...(await facePhoto(safe.photoId, safe.level, safe.faces)) };
  // Melhores do Ano: a logo vem como id do arquivo guardado e entra como data URL.
  if ((safe.kind === 'votoAnuncio' || safe.kind === 'votoCategoria' || safe.kind === 'votoResumo') && safe.logo && !safe.logo.startsWith('data:')) {
    safe = { ...safe, logo: await voteLogo(safe.logo) };
  }
  const element = glyphSafeTree(buildImage(safe)) as ReactElement;
  // Satori (o mesmo 0.15.2 do next/og) monta o SVG; o sharp (libvips, nativo)
  // faz o PNG. O next/og fazia o PNG em WebAssembly, com cerca de 3 vezes mais
  // CPU por imagem, e o limite de CPU da Vercel acabou (27/11/2026).
  const svg = Buffer.from(await satori(element, { width: W, height: H, fonts: await loadFonts() }));
  // Foto vai em JPEG: o PNG de uma foto fica pesado demais para o WhatsApp.
  const out = safe.kind === 'faceQuiz' ? await sharp(svg).jpeg({ quality: 84 }).toBuffer() : await sharp(svg).png().toBuffer();
  if (key) remember(key, out);
  return out;
}

/** Imagens fixas: a mesma especificação dá sempre a mesma imagem. */
const STATIC_KINDS = new Set<ImageSpec['kind']>(['help', 'modes', 'cravadaThemes', 'textBoard', 'trailBoard', 'sexta', 'sextaPoses']);
const CACHE_MAX = 24;
const cache = new Map<string, Buffer>();

function cacheKey(spec: ImageSpec): string | null {
  return STATIC_KINDS.has(spec.kind) ? JSON.stringify(spec) : null;
}

function remember(key: string, png: Buffer): void {
  cache.delete(key);
  cache.set(key, png);
  while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!);
}

/** Foto do Rosto Borrado (data URI e tamanho), ou nada se não der para baixar (o cartão avisa). */
async function facePhoto(photoId: string, level: number, faces?: Face[]): Promise<{ photo?: string; photoW?: number; photoH?: number }> {
  try {
    const src = await rostoSource(photoId);
    if (!src) return {};
    const ready = await blurredFaces(src.jpg, faces?.length ? faces : src.faces, level, PHOTO_MAX_W, PHOTO_MAX_H);
    return { photo: `data:image/jpeg;base64,${ready.jpg.toString('base64')}`, photoW: ready.width, photoH: ready.height };
  } catch (error) {
    console.error('foto do rosto borrado falhou', photoId, error);
    return {};
  }
}

/** Logo da votação (data URL), guardada na memória da instância; sem a logo, a imagem usa o nome. */
const logos = new Map<string, string | null>();
async function voteLogo(id: string): Promise<string | null> {
  if (logos.has(id)) return logos.get(id)!;
  try {
    const asset = await getStore().getVoteAsset(id);
    const url = asset ? `data:${asset.mime};base64,${asset.data.toString('base64')}` : null;
    if (logos.size > 4) logos.clear();
    logos.set(id, url);
    return url;
  } catch (error) {
    console.error('logo da votação falhou', id, error);
    return null;
  }
}
