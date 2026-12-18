'use client';

import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { apiFetch, savePendingReview } from '@/lib/api';

interface WhatsAppCTAProps {
  postId: string;
  fallbackPhone?: string;
  postTitle?: string;
  sellerSlug?: string;
  sellerName?: string;
  className?: string;
}

export function WhatsAppCTA({
  postId,
  fallbackPhone,
  postTitle,
  sellerSlug,
  sellerName,
  className = '',
}: WhatsAppCTAProps) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    if (sellerSlug && sellerName) {
      savePendingReview({ slug: sellerSlug, sellerName });
    }
    try {
      const { waLink } = await apiFetch<{ waLink: string }>(`/posts/${postId}/click`, {
        method: 'POST',
      });
      window.open(waLink, '_blank', 'noopener,noreferrer');
    } catch {
      if (fallbackPhone) {
        const text = `Oi! Vi no Bora Vizinho: *${postTitle ?? ''}*. Bora fechar?`;
        window.open(
          `https://wa.me/${fallbackPhone}?text=${encodeURIComponent(text)}`,
          '_blank',
          'noopener,noreferrer',
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={`w-full min-h-[48px] px-5 py-3 rounded-btn bg-brand-orange text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-card hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-60 ${className}`}
    >
      <MessageCircle className="w-5 h-5" aria-hidden="true" />
      <span>{loading ? 'Abrindo WhatsApp...' : 'Chamar no WhatsApp • Bora fechar?'}</span>
    </button>
  );
}
