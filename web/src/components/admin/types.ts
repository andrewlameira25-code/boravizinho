export interface AdminUser {
  _id: string;
  nome: string;
  slug: string;
  whatsapp: string;
  tipo: 'negocio' | 'autonomo';
  categoria: string;
  descricao: string;
  bairro: string;
  rua?: string;
  instagram?: string;
  dondoccaUrl?: string;
  horarioAbre?: string;
  horarioFecha?: string;
  status: 'ativo' | 'suspenso' | 'excluido';
  plan: 'free' | 'plus';
  referralCredits7d: number;
  referredBy?: { _id: string; nome: string; slug: string };
  notaMedia: number;
  totalAvaliacoes: number;
  createdAt: string;
}

export interface AdminPost {
  _id: string;
  userId?: { _id: string; nome: string; slug: string; whatsapp: string; status: string };
  tipo: 'produto' | 'servico' | 'oferta' | 'evento';
  titulo: string;
  descricao: string;
  categoria: string;
  preco?: number;
  precoTipo: 'fixo' | 'a-combinar' | 'a-partir-de';
  fotos: string[];
  entregaBairro?: boolean;
  retiradaRapida?: boolean;
  isFlashOffer?: boolean;
  status: 'ativo' | 'pausado' | 'em-analise' | 'removido' | 'expirado';
  views: number;
  clicksWhatsApp: number;
  isFeatured: boolean;
  featuredUntil?: string;
  expiraEm: string;
  createdAt: string;
}

export interface AdminOverviewData {
  kpis: {
    users: { active: number; suspended: number; deleted: number; plus: number };
    posts: { active: number; paused: number; inReview: number; removed: number; featured: number };
    engagement: { totalViews: number; totalClicks: number; conversionRate: number };
    audience: {
      pushSubscribers: number;
      guestTotal: number;
      guestConverted: number;
      topGuestCategories: Array<{ _id: string; count: number }>;
    };
  };
  topPosts: AdminPost[];
  topUsers: AdminUser[];
  metrics: Array<{
    dia: string;
    cadastros: number;
    postsCriados: number;
    views: number;
    clicks: number;
  }>;
}

export interface AdminReport {
  _id: string;
  motivo: string;
  detalhe?: string;
  status: 'aberta' | 'resolvida';
  createdAt: string;
  postId?: {
    _id: string;
    titulo: string;
    status: string;
    userId?: { _id: string; nome: string; whatsapp: string; status: string };
  };
}

export interface AdminReview {
  _id: string;
  nota: number;
  comentario?: string;
  createdAt: string;
  autorId?: { nome: string; slug: string };
  alvoId?: { nome: string; slug: string };
}

export interface AdminLog {
  _id: string;
  action: string;
  targetType: string;
  targetId?: string;
  summary: string;
  createdAt: string;
}
