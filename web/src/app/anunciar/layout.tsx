import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Publique seu anúncio grátis | Bora Vizinho',
  description:
    'Em menos de 1 minuto: WhatsApp + PIN, até 4 fotos e contato direto no WhatsApp.',
  openGraph: {
    siteName: 'Bora Vizinho',
    title: 'Publique seu anúncio grátis | Bora Vizinho',
    description: 'WhatsApp + PIN, até 4 fotos e contato direto no Zap.',
    images: [
      {
        url: '/og/anunciar.jpg',
        width: 1200,
        height: 630,
        alt: 'Publique seu anúncio grátis no Bora Vizinho',
      },
    ],
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Publique seu anúncio grátis | Bora Vizinho',
    description: 'Em menos de 1 minuto: WhatsApp + PIN, até 4 fotos e direto no Zap.',
    images: ['/og/anunciar.jpg'],
  },
};

export default function AnunciarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
