import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Termos de Uso | Bora Vizinho',
  description: 'Termos de uso do marketplace comunitário Bora Vizinho.',
};

export default function TermosPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <article className="bg-white rounded-card shadow-card border border-gray-100 p-6 sm:p-8 space-y-4 text-sm text-ink leading-relaxed">
        <h1 className="text-2xl font-bold text-brand-green">Termos de Uso — Bora Vizinho</h1>
        <p>
          O <strong>Bora Vizinho</strong> é uma plataforma comunitária de anúncios hiperlocais para o
          Sideral e Coqueiro (Belém-PA). Nossa função é aproximar vizinhos e comércios locais.
        </p>
        <h2 className="font-bold text-base text-ink pt-2">1. Responsabilidade sobre os anúncios</h2>
        <p>
          O Bora Vizinho não intermedeia pagamentos, não realiza entregas e não se responsabiliza pela
          qualidade, veracidade ou entrega dos produtos e serviços anunciados. Toda negociação ocorre
          diretamente entre comprador e vendedor pelo WhatsApp.
        </p>
        <h2 className="font-bold text-base text-ink pt-2">2. Conteúdo e imagens</h2>
        <p>
          Ao publicar um anúncio, o anunciante declara possuir direitos sobre as fotos enviadas e
          compromete-se a não publicar produtos ilícitos, golpes, spam ou medicamentos controlados.
        </p>
        <h2 className="font-bold text-base text-ink pt-2">3. Moderação</h2>
        <p>
          Anúncios que receberem 3 denúncias distintas da comunidade entram automaticamente em análise
          e podem ser removidos pela moderação.
        </p>
      </article>
    </div>
  );
}
