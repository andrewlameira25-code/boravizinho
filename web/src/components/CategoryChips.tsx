'use client';

import { CATEGORIES } from '@/lib/categories';

interface CategoryChipsProps {
  selected: string;
  onSelect: (category: string) => void;
}

export function CategoryChips({ selected, onSelect }: CategoryChipsProps) {
  return (
    <nav aria-label="Filtrar por categoria" className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
      <button
        type="button"
        aria-pressed={selected === ''}
        onClick={() => onSelect('')}
        className={`shrink-0 min-h-[44px] px-4 rounded-badge text-sm font-semibold border transition-colors ${
          selected === ''
            ? 'bg-brand-green text-white border-brand-green'
            : 'bg-white text-ink border-gray-200 hover:border-brand-green'
        }`}
      >
        Tudo do bairro
      </button>

      {CATEGORIES.map((cat) => {
        const active = selected === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(active ? '' : cat.id)}
            className={`shrink-0 min-h-[44px] px-4 rounded-badge text-sm font-semibold border transition-colors ${
              active
                ? 'bg-brand-green text-white border-brand-green'
                : `${cat.bg} ${cat.text} ${cat.border} hover:opacity-90`
            }`}
          >
            {cat.label}
          </button>
        );
      })}
    </nav>
  );
}
