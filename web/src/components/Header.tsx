'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PlusCircle, User, HelpCircle } from 'lucide-react';
import { Logo } from './Logo';
import { getStoredUser, type UserSummary } from '@/lib/api';

export function Header() {
  const [user, setUser] = useState<UserSummary | null>(null);

  useEffect(() => {
    setUser(getStoredUser());
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="min-h-[44px] flex items-center" aria-label="Início Bora Vizinho">
          <Logo size="sm" />
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/como-funciona"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 min-h-[44px] text-sm font-medium text-ink hover:text-brand-green transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            Como funciona
          </Link>

          <Link
            href="/anunciar"
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-btn bg-brand-orange text-white text-sm font-semibold hover:opacity-95 transition-opacity"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Anunciar</span>
          </Link>

          <Link
            href={user ? '/painel' : '/entrar'}
            className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-btn border border-gray-200 text-sm font-semibold text-ink hover:border-brand-green hover:text-brand-green transition-colors"
          >
            <User className="w-4 h-4" />
            <span>{user ? 'Painel' : 'Entrar'}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
