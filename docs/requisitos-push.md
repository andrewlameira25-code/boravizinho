# Requisitos — Notificações Push por Janelas e Sorteio Individual (Fase 1.5)

## 1. Visão Geral
Sistema de Web Push nativo (VAPID, custo R$ 0) para o **Bora Vizinho**, operando em 3 janelas diárias de pico de retenção (fuso `America/Belem`) com sorteio individual de 1 oferta/destaque por usuário inscrito.

## 2. Janelas de Disparo (`America/Belem`)
- **Manhã (`manha`):** `09:00`
- **Almoço (`almoco`):** `12:00`
- **Noite (`noite`):** `18:30`

Cada inscrição recebe no máximo **1 notificação por janela** (`lastWindowKey = YYYY-MM-DD:<janela>`).

## 3. Algoritmo de Sorteio Individual
Para cada inscrição elegível:
1. Filtrar anúncios `status: 'ativo'` e `expiraEm > agora`, respeitando `categorias` da inscrição (se vazio, considera todas).
2. Priorizar anúncios com `isFeatured: true` ou `tipo: 'oferta'`; se não houver, considerar todos os ativos elegíveis.
3. Excluir `lastPostId` para evitar repetir o mesmo anúncio consecutivo.
4. Sortear 1 anúncio aleatoriamente e enviar push apontando para `/p/[id]`.
5. Remover automaticamente do banco endpoints que retornarem `404` ou `410 Gone`.

## 4. Segurança e LGPD
- Chaves VAPID privadas ficam apenas no backend (`VAPID_PRIVATE_KEY`); apenas `NEXT_PUBLIC_VAPID_PUBLIC_KEY` vai ao navegador.
- Rota `POST /api/push/run-window` protegida por `ADMIN_TOKEN` ou `CRON_SECRET`.
- Opt-in explícito no navegador e remoção automática das inscrições vinculadas ao `userId` em `DELETE /api/users/me`.
