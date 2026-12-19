'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Alert } from '@/components/ui/Alert';
import { FieldLabel, InputField, TextareaField } from '@/components/ui/FormControls';
import type { AdminLog, AdminOverviewData } from './types';

interface AdminPushLogsTabProps {
  adminToken: string;
  overview: AdminOverviewData;
}

export function AdminPushLogsTab({ adminToken, overview }: AdminPushLogsTabProps) {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [pushTitle, setPushTitle] = useState('');
  const [pushBody, setPushBody] = useState('');
  const [pushUrl, setPushUrl] = useState('/');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadLogs = useCallback(async () => {
    const data = await apiFetch<{ items: AdminLog[] }>('/admin/logs', { adminToken });
    setLogs(data.items);
  }, [adminToken]);

  useEffect(() => {
    loadLogs().catch(() => {});
  }, [loadLogs]);

  async function triggerWindow(windowName: 'manha' | 'almoco' | 'noite') {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await apiFetch<{ windowKey: string; sent: number; skipped: number; removed: number }>(
        '/admin/push/run-window',
        { method: 'POST', adminToken, body: JSON.stringify({ window: windowName }) },
      );
      setMsg({
        type: 'success',
        text: `Janela ${res.windowKey}: ${res.sent} enviados, ${res.skipped} pulados, ${res.removed} expirados removidos.`,
      });
      await loadLogs();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao disparar janela.' });
    } finally {
      setBusy(false);
    }
  }

  async function sendBroadcast(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await apiFetch<{ sent: number; removed: number }>('/admin/push/broadcast', {
        method: 'POST',
        adminToken,
        body: JSON.stringify({ title: pushTitle, body: pushBody, url: pushUrl || '/' }),
      });
      setMsg({
        type: 'success',
        text: `Comunicado enviado para ${res.sent} dispositivos (${res.removed} removidos).`,
      });
      setPushTitle('');
      setPushBody('');
      await loadLogs();
    } catch (err) {
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Erro no broadcast.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {msg && <Alert variant={msg.type}>{msg.text}</Alert>}

      <section className="bg-white rounded-card p-5 border shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink inline-flex items-center gap-2">
            <Bell className="w-4 h-4 text-brand-orange" aria-hidden="true" />
            Notificações Push ({overview.kpis.audience.pushSubscribers} inscritos)
          </h3>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => triggerWindow('manha')} className="min-h-[38px] px-3 rounded-btn border text-xs font-semibold">
              Sortear Manhã (09h)
            </button>
            <button type="button" disabled={busy} onClick={() => triggerWindow('almoco')} className="min-h-[38px] px-3 rounded-btn border text-xs font-semibold">
              Sortear Almoço (12h)
            </button>
            <button type="button" disabled={busy} onClick={() => triggerWindow('noite')} className="min-h-[38px] px-3 rounded-btn border text-xs font-semibold">
              Sortear Noite (18h)
            </button>
          </div>
        </div>

        <form onSubmit={sendBroadcast} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t">
          <div>
            <FieldLabel htmlFor="adm-p-title">Título do aviso</FieldLabel>
            <InputField id="adm-p-title" required maxLength={60} value={pushTitle} onChange={(e) => setPushTitle(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="adm-p-url">URL destino</FieldLabel>
            <InputField id="adm-p-url" maxLength={200} value={pushUrl} onChange={(e) => setPushUrl(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="adm-p-body">Mensagem</FieldLabel>
            <TextareaField id="adm-p-body" rows={2} required maxLength={160} value={pushBody} onChange={(e) => setPushBody(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy} className="min-h-[42px] px-5 rounded-btn bg-brand-orange text-white text-xs font-bold">
              Enviar comunicado geral
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white rounded-card p-5 border shadow-card space-y-3">
        <h3 className="text-base font-bold text-ink">
          Interesses dos Visitantes Temporários ({overview.kpis.audience.guestTotal} únicos)
        </h3>
        <div className="flex flex-wrap gap-2">
          {overview.kpis.audience.topGuestCategories.length === 0 ? (
            <span className="text-xs text-gray-500">Ainda sem categorias registradas.</span>
          ) : (
            overview.kpis.audience.topGuestCategories.map((c) => (
              <span key={c._id} className="px-3 py-1 rounded-badge bg-surface border text-xs font-semibold">
                {c._id}: {c.count}
              </span>
            ))
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-ink">Auditoria de Ações Admin (últimas 50)</h3>
        <div className="bg-white rounded-card border overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-surface uppercase text-gray-500">
              <tr>
                <th className="p-3">Ação</th>
                <th className="p-3">Resumo</th>
                <th className="p-3">Data</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id} className="border-t">
                  <td className="p-3 font-mono font-semibold text-brand-green">{log.action}</td>
                  <td className="p-3 text-ink">{log.summary}</td>
                  <td className="p-3 text-gray-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString('pt-BR', { timeZone: 'America/Belem' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
