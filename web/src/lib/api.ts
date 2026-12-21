export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export interface UserSummary {
  id?: string;
  _id?: string;
  nome: string;
  slug: string;
  whatsapp: string;
  tipo: 'negocio' | 'autonomo';
  categoria: string;
  descricao: string;
  bairro: string;
  rua?: string;
  logoUrl?: string;
  instagram?: string;
  dondoccaUrl?: string;
  horarioAbre?: string;
  horarioFecha?: string;
  plan?: 'free' | 'plus';
  referralCredits7d?: number;
  notaMedia: number;
  totalAvaliacoes: number;
}

export interface PostItem {
  _id: string;
  userId: UserSummary | string;
  tipo: 'produto' | 'servico' | 'oferta' | 'evento';
  titulo: string;
  descricao: string;
  categoria: string;
  preco?: number;
  precoTipo: 'fixo' | 'a-combinar' | 'a-partir-de';
  fotos: string[];
  entregaBairro?: boolean;
  retiradaRapida?: boolean;
  atendeDomicilio?: boolean;
  isFlashOffer?: boolean;
  priceDroppedAt?: string;
  status: 'ativo' | 'pausado' | 'em-analise' | 'removido' | 'expirado';
  views: number;
  clicksWhatsApp: number;
  isFeatured: boolean;
  expiraEm: string;
  createdAt: string;
}

export function formatPrice(preco?: number, precoTipo?: string): string {
  if (precoTipo === 'a-combinar' || preco === undefined || preco === null) {
    return 'A combinar';
  }
  const formatted = preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  return precoTipo === 'a-partir-de' ? `A partir de ${formatted}` : formatted;
}

export function formatBelemDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Belem',
    day: '2-digit',
    month: 'short',
  }).format(new Date(iso));
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('bv_token');
}

export function setSession(token: string, user: UserSummary): void {
  localStorage.setItem('bv_token', token);
  localStorage.setItem('bv_user', JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem('bv_token');
  localStorage.removeItem('bv_user');
}

export function getStoredUser(): UserSummary | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('bv_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserSummary;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null; adminToken?: string | null } = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }
  if (options.adminToken) {
    headers.set('x-admin-token', options.adminToken);
  }

  const doRequest = () =>
    fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      cache: options.cache ?? 'no-store',
    });

  let res: Response;
  try {
    res = await doRequest();
  } catch {
    // RNF06: tolera cold start no Render free com 1 retry
    await new Promise((r) => setTimeout(r, 1500));
    res = await doRequest();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.error?.message || 'Não foi possível concluir a operação.';
    const err = new Error(message) as Error & { status?: number; code?: string };
    err.status = res.status;
    err.code = data?.error?.code;
    throw err;
  }

  return data as T;
}

export interface RecentPostSummary {
  _id: string;
  titulo: string;
  preco?: number;
  precoTipo: string;
  foto?: string;
}

export function saveRecentPost(post: RecentPostSummary): void {
  if (typeof window === 'undefined') return;
  try {
    const list = getRecentPosts().filter((p) => p._id !== post._id);
    list.unshift(post);
    localStorage.setItem('bv_recent_posts', JSON.stringify(list.slice(0, 6)));
  } catch {
    // ignore storage errors
  }
}

export function getRecentPosts(): RecentPostSummary[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('bv_recent_posts');
    return raw ? (JSON.parse(raw) as RecentPostSummary[]) : [];
  } catch {
    return [];
  }
}

export interface PendingReview {
  slug: string;
  sellerName: string;
}

export function savePendingReview(item: PendingReview): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('bv_pending_review', JSON.stringify(item));
}

export function getPendingReview(): PendingReview | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('bv_pending_review');
    return raw ? (JSON.parse(raw) as PendingReview) : null;
  } catch {
    return null;
  }
}

export function clearPendingReview(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('bv_pending_review');
}

export function getSiteUrl(): string {
  const raw =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || 'https://boravizinho.vercel.app';
  const cleaned = raw.trim().replace(/\/+$/, '');
  if (/^http:\/\/(localhost|127\.0\.0\.1)/i.test(cleaned)) {
    return cleaned;
  }
  if (/^https?:\/\//i.test(cleaned)) {
    return cleaned.replace(/^http:\/\//i, 'https://');
  }
  return `https://${cleaned}`;
}

export function buildShareWhatsAppUrl(postId: string, title: string): string {
  const url = `${getSiteUrl()}/p/${postId}`;
  return `https://wa.me/?text=${encodeURIComponent(`Olha esse achado no Bora Vizinho: *${title}* ${url}`)}`;
}
