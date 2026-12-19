# Painel Admin Nível God — Bora Vizinho

## Visão Geral
Painel administrativo completo em `/admin` (`web/src/app/admin/page.tsx`) conectado às rotas `/api/admin/*` (`api/src/routes/admin.ts`), protegido por `ADMIN_TOKEN` (validação `crypto.timingSafeEqual` + rate limit) com auditoria automática em `AdminAuditLog`.

## Módulos Implementados
1. **Dashboard (`AdminOverviewTab`):** KPIs em tempo real, taxa de conversão (`cliques / views`), Top 10 anúncios e vendedores, métricas diárias (30 dias) e exportação CSV (`/api/admin/metrics/export`).
2. **Usuários (`AdminUsersTab`):** Busca e filtros, edição completa, reset de PIN + desbloqueio, alternância de plano (`free` ↔ `plus`), créditos de destaque 7d, suspensão/reativação e modo suporte (**Painel** via JWT temporário de 1h `/api/admin/users/:id/impersonate`).
3. **Anúncios (`AdminPostsTab`):** Visão de todos os status, criação em modo Concierge (`POST /api/admin/posts`), destaque rápido (`7d`), renovação `+30d`, pausar/ativar e exclusão definitiva.
4. **Moderação (`AdminModerationTab`):** Denúncias abertas e moderação de avaliações com recálculo automático da nota média.
5. **Push & Logs (`AdminPushLogsTab`):** Disparos de janela (`09h`, `12h`, `18h`), broadcast geral, interesses de `GuestSession` e histórico de auditoria (`AdminAuditLog`).
