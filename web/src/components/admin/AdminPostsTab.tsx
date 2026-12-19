'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, RefreshCw, Search, Sparkles, Trash2 } from 'lucide-react';
import { apiFetch, formatPrice } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';
import { Alert } from '@/components/ui/Alert';
import { FieldLabel, InputField, SelectField, TextareaField } from '@/components/ui/FormControls';
import type { AdminPost, AdminUser } from './types';

interface AdminPostsTabProps {
  adminToken: string;
}

export function AdminPostsTab({ adminToken }: AdminPostsTabProps) {
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Concierge create modal
  const [creating, setCreating] = useState(false);
  const [cUserId, setCUserId] = useState('');
  const [cTitulo, setCTitulo] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cCategoria, setCCategoria] = useState('comida');
  const [cTipo, setCTipo] = useState<'produto' | 'servico' | 'oferta' | 'evento'>('produto');
  const [cPrecoTipo, setCPrecoTipo] = useState<'fixo' | 'a-combinar' | 'a-partir-de'>('fixo');
  const [cPreco, setCPreco] = useState('');
  const [cFeatureDays, setCFeatureDays] = useState('0');

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (statusFilter) params.set('status', statusFilter);
      if (onlyFeatured) params.set('featured', 'true');
      const data = await apiFetch<{ items: AdminPost[] }>(`/admin/posts?${params.toString()}`, {
        adminToken,
      });
      setPosts(data.items);
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao carregar anúncios.' });
    } finally {
      setLoading(false);
    }
  }, [adminToken, q, statusFilter, onlyFeatured]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  async function openConciergeModal() {
    setCreating(true);
    if (users.length === 0) {
      const res = await apiFetch<{ items: AdminUser[] }>('/admin/users?status=ativo', { adminToken }).catch(() => ({
        items: [],
      }));
      setUsers(res.items);
      if (res.items[0]) setCUserId(res.items[0]._id);
    }
  }

  async function handleCreateConcierge(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !cUserId) return;
    setBusy(true);
    setMsg(null);
    try {
      await apiFetch('/admin/posts', {
        method: 'POST',
        adminToken,
        body: JSON.stringify({
          userId: cUserId,
          tipo: cTipo,
          titulo: cTitulo,
          descricao: cDesc,
          categoria: cCategoria,
          precoTipo: cPrecoTipo,
          preco: cPrecoTipo === 'a-combinar' || !cPreco ? undefined : Number(cPreco),
          featureDays: Number(cFeatureDays) || 0,
        }),
      });
      setMsg({ type: 'success', text: 'Anúncio criado em nome do vendedor!' });
      setCreating(false);
      setCTitulo('');
      setCDesc('');
      setCPreco('');
      await loadPosts();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao criar anúncio.' });
    } finally {
      setBusy(false);
    }
  }

  async function patchPost(id: string, payload: Record<string, unknown>, successText: string) {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await apiFetch(`/admin/posts/${id}`, {
        method: 'PATCH',
        adminToken,
        body: JSON.stringify(payload),
      });
      setMsg({ type: 'success', text: successText });
      await loadPosts();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao atualizar anúncio.' });
    } finally {
      setBusy(false);
    }
  }

  async function deletePost(id: string) {
    if (busy) return;
    setBusy(true);
    try {
      await apiFetch(`/admin/posts/${id}`, { method: 'DELETE', adminToken });
      setMsg({ type: 'success', text: 'Anúncio excluído definitivamente.' });
      await loadPosts();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao excluir.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <InputField
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar anúncio..."
            className="pl-9"
          />
        </div>
        <SelectField
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-auto min-w-[130px]"
        >
          <option value="">Todos status</option>
          <option value="ativo">Ativos</option>
          <option value="pausado">Pausados</option>
          <option value="em-analise">Em análise</option>
          <option value="removido">Removidos</option>
        </SelectField>
        <button
          type="button"
          onClick={() => setOnlyFeatured((v) => !v)}
          className={`min-h-[44px] px-3 rounded-btn border text-xs font-semibold inline-flex items-center gap-1 ${
            onlyFeatured ? 'bg-brand-yellow text-ink border-brand-yellow' : 'bg-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Destaques
        </button>
        <button
          type="button"
          onClick={openConciergeModal}
          className="min-h-[44px] px-3.5 rounded-btn bg-brand-orange text-white text-xs font-bold inline-flex items-center gap-1"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Criar p/ vendedor
        </button>
      </div>

      {msg && <Alert variant={msg.type}>{msg.text}</Alert>}

      {loading ? (
        <p className="text-sm text-gray-500">Carregando anúncios...</p>
      ) : (
        <div className="space-y-3">
          {posts.map((p) => (
            <div key={p._id} className="bg-white rounded-card border shadow-card p-4 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="px-2 py-0.5 rounded-badge bg-surface font-semibold">{p.status}</span>
                    {p.isFeatured && (
                      <span className="px-2 py-0.5 rounded-badge bg-brand-yellow text-ink font-bold">
                        Destaque
                      </span>
                    )}
                    <span className="text-gray-500">
                      {p.userId?.nome} ({p.userId?.whatsapp})
                    </span>
                  </div>
                  <Link href={`/p/${p._id}`} className="font-bold text-ink hover:text-brand-green block truncate">
                    {p.titulo}
                  </Link>
                  <p className="text-xs text-gray-600">
                    {formatPrice(p.preco, p.precoTipo)} • {p.views} views •{' '}
                    <strong className="text-brand-orange">{p.clicksWhatsApp} cliques WA</strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      patchPost(
                        p._id,
                        p.isFeatured ? { isFeatured: false } : { featureDays: 7 },
                        p.isFeatured ? 'Destaque removido.' : 'Destaque ativado por 7 dias!',
                      )
                    }
                    className={`min-h-[38px] px-2.5 rounded-btn text-xs font-bold inline-flex items-center gap-1 ${
                      p.isFeatured ? 'border border-gray-300 text-ink' : 'bg-brand-yellow text-ink'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    {p.isFeatured ? 'Tirar destaque' : 'Destacar 7d'}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => patchPost(p._id, { renovar: true }, 'Anúncio renovado +30d!')}
                    className="min-h-[38px] px-2.5 rounded-btn border border-brand-green text-brand-green text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    +30d
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      patchPost(
                        p._id,
                        { status: p.status === 'ativo' ? 'pausado' : 'ativo' },
                        'Status atualizado.',
                      )
                    }
                    className="min-h-[38px] px-2.5 rounded-btn border text-xs font-semibold"
                  >
                    {p.status === 'ativo' ? 'Pausar' : 'Ativar'}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => deletePost(p._id)}
                    className="min-h-[38px] px-2.5 rounded-btn border border-red-200 text-red-600 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Excluir
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {creating && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
          <form onSubmit={handleCreateConcierge} className="bg-white rounded-card max-w-lg w-full p-5 space-y-3 my-8">
            <h3 className="font-bold text-lg text-ink">Criar anúncio (Modo Concierge)</h3>
            <div>
              <FieldLabel htmlFor="conc-user">Vendedor</FieldLabel>
              <SelectField id="conc-user" value={cUserId} onChange={(e) => setCUserId(e.target.value)} required>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.nome} ({u.whatsapp})
                  </option>
                ))}
              </SelectField>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="conc-tipo">Tipo</FieldLabel>
                <SelectField id="conc-tipo" value={cTipo} onChange={(e) => setCTipo(e.target.value as typeof cTipo)}>
                  <option value="produto">Produto</option>
                  <option value="servico">Serviço</option>
                  <option value="oferta">Oferta</option>
                  <option value="evento">Evento</option>
                </SelectField>
              </div>
              <div>
                <FieldLabel htmlFor="conc-cat">Categoria</FieldLabel>
                <SelectField id="conc-cat" value={cCategoria} onChange={(e) => setCCategoria(e.target.value)}>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </SelectField>
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="conc-tit">Título</FieldLabel>
              <InputField id="conc-tit" required maxLength={60} value={cTitulo} onChange={(e) => setCTitulo(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="conc-desc">Descrição</FieldLabel>
              <TextareaField id="conc-desc" rows={3} required maxLength={500} value={cDesc} onChange={(e) => setCDesc(e.target.value)} />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <FieldLabel htmlFor="conc-ptipo">Preço</FieldLabel>
                <SelectField id="conc-ptipo" value={cPrecoTipo} onChange={(e) => setCPrecoTipo(e.target.value as typeof cPrecoTipo)}>
                  <option value="fixo">Fixo</option>
                  <option value="a-partir-de">A partir de</option>
                  <option value="a-combinar">A combinar</option>
                </SelectField>
              </div>
              <div>
                <FieldLabel htmlFor="conc-preco">Valor (R$)</FieldLabel>
                <InputField id="conc-preco" type="number" step="0.01" value={cPreco} onChange={(e) => setCPreco(e.target.value)} />
              </div>
              <div>
                <FieldLabel htmlFor="conc-feat">Destaque (dias)</FieldLabel>
                <InputField id="conc-feat" type="number" min={0} max={90} value={cFeatureDays} onChange={(e) => setCFeatureDays(e.target.value)} />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setCreating(false)} className="min-h-[42px] px-4 rounded-btn border text-sm font-semibold">
                Cancelar
              </button>
              <button type="submit" disabled={busy} className="flex-1 min-h-[42px] rounded-btn bg-brand-orange text-white text-sm font-bold">
                Publicar agora
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
