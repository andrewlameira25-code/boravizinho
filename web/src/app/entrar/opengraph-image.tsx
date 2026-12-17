import { OG_SIZE, renderOgCard } from '@/lib/ogCard';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Entrar ou cadastrar no Bora Vizinho';

export default function EntrarOpenGraphImage() {
  return renderOgCard({
    badge: 'Só WhatsApp + PIN',
    title: 'Entre ou crie sua conta grátis',
    subtitle: 'Cadastro rápido sem e-mail: informe seu WhatsApp, crie um PIN de 4 números e comece a anunciar.',
    cta: 'Acessar minha conta',
  });
}
