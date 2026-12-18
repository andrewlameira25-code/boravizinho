'use client';

import { useEffect } from 'react';
import { apiFetch, saveRecentPost } from '@/lib/api';

interface PostViewTrackerProps {
  postId: string;
  titulo: string;
  preco?: number;
  precoTipo: string;
  foto?: string;
}

export function PostViewTracker({
  postId,
  titulo,
  preco,
  precoTipo,
  foto,
}: PostViewTrackerProps) {
  useEffect(() => {
    apiFetch(`/posts/${postId}/view`, { method: 'POST' }).catch(() => {});
    saveRecentPost({ _id: postId, titulo, preco, precoTipo, foto });
  }, [postId, titulo, preco, precoTipo, foto]);

  return null;
}
