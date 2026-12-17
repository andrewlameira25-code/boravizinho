import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  total?: number;
}

export function RatingStars({ rating, total }: RatingStarsProps) {
  const rounded = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-1 text-sm text-ink">
      <span className="inline-flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rounded ? 'fill-brand-yellow text-brand-yellow' : 'text-gray-300'
            }`}
          />
        ))}
      </span>
      <span className="font-semibold">{rating > 0 ? rating.toFixed(1) : 'Novo'}</span>
      {typeof total === 'number' && total > 0 && (
        <span className="text-xs text-gray-500">({total})</span>
      )}
    </span>
  );
}
