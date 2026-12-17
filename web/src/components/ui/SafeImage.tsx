'use client';

import { useState } from 'react';
import { Store } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Bora Vizinho',
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`w-full h-full bg-surface flex flex-col items-center justify-center gap-1.5 text-brand-green/70 p-4 text-center ${className}`}
      >
        <Store className="w-6 h-6" aria-hidden="true" />
        <span className="text-xs font-semibold line-clamp-1">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
