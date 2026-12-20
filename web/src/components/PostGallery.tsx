'use client';

import { useRef, useState } from 'react';
import { SafeImage } from '@/components/ui/SafeImage';

interface PostGalleryProps {
  fotos: string[];
  titulo: string;
  fallbackLabel: string;
}

export function PostGallery({ fotos, titulo, fallbackLabel }: PostGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  if (!fotos || fotos.length === 0) {
    return (
      <div className="bg-surface h-56 flex items-center justify-center text-gray-400 text-sm">
        Sem fotos enviadas
      </div>
    );
  }

  function handleScroll() {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeIndex && idx >= 0 && idx < fotos.length) {
      setActiveIndex(idx);
    }
  }

  return (
    <div className="bg-surface">
      {/* Mobile: deslize lateral com snap */}
      <div className="relative sm:hidden">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
        >
          {fotos.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="w-full shrink-0 snap-center p-2"
            >
              <div className="h-80 rounded-lg bg-white flex items-center justify-center overflow-hidden">
                <SafeImage
                  src={url}
                  alt={`${titulo} - foto ${idx + 1}`}
                  fallbackLabel={fallbackLabel}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          ))}
        </div>

        {fotos.length > 1 && (
          <div className="absolute bottom-4 right-4 px-2.5 py-1 rounded-badge bg-black/65 text-white text-xs font-bold">
            {activeIndex + 1}/{fotos.length}
          </div>
        )}
      </div>

      {/* Desktop: grade de 2 colunas preservando proporcao */}
      <div className="hidden sm:grid sm:grid-cols-2 gap-2 p-2">
        {fotos.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className={`overflow-hidden rounded-lg bg-white flex items-center justify-center ${
              idx === 0 && fotos.length === 1
                ? 'sm:col-span-2 min-h-[240px] max-h-[480px]'
                : 'h-72 sm:h-80'
            }`}
          >
            <SafeImage
              src={url}
              alt={`${titulo} - foto ${idx + 1}`}
              fallbackLabel={fallbackLabel}
              loading={idx === 0 ? 'eager' : 'lazy'}
              className="w-full h-full max-h-[480px] object-contain"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
