import type { Metadata } from 'next';
import { LandingClient } from './LandingClient';

export const metadata: Metadata = {
  title: 'Bora Vizinho — Divulgue grátis no Sideral e Coqueiro',
  description:
    'Marketplace comunitário do Sideral e Coqueiro (Belém-PA). Cadastre seu negócio grátis e receba pedidos direto no WhatsApp.',
  openGraph: {
    title: 'Bora Vizinho — Venda mais para seus vizinhos sem pagar comissão',
    description:
      'Vitrine digital gratuita para comércios e autônomos do Sideral e Coqueiro (Belém-PA).',
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bora Vizinho — Divulgue grátis no Sideral e Coqueiro',
    description:
      'Vitrine digital gratuita para comércios e autônomos do Sideral e Coqueiro (Belém-PA).',
  },
};

export default function LandingPage() {
  return <LandingClient />;
}
