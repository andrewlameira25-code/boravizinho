'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Camera, Eye, Flame, Gift, LogOut, MessageCircle, Pause, Pencil, Play, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import {
  apiFetch,
  clearSession,
  formatPrice,
  getSiteUrl,
  getToken,
  setSession,
  type PostItem,
  type UserSummary,
} from '@/lib/api';
import { Alert } from '@/components/ui/Alert';
import { FieldLabel, InputField, TextareaField } from '@/components/ui/FormControls';
import { EditPostModal } from '@/components/EditPostModal';
import { ImageCropModal } from '@/components/ImageCropModal';
import { SafeImage } from '@/components/ui/SafeImage';

export default function PainelPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserSummary | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyPostId, setBusyPostId] = useState<string | null>(null);
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmAccountDelete, setConfirmAccountDelete] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [busyLgpd, setBusyLgpd] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [rua, setRua] = useState('');
  const [instagram, setInstagram] = useState('');
  const [dondoccaUrl, setDondoccaUrl] = useState('');
  const [horarioAbre, setHorarioAbre] = useState('');
  const [horarioFecha, setHorarioFecha] = useState('');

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
        setHorarioAbre(meData.user.horarioAbre || '');
        setHorarioFecha(meData.user.horarioFecha || '');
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
    if (!token || busyPostId) return;
    setBusyPostId(post._id);
    setFeedback(null);
    try {
      const nextStatus = post.status === 'ativo' ? 'pausado' : 'ativo';
      const { post: updated } = await apiFetch<{ post: PostItem }>(`/posts/${post._id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status: nextStatus }),
      });
      setPosts((prev) => prev.map((p) => (p._id === post._id ? updated : p)));
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao atualizar anúncio.' });
    } finally {
      setBusyPostId(null);
    }
  }

  async function renewPost(postId: string) {
    if (!token || busyPostId) return;
    setBusyPostId(postId);
    setFeedback(null);
    try {
      const { post: updated } = await apiFetch<{ post: PostItem }>(`/posts/${postId}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ renovar: true }),
      });
      setPosts((prev) => prev.map((p) => (p._id === postId ? updated : p)));
      setFeedback({ type: 'success', text: 'Anúncio renovado por mais 30 dias!' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao renovar anúncio.' });
    } finally {
      setBusyPostId(null);
    }
  }

  async function toggleFlashOffer(post: PostItem) {
    if (!token || busyPostId) return;
    setBusyPostId(post._id);
    setFeedback(null);
    const nextFlash = !post.isFlashOffer;
    try {
      const { post: updated } = await apiFetch<{ post: PostItem }>(`/posts/${post._id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isFlashOffer: nextFlash }),
      });
      setPosts((prev) => prev.map((p) => (p._id === post._id ? updated : p)));
      setFeedback({
        type: 'success',
        text: nextFlash
          ? 'Anúncio colocado em Oferta Relâmpago (/ofertas)!'
          : 'Anúncio removido das Ofertas Relâmpago.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao atualizar oferta.' });
    } finally {
      setBusyPostId(null);
    }
  }

  async function deletePost(postId: string) {
    if (!token || busyPostId) return;
    setBusyPostId(postId);
    setFeedback(null);
    try {
      await apiFetch(`/posts/${postId}`, { method: 'DELETE', token });
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      setConfirmDeleteId(null);
      setFeedback({ type: 'success', text: 'Anúncio removido.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao remover anúncio.' });
    } finally {
      setBusyPostId(null);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!token || savingProfile) return;
    setSavingProfile(true);
    setFeedback(null);
    try {
      const { user: updated } = await apiFetch<{ user: UserSummary }>('/users/me', {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          nome,
          descricao,
          rua,
          instagram,
          dondoccaUrl,
          horarioAbre,
          horarioFecha,
        }),
      });
      setUser(updated);
      setSession(token, updated);
      setFeedback({ type: 'success', text: 'Perfil atualizado!' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao salvar perfil.' });
    } finally {
      setSavingProfile(false);
    }
  }

  async function useReferralCredit(postId: string) {
    if (!token || busyPostId) return;
    setBusyPostId(postId);
    setFeedback(null);
    try {
      const res = await apiFetch<{ post: PostItem; referralCredits7d: number }>(
        '/users/me/use-referral-credit',
        {
          method: 'POST',
          token,
          body: JSON.stringify({ postId }),
        },
      );
      setPosts((prev) => prev.map((p) => (p._id === postId ? res.post : p)));
      setUser((prev) => (prev ? { ...prev, referralCredits7d: res.referralCredits7d } : prev));
      setFeedback({ type: 'success', text: 'Destaque de 7 dias ativado no anúncio!' });
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao ativar destaque.' });
    } finally {
      setBusyPostId(null);
    }
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || uploadingAvatar) return;
    setPendingAvatarFile(file);
    e.target.value = '';
  }

  async function uploadCroppedAvatar(croppedFile: File) {
    if (!token || uploadingAvatar) return;
    setUploadingAvatar(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      formData.append('avatar', croppedFile);
      const data = await apiFetch<{ logoUrl: string; user: UserSummary }>('/users/me/avatar', {
        method: 'POST',
        token,
        body: formData,
      });
      setUser(data.user);
      setSession(token, data.user);
      setPendingAvatarFile(null);
      setFeedback({ type: 'success', text: 'Foto de perfil atualizada!' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao enviar foto de perfil.',
      });
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function exportData() {
    if (!token || busyLgpd) return;
    setBusyLgpd(true);
    try {
      const data = await apiFetch('/users/me/export', { token });
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'meus-dados-boravizinho.json';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao exportar dados.' });
    } finally {
      setBusyLgpd(false);
    }
  }

  async function deleteAccount() {
    if (!token || busyLgpd) return;
    setBusyLgpd(true);
    try {
      await apiFetch('/users/me', { method: 'DELETE', token });
      clearSession();
      router.push('/');
    } catch (err) {
      setFeedback({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao excluir conta.' });
      setBusyLgpd(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        <div className="h-10 w-64 bg-gray-200 rounded animate-pulse" />
        <div className="h-32 bg-white rounded-card border animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-ink truncate">Painel de {user?.nome}</h1>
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
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>

      {feedback && <Alert variant={feedback.type}>{feedback.text}</Alert>}

      {user && (
        <section className="bg-white rounded-card shadow-card border border-brand-green/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-bold text-base text-ink inline-flex items-center gap-2">
              <Gift className="w-4 h-4 text-brand-orange" aria-hidden="true" />
              Indique um vizinho comerciante
            </h2>
            <p className="text-xs text-gray-600">
              Quando seu indicado cadastrar pelo menos <strong>3 anúncios</strong>, você ganha{' '}
              <strong>7 dias de destaque grátis</strong> em um anúncio. Créditos disponíveis:{' '}
              <strong className="text-brand-green">{user.referralCredits7d ?? 0}</strong>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const link = `${getSiteUrl()}/entrar?ind=${user.slug}`;
              navigator.clipboard?.writeText(link);
              setFeedback({ type: 'success', text: `Link de indicação copiado: ${link}` });
            }}
            className="min-h-[44px] px-4 rounded-btn bg-brand-green text-white text-xs font-bold shrink-0 hover:opacity-95"
          >
            Copiar link de indicação
          </button>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-ink">Meus anúncios ({posts.length})</h2>
        {posts.length === 0 ? (
          <div className="bg-white rounded-card p-6 text-sm text-gray-500 border border-gray-100">
            Você ainda não publicou nenhum anúncio.
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => {
              const busy = busyPostId === post._id;
              return (
                <div
                  key={post._id}
                  className="bg-white rounded-card shadow-card border border-gray-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-badge text-xs font-semibold bg-surface text-ink">
                        {post.status}
                      </span>
                      {post.isFlashOffer && (
                        <span className="px-2 py-0.5 rounded-badge text-xs font-bold bg-brand-yellow text-ink inline-flex items-center gap-1">
                          <Flame className="w-3 h-3 text-brand-orange" aria-hidden="true" />
                          Oferta Relâmpago
                        </span>
                      )}
                      <Link
                        href={`/p/${post._id}`}
                        className="font-bold text-ink hover:text-brand-green break-words"
                      >
                        {post.titulo}
                      </Link>
                    </div>
                    <p className="text-sm font-semibold text-brand-green">
                      {formatPrice(post.preco, post.precoTipo)}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        {post.views} visualizações
                      </span>
                      <span className="inline-flex items-center gap-1 text-brand-orange font-semibold">
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        {post.clicksWhatsApp} cliques no WhatsApp
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setEditingPost(post)}
                      className="min-h-[44px] px-3 rounded-btn border border-brand-blue text-brand-blue text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      Editar
                    </button>

                    {(post.status === 'ativo' || post.status === 'pausado') && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggleStatus(post)}
                        className="min-h-[44px] px-3 rounded-btn border border-gray-200 text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        {post.status === 'ativo' ? (
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {post.status === 'ativo' ? 'Pausar' : 'Reativar'}
                      </button>
                    )}

                    {(post.status === 'ativo' || post.status === 'pausado') && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggleFlashOffer(post)}
                        className={`min-h-[44px] px-3 rounded-btn text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50 border ${
                          post.isFlashOffer
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : 'border-brand-orange text-brand-orange hover:bg-orange-50'
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                        {post.isFlashOffer ? 'Tirar oferta' : 'Colocar em Oferta'}
                      </button>
                    )}

                    {(user?.referralCredits7d ?? 0) > 0 && post.status === 'ativo' && !post.isFlashOffer && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => useReferralCredit(post._id)}
                        className="min-h-[44px] px-3 rounded-btn bg-brand-yellow text-ink text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        Destacar 7d
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => renewPost(post._id)}
                      className="min-h-[44px] px-3 rounded-btn border border-brand-green text-brand-green text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      Renovar 30d
                    </button>

                    {confirmDeleteId === post._id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => deletePost(post._id)}
                          className="min-h-[44px] px-3 rounded-btn bg-red-600 text-white text-xs font-semibold disabled:opacity-50"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[44px] px-2.5 rounded-btn border border-gray-300 text-xs font-semibold"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmDeleteId(post._id)}
                        className="min-h-[44px] px-3 rounded-btn border border-red-200 text-red-600 text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Remover
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="bg-white rounded-card shadow-card border border-gray-100 p-6 space-y-5">
        <h2 className="text-lg font-bold text-ink">Editar perfil</h2>

        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden border border-gray-200 bg-surface shrink-0">
            <SafeImage
              src={user?.logoUrl}
              alt={user?.nome || 'Foto de perfil'}
              fallbackLabel=""
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-1">
            <label className="min-h-[40px] px-4 rounded-btn border border-brand-green text-brand-green text-xs font-bold inline-flex items-center gap-2 cursor-pointer hover:bg-emerald-50">
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>{uploadingAvatar ? 'Enviando...' : 'Alterar foto de perfil'}</span>
              <input
                type="file"
                accept="image/*"
                disabled={uploadingAvatar}
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
            <p className="text-xs text-gray-500">Logo do negócio ou sua foto (recorte quadrado).</p>
          </div>
        </div>

        <form onSubmit={saveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel htmlFor="edit-nome">Nome</FieldLabel>
            <InputField
              id="edit-nome"
              maxLength={80}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-rua">Rua / Referência</FieldLabel>
            <InputField
              id="edit-rua"
              maxLength={120}
              value={rua}
              onChange={(e) => setRua(e.target.value)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-ig">Instagram (opcional)</FieldLabel>
            <InputField
              id="edit-ig"
              maxLength={100}
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="@seunegocio"
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-dondocca">Link Dondocca (opcional, para serviços)</FieldLabel>
            <InputField
              id="edit-dondocca"
              maxLength={250}
              value={dondoccaUrl}
              onChange={(e) => setDondoccaUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-abre">Horário que abre (opcional, ex.: 08:00)</FieldLabel>
            <InputField
              id="edit-abre"
              type="time"
              value={horarioAbre}
              onChange={(e) => setHorarioAbre(e.target.value)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-fecha">Horário que fecha (opcional, ex.: 18:00)</FieldLabel>
            <InputField
              id="edit-fecha"
              type="time"
              value={horarioFecha}
              onChange={(e) => setHorarioFecha(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="edit-desc">Descrição</FieldLabel>
            <TextareaField
              id="edit-desc"
              rows={2}
              maxLength={300}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="min-h-[44px] px-5 rounded-btn bg-brand-green text-white text-sm font-bold disabled:opacity-60"
            >
              {savingProfile ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white rounded-card border border-gray-200 p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-gray-500">
          Privacidade e LGPD: você pode baixar ou excluir seus dados a qualquer momento.
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busyLgpd}
            onClick={exportData}
            className="min-h-[44px] px-3 rounded-btn border border-gray-300 text-xs font-semibold disabled:opacity-50"
          >
            Exportar meus dados
          </button>

          {confirmAccountDelete ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={busyLgpd}
                onClick={deleteAccount}
                className="min-h-[44px] px-3 rounded-btn bg-red-600 text-white text-xs font-semibold disabled:opacity-50"
              >
                Confirmar exclusão (30d)
              </button>
              <button
                type="button"
                onClick={() => setConfirmAccountDelete(false)}
                className="min-h-[44px] px-3 rounded-btn border border-gray-300 text-xs font-semibold"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={busyLgpd}
              onClick={() => setConfirmAccountDelete(true)}
              className="min-h-[44px] px-3 rounded-btn border border-red-200 text-red-600 text-xs font-semibold disabled:opacity-50"
            >
              Excluir minha conta
            </button>
          )}
        </div>
      </section>
      {editingPost && token && (
        <EditPostModal
          post={editingPost}
          token={token}
          onClose={() => setEditingPost(null)}
          onSaved={(updated) => {
            setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
            setEditingPost(null);
            setFeedback({ type: 'success', text: 'Anúncio atualizado com sucesso!' });
          }}
        />
      )}
      {pendingAvatarFile && (
        <ImageCropModal
          file={pendingAvatarFile}
          aspect={1}
          cropShape="round"
          title="Recortar foto de perfil"
          onCancel={() => setPendingAvatarFile(null)}
          onConfirm={uploadCroppedAvatar}
        />
      )}
    </div>
  );
}
