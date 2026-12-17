import { OG_SIZE, renderOgCard } from '@/lib/ogCard';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Anunciar grátis no Bora Vizinho';

export default function AnunciarOpenGraphImage() {
  return renderOgCard({
    badge: 'Grátis por 30 dias',
    title: 'Anuncie seu produto ou serviço em 1 minuto',
    subtitle: 'Publique fotos e preço direto do celular. Seu vizinho fecha com você pelo WhatsApp.',
    cta: 'Publicar anúncio agora',
  });
}
