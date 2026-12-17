'use client';

import { useEffect, useState } from 'react';
import { Bell, BellOff, Check } from 'lucide-react';
import { apiFetch, getToken } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function PushOptIn() {
  const [supported, setSupported] = useState(false);
  const [iosNeedsInstall, setIosNeedsInstall] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !VAPID_PUBLIC_KEY) return;

    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    if (isIos && !isStandalone) {
      setIosNeedsInstall(true);
      return;
    }

    if ('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window) {
      setSupported(true);
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => reg.pushManager.getSubscription())
        .then((sub) => {
          if (sub) setSubscribed(true);
        })
        .catch(() => {});
    }
  }, []);

  function toggleCategory(id: string) {
    setSelectedCats((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }

  async function handleSubscribe() {
    if (busy || !VAPID_PUBLIC_KEY) return;
    setBusy(true);
    setFeedback(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setFeedback('Permissão negada no navegador. Você pode liberar nas configurações do site.');
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as unknown as BufferSource,
      });

      const json = subscription.toJSON();
      await apiFetch('/push/subscribe', {
        method: 'POST',
        token: getToken(),
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
          categorias: selectedCats,
        }),
      });

      setSubscribed(true);
      setShowPrefs(false);
      setFeedback('Alertas ativados! Você receberá 1 oferta sorteada nos horários de pico (09h, 12h e 18h30).');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Não foi possível ativar notificações.');
    } finally {
      setBusy(false);
    }
  }

  async function handleUnsubscribe() {
    if (busy) return;
    setBusy(true);
    setFeedback(null);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await apiFetch('/push/unsubscribe', {
          method: 'DELETE',
          body: JSON.stringify({ endpoint: sub.endpoint }),
        }).catch(() => {});
        await sub.unsubscribe();
      }
      setSubscribed(false);
      setFeedback('Alertas desativados neste dispositivo.');
    } catch {
      setFeedback('Erro ao desativar alertas.');
    } finally {
      setBusy(false);
    }
  }

  if (iosNeedsInstall) {
    return (
      <div className="bg-white rounded-card border border-gray-200 p-3.5 text-xs text-ink flex items-center gap-2.5">
        <Bell className="w-4 h-4 text-brand-orange shrink-0" aria-hidden="true" />
        <span>
          No iPhone: toque em <strong>Compartilhar → Adicionar à Tela de Início</strong> para receber alertas de ofertas do bairro.
        </span>
      </div>
    );
  }

  if (!supported) return null;

  return (
    <div className="bg-white rounded-card border border-gray-200 p-4 shadow-card space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-btn bg-orange-50 text-brand-orange flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <p className="font-bold text-sm text-ink">
              {subscribed
                ? 'Alertas de ofertas ativos'
                : 'Receba 1 oferta sorteada do bairro (09h, 12h e 18h30)'}
            </p>
            <p className="text-xs text-gray-500">
              Sem spam: no máximo 3 alertas por dia nos horários de pico.
            </p>
          </div>
        </div>

        {subscribed ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleUnsubscribe}
            className="min-h-[44px] px-3.5 rounded-btn border border-gray-300 text-xs font-semibold text-ink inline-flex items-center gap-1.5 shrink-0 disabled:opacity-50"
          >
            <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
            Desativar
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPrefs((v) => !v)}
              className="min-h-[44px] px-3 rounded-btn border border-gray-200 text-xs font-semibold text-ink"
            >
              {showPrefs ? 'Ocultar filtros' : 'Escolher categorias'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleSubscribe}
              className="min-h-[44px] px-4 rounded-btn bg-brand-orange text-white text-xs font-bold hover:opacity-95 disabled:opacity-60"
            >
              {busy ? 'Ativando...' : 'Ativar alertas'}
            </button>
          </div>
        )}
      </div>

      {showPrefs && !subscribed && (
        <div className="pt-2 border-t border-gray-100 space-y-2">
          <p className="text-xs font-semibold text-gray-600">
            Quais categorias prefere receber? (nenhuma marcada = todas)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => {
              const active = selectedCats.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleCategory(c.id)}
                  className={`min-h-[36px] px-3 rounded-badge text-xs font-semibold border inline-flex items-center gap-1 ${
                    active
                      ? 'bg-brand-green text-white border-brand-green'
                      : 'bg-surface text-ink border-gray-200'
                  }`}
                >
                  {active && <Check className="w-3 h-3" aria-hidden="true" />}
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {feedback && <p className="text-xs font-medium text-brand-green">{feedback}</p>}
    </div>
  );
}
