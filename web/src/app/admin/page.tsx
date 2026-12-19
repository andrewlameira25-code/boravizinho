'use client';

import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Bell, LogOut, Megaphone, ShieldAlert, Users } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Alert } from '@/components/ui/Alert';
import { FieldLabel, InputField } from '@/components/ui/FormControls';
import { AdminOverviewTab } from '@/components/admin/AdminOverviewTab';
import { AdminUsersTab } from '@/components/admin/AdminUsersTab';
import { AdminPostsTab } from '@/components/admin/AdminPostsTab';
import { AdminModerationTab } from '@/components/admin/AdminModerationTab';
import { AdminPushLogsTab } from '@/components/admin/AdminPushLogsTab';
import type { AdminOverviewData } from '@/components/admin/types';

type AdminTab = 'overview' | 'users' | 'posts' | 'moderation' | 'push';

const TABS: Array<{ id: AdminTab; label: string; icon: typeof BarChart3 }> = [
  { id: 'overview', label: 'Dashboard', icon: BarChart3 },
  { id: 'users', label: 'Usuários', icon: Users },
  { id: 'posts', label: 'Anúncios', icon: Megaphone },
  { id: 'moderation', label: 'Moderação', icon: ShieldAlert },
  { id: 'push', label: 'Push & Logs', icon: Bell },
];

export default function AdminPage() {
  const [token, setToken] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authenticateAndLoad = useCallback(async (adminToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<AdminOverviewData>('/admin/overview', { adminToken });
      sessionStorage.setItem('bv_admin_token', adminToken);
      setToken(adminToken);
      setOverview(data);
      setAuthenticated(true);
    } catch (err) {
      sessionStorage.removeItem('bv_admin_token');
      setError(err instanceof Error ? err.message : 'Token inválido.');
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem('bv_admin_token');
    if (saved) {
      authenticateAndLoad(saved);
    }
  }, [authenticateAndLoad]);

  function handleLogout() {
    sessionStorage.removeItem('bv_admin_token');
    setToken('');
    setOverview(null);
    setAuthenticated(false);
  }

  if (!authenticated || !overview) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!loading) authenticateAndLoad(token);
          }}
          className="bg-white rounded-card shadow-card p-6 space-y-4 border border-gray-100"
        >
          <div className="flex items-center gap-2 text-brand-green font-bold text-lg">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            Admin Nível God • Bora Vizinho
          </div>
          <div>
            <FieldLabel htmlFor="admin-token">Token de administrador</FieldLabel>
            <InputField
              id="admin-token"
              type="password"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>
          {error && <Alert variant="error">{error}</Alert>}
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] rounded-btn bg-brand-green text-white font-bold text-sm disabled:opacity-60"
          >
            {loading ? 'Validando...' : 'Entrar no comando'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Painel Admin • Nível God</h1>
          <p className="text-xs text-gray-500">Controle total do Bora Vizinho</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => authenticateAndLoad(token)}
            className="min-h-[40px] px-3 rounded-btn border border-gray-300 bg-white text-xs font-semibold"
          >
            Atualizar
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[40px] px-3 rounded-btn border border-red-200 text-red-600 bg-white text-xs font-semibold inline-flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>

      <nav aria-label="Abas do Admin" className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 min-h-[44px] px-4 rounded-btn text-sm font-semibold inline-flex items-center gap-2 border transition-colors ${
                active
                  ? 'bg-brand-green text-white border-brand-green'
                  : 'bg-white text-ink border-gray-200 hover:border-brand-green'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </nav>

      {tab === 'overview' && <AdminOverviewTab data={overview} adminToken={token} />}
      {tab === 'users' && <AdminUsersTab adminToken={token} />}
      {tab === 'posts' && <AdminPostsTab adminToken={token} />}
      {tab === 'moderation' && <AdminModerationTab adminToken={token} />}
      {tab === 'push' && <AdminPushLogsTab adminToken={token} overview={overview} />}
    </div>
  );
}
