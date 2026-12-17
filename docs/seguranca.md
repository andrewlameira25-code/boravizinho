# Segurança e Conformidade LGPD — Bora Vizinho

## Controles Implementados (P0, P1 e P2)
1. **Segredos Obrigatórios em Produção (`api/src/config/env.ts`):**
   - `NODE_ENV=production` falha o boot caso `JWT_SECRET` (<32 chars) ou `ADMIN_TOKEN` (<24 chars) não estejam definidos.
2. **Proteção contra Stored XSS (`api/src/schemas/index.ts`, `web/src/app/n/[slug]/page.tsx`):**
   - `dondoccaUrl` e `logoUrl` exigem protocolo `https://` no Zod.
   - `fotos` exige `http://` ou `https://`.
   - Links externos em `/n/[slug]` são sanitizados antes da renderização.
3. **Prevenção de Vazamento de Dados (`api/src/routes/users.ts`):**
   - `GET /api/users/me` e `PATCH /api/users/me` retornam apenas DTO seguro (`serializeSafeUser`), sem `pinHash`, `loginAttempts` ou `lockUntil`.
   - `GET /api/users/:slug` usa projeção explícita (*allowlist*).
4. **Admin e Rate Limiting (`api/src/middlewares/auth.ts`, `api/src/routes/admin.ts`):**
   - Comparação de `ADMIN_TOKEN` em tempo constante via `crypto.timingSafeEqual`.
   - Rotas `/api/admin/*` protegidas com `publicWriteLimiter`.
5. **Upload Seguro e Memória (`api/src/middlewares/upload.ts`, `api/src/routes/posts.ts`):**
   - `multer@^2.0.0` + validação de metadados binários via `sharp(buffer).metadata()`.
   - Limpeza automática de `viewCache` (>5000 entradas) e limite de 80 caracteres em `?q=`.
6. **Erros, Headers e LGPD (`api/src/server.ts`, `api/src/models/User.ts`, `web/next.config.ts`):**
   - Handler 500 oculta `err.message` interno em produção.
   - Índice TTL `purgeAt` (30 dias) em `User` para exclusão definitiva LGPD.
   - `web/next.config.ts` envia `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` e `Permissions-Policy`.
