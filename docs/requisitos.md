# Bora Vizinho — Análise de Requisitos Completa (Fase 1 — MVP)

> Documento oficial de referência do projeto **Bora Vizinho** (Sideral/Coqueiro, Belém-PA).

## 01. Visão e Escopo
- **Produto:** Marketplace comunitário hiperlocal do bairro Sideral/Coqueiro (Belém-PA). Vizinhos e pequenos comércios postam produtos e serviços grátis, e o comprador fecha direto no WhatsApp do vendedor.
- **Fase 1 (MVP):** 100% grátis. Cadastro, posts, feed, perfis, avaliações, denúncias. Zero pagamento, zero chat interno, zero delivery.
- **Princípio de arquitetura:** A plataforma não intermedeia a transação; todo CTA de contato é um deep link `https://wa.me/55XXXXXXXXXXX?text=...`.
- **Integrações permitidas:** Apenas links superficiais (`dondoccaUrl` e `instagram` no perfil).

## 02. Atores e Regras de Acesso
- **Vendedor (`negocio` | `autonomo`):** Cadastro → cria post → recebe clique no WhatsApp.
- **Comprador (vizinho):** Navega e busca **sem login** → abre post → clica "Chamar no WhatsApp".
- **Moderador (admin):** Token via variável de ambiente; modera denúncias, suspende usuários, remove/restaura posts.
- **Regra:** Comprar/navegar não exige login. Postar e avaliar exigem login.

## 03. Requisitos Funcionais
- **RF01–RF03 (Auth):** Cadastro sem e-mail (nome, WhatsApp `5591...`, tipo, categoria, PIN 4 dígitos com bcrypt, descrição curta, bairro/rua opcional, consentimento LGPD). Login WhatsApp + PIN → JWT (7 dias); 5 erros → bloqueio 15 min. Slug público único (`padaria-da-dona-maria`) com suporte a redirect 301 em renomeação.
- **RF04–RF09 (Posts):** Título (≤60), descrição (≤500), tipo (`produto` | `servico` | `oferta` | `evento`), preço opcional (`fixo` | `a-combinar` | `a-partir-de`), até 4 fotos WebP (≤300KB), categoria. Feed cronológico inverso (destaques `isFeatured` primeiro se ativos), filtro por categoria, busca textual, paginação 20/página. Página pública `/p/[id]` com CTA WhatsApp e contador de cliques. Ciclo de vida: `ativo` → `pausado` → `removido` / `expirado` (30 dias, renovável 1 clique). Métricas `views` (rate-limited) e `clicksWhatsApp` visíveis só ao dono.
- **RF10–RF11 (Perfil & Avaliações):** `/n/[slug]` com logo, descrição, categoria, WhatsApp, Instagram, Dondocca, posts ativos, nota média. Avaliações 1–5 estrelas + comentário (≤200), 1 por autor/alvo, proibido autoavaliação.
- **RF12–RF14 (Confiança & LGPD):** Denúncia pública sem login; 3 denúncias distintas → post vai para `em-analise`. Painel `/admin` protegido por token. LGPD: consentimento no cadastro, exportação e exclusão (soft delete 30 dias).
- **RF15 (Categorias fixas):** `comida`, `padaria`, `farmacia`, `roupas`, `beleza`, `servicos`, `casa`, `outros`.

## 04. Requisitos Não Funcionais & Design System
- **RNF01–RNF08:** Mobile-first 3G, pt-BR, fuso `America/Belem`, JWT + bcrypt + Helmet + CORS + Rate Limit + Zod, Open Graph dinâmico, custo zero (Vercel + Render + MongoDB Atlas), coleção `metrics`, acessibilidade AA (alvos ≥44px).
- **Tokens:** `brand.green #2D8659`, `brand.orange #FF6B35`, `brand.yellow #FFD23F`, `brand.blue #2E86AB`, `ink #4A4A4A`, `surface #F5F5F5`, fontes `Plus Jakarta Sans` + `Space Grotesk`.
