# Arquitetura do MVP — Bora Vizinho (Fase 1)

## 1. Estrutura do Monorepo
```text
bora-vizinho/
├── api/                   # Backend Node.js + Express + TypeScript + Mongoose + Zod
│   ├── src/
│   │   ├── config/        # env.ts e conexão MongoDB (db.ts)
│   │   ├── constants/     # Categorias fixas, tipos de post/preço, motivos de denúncia
│   │   ├── middlewares/   # JWT/Admin auth, rate-limit, upload Multer + Sharp (WebP <= 300KB) + Cloudinary
│   │   ├── models/        # User, Post, Denuncia, Avaliacao, Metric, PushSubscription, GuestProfile
│   │   ├── routes/        # /api/auth, /api/posts, /api/users, /api/admin, /api/push, /api/guest
│   │   ├── schemas/       # Validação Zod
│   │   ├── services/      # pushService.ts (sorteio por janela de horário)
│   │   ├── utils/         # errors.ts, hash.ts, notifyAdmin.ts (Telegram/Webhook)
│   │   ├── scripts/       # seed.ts (negócios iniciais do Sideral/Coqueiro)
│   │   └── server.ts      # App Express com Helmet, CORS restrito e static /uploads
├── web/                   # Frontend Next.js 15 (App Router) + Tailwind CSS + Framer Motion
│   └── src/
│       ├── app/           # /, /landing-page, /ofertas, /p/[id], /n/[slug], /anunciar, /entrar, /painel, /como-funciona, /termos, /privacidade, /admin
│       ├── components/    # Logo SVG, Header, Footer, PostCard, PostGallery, CategoryChips (+ busca avançada), FeaturedCarousel, ImageCropModal, EditPostModal, WhatsAppCTA, ReportModal, RatingStars, EmptyState
│       └── lib/           # api.ts (com retry para cold-start), categories.ts, pushClient.ts
├── frontend-antd/         # Protótipo independente em Vite + React + Ant Design (reservado)
└── docs/                  # Documentação completa do sistema (incluindo visao-comerciante.md e visao-cliente.md)
```

## 2. Decisões Técnicas Principais
- **Next.js App Router (`web/`):** Escolhido para suportar `generateMetadata()` dinâmico em `/p/[id]` (incluindo preço + bairro no título) e `/n/[slug]`, garantindo prévia rica (Open Graph) ao compartilhar links no WhatsApp.
- **Upload de Fotos Persistente (`api/src/middlewares/upload.ts`):** Imagens são recortadas no cliente (`ImageCropModal`), convertidas em WebP (`<= 300KB`) via `sharp` e enviadas ao **Cloudinary** (`CLOUDINARY_URL`) na pasta `boravizinho`, retornando URL `https://res.cloudinary.com/...` permanente (com fallback local `/uploads` em dev).
- **Anti-duplicado e Sinais de Oferta:** `POST /api/posts` bloqueia títulos repetidos do mesmo vendedor em 24h (`409 DUPLICATE_POST`); `PATCH /api/posts/:id` marca `priceDroppedAt` ao reduzir preço para exibir o badge `Baixou!` por 72h.
- **Feed em Tempo Real (`GET /api/posts/stream`):** Canal leve via Server-Sent Events (SSE) que notifica os clientes conectados (`feed_updated`) em criação, edição ou remoção de anúncios, com fallback por `visibilitychange` e polling leve no frontend.
- **Alertas Admin em Tempo Real (`api/src/utils/notifyAdmin.ts`):** Dispara aviso instantâneo via Telegram Bot API ou `ADMIN_WEBHOOK_URL` em novos cadastros e novas denúncias.
- **Segurança & LGPD:** PIN de 4 dígitos com `bcryptjs`, JWT (7 dias), bloqueio de 15 min após 5 erros, rate-limit em escrita pública/login, consentimento LGPD no cadastro, exportação JSON (`/api/users/me/export`) e soft delete 30 dias (`DELETE /api/users/me`).
- **Fuso Horário:** `America/Belem` para métricas diárias (`metrics`) e formatação de datas.

## 3. Deploy (Custo Zero)
- **Frontend (`web/`):** Vercel Free (`NEXT_PUBLIC_API_URL` apontando para a API no Render).
- **Backend (`api/`):** Render Free (`npm run build && npm start`), conectado ao MongoDB Atlas Free (`MONGODB_URI`).
- **Variáveis opcionais de alerta Admin:** `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` ou `ADMIN_WEBHOOK_URL`.
