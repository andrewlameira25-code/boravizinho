# Arquitetura Frontend — Bora Vizinho (`antd`)

## 1. Visão Geral
O frontend do **Bora Vizinho** foi isolado na pasta independente `frontend/` para garantir desacoplamento total de futuros serviços de backend, APIs ou apps auxiliares.

## 2. Stack Base
- **Framework UI:** Ant Design (`antd` + `@ant-design/icons`)
- **Biblioteca Base:** React + TypeScript
- **Bundler / Dev Server:** Vite

## 3. Estrutura Independente
```text
bora-vizinho/
├── docs/                  # Documentação do sistema
├── frontend/              # Aplicação Web independente (React + Vite + Ant Design)
│   ├── src/               # Código-fonte da interface
│   ├── package.json       # Dependências isoladas do frontend
│   └── vite.config.ts     # Configuração de build e dev server
├── .gitignore
└── README.md
```

## 4. Comandos Principais (dentro de `frontend/`)
- Instalar dependências: `npm install`
- Ambiente de desenvolvimento: `npm run dev`
- Build de produção: `npm run build`
- Lint / Verificação: `npm run lint`

## 5. Diretrizes de Integração Futura
- Configurar variáveis de ambiente da API em `frontend/.env` (ex.: `VITE_API_URL`), mantendo `.env` fora do Git.
- Centralizar tema e tokens visuais do Ant Design via `<ConfigProvider>` na raiz da aplicação (`src/App.tsx`).
- Manter chamadas HTTP em camada dedicada (`src/services/`), evitando acoplamento direto nos componentes visuais.
