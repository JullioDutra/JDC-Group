/* Foto de perfil da Sexta-Feira (marrenta), quadrada para o recorte redondo do WhatsApp. Uso: npx tsx scripts/sexta-perfil.ts <arquivo.png> [tamanho] */
import sharp from 'sharp';
import { sextaPerfilSvg } from '../src/lib/images/sexta';

const out = process.argv[2] ?? 'sexta-perfil.png';
const size = Number(process.argv[3] ?? 1080);
sharp(Buffer.from(sextaPerfilSvg(size)))
  .png()
  .toFile(out)
  .then(() => console.log(`foto de perfil: ${out} (${size}x${size})`))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
