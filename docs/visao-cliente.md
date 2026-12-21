# Bora Vizinho — Visão do Cliente (Morador / Comprador)

> Documento de produto e jornada sob a ótica do **morador do Sideral e Coqueiro (Belém-PA)** que busca produtos, serviços e ofertas no bairro.

---

## 1. Experiência Sem Fricção
- **Navegação sem login:** qualquer morador acessa o feed (`/`), busca produtos, filtra categorias, abre perfis (`/n/[slug]`), vê anúncios (`/p/[id]`) e chama no WhatsApp **sem criar conta**.
- **Atualização em tempo real:** o feed (`/`) e a aba `/ofertas` recebem atualizações instantâneas via **SSE (`/api/posts/stream`)** com fallback automático ao voltar para a aba — novos anúncios entram silenciosamente no topo ou exibem o botão flutuante *"Novos anúncios no bairro — Ver agora"* quando o morador já rolou a tela.
- **Foco mobile-first e 3G-friendly:** grade de 2 colunas no celular, imagens otimizadas em WebP com fallback resiliente (`SafeImage`) e tolerância a cold-start da API com skeletons e retry automático.

---

## 2. Descoberta e Busca Avançada (`/`)
- **Busca textual:** campo principal *"O que você precisa hoje?"* buscando por título, descrição e referência de rua/conjunto.
- **Categorias principais + botão `Mais`:**
  - Barra principal enxuta com **`Tudo do bairro`**, **`Comida`**, **`Roupas`**, **`Serviços`** e o botão **`Mais`**.
  - Ao clicar em **`Mais`**, abre o painel com as demais categorias (`Padaria`, `Farmácia`, `Beleza`, `Casa`, `Eventos`, `Outros`) e **Busca Avançada**:
    - Preço mínimo e máximo (`R$`).
    - Ordenação: *Mais recentes* ou *Menor preço*.
    - Filtros booleanos: **Atende a domicílio**, **Entrega no bairro**, **Retirada rápida** e **Aberto agora**.
- **Atalhos rápidos no feed:**
  - **Achados até R$ 25** (`ate25=true`).
  - **Comércio aberto agora** (`aberto=true`).
  - **Ofertas relâmpago** (`/ofertas`).
- **Destaques e Memória Local:**
  - Carrossel lateral de **Destaques do bairro**.
  - Seção **Vistos recentemente** (salva no `localStorage` do aparelho, sem necessidade de conta).

---

## 3. Página do Anúncio (`/p/[id]`)
- **Galeria com deslize lateral (swipe) no celular:** até 4 fotos navegáveis com o dedo (`1/4`), exibidas com `object-contain` em fundo branco para não cortar fotos verticais de produtos.
- **Informações claras de confiança:**
  - Selo verde **`Baixou!`** quando o vendedor reduziu o preço nas últimas 72h.
  - Badges de conveniência: **`Entrega no bairro`**, **`Retirada rápida`** e **`Atende a domicílio`**.
  - Prova social: contador *"Visto por X vizinhos"* e data no fuso `America/Belem`.
- **Conversão direta:**
  - Botão laranja **"Chamar no WhatsApp"** no corpo da página e **barra de ação fixa no rodapé do celular** (`sm:hidden`) para contato imediato durante a leitura.
  - Botão **"Compartilhar"** para enviar o anúncio no WhatsApp com preview de título + preço + bairro.
- **Mais dessa loja:** exibe até 3 outros anúncios ativos do mesmo vendedor logo abaixo para aumentar a descoberta.

---

## 4. Avaliações, Lembretes e Confiança
- **Avaliações (`/n/[slug]`):** moradores logados podem avaliar um negócio de 1 a 5 estrelas com comentário (≤ 200 caracteres), limitado a 1 avaliação por autor/alvo e bloqueando autoavaliação.
- **Lembrete pós-contato:** após clicar para chamar um vendedor no WhatsApp, ao retornar à Home aparece um lembrete discreto convidando o morador a avaliar o atendimento.
- **Denúncia pública sem login (`ReportModal`):** qualquer visitante pode denunciar um anúncio suspeito (`golpe`, `spam`, `conteudo_improprio`, `outro`). Ao atingir **3 denúncias de IPs distintos**, o anúncio sai automaticamente do feed (`em-analise`) e gera alerta instantâneo ao Admin.
- **Alertas de ofertas (Push):** o visitante recebe um `guestId` discreto vinculado ao dispositivo/IP para optar por *"Receber novidades"* nos melhores horários de retenção, sem precisar criar conta.
