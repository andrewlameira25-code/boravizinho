import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { GuestTracker } from '@/components/GuestTracker';
import { PushOptIn } from '@/components/PushOptIn';

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://boravizinho.vercel.app';
const siteUrl = /^https?:\/\//i.test(rawSiteUrl) ? rawSiteUrl : `https://${rawSiteUrl}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  manifest: '/manifest.webmanifest',
  title: 'Bora Vizinho — A vitrine digital do seu bairro',
  description:
    'Marketplace comunitário do Sideral e Coqueiro (Belém-PA). Produtos, serviços e ofertas dos vizinhos direto no WhatsApp, 100% grátis.',
  openGraph: {
    siteName: 'Bora Vizinho',
    title: 'Bora Vizinho — A vitrine digital do seu bairro',
    description: 'Sideral e Coqueiro (Belém-PA). Encontre produtos e serviços e chame direto no WhatsApp.',
    images: [{ url: '/og/home.jpg', width: 1200, height: 630, alt: 'Bora Vizinho — Sideral e Coqueiro' }],
    locale: 'pt_BR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bora Vizinho — A vitrine digital do seu bairro',
    description: 'Sideral e Coqueiro (Belém-PA). Encontre produtos e serviços e chame direto no WhatsApp.',
    images: ['/og/home.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-surface text-ink antialiased">
        <GuestTracker />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <PushOptIn />
      </body>
    </html>
  );
}
