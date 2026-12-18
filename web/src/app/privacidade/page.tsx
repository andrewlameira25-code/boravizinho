import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Política de Privacidade (LGPD) | Bora Vizinho',
  description: 'Como o Bora Vizinho trata e protege seus dados conforme a LGPD.',
};

export default function PrivacidadePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <article className="bg-white rounded-card shadow-card border border-gray-100 p-6 sm:p-8 space-y-4 text-sm text-ink leading-relaxed">
        <h1 className="text-2xl font-bold text-brand-green">
          Política de Privacidade (LGPD) — Bora Vizinho
        </h1>
        <p>
          Respeitamos a Lei Geral de Proteção de Dados (Lei nº 13.709/2018). Coletamos apenas o mínimo
          necessário para o funcionamento do marketplace local.
        </p>
        <h2 className="font-bold text-base text-ink pt-2">1. Dados coletados</h2>
        <p>
          Para anunciantes: nome do negócio ou responsável, número de WhatsApp, categoria, descrição e
          PIN de acesso (armazenado com criptografia irreversível). Para visitantes: identificador
          temporário anônimo e hash de IP para prevenção de abusos e contagem de visualizações.
        </p>
        <h2 className="font-bold text-base text-ink pt-2">2. Seus direitos</h2>
        <p>
          Você pode exportar todos os seus dados em formato JSON ou solicitar a exclusão da sua conta
          a qualquer momento diretamente no seu Painel (exclusão definitiva automática após 30 dias).
        </p>
      </article>
    </div>
  );
}
