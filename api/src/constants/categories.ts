export const CATEGORIES = [
  'comida',
  'padaria',
  'farmacia',
  'roupas',
  'beleza',
  'servicos',
  'casa',
  'outros',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const POST_TYPES = ['produto', 'servico', 'oferta', 'evento'] as const;
export type PostType = (typeof POST_TYPES)[number];

export const PRICE_TYPES = ['fixo', 'a-combinar', 'a-partir-de'] as const;
export type PriceType = (typeof PRICE_TYPES)[number];

export const REPORT_REASONS = ['golpe', 'spam', 'conteudo-improprio', 'outro'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];
