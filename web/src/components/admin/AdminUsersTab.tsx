'use client';

import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, KeyRound, Pencil, Search, ShieldBan, ShieldCheck } from 'lucide-react';
import { apiFetch, setSession, type UserSummary } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';
import { Alert } from '@/components/ui/Alert';
import { FieldLabel, InputField, SelectField, TextareaField } from '@/components/ui/FormControls';
import type { AdminUser } from './types';

interface AdminUsersTabProps {
  adminToken: string;
}

export function AdminUsersTab({ adminToken }: AdminUsersTabProps) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [resetUser, setResetUser] = useState<AdminUser | null>(null);
  const [newPin, setNewPin] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (statusFilter) params.set('status', statusFilter);
      const data = await apiFetch<{ items: AdminUser[] }>(`/admin/users?${params.toString()}`, {
        adminToken,
      });
      setUsers(data.items);
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao listar usuários.' });
    } finally {
      setLoading(false);
    }
  }, [adminToken, q, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function patchUser(id: string, payload: Record<string, unknown>, successText: string) {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await apiFetch(`/admin/users/${id}`, {
        method: 'PATCH',
        adminToken,
        body: JSON.stringify(payload),
      });
      setMsg({ type: 'success', text: successText });
      await loadUsers();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao atualizar.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPin(e: React.FormEvent) {
    e.preventDefault();
    if (!resetUser || busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await apiFetch(`/admin/users/${resetUser._id}/reset-pin`, {
        method: 'POST',
        adminToken,
        body: JSON.stringify({ pin: newPin }),
      });
      setMsg({ type: 'success', text: `PIN de ${resetUser.nome} alterado e conta desbloqueada.` });
      setResetUser(null);
      setNewPin('');
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao resetar PIN.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleImpersonate(user: AdminUser) {
    if (busy) return;
    setBusy(true);
    try {
      const data = await apiFetch<{ token: string; user: UserSummary }>(
        `/admin/users/${user._id}/impersonate`,
        { method: 'POST', adminToken },
      );
      setSession(data.token, data.user);
      window.open('/painel', '_blank', 'noopener,noreferrer');
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao impersonar.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    await patchUser(
      editing._id,
      {
        nome: editing.nome,
        whatsapp: editing.whatsapp,
        categoria: editing.categoria,
        rua: editing.rua ?? '',
        descricao: editing.descricao ?? '',
        plan: editing.plan,
        referralCredits7d: editing.referralCredits7d,
        horarioAbre: editing.horarioAbre ?? '',
        horarioFecha: editing.horarioFecha ?? '',
      },
      `Usuário ${editing.nome} atualizado!`,
    );
    setEditing(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <InputField
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nome, WhatsApp ou slug..."
            className="pl-9"
          />
        </div>
        <SelectField
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-auto min-w-[140px]"
        >
          <option value="">Todos status</option>
          <option value="ativo">Ativos</option>
          <option value="suspenso">Suspensos</option>
          <option value="excluido">Excluídos</option>
        </SelectField>
      </div>

      {msg && <Alert variant={msg.type}>{msg.text}</Alert>}

      {loading ? (
        <p className="text-sm text-gray-500">Carregando usuários...</p>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u._id} className="bg-white rounded-card border shadow-card p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-ink">{u.nome}</span>{' '}
                  <span className="text-xs text-gray-500">({u.whatsapp})</span>
                  <div className="flex flex-wrap gap-1.5 mt-1 text-[11px]">
                    <span className="px-2 py-0.5 rounded-badge bg-surface font-semibold">
                      {u.status}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-badge font-bold ${
                        u.plan === 'plus' ? 'bg-brand-yellow text-ink' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {u.plan.toUpperCase()}
                    </span>
                    <span className="px-2 py-0.5 rounded-badge bg-emerald-50 text-brand-green font-semibold">
                      Créditos 7d: {u.referralCredits7d ?? 0}
                    </span>
                    {u.referredBy && (
                      <span className="px-2 py-0.5 rounded-badge bg-sky-50 text-brand-blue">
                        Indicado por {u.referredBy.nome}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditing(u)}
                    className="min-h-[38px] px-2.5 rounded-btn border text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetUser(u);
                      setNewPin('');
                    }}
                    className="min-h-[38px] px-2.5 rounded-btn border text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                    PIN
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      patchUser(
                        u._id,
                        { plan: u.plan === 'plus' ? 'free' : 'plus' },
                        `Plano alterado para ${u.plan === 'plus' ? 'FREE' : 'PLUS'}.`,
                      )
                    }
                    className="min-h-[38px] px-2.5 rounded-btn bg-brand-yellow text-ink text-xs font-bold"
                  >
                    {u.plan === 'plus' ? 'Mudar p/ Free' : 'Ativar Plus'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      patchUser(
                        u._id,
                        { status: u.status === 'suspenso' ? 'ativo' : 'suspenso' },
                        `Status alterado para ${u.status === 'suspenso' ? 'ativo' : 'suspenso'}.`,
                      )
                    }
                    className="min-h-[38px] px-2.5 rounded-btn border border-red-200 text-red-600 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    {u.status === 'suspenso' ? (
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ShieldBan className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {u.status === 'suspenso' ? 'Reativar' : 'Suspender'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleImpersonate(u)}
                    className="min-h-[38px] px-2.5 rounded-btn bg-brand-blue text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    Painel
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {resetUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleResetPin} className="bg-white rounded-card max-w-sm w-full p-5 space-y-4">
            <h3 className="font-bold text-base text-ink">Resetar PIN de {resetUser.nome}</h3>
            <div>
              <FieldLabel htmlFor="reset-pin-input">Novo PIN (4 números)</FieldLabel>
              <InputField
                id="reset-pin-input"
                inputMode="numeric"
                maxLength={4}
                required
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="1234"
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setResetUser(null)} className="min-h-[40px] px-4 rounded-btn border text-xs font-semibold">
                Cancelar
              </button>
              <button type="submit" disabled={busy} className="flex-1 min-h-[40px] rounded-btn bg-brand-green text-white text-xs font-bold">
                Salvar PIN
              </button>
            </div>
          </form>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveEdit} className="bg-white rounded-card max-w-lg w-full p-5 space-y-3 my-8">
            <h3 className="font-bold text-lg text-ink">Editar {editing.nome}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="adm-u-nome">Nome</FieldLabel>
                <InputField id="adm-u-nome" value={editing.nome} onChange={(e) => setEditing({ ...editing, nome: e.target.value })} />
              </div>
              <div>
                <FieldLabel htmlFor="adm-u-wa">WhatsApp</FieldLabel>
                <InputField id="adm-u-wa" value={editing.whatsapp} onChange={(e) => setEditing({ ...editing, whatsapp: e.target.value })} />
              </div>
              <div>
                <FieldLabel htmlFor="adm-u-cat">Categoria</FieldLabel>
                <SelectField id="adm-u-cat" value={editing.categoria} onChange={(e) => setEditing({ ...editing, categoria: e.target.value })}>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </SelectField>
              </div>
              <div>
                <FieldLabel htmlFor="adm-u-cred">Créditos 7d</FieldLabel>
                <InputField
                  id="adm-u-cred"
                  type="number"
                  min={0}
                  value={editing.referralCredits7d ?? 0}
                  onChange={(e) => setEditing({ ...editing, referralCredits7d: Number(e.target.value) })}
                />
              </div>
              <div>
                <FieldLabel htmlFor="adm-u-abre">Abre</FieldLabel>
                <InputField id="adm-u-abre" type="time" value={editing.horarioAbre ?? ''} onChange={(e) => setEditing({ ...editing, horarioAbre: e.target.value })} />
              </div>
              <div>
                <FieldLabel htmlFor="adm-u-fecha">Fecha</FieldLabel>
                <InputField id="adm-u-fecha" type="time" value={editing.horarioFecha ?? ''} onChange={(e) => setEditing({ ...editing, horarioFecha: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="adm-u-rua">Rua / Referência</FieldLabel>
                <InputField id="adm-u-rua" value={editing.rua ?? ''} onChange={(e) => setEditing({ ...editing, rua: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="adm-u-desc">Descrição</FieldLabel>
                <TextareaField id="adm-u-desc" rows={2} value={editing.descricao ?? ''} onChange={(e) => setEditing({ ...editing, descricao: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="min-h-[42px] px-4 rounded-btn border text-sm font-semibold">
                Cancelar
              </button>
              <button type="submit" disabled={busy} className="flex-1 min-h-[42px] rounded-btn bg-brand-green text-white text-sm font-bold">
                Salvar usuário
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
