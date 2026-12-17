import { OG_SIZE, renderOgCard } from '@/lib/ogCard';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Bora Vizinho — O bairro inteiro numa vitrine';

export default function OpenGraphImage() {
  return renderOgCard({
    badge: '100% Grátis',
    title: 'O bairro inteiro numa vitrine',
    subtitle: 'Produtos, serviços e ofertas dos seus vizinhos. Achou o que precisa? Chama direto no WhatsApp.',
    cta: 'Abrir vitrine do bairro',
  });
}
