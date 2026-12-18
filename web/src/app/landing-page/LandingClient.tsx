'use client';

import Link from 'next/link';
import { MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Gift,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  Zap,
} from 'lucide-react';
import { CATEGORIES } from '@/lib/categories';

const STEPS = [
  {
    number: '01',
    title: 'Cadastre-se em menos de 1 minuto',
    desc: 'Sem e-mail e sem senha difícil: informe apenas seu nome, WhatsApp e crie um PIN de 4 números.',
  },
  {
    number: '02',
    title: 'Publique ou cole suas fotos (Ctrl+V)',
    desc: 'Suba até 4 fotos com recorte na hora, informe preço, horário e se faz entrega no bairro ou retirada rápida.',
  },
  {
    number: '03',
    title: 'Feche direto no seu WhatsApp',
    desc: 'O cliente do Sideral e Coqueiro encontra seu produto e chama direto no seu Zap com a mensagem pronta.',
  },
] as const;

const BENEFITS = [
  {
    icon: Zap,
    title: 'Acesso 100% gratuito',
    desc: 'Publique seus anúncios de graça, receba cliques ilimitados no WhatsApp e acompanhe suas visualizações no painel.',
  },
  {
    icon: Truck,
    title: 'Selos que dão mais confiança',
    desc: 'Mostre se você tem Entrega no bairro, Retirada rápida, Comércio aberto agora e conquiste o selo Queridinho do Bairro.',
  },
  {
    icon: Flame,
    title: 'Ofertas Relâmpago (/ofertas)',
    desc: 'Todo mês você tem 1 promoção relâmpago grátis para girar estoque rápido (com opção Plus apenas se quiser até 5/mês).',
  },
] as const;

const FAQS = [
  {
    q: 'Preciso pagar alguma taxa para vender no Bora Vizinho?',
    a: 'Não! O cadastro e a publicação de anúncios são 100% gratuitos, e o fechamento acontece direto no seu WhatsApp. Temos também 1 promoção relâmpago grátis todo mês (e opção Plus só se você quiser liberar até 5/mês).',
  },
  {
    q: 'Como funciona o programa Indique um Vizinho?',
    a: 'Você copia seu link no painel e envia para outro comerciante. Assim que ele cadastrar 3 anúncios ativos, você ganha 7 dias de destaque grátis para impulsionar um anúncio seu.',
  },
  {
    q: 'Quem quer comprar precisa fazer cadastro?',
    a: 'Não! Qualquer morador do Sideral e Coqueiro entra, busca o que precisa e chama direto no WhatsApp sem login.',
  },
  {
    q: 'Já uso agendamento na Dondocca. Posso colocar meu link?',
    a: 'Sim! No seu perfil de serviços você pode adicionar seu link público da Dondocca, Instagram e horário de funcionamento.',
  },
] as const;

export function LandingClient() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-surface">
        {/* Hero */}
        <section className="bg-brand-green text-white">
          <div className="max-w-5xl mx-auto px-4 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-5"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-badge bg-white/15 text-xs font-semibold">
                <MapPin className="w-3.5 h-3.5 text-brand-yellow" aria-hidden="true" />
                Sideral e Coqueiro • Belém-PA
              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                O maior mercado de vendas do Sideral e Coqueiro
              </h1>

              <p className="text-base sm:text-lg text-white/90 max-w-xl leading-relaxed">
                Seus vizinhos já estão procurando o que você vende. Coloque sua loja ou serviço no{' '}
                <strong>Bora Vizinho</strong> de graça e feche direto no seu WhatsApp.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/anunciar"
                  className="min-h-[48px] px-6 rounded-btn bg-brand-orange text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-card hover:opacity-95 transition-opacity"
                >
                  <span>Vender no bairro grátis</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/"
                  className="min-h-[48px] px-6 rounded-btn bg-white text-brand-green font-bold text-base inline-flex items-center justify-center hover:bg-emerald-50 transition-colors"
                >
                  Explorar mercado do bairro
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-5 bg-white text-ink rounded-card p-6 shadow-card space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-badge bg-brand-yellow text-ink text-xs font-bold inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Feito para quem vende no Zap
                </span>
                <span className="text-xs font-semibold text-brand-green">100% Grátis</span>
              </div>

              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Página própria do seu negócio com foto de perfil, avaliações e horário de atendimento.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Painel com total de visualizações e cliques recebidos no WhatsApp.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Indique outro comerciante e ganhe 7 dias de destaque grátis quando ele postar 3 anúncios.</span>
                </li>
              </ul>

              <div className="pt-2 border-t border-gray-100 flex items-center gap-3 text-xs text-gray-500">
                <Store className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                <span>Padarias, marmitarias, beleza, academias, eletricistas, roupas e mais.</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Benefícios */}
        <section className="max-w-5xl mx-auto px-4 py-12 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink">
              Simples pra quem vende, rápido pra quem compra
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Tudo pensado para gerar clientes reais perto de você, direto no celular.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {BENEFITS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="bg-white rounded-card p-6 shadow-card border border-gray-100 space-y-2.5"
                >
                  <div className="w-10 h-10 rounded-btn bg-emerald-50 text-brand-green flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-bold text-lg text-ink">{item.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Como funciona em 3 passos */}
        <section className="bg-white border-y border-gray-200 py-12">
          <div className="max-w-5xl mx-auto px-4 space-y-8">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-ink">Como começar em 3 passos</h2>
              <p className="text-sm sm:text-base text-gray-600">
                Do cadastro ao primeiro cliente no WhatsApp em minutos.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {STEPS.map((step, idx) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="p-5 rounded-card bg-surface border border-gray-100 space-y-2"
                >
                  <span className="font-display font-bold text-2xl text-brand-orange">
                    {step.number}
                  </span>
                  <h3 className="font-bold text-base text-ink">{step.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Programa de Indicação */}
        <section className="max-w-5xl mx-auto px-4 pt-12">
          <div className="bg-white rounded-card border border-brand-green/30 p-6 sm:p-8 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-badge bg-orange-50 text-brand-orange text-xs font-bold">
                <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                Indique e ganhe destaque
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">
                Indique um vizinho comerciante e ganhe 7 dias de destaque grátis
              </h2>
              <p className="text-sm text-gray-600">
                Compartilhe seu link do painel. Quando o comércio indicado cadastrar pelo menos 3 anúncios, você libera na hora 1 crédito de destaque por 7 dias.
              </p>
            </div>
            <Link
              href="/entrar"
              className="min-h-[46px] px-5 rounded-btn bg-brand-green text-white font-bold text-sm inline-flex items-center gap-2 shrink-0 hover:opacity-95"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              Pegar meu link
            </Link>
          </div>
        </section>

        {/* Categorias */}
        <section className="max-w-5xl mx-auto px-4 py-12 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-ink">O que você encontra no bairro</h2>
              <p className="text-sm text-gray-600">
                Explore as categorias ativas do Sideral e Coqueiro.
              </p>
            </div>
            <Link href="/" className="text-sm font-bold text-brand-green hover:underline">
              Ver todos os anúncios →
            </Link>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/?categoria=${cat.id}`}
                className={`min-h-[44px] px-4 rounded-badge text-sm font-semibold border inline-flex items-center hover:opacity-90 transition-opacity ${cat.bg} ${cat.text} ${cat.border}`}
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto px-4 pb-12 space-y-4">
          <h2 className="text-2xl font-bold text-ink text-center">Dúvidas frequentes</h2>
          <div className="space-y-2.5">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="bg-white rounded-card border border-gray-200 p-4 group"
              >
                <summary className="font-semibold text-sm sm:text-base text-ink cursor-pointer list-none flex items-center justify-between gap-2">
                  <span>{item.q}</span>
                  <span className="text-brand-green font-bold group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm text-gray-600 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA Final */}
        <section className="max-w-5xl mx-auto px-4 pb-12">
          <div className="bg-brand-green text-white rounded-card p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-card">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold">Bora vender mais no Sideral e Coqueiro?</h2>
              <p className="text-sm sm:text-base text-white/90">
                Cadastre-se grátis em menos de 1 minuto e comece a receber clientes no WhatsApp.
              </p>
            </div>
            <Link
              href="/entrar"
              className="min-h-[48px] px-6 rounded-btn bg-brand-orange text-white font-bold text-base inline-flex items-center gap-2 shrink-0 hover:opacity-95"
            >
              <span>Criar conta grátis</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
