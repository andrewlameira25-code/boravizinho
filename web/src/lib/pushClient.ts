import { apiFetch, getToken } from './api';

export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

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

export function getOrCreateGuestId(): string {
  const existing = localStorage.getItem('bv_guest_id');
  if (existing) return existing;
  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `bv-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem('bv_guest_id', generated);
  return generated;
}

export async function isPushSubscribed(): Promise<boolean> {
  if (
    typeof window === 'undefined' ||
    !VAPID_PUBLIC_KEY ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window)
  ) {
    return false;
  }
  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    const sub = await reg.pushManager.getSubscription();
    return Boolean(sub);
  } catch {
    return false;
  }
}

export async function subscribeBrowserPush(categorias: string[] = []): Promise<void> {
  if (!VAPID_PUBLIC_KEY) throw new Error('Notificações indisponíveis no momento.');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Permissão negada no navegador.');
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
      categorias,
    }),
  });
}
