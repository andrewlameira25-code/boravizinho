import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { GuestTracker } from '@/components/GuestTracker';
import { PushOptIn } from '@/components/PushOptIn';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-jakarta',
});

const space = Space_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-space',
});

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
    <html lang="pt-BR" className={`${jakarta.variable} ${space.variable}`}>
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
