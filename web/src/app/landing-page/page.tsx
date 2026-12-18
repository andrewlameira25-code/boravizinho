import type { Metadata } from 'next';
import { LandingClient } from './LandingClient';

export const metadata: Metadata = {
  title: 'Bora Vizinho — Venda mais para seus vizinhos',
  description:
    'O maior mercado de vendas do Sideral e Coqueiro (Belém-PA). Cadastre seu negócio grátis e receba clientes direto no WhatsApp.',
  openGraph: {
    siteName: 'Bora Vizinho',
    title: 'Bora Vizinho — Venda mais para seus vizinhos',
    description:
      '100% grátis • Direto no WhatsApp. Coloque seu negócio no mercado do Sideral e Coqueiro.',
    images: [
      {
        url: '/og/landing-page.jpg',
        width: 1200,
        height: 630,
        alt: 'Bora Vizinho — Venda mais para seus vizinhos',
      },
    ],
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bora Vizinho — Venda mais para seus vizinhos',
    description:
      '100% grátis • Zero comissão. Coloque seu negócio na vitrine do Sideral e Coqueiro.',
    images: ['/og/landing-page.jpg'],
  },
};

export default function LandingPage() {
  return <LandingClient />;
}
