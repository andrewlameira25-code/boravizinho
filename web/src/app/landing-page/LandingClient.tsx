'use client';

import Link from 'next/link';
import { MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import { CATEGORIES } from '@/lib/categories';

const STEPS = [
  {
    number: '01',
    title: 'Cadastre-se em menos de 1 minuto',
    desc: 'Sem e-mail e sem senha complicada: informe apenas seu nome, WhatsApp e crie um PIN de 4 números.',
  },
  {
    number: '02',
    title: 'Publique produtos ou serviços grátis',
    desc: 'Coloque título, preço e até 4 fotos direto do celular. Seu anúncio entra no ar na hora.',
  },
  {
    number: '03',
    title: 'Feche direto no seu WhatsApp',
    desc: 'O vizinho vê o anúncio e clica em "Chamar no WhatsApp" com a mensagem pronta. Zero comissão.',
  },
] as const;

const BENEFITS = [
  {
    icon: Zap,
    title: '100% grátis na Fase 1',
    desc: 'Sem mensalidade, sem taxa por venda e sem burocracia para começar a divulgar hoje.',
  },
  {
    icon: MessageCircle,
    title: 'Contato direto no WhatsApp',
    desc: 'Você conversa direto com o cliente do bairro e combina entrega, retirada ou horário.',
  },
  {
    icon: ShieldCheck,
    title: 'Confiança de vizinhança',
    desc: 'Perfis públicos com avaliações de moradores e moderação comunitária contra spam e golpes.',
  },
] as const;

const FAQS = [
  {
    q: 'Preciso pagar alguma taxa para anunciar?',
    a: 'Não. O Bora Vizinho é 100% gratuito para comércios e autônomos do Sideral e Coqueiro.',
  },
  {
    q: 'Quem quer comprar precisa fazer cadastro?',
    a: 'Não! Qualquer morador entra, pesquisa e clica para chamar no WhatsApp sem precisar de login.',
  },
  {
    q: 'Por quanto tempo meu anúncio fica no ar?',
    a: 'Cada anúncio fica ativo por 30 dias e você pode renovar com apenas 1 clique no seu painel.',
  },
  {
    q: 'Já uso agendamento na Dondocca. Posso colocar meu link?',
    a: 'Sim! No seu perfil de serviços você pode adicionar seu link público da Dondocca e seu Instagram.',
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
                Exclusivo Sideral e Coqueiro • Belém-PA
              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                Venda mais para seus vizinhos sem pagar comissão
              </h1>

              <p className="text-base sm:text-lg text-white/90 max-w-xl leading-relaxed">
                O <strong>Bora Vizinho</strong> coloca seu comércio ou serviço na vitrine digital do bairro.
                O cliente acha você pelo celular e chama direto no seu WhatsApp.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/anunciar"
                  className="min-h-[48px] px-6 rounded-btn bg-brand-orange text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-card hover:opacity-95 transition-opacity"
                >
                  <span>Quero anunciar grátis</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/"
                  className="min-h-[48px] px-6 rounded-btn bg-white text-brand-green font-bold text-base inline-flex items-center justify-center hover:bg-emerald-50 transition-colors"
                >
                  Ver vitrine do bairro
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
                  Feito para o bairro
                </span>
                <span className="text-xs font-semibold text-brand-green">100% Grátis</span>
              </div>

              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Link próprio do seu negócio para compartilhar nos grupos do WhatsApp.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Painel simples com total de visualizações e cliques no seu WhatsApp.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-brand-green shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Cadastro sem e-mail: só WhatsApp e PIN de 4 dígitos.</span>
                </li>
              </ul>

              <div className="pt-2 border-t border-gray-100 flex items-center gap-3 text-xs text-gray-500">
                <Store className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
                <span>Padarias, marmitarias, beleza, eletricistas, roupas, farmácias e mais.</span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Benefícios */}
        <section className="max-w-5xl mx-auto px-4 py-12 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-ink">
              Simples para quem vende, rápido para quem compra
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              Feito para funcionar leve no 3G e direto no celular do morador.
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
              <h2 className="text-2xl font-bold">Bora colocar seu negócio na vitrine?</h2>
              <p className="text-sm sm:text-base text-white/90">
                Cadastre-se grátis e compartilhe seus produtos com todo o Sideral e Coqueiro.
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
