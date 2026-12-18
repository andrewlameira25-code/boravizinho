'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, Sparkles, X } from 'lucide-react';
import { apiFetch, formatPrice, type PostItem } from '@/lib/api';
import { isPushSubscribed, subscribeBrowserPush, VAPID_PUBLIC_KEY } from '@/lib/pushClient';

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState<PostItem | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    isPushSubscribed().then(setSubscribed);
    apiFetch<{ item: PostItem | null }>('/guest/highlight')
      .then((d) => setHighlight(d.item))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    function onOutside(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [open]);

  async function handleEnable() {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await subscribeBrowserPush();
      setSubscribed(true);
      setMsg('Alertas ativados! Você receberá as melhores ofertas do bairro.');
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Não foi possível ativar.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Alertas e ofertas do bairro"
        aria-expanded={open}
        className="relative min-h-[44px] min-w-[44px] rounded-btn border border-gray-200 flex items-center justify-center text-ink hover:border-brand-green hover:text-brand-green transition-colors"
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {highlight && (
          <span
            className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-orange"
            aria-hidden="true"
          />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-card shadow-xl border border-gray-200 p-4 z-50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-brand-green inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-brand-orange" aria-hidden="true" />
              Oferta do momento
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 text-gray-400 hover:text-ink"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {highlight ? (
            <Link
              href={`/p/${highlight._id}`}
              onClick={() => setOpen(false)}
              className="block p-3 rounded-btn bg-surface hover:bg-emerald-50/60 transition-colors space-y-1"
            >
              <p className="font-semibold text-sm text-ink line-clamp-2 break-words">
                {highlight.titulo}
              </p>
              <p className="font-display font-bold text-base text-brand-green">
                {formatPrice(highlight.preco, highlight.precoTipo)}
              </p>
            </Link>
          ) : (
            <p className="text-xs text-gray-500">Nenhuma oferta em destaque no momento.</p>
          )}

          {VAPID_PUBLIC_KEY && !subscribed && (
            <div className="pt-2 border-t border-gray-100 space-y-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleEnable}
                className="w-full min-h-[40px] rounded-btn bg-brand-orange text-white text-xs font-bold hover:opacity-95 disabled:opacity-60"
              >
                {busy ? 'Ativando...' : 'Receber alertas no celular'}
              </button>
            </div>
          )}

          {msg && <p className="text-xs font-medium text-brand-green">{msg}</p>}
        </div>
      )}
    </div>
  );
}
