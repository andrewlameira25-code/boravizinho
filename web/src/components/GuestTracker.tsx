'use client';

import { useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { getOrCreateGuestId } from '@/lib/pushClient';

export function GuestTracker() {
  useEffect(() => {
    const guestId = getOrCreateGuestId();
    apiFetch('/guest/heartbeat', {
      method: 'POST',
      body: JSON.stringify({ guestId }),
    }).catch(() => {});
  }, []);

  return null;
}
