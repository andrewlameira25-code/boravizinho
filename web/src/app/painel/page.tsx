'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, LogOut, MessageCircle, Pause, Play, RefreshCw, Trash2 } from 'lucide-react';
import {
  apiFetch,
  clearSession,
  formatPrice,
  getToken,
  setSession,
  type PostItem,
  type UserSummary,
} from '@/lib/api';

export default function PainelPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserSummary | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  // Edição de perfil
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [rua, setRua] = useState('');
  const [instagram, setInstagram] = useState('');
  const [dondoccaUrl, setDondoccaUrl] = useState('');

  useEffect(() => {
    const t = getToken();
    if (!t) {
      router.replace('/entrar');
      return;
    }
    setToken(t);

    async function load() {
      try {
        const [meData, postsData] = await Promise.all([
          apiFetch<{ user: UserSummary }>('/users/me', { token: t }),
          apiFetch<{ items: PostItem[] }>('/users/me/posts', { token: t }),
        ]);
        setUser(meData.user);
        setPosts(postsData.items);
        setNome(meData.user.nome || '');
        setDescricao(meData.user.descricao || '');
        setRua(meData.user.rua || '');
        setInstagram(meData.user.instagram || '');
        setDondoccaUrl(meData.user.dondoccaUrl || '');
      } catch {
        clearSession();
        router.replace('/entrar');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  async function toggleStatus(post: PostItem) {
    if (!token) return;
    const nextStatus = post.status === 'ativo' ? 'pausado' : 'ativo';
    const { post: updated } = await apiFetch<{ post: PostItem }>(`/posts/${post._id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status: nextStatus }),
    });
    setPosts((prev) => prev.map((p) => (p._id === post._id ? updated : p)));
  }

  async function renewPost(postId: string) {
    if (!token) return;
    const { post: updated } = await apiFetch<{ post: PostItem }>(`/posts/${postId}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ renovar: true }),
    });
    setPosts((prev) => prev.map((p) => (p._id === postId ? updated : p)));
    setMsg('Anúncio renovado por mais 30 dias!');
  }

  async function deletePost(postId: string) {
    if (!token || !confirm('Remover este anúncio?')) return;
    await apiFetch(`/posts/${postId}`, { method: 'DELETE', token });
    setPosts((prev) => prev.filter((p) => p._id !== postId));
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    const { user: updated } = await apiFetch<{ user: UserSummary }>('/users/me', {
      method: 'PATCH',
      token,
      body: JSON.stringify({ nome, descricao, rua, instagram, dondoccaUrl }),
    });
    setUser(updated);
    setSession(token, updated);
    setMsg('Perfil atualizado!');
  }

  async function exportData() {
    if (!token) return;
    const data = await apiFetch('/users/me/export', { token });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meus-dados-boravizinho.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function deleteAccount() {
    if (!token || !confirm('Tem certeza? Sua conta será desativada para exclusão definitiva em 30 dias (LGPD).')) {
      return;
    }
    await apiFetch('/users/me', { method: 'DELETE', token });
    clearSession();
    router.push('/');
  }

  if (loading) {
    return <div className="max-w-4xl mx-auto px-4 py-8 text-sm text-gray-500">Carregando painel...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Painel de {user?.nome}</h1>
          {user && (
            <Link href={`/n/${user.slug}`} className="text-sm text-brand-green font-semibold hover:underline">
              Ver minha página pública (/n/{user.slug})
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/anunciar"
            className="min-h-[44px] px-4 rounded-btn bg-brand-orange text-white text-sm font-bold inline-flex items-center"
          >
            Novo anúncio
          </Link>
          <button
            type="button"
            onClick={() => {
              clearSession();
              router.push('/');
            }}
            className="min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-btn bg-emerald-50 border border-emerald-200 text-sm text-brand-green font-medium">
          {msg}
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-ink">Meus anúncios ({posts.length})</h2>
        {posts.length === 0 ? (
          <div className="bg-white rounded-card p-6 text-sm text-gray-500 border border-gray-100">
            Você ainda não publicou nenhum anúncio.
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <div
                key={post._id}
                className="bg-white rounded-card shadow-card border border-gray-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-badge text-xs font-semibold bg-surface text-ink">
                      {post.status}
                    </span>
                    <Link href={`/p/${post._id}`} className="font-bold text-ink hover:text-brand-green">
                      {post.titulo}
                    </Link>
                  </div>
                  <p className="text-sm font-semibold text-brand-green">
                    {formatPrice(post.preco, post.precoTipo)}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {post.views} visualizações
                    </span>
                    <span className="inline-flex items-center gap-1 text-brand-orange font-semibold">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {post.clicksWhatsApp} cliques no WhatsApp
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(post.status === 'ativo' || post.status === 'pausado') && (
                    <button
                      type="button"
                      onClick={() => toggleStatus(post)}
                      className="min-h-[44px] px-3 rounded-btn border border-gray-200 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      {post.status === 'ativo' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {post.status === 'ativo' ? 'Pausar' : 'Reativar'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => renewPost(post._id)}
                    className="min-h-[44px] px-3 rounded-btn border border-brand-green text-brand-green text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Renovar 30d
                  </button>

                  <button
                    type="button"
                    onClick={() => deletePost(post._id)}
                    className="min-h-[44px] px-3 rounded-btn border border-red-200 text-red-600 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-white rounded-card shadow-card border border-gray-100 p-6 space-y-4">
        <h2 className="text-lg font-bold text-ink">Editar perfil</h2>
        <form onSubmit={saveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="edit-nome" className="block text-sm font-semibold text-ink mb-1">
              Nome
            </label>
            <input
              id="edit-nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="edit-rua" className="block text-sm font-semibold text-ink mb-1">
              Rua / Referência
            </label>
            <input
              id="edit-rua"
              value={rua}
              onChange={(e) => setRua(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="edit-ig" className="block text-sm font-semibold text-ink mb-1">
              Instagram (opcional)
            </label>
            <input
              id="edit-ig"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@seunegocio"
              className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="edit-dondocca" className="block text-sm font-semibold text-ink mb-1">
              Link Dondocca (opcional, para serviços)
            </label>
            <input
              id="edit-dondocca"
              value={dondoccaUrl}
              onChange={(e) => setDondoccaUrl(e.target.value)}
              placeholder="https://..."
              className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="edit-desc" className="block text-sm font-semibold text-ink mb-1">
              Descrição
            </label>
            <textarea
              id="edit-desc"
              rows={2}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="w-full p-3 rounded-btn border border-gray-300 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-btn bg-brand-green text-white text-sm font-bold"
            >
              Salvar alterações
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white rounded-card border border-gray-200 p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-gray-500">
          Privacidade e LGPD: você pode baixar ou excluir seus dados a qualquer momento.
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportData}
            className="min-h-[44px] px-3 rounded-btn border border-gray-300 text-xs font-semibold"
          >
            Exportar meus dados
          </button>
          <button
            type="button"
            onClick={deleteAccount}
            className="min-h-[44px] px-3 rounded-btn border border-red-200 text-red-600 text-xs font-semibold"
          >
            Excluir minha conta
          </button>
        </div>
      </section>
    </div>
  );
}
