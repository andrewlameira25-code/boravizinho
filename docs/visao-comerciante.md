# Bora Vizinho — Visão do Comerciante (Vendedor / Prestador de Serviço)

> Documento de produto e regras operacionais sob a ótica de quem **anuncia e vende** no **Bora Vizinho** (Sideral / Coqueiro — Belém-PA).

---

## 1. Proposta de Valor para o Comerciante
- **100% gratuito no MVP:** zero comissão por venda, zero mensalidade obrigatória para anunciar.
- **Fechamento direto no WhatsApp:** o cliente clica no anúncio e cai direto no WhatsApp do vendedor (`https://wa.me/55...`) com mensagem pré-preenchida contendo o título do produto/serviço.
- **Cadastro em menos de 1 minuto:** sem e-mail e sem senha complexa — apenas **WhatsApp + PIN de 4 dígitos**.
- **Outdoor compartilhável no WhatsApp:** todo anúncio (`/p/[id]`) e perfil (`/n/[slug]`) gera card com prévia rica (foto, título, preço e bairro) para divulgação em grupos e Status do WhatsApp.

---

## 2. Cadastro e Perfil Público (`/entrar` e `/n/[slug]`)
- **Dados do cadastro (`POST /api/auth/register`):**
  - Nome do negócio ou profissional, WhatsApp único (normalizado para `5591...`), PIN de 4 dígitos (`bcryptjs`), tipo (`negocio` ou `autonomo`), categoria principal, descrição curta, bairro/rua opcional e consentimento LGPD obrigatório.
  - Novo cadastro dispara alerta automático para o Admin via Telegram/Webhook (quando configurado).
- **Slug público imutável (`/n/[slug]`):** gerado automaticamente a partir do nome (ex.: `padaria-da-dona-maria`).
- **Configurações extras de perfil (`/painel` → `PATCH /api/users/me`):**
  - Foto/logo com modal de recorte (`ImageCropModal`) salva em WebP no Cloudinary.
  - Links externos: `@instagram` e `dondoccaUrl` (exibe botão *"Agendar"* para serviços que usam Dondocca).
  - Horário de funcionamento opcional (habilita o selo/filtro *"Comércio aberto agora"*).
  - **Selo de reputação:** *"Queridinho do Bairro"* (nota média ≥ 4.8 com 5+ avaliações) e resumo de avaliações recebidas.

---

## 3. Criação e Gestão de Anúncios (`/anunciar` e `/painel`)
- **Wizard em 3 passos (`/anunciar` → `POST /api/posts`):**
  1. **O quê:** tipo (`produto`, `servico`, `oferta`, `evento`), título (≤ 60 caracteres) e descrição (≤ 500 caracteres).
  2. **Fotos e preço:** até **4 fotos** com recorte interativo (`ImageCropModal`), convertidas em WebP (≤ 300KB) no Cloudinary; preço opcional (`fixo`, `a-combinar`, `a-partir-de`).
  3. **Categoria e atendimento:** categoria fixa do bairro + flags opcionais:
     - **Entrega no bairro** (`entregaBairro`)
     - **Retirada rápida** (`retiradaRapida`)
     - **Atende a domicílio** (`atendeDomicilio`) — voltado para manicure, barbeiro, técnico, aulas, etc.
- **Proteção anti-duplicado (24h):** o sistema bloqueia (`HTTP 409`) a publicação de um novo anúncio com o **mesmo título** pelo mesmo vendedor dentro de 24 horas, evitando poluição do feed.
- **Promoções Relâmpago:** tanto na criação quanto em **produtos já postados** (via `/painel` → botão *"Colocar em Oferta"* ou no modal de edição), o comerciante pode ativar a **Oferta Relâmpago** para aparecer na aba `/ofertas` (**1 oferta gratuita por mês** no plano grátis ou até 5 no Plus).
- **Selo `Baixou!` (72h):** ao editar um anúncio no `/painel` e reduzir o preço (`PATCH /api/posts/:id`), o sistema grava `priceDroppedAt` e exibe automaticamente o badge verde **`Baixou!`** por 72 horas no card e na página do anúncio.
- **Ciclo de vida (30 dias):**
  - Status possíveis: `ativo`, `pausado`, `em-analise` (por 3 denúncias), `removido` (admin) e `expirado` (após 30 dias).
  - Anúncio pausado ou expirado continua visível no `/painel` para reativação ou renovação em 1 clique.

---

## 4. Métricas e Crescimento Orgânico (`/painel`)
- **Métricas exclusivas do dono:** cada anúncio exibe total de **visualizações** (`views`, com rate-limit diário por IP) e **cliques no WhatsApp** (`clicksWhatsApp`).
- **Indique um vizinho comerciante:** ao indicar outro comércio que publique pelo menos 3 anúncios, quem indicou ganha **7 dias de crédito de destaque** em um anúncio.
- **LGPD:** o comerciante pode exportar seus dados em JSON (`GET /api/users/me/export`) ou solicitar exclusão da conta (`DELETE /api/users/me`, soft delete com janela de 30 dias).
