export const CATEGORIES = [
  { id: 'comida', label: 'Comida', bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  { id: 'padaria', label: 'Padaria', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  { id: 'farmacia', label: 'Farmácia', bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' },
  { id: 'roupas', label: 'Roupas', bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  { id: 'beleza', label: 'Beleza', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  { id: 'servicos', label: 'Serviços', bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-200' },
  { id: 'casa', label: 'Casa', bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  { id: 'outros', label: 'Outros', bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export function getCategoryMeta(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}
