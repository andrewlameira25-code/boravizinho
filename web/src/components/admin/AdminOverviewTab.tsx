'use client';

import Link from 'next/link';
import { Download } from 'lucide-react';
import { API_URL } from '@/lib/api';
import type { AdminOverviewData } from './types';

interface AdminOverviewTabProps {
  data: AdminOverviewData;
  adminToken: string;
}

export function AdminOverviewTab({ data, adminToken }: AdminOverviewTabProps) {
  const { kpis, topPosts, topUsers, metrics } = data;

  async function handleExportCsv() {
    const res = await fetch(`${API_URL}/admin/metrics/export`, {
      headers: { 'x-admin-token': adminToken },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'boravizinho-metricas.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-card p-4 border shadow-card">
          <p className="text-xs text-gray-500 font-semibold">Negócios ativos</p>
          <p className="text-2xl font-display font-bold text-brand-green mt-1">
            {kpis.users.active}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            {kpis.users.plus} Plus • {kpis.users.suspended} suspensos
          </p>
        </div>

        <div className="bg-white rounded-card p-4 border shadow-card">
          <p className="text-xs text-gray-500 font-semibold">Anúncios ativos</p>
          <p className="text-2xl font-display font-bold text-ink mt-1">{kpis.posts.active}</p>
          <p className="text-[11px] text-gray-500 mt-1">
            {kpis.posts.featured} destaques • {kpis.posts.inReview} em análise
          </p>
        </div>

        <div className="bg-white rounded-card p-4 border shadow-card">
          <p className="text-xs text-gray-500 font-semibold">Cliques WhatsApp</p>
          <p className="text-2xl font-display font-bold text-brand-orange mt-1">
            {kpis.engagement.totalClicks}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            {kpis.engagement.totalViews} views ({kpis.engagement.conversionRate}% conv.)
          </p>
        </div>

        <div className="bg-white rounded-card p-4 border shadow-card">
          <p className="text-xs text-gray-500 font-semibold">Audiência & Push</p>
          <p className="text-2xl font-display font-bold text-brand-blue mt-1">
            {kpis.audience.pushSubscribers}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            {kpis.audience.guestTotal} visitantes ({kpis.audience.guestConverted} convertidos)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-card border shadow-card p-4 space-y-3">
          <h3 className="font-bold text-sm text-ink">Top 10 Anúncios (Cliques / Views)</h3>
          <div className="divide-y text-xs">
            {topPosts.map((p) => (
              <div key={p._id} className="py-2 flex items-center justify-between gap-2">
                <Link href={`/p/${p._id}`} className="font-semibold text-ink hover:text-brand-green truncate">
                  {p.titulo}
                </Link>
                <span className="shrink-0 font-mono text-gray-600">
                  <strong className="text-brand-orange">{p.clicksWhatsApp}</strong> WA / {p.views}v
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-card border shadow-card p-4 space-y-3">
          <h3 className="font-bold text-sm text-ink">Top 10 Negócios (Avaliações)</h3>
          <div className="divide-y text-xs">
            {topUsers.map((u) => (
              <div key={u._id} className="py-2 flex items-center justify-between gap-2">
                <Link href={`/n/${u.slug}`} className="font-semibold text-ink hover:text-brand-green truncate">
                  {u.nome}
                </Link>
                <span className="shrink-0 text-gray-600">
                  ★ {u.notaMedia.toFixed(1)} ({u.totalAvaliacoes}) • {u.plan.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-ink">Métricas diárias (últimos 30 dias)</h3>
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[38px] px-3 rounded-btn border border-gray-300 text-xs font-semibold inline-flex items-center gap-1.5 bg-white hover:bg-surface"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Exportar CSV
          </button>
        </div>

        <div className="bg-white rounded-card border overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-surface text-xs uppercase text-gray-500">
              <tr>
                <th className="p-3">Dia</th>
                <th className="p-3">Cadastros</th>
                <th className="p-3">Posts</th>
                <th className="p-3">Views</th>
                <th className="p-3">Cliques WA</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((m) => (
                <tr key={m.dia} className="border-t">
                  <td className="p-3 font-medium">{m.dia}</td>
                  <td className="p-3">{m.cadastros}</td>
                  <td className="p-3">{m.postsCriados}</td>
                  <td className="p-3">{m.views}</td>
                  <td className="p-3 font-semibold text-brand-orange">{m.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
