import { OG_SIZE, renderOgCard } from '@/lib/ogCard';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Bora Vizinho — Venda mais para seus vizinhos sem pagar comissão';

export default function LandingOpenGraphImage() {
  return renderOgCard({
    badge: 'Zero Comissão',
    title: 'Venda mais no bairro sem pagar comissão',
    subtitle: 'Coloque seu comércio ou serviço na vitrine do Sideral e Coqueiro e receba pedidos no WhatsApp.',
    cta: 'Quero anunciar grátis',
  });
}
