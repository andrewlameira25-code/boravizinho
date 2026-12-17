import type { Metadata } from 'next';
import Link from 'next/link';
import { MessageCircle, ShieldCheck, Store } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Como funciona | Bora Vizinho',
  description:
    'Simples pra quem vende, rápido pra quem compra. 100% grátis, sem login pra comprar e direto no WhatsApp.',
  openGraph: {
    siteName: 'Bora Vizinho',
    title: 'Como funciona | Bora Vizinho',
    description: 'Simples pra quem vende, rápido pra quem compra. Direto no WhatsApp.',
    images: [
      {
        url: '/og/como-funciona.jpg',
        width: 1200,
        height: 630,
        alt: 'Como funciona o Bora Vizinho',
      },
    ],
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Como funciona | Bora Vizinho',
    description: 'Simples pra quem vende, rápido pra quem compra.',
    images: ['/og/como-funciona.jpg'],
  },
};

export default function ComoFuncionaPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white rounded-card shadow-card p-6 sm:p-8 space-y-4 border border-gray-100">
        <h1 className="text-2xl sm:text-3xl font-bold text-brand-green">
          Como funciona o Bora Vizinho
        </h1>
        <p className="text-ink leading-relaxed">
          O <strong>Bora Vizinho</strong> é a vitrine digital gratuita do Sideral e Coqueiro (Belém-PA).
          Aqui você encontra produtos, lanches, serviços e ofertas dos seus vizinhos e fecha direto no WhatsApp, sem intermediários e sem taxas.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-card bg-surface space-y-2">
            <Store className="w-6 h-6 text-brand-green" />
            <h2 className="font-bold text-ink">1. Vizinho anuncia</h2>
            <p className="text-sm text-gray-600">
              Cadastro rápido só com WhatsApp e PIN de 4 dígitos. Anúncio vai ao ar na hora.
            </p>
          </div>
          <div className="p-4 rounded-card bg-surface space-y-2">
            <MessageCircle className="w-6 h-6 text-brand-orange" />
            <h2 className="font-bold text-ink">2. Fecha no WhatsApp</h2>
            <p className="text-sm text-gray-600">
              Quem quer comprar não precisa de login. É só clicar e conversar direto com quem vende.
            </p>
          </div>
          <div className="p-4 rounded-card bg-surface space-y-2">
            <ShieldCheck className="w-6 h-6 text-brand-blue" />
            <h2 className="font-bold text-ink">3. Bairro seguro</h2>
            <p className="text-sm text-gray-600">
              Avaliações reais de vizinhos e denúncia comunitária para manter a vitrine confiável.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 space-y-2">
          <h2 className="font-bold text-lg text-ink">Regras da comunidade</h2>
          <ul className="list-disc pl-5 text-sm text-ink space-y-1.5">
            <li>Proibido anúncios ilegais, golpes, medicamentos controlados sem receita ou spam.</li>
            <li>Use fotos reais do seu produto ou serviço e informe o preço com clareza.</li>
            <li>Anúncios ficam ativos por 30 dias e podem ser renovados com 1 clique no painel.</li>
            <li>Todo negócio acontece diretamente entre vizinhos pelo WhatsApp.</li>
          </ul>
        </div>

        <div className="pt-2">
          <Link
            href="/anunciar"
            className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-btn bg-brand-orange text-white font-bold text-sm hover:opacity-95"
          >
            Bora anunciar grátis
          </Link>
        </div>
      </div>
    </div>
  );
}
