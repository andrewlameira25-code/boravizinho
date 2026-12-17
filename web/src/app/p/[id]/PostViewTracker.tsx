'use client';

import { useEffect } from 'react';
import { apiFetch } from '@/lib/api';

export function PostViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    apiFetch(`/posts/${postId}/view`, { method: 'POST' }).catch(() => {});
  }, [postId]);

  return null;
}
