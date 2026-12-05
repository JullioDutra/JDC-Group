import type { Metadata, Viewport } from 'next';
import { siteUrl } from '@/lib/sim/data';
import Votacao from './Votacao';
import './gala.css';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  const image = `${siteUrl()}/api/votacao/capa`;
  return {
    title: 'Melhores do Ano · Cartolândia',
    description: 'Vote nos Melhores do Ano do grupo: uma categoria por vez, um voto por pessoa.',
    openGraph: { title: 'Melhores do Ano · Cartolândia', description: 'A votação dos Melhores do Ano do grupo.', images: [{ url: image, width: 720, height: 900 }] },
  };
}

export const viewport: Viewport = { themeColor: '#0A0A0C' };

export default function Page() {
  return <Votacao />;
}
