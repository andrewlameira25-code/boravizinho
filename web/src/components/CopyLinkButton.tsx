'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyLinkButtonProps {
  url: string;
}

export function CopyLinkButton({ url }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback silencioso para navegadores sem Clipboard API
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`min-h-[48px] px-4 rounded-btn border font-semibold text-sm inline-flex items-center justify-center gap-2 shrink-0 transition-colors ${
        copied
          ? 'border-brand-green bg-emerald-50 text-brand-green'
          : 'border-gray-300 text-ink hover:border-brand-green hover:text-brand-green'
      }`}
    >
      {copied ? (
        <>
          <Check className="w-4 h-4" aria-hidden="true" />
          Copiado!
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" aria-hidden="true" />
          Copiar link
        </>
      )}
    </button>
  );
}
