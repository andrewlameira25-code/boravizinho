import Link from 'next/link';
import { Store } from 'lucide-react';

interface EmptyStateProps {
  query?: string;
}

export function EmptyState({ query }: EmptyStateProps) {
  return (
    <div className="bg-white rounded-card shadow-card border border-gray-100 p-8 text-center max-w-md mx-auto my-8">
      <div className="w-12 h-12 rounded-full bg-emerald-50 text-brand-green flex items-center justify-center mx-auto mb-3">
        <Store className="w-6 h-6" />
      </div>
      <h3 className="font-bold text-lg text-ink">
        {query
          ? `Ninguém anunciou "${query}" ainda.`
          : 'Ninguém anunciou isso ainda.'}
      </h3>
      <p className="text-sm text-gray-500 mt-1">
        Bora ser o primeiro a mostrar seu produto ou serviço no Sideral/Coqueiro?
      </p>
      <Link
        href="/anunciar"
        className="mt-4 inline-flex items-center justify-center min-h-[44px] px-5 rounded-btn bg-brand-orange text-white font-semibold text-sm hover:opacity-95"
      >
        Anunciar grátis agora
      </Link>
    </div>
  );
}
