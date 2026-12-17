'use client';

import { useEffect, useRef, useState } from 'react';
import { Flag, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Alert } from './ui/Alert';
import { FieldLabel, SelectField, TextareaField } from './ui/FormControls';

interface ReportModalProps {
  postId: string;
}

const REASONS = [
  { value: 'golpe', label: 'Suspeita de golpe' },
  { value: 'spam', label: 'Spam ou anúncio repetido' },
  { value: 'conteudo-improprio', label: 'Conteúdo impróprio' },
  { value: 'outro', label: 'Outro motivo' },
] as const;

export function ReportModal({ postId }: ReportModalProps) {
  const [open, setOpen] = useState(false);
  const [motivo, setMotivo] = useState<string>('golpe');
  const [detalhe, setDetalhe] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  function closeModal() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      await apiFetch(`/posts/${postId}/report`, {
        method: 'POST',
        body: JSON.stringify({ motivo, detalhe }),
      });
      setFeedback('Denúncia registrada. Obrigado por ajudar a cuidar do bairro.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar denúncia.');
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-red-600 transition-colors"
      >
        <Flag className="w-3.5 h-3.5" aria-hidden="true" />
        Denunciar anúncio
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-dialog-title"
        >
          <div className="bg-white rounded-card max-w-md w-full p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 id="report-dialog-title" className="font-bold text-lg text-ink">
                Denunciar anúncio
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-500 hover:text-ink"
                aria-label="Fechar janela de denúncia"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {feedback ? (
              <div className="space-y-4">
                <Alert variant="success">{feedback}</Alert>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full min-h-[44px] rounded-btn bg-brand-green text-white font-semibold"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <FieldLabel htmlFor="report-motivo">Qual o problema?</FieldLabel>
                  <SelectField
                    id="report-motivo"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                  >
                    {REASONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </SelectField>
                </div>

                <div>
                  <FieldLabel htmlFor="report-detalhe">Detalhes (opcional)</FieldLabel>
                  <TextareaField
                    id="report-detalhe"
                    rows={3}
                    maxLength={300}
                    value={detalhe}
                    onChange={(e) => setDetalhe(e.target.value)}
                    placeholder="Explique rapidamente o que aconteceu..."
                  />
                </div>

                {error && <Alert variant="error">{error}</Alert>}

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full min-h-[44px] rounded-btn bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-60"
                >
                  {sending ? 'Enviando...' : 'Enviar denúncia'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
