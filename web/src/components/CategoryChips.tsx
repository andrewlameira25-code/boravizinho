'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { CATEGORIES } from '@/lib/categories';

const PRIMARY_IDS = new Set(['comida', 'roupas', 'servicos']);

export interface AdvancedFilters {
  minPreco: string;
  maxPreco: string;
  sort: 'recentes' | 'menor-preco';
  domicilio: boolean;
  entrega: boolean;
  retirada: boolean;
  aberto: boolean;
}

interface CategoryChipsProps {
  selected: string;
  onSelect: (category: string) => void;
  filters?: AdvancedFilters;
  onApplyFilters?: (next: AdvancedFilters) => void;
  onResetFilters?: () => void;
}

export function CategoryChips({
  selected,
  onSelect,
  filters,
  onApplyFilters,
  onResetFilters,
}: CategoryChipsProps) {
  const [openMore, setOpenMore] = useState(false);
  const [localFilters, setLocalFilters] = useState<AdvancedFilters>(
    filters ?? {
      minPreco: '',
      maxPreco: '',
      sort: 'recentes',
      domicilio: false,
      entrega: false,
      retirada: false,
      aberto: false,
    },
  );

  const primaryCats = CATEGORIES.filter((c) => PRIMARY_IDS.has(c.id));
  const extraCats = CATEGORIES.filter((c) => !PRIMARY_IDS.has(c.id));
  const isExtraSelected = Boolean(selected && !PRIMARY_IDS.has(selected));

  return (
    <div className="space-y-2.5">
      <nav aria-label="Filtrar por categoria" className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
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

        {primaryCats.map((cat) => {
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

        <button
          type="button"
          aria-expanded={openMore}
          onClick={() => setOpenMore((v) => !v)}
          className={`shrink-0 min-h-[44px] px-4 rounded-badge text-sm font-semibold border inline-flex items-center gap-1.5 transition-colors ${
            openMore || isExtraSelected
              ? 'bg-brand-orange text-white border-brand-orange'
              : 'bg-white text-ink border-gray-300 hover:border-brand-green'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Mais</span>
          {openMore ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {openMore && (
        <div className="bg-white rounded-card border border-gray-200 p-4 shadow-card space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase text-gray-500">Outras categorias</p>
            <div className="flex flex-wrap gap-2">
              {extraCats.map((cat) => {
                const active = selected === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelect(active ? '' : cat.id)}
                    className={`min-h-[38px] px-3.5 rounded-badge text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-brand-green text-white border-brand-green'
                        : `${cat.bg} ${cat.text} ${cat.border} hover:opacity-90`
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {onApplyFilters && (
            <div className="pt-3 border-t border-gray-100 space-y-3">
              <p className="text-xs font-bold uppercase text-gray-500">Busca avançada</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="adv-min" className="block text-xs font-semibold text-ink mb-1">
                    Preço mínimo (R$)
                  </label>
                  <input
                    id="adv-min"
                    type="number"
                    min="0"
                    value={localFilters.minPreco}
                    onChange={(e) => setLocalFilters({ ...localFilters, minPreco: e.target.value })}
                    placeholder="0"
                    className="w-full min-h-[40px] px-3 rounded-btn border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="adv-max" className="block text-xs font-semibold text-ink mb-1">
                    Preço máximo (R$)
                  </label>
                  <input
                    id="adv-max"
                    type="number"
                    min="0"
                    value={localFilters.maxPreco}
                    onChange={(e) => setLocalFilters({ ...localFilters, maxPreco: e.target.value })}
                    placeholder="Ex.: 100"
                    className="w-full min-h-[40px] px-3 rounded-btn border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="adv-sort" className="block text-xs font-semibold text-ink mb-1">
                    Ordenar por
                  </label>
                  <select
                    id="adv-sort"
                    value={localFilters.sort}
                    onChange={(e) =>
                      setLocalFilters({
                        ...localFilters,
                        sort: e.target.value as 'recentes' | 'menor-preco',
                      })
                    }
                    className="w-full min-h-[40px] px-3 rounded-btn border border-gray-300 text-sm bg-white"
                  >
                    <option value="recentes">Mais recentes</option>
                    <option value="menor-preco">Menor preço</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localFilters.entrega}
                    onChange={(e) => setLocalFilters({ ...localFilters, entrega: e.target.checked })}
                    className="w-4 h-4 accent-brand-green"
                  />
                  Entrega no bairro
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localFilters.retirada}
                    onChange={(e) => setLocalFilters({ ...localFilters, retirada: e.target.checked })}
                    className="w-4 h-4 accent-brand-green"
                  />
                  Retirada rápida
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localFilters.domicilio}
                    onChange={(e) => setLocalFilters({ ...localFilters, domicilio: e.target.checked })}
                    className="w-4 h-4 accent-brand-green"
                  />
                  Atende a domicílio
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localFilters.aberto}
                    onChange={(e) => setLocalFilters({ ...localFilters, aberto: e.target.checked })}
                    className="w-4 h-4 accent-brand-green"
                  />
                  Comércio aberto agora
                </label>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onApplyFilters(localFilters);
                    setOpenMore(false);
                  }}
                  className="min-h-[40px] px-4 rounded-btn bg-brand-green text-white text-xs font-bold"
                >
                  Aplicar filtros
                </button>
                {onResetFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      const clean: AdvancedFilters = {
                        minPreco: '',
                        maxPreco: '',
                        sort: 'recentes',
                        domicilio: false,
                        entrega: false,
                        retirada: false,
                        aberto: false,
                      };
                      setLocalFilters(clean);
                      onResetFilters();
                      setOpenMore(false);
                    }}
                    className="min-h-[40px] px-3 rounded-btn border border-gray-300 text-xs font-semibold"
                  >
                    Limpar tudo
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
