# Bora Vizinho

Marketplace comunitário hiperlocal do bairro **Sideral / Coqueiro (Belém-PA)**.

## Estrutura do Projeto
- `api/` — Backend REST em Node.js + Express + TypeScript + MongoDB/Mongoose + Zod.
- `web/` — Frontend Next.js (App Router) + Tailwind CSS com Design System oficial.
- `docs/` — Documentação completa:
  - [Requisitos Completos (Fase 1)](docs/requisitos.md)
  - [Arquitetura do MVP](docs/arquitetura-mvp.md)
  - [Frontend Ant Design (reservado)](docs/frontend-antd.md)
- `frontend-antd/` — Base independente com Vite + React + Ant Design reservada para uso futuro.

## Rodando Localmente

### 1. API (`api/`)
```bash
cd api
cp .env.example .env
npm install
npm run seed   # Popula 10 negócios iniciais do Sideral/Coqueiro (PIN: 1234)
npm run dev
```

### 2. Web (`web/`)
```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```
Acesse `http://localhost:3000`.
