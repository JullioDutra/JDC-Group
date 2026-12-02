/** Revisão visual reproduzível da rodada 23. Saída em samples (não versionada). */
import { mkdir, writeFile } from 'node:fs/promises';
import { renderToStaticMarkup } from 'react-dom/server';
import sharp from 'sharp';
import type { Top100Party } from '../src/lib/game/types';
import { flagSvg } from '../src/lib/images/party2';
import { renderImage } from '../src/lib/images/render';
import { FLAGS } from '../src/lib/party/content/flags';
import { TOP100_EXPANSAO } from '../src/lib/party/content/top100-expansao';

async function main() {
  await mkdir('samples', { recursive: true });
  for (const list of TOP100_EXPANSAO) {
    const state: Top100Party = {
      kind: 'party', game: 'top100', status: 'FINISHED', host: { jid: 'ana@s', name: 'Ana' },
      players: [{ jid: 'ana@s', name: 'Ana', score: 99, hits: 1, missed: 0, lastHitAt: 1 }],
      createdAt: 0, updatedAt: 0, deadline: null, timerToken: null, seq: 0, warned: [],
      listId: list.id, day: '2026-12-02', found: list.items.map((_, i) => i === list.items.length - 1 ? { jid: 'ana@s', name: 'Ana' } : null),
      lives: {}, misses: [], round: 0,
    };
    await writeFile(`samples/${list.id}.png`, await renderImage({ kind: 'top100Board', state, final: true }));
  }
  const flags = FLAGS.filter((f) => f.id.startsWith('f-r23-'));
  const tiles = await Promise.all(flags.map(async (flag, i) => ({
    input: await sharp(Buffer.from(renderToStaticMarkup(flagSvg(flag.flag, 300, 200)))).png().toBuffer(),
    left: (i % 3) * 320 + 10, top: Math.floor(i / 3) * 220 + 10,
  })));
  await sharp({ create: { width: 960, height: 880, channels: 4, background: '#eeeeee' } }).composite(tiles).png().toFile('samples/r23-bandeiras.png');
  console.log('Quadros do Top 100 e mosaico de bandeiras gerados em samples.');
}
void main();
