import { OG_SIZE, renderOgCard } from '@/lib/ogCard';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Como funciona o Bora Vizinho';

export default function ComoFuncionaOpenGraphImage() {
  return renderOgCard({
    badge: 'Comunidade Segura',
    title: 'Como funciona o Bora Vizinho',
    subtitle: 'Vizinho anuncia grátis, morador busca sem login e a conversa acontece direto no WhatsApp.',
    cta: 'Conhecer as regras',
  });
}
