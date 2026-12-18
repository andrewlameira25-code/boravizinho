'use client';

import { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { isPushSubscribed, subscribeBrowserPush, VAPID_PUBLIC_KEY } from '@/lib/pushClient';

export function PushOptIn() {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !VAPID_PUBLIC_KEY) return;
    if (localStorage.getItem('bv_push_dismissed') === '1') return;
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      return;
    }
    if (Notification.permission === 'denied') return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    isPushSubscribed().then((sub) => {
      if (!sub) {
        timer = setTimeout(() => setVisible(true), 4000);
      }
    });

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  function dismiss() {
    localStorage.setItem('bv_push_dismissed', '1');
    setVisible(false);
  }

  async function handleEnable() {
    if (busy) return;
    setBusy(true);
    try {
      await subscribeBrowserPush();
      setDoneMsg('Alertas ativados!');
      localStorage.setItem('bv_push_dismissed', '1');
      setTimeout(() => setVisible(false), 2000);
    } catch {
      dismiss();
    } finally {
      setBusy(false);
    }
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Ativar alertas de ofertas"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40 bg-white border border-gray-200 rounded-card shadow-xl p-3.5 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-full bg-orange-50 text-brand-orange flex items-center justify-center shrink-0">
          <Bell className="w-4 h-4" aria-hidden="true" />
        </div>
        <p className="text-xs font-medium text-ink leading-snug">
          {doneMsg ?? 'Quer receber as melhores ofertas do bairro direto no celular?'}
        </p>
      </div>

      {!doneMsg && (
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={busy}
            onClick={handleEnable}
            className="min-h-[36px] px-3 rounded-btn bg-brand-orange text-white text-xs font-bold hover:opacity-95 disabled:opacity-60"
          >
            {busy ? '...' : 'Ativar'}
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Agora não"
            className="min-h-[36px] min-w-[32px] flex items-center justify-center text-gray-400 hover:text-ink"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
