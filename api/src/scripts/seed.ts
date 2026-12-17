import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Post } from '../models/Post.js';
import type { Category, PostType, PriceType } from '../constants/categories.js';

interface SeedBusiness {
  nome: string;
  slug: string;
  whatsapp: string;
  tipo: 'negocio' | 'autonomo';
  categoria: Category;
  descricao: string;
  rua: string;
  instagram?: string;
  dondoccaUrl?: string;
  post: {
    tipo: PostType;
    titulo: string;
    descricao: string;
    preco?: number;
    precoTipo: PriceType;
  };
}

const SEED_DATA: SeedBusiness[] = [
  {
    nome: 'Padaria da Dona Maria',
    slug: 'padaria-da-dona-maria',
    whatsapp: '5591988110001',
    tipo: 'negocio',
    categoria: 'padaria',
    descricao: 'Pão quentinho de hora em hora, bolo de macaxeira e café da manhã no Sideral.',
    rua: 'Av. Sideral, 120',
    post: {
      tipo: 'produto',
      titulo: 'Pão francês quentinho + bolo de macaxeira',
      descricao: 'Fornada saindo agora às 16h! Temos também tapioquinha com queijo cuia na hora.',
      preco: 12,
      precoTipo: 'a-partir-de',
    },
  },
  {
    nome: 'Marmitaria Sabor do Bairro',
    slug: 'marmitaria-sabor-do-bairro',
    whatsapp: '5591988110002',
    tipo: 'negocio',
    categoria: 'comida',
    descricao: 'Almoço caseiro paraense todo dia: maniçoba sexta, peixe frito e frango assado.',
    rua: 'Passagem Coqueiro, 45',
    post: {
      tipo: 'oferta',
      titulo: 'Marmita completa com peixe frito e açaí',
      descricao: 'Acompanha arroz, feijão, farofa crocante e vinagrete. Peça pelo WhatsApp!',
      preco: 22,
      precoTipo: 'fixo',
    },
  },
  {
    nome: 'Studio Bela Unha & Cílios',
    slug: 'studio-bela-unha',
    whatsapp: '5591988110003',
    tipo: 'autonomo',
    categoria: 'beleza',
    descricao: 'Manicure, alongamento em gel e design de sobrancelhas com hora marcada.',
    rua: 'Conjunto Sideral, Rua 4',
    dondoccaUrl: 'https://dondocca.app/studio-bela-unha',
    post: {
      tipo: 'servico',
      titulo: 'Pé e mão em gel com esmaltação',
      descricao: 'Atendimento pertinho de você no Sideral. Clique em Agendar ou chame no WhatsApp.',
      preco: 55,
      precoTipo: 'a-partir-de',
    },
  },
  {
    nome: 'Carlos Eletricista 24h',
    slug: 'carlos-eletricista',
    whatsapp: '5591988110004',
    tipo: 'autonomo',
    categoria: 'servicos',
    descricao: 'Instalação de chuveiro, tomadas, quadro de energia e manutenção residencial.',
    rua: 'Bairro Coqueiro',
    post: {
      tipo: 'servico',
      titulo: 'Instalação elétrica e reparos rápidos',
      descricao: 'Orçamento sem compromisso para moradores do Sideral e Coqueiro.',
      precoTipo: 'a-combinar',
    },
  },
  {
    nome: 'Drogaria Popular Coqueiro',
    slug: 'drogaria-popular-coqueiro',
    whatsapp: '5591988110005',
    tipo: 'negocio',
    categoria: 'farmacia',
    descricao: 'Medicamentos genéricos, aferição de pressão e perfumaria com preço justo.',
    rua: 'Rod. Augusto Montenegro, Km 7',
    post: {
      tipo: 'oferta',
      titulo: 'Combo vitaminas + protetor solar em oferta',
      descricao: 'Válido enquanto durar o estoque da semana. Consulte pelo WhatsApp.',
      preco: 49.9,
      precoTipo: 'fixo',
    },
  },
  {
    nome: 'Moda Vizinha Boutique',
    slug: 'moda-vizinha-boutique',
    whatsapp: '5591988110006',
    tipo: 'negocio',
    categoria: 'roupas',
    descricao: 'Roupas femininas, moda praia e acessórios direto da fábrica.',
    rua: 'Rua Principal do Sideral, 88',
    instagram: '@modavizinha.pa',
    post: {
      tipo: 'produto',
      titulo: 'Vestidos leves de algodão (P ao GG)',
      descricao: 'Várias estampas novas para o calor de Belém. Aceitamos Pix.',
      preco: 65,
      precoTipo: 'fixo',
    },
  },
  {
    nome: 'Lanches do Pará',
    slug: 'lanches-do-para',
    whatsapp: '5591988110007',
    tipo: 'negocio',
    categoria: 'comida',
    descricao: 'X-tudo artesanal, tacacá à noite e sucos regionais.',
    rua: 'Praça do Sideral',
    post: {
      tipo: 'produto',
      titulo: 'X-Caboclo artesanal + batata',
      descricao: 'Carne 150g na brasa, queijo coalho e molho especial da casa.',
      preco: 25,
      precoTipo: 'fixo',
    },
  },
  {
    nome: 'Ateliê Costura & Ajustes da Lúcia',
    slug: 'atelie-costura-lucia',
    whatsapp: '5591988110008',
    tipo: 'autonomo',
    categoria: 'servicos',
    descricao: 'Bainha de calça, troca de zíper e ajustes de uniforme escolar.',
    rua: 'Alameda Coqueiro, 19',
    post: {
      tipo: 'servico',
      titulo: 'Bainha e ajuste de roupas no mesmo dia',
      descricao: 'Serviço caprichado com entrega rápida no bairro.',
      preco: 15,
      precoTipo: 'a-partir-de',
    },
  },
  {
    nome: 'Móveis & Utensílios da Ana',
    slug: 'moveis-utensilios-ana',
    whatsapp: '5591988110009',
    tipo: 'autonomo',
    categoria: 'casa',
    descricao: 'Venda de desapego em ótimo estado e utilidades domésticas.',
    rua: 'Residencial Sideral',
    post: {
      tipo: 'produto',
      titulo: 'Mesa dobrável 4 lugares seminova',
      descricao: 'Madeira maciça, sem arranhões. Retirar no Sideral.',
      preco: 280,
      precoTipo: 'fixo',
    },
  },
  {
    nome: 'Espaço Raízes — Feira do Bairro',
    slug: 'espaco-raizes-feira',
    whatsapp: '5591988110010',
    tipo: 'negocio',
    categoria: 'outros',
    descricao: 'Organização de feiras comunitárias e eventos locais no Sideral/Coqueiro.',
    rua: 'Av. Sideral, s/n',
    post: {
      tipo: 'evento',
      titulo: 'Feirinha Criativa do Sideral — Sábado 17h',
      descricao: 'Artesanato, comidas típicas e música ao vivo para toda a família.',
      precoTipo: 'a-combinar',
    },
  },
];

async function runSeed() {
  await connectDB();
  const pinHash = await bcrypt.hash('1234', 10);

  for (const item of SEED_DATA) {
    let user = await User.findOne({ whatsapp: item.whatsapp });
    if (!user) {
      user = await User.create({
        nome: item.nome,
        slug: item.slug,
        whatsapp: item.whatsapp,
        pinHash,
        tipo: item.tipo,
        categoria: item.categoria,
        descricao: item.descricao,
        bairro: 'Sideral/Coqueiro',
        rua: item.rua,
        instagram: item.instagram,
        dondoccaUrl: item.dondoccaUrl,
        consentimentoLGPD: { aceito: true, em: new Date() },
      });
    }

    const existingPost = await Post.exists({ userId: user._id, titulo: item.post.titulo });
    if (!existingPost) {
      await Post.create({
        userId: user._id,
        tipo: item.post.tipo,
        titulo: item.post.titulo,
        descricao: item.post.descricao,
        categoria: item.categoria,
        preco: item.post.preco,
        precoTipo: item.post.precoTipo,
        fotos: [],
        status: 'ativo',
      });
    }
  }

  process.stdout.write('Seed concluído: 10 negócios/autônomos do Sideral/Coqueiro criados (PIN padrão: 1234).\n');
  process.exit(0);
}

runSeed().catch((err) => {
  process.stderr.write(`Erro no seed: ${String(err)}\n`);
  process.exit(1);
});
