# Arquitetura do MVP — Bora Vizinho (Fase 1)

## 1. Estrutura do Monorepo
```text
bora-vizinho/
├── api/                   # Backend Node.js + Express + TypeScript + Mongoose + Zod
│   ├── src/
│   │   ├── config/        # env.ts e conexão MongoDB (db.ts)
│   │   ├── constants/     # Categorias fixas, tipos de post/preço, motivos de denúncia
│   │   ├── middlewares/   # JWT/Admin auth, rate-limit, upload Multer + Sharp (WebP <= 300KB)
│   │   ├── models/        # User, Post, Denuncia, Avaliacao, Metric
│   │   ├── routes/        # /api/auth, /api/posts, /api/users, /api/admin
│   │   ├── schemas/       # Validação Zod
│   │   ├── scripts/       # seed.ts (10 negócios iniciais do Sideral/Coqueiro)
│   │   └── server.ts      # App Express com Helmet, CORS restrito e static /uploads
├── web/                   # Frontend Next.js 15 (App Router) + Tailwind CSS + Framer Motion
│   └── src/
│       ├── app/           # /, /landing-page, /p/[id], /n/[slug], /anunciar, /entrar, /painel, /como-funciona, /admin
│       ├── components/    # Logo SVG, Header, Footer, PostCard, CategoryChips, WhatsAppCTA, ReportModal, RatingStars, EmptyState
│       └── lib/           # api.ts (com retry para cold-start) e categories.ts
├── frontend-antd/         # Protótipo independente em Vite + React + Ant Design (reservado)
└── docs/                  # Documentação completa do sistema
```

## 2. Decisões Técnicas Principais
- **Next.js App Router (`web/`):** Escolhido para suportar `generateMetadata()` dinâmico em `/p/[id]` e `/n/[slug]`, garantindo prévia rica (Open Graph) ao compartilhar links no WhatsApp.
- **Upload de Fotos Persistente (`api/src/middlewares/upload.ts`):** Imagens são redimensionadas e convertidas em WebP (`<= 300KB`) via `sharp` e enviadas ao **Cloudinary** (`CLOUDINARY_URL`) na pasta `boravizinho`, retornando URL `https://res.cloudinary.com/...` permanente (com fallback local `/uploads` em dev).
- **Segurança & LGPD:** PIN de 4 dígitos com `bcryptjs`, JWT (7 dias), bloqueio de 15 min após 5 erros, rate-limit em escrita pública/login, consentimento LGPD no cadastro, exportação JSON (`/api/users/me/export`) e soft delete 30 dias (`DELETE /api/users/me`).
- **Fuso Horário:** `America/Belem` para métricas diárias (`metrics`) e formatação de datas.

## 3. Deploy (Custo Zero)
- **Frontend (`web/`):** Vercel Free (`NEXT_PUBLIC_API_URL` apontando para a API no Render).
- **Backend (`api/`):** Render Free (`npm run build && npm start`), conectado ao MongoDB Atlas Free (`MONGODB_URI`).
- **Seed inicial:** Executar `npm run seed` dentro de `api/` após configurar o `.env`.
