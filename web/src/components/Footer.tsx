import Link from 'next/link';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className="mt-16 bg-brand-green text-white">
      <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <Logo variant="mono-white" size="sm" />
          <p className="mt-2 text-sm text-white/85 max-w-md">
            O maior mercado de vendas do Sideral e Coqueiro (Belém-PA). 100% grátis para vizinhos e pequenos comércios.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
          <Link href="/" className="hover:underline min-h-[44px] inline-flex items-center">
            Mercado do bairro
          </Link>
          <Link href="/landing-page" className="hover:underline min-h-[44px] inline-flex items-center">
            Apresentação
          </Link>
          <Link href="/ofertas" className="hover:underline min-h-[44px] inline-flex items-center">
            Ofertas relâmpago
          </Link>
          <Link href="/anunciar" className="hover:underline min-h-[44px] inline-flex items-center">
            Vender no bairro
          </Link>
          <Link href="/como-funciona" className="hover:underline min-h-[44px] inline-flex items-center">
            Tire suas dúvidas
          </Link>
          <Link href="/termos" className="hover:underline min-h-[44px] inline-flex items-center">
            Termos de Uso
          </Link>
          <Link href="/privacidade" className="hover:underline min-h-[44px] inline-flex items-center">
            Privacidade
          </Link>
        </div>
      </div>
    </footer>
  );
}
