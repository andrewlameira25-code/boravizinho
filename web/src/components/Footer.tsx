import Link from 'next/link';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="mt-16 bg-brand-green text-white">
      <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <Logo variant="mono-white" size="sm" />
          <p className="mt-2 text-sm text-white/85 max-w-md">
            Marketplace comunitário do Sideral e Coqueiro (Belém-PA). 100% grátis para vizinhos e pequenos comércios.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-sm font-medium">
          <Link href="/" className="hover:underline min-h-[44px] inline-flex items-center">
            Feed do bairro
          </Link>
          <Link href="/anunciar" className="hover:underline min-h-[44px] inline-flex items-center">
            Anunciar grátis
          </Link>
          <Link href="/como-funciona" className="hover:underline min-h-[44px] inline-flex items-center">
            Como funciona
          </Link>
          <Link href="/entrar" className="hover:underline min-h-[44px] inline-flex items-center">
            Entrar / Cadastrar
          </Link>
        </div>
      </div>
    </footer>
  );
}
