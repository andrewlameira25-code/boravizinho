'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PlusCircle, User, HelpCircle } from 'lucide-react';
import { Logo } from './Logo';
import { NotificationBell } from './NotificationBell';
import { getStoredUser, type UserSummary } from '@/lib/api';

export function Header() {
  const pathname = usePathname();
  const [user, setUser] = useState<UserSummary | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        <Link href="/" className="min-h-[44px] flex items-center shrink-0" aria-label="Início Bora Vizinho">
          <Logo size="sm" />
        </Link>

        <nav aria-label="Navegação principal" className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/landing-page"
            className="hidden md:inline-flex items-center px-2.5 min-h-[44px] text-sm font-medium text-ink hover:text-brand-green transition-colors"
          >
            Sobre
          </Link>

          <Link
            href="/como-funciona"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[44px] text-sm font-medium text-ink hover:text-brand-green transition-colors"
            aria-label="Tire suas dúvidas"
          >
            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Tire suas dúvidas</span>
          </Link>

          <NotificationBell />

          <Link
            href="/anunciar"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 min-h-[44px] rounded-btn bg-brand-orange text-white text-sm font-semibold hover:opacity-95 transition-opacity"
          >
            <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Vender</span>
            <span className="hidden sm:inline">Vender no bairro</span>
          </Link>

          <Link
            href={user ? '/painel' : '/entrar'}
            className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-btn border border-gray-200 text-sm font-semibold text-ink hover:border-brand-green hover:text-brand-green transition-colors"
          >
            <User className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{user ? 'Painel' : 'Entrar'}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
