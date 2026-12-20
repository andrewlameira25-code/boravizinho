'use client';

import { useEffect, useState } from 'react';
import { Flame, ImagePlus, Trash2, X } from 'lucide-react';
import { apiFetch, type PostItem } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';
import { Alert } from './ui/Alert';
import { FieldLabel, InputField, SelectField, TextareaField } from './ui/FormControls';
import { SafeImage } from './ui/SafeImage';
import { ImageCropModal } from './ImageCropModal';
import { extractClipboardImages } from '@/lib/clipboardImage';

interface EditPostModalProps {
  post: PostItem;
  token: string;
  onClose: () => void;
  onSaved: (updated: PostItem) => void;
}

export function EditPostModal({ post, token, onClose, onSaved }: EditPostModalProps) {
  const [titulo, setTitulo] = useState(post.titulo);
  const [descricao, setDescricao] = useState(post.descricao);
  const [categoria, setCategoria] = useState(post.categoria);
  const [precoTipo, setPrecoTipo] = useState<'fixo' | 'a-combinar' | 'a-partir-de'>(post.precoTipo);
  const [preco, setPreco] = useState(post.preco !== undefined ? String(post.preco) : '');
  const [fotos, setFotos] = useState<string[]>(post.fotos ?? []);
  const [entregaBairro, setEntregaBairro] = useState(Boolean(post.entregaBairro));
  const [retiradaRapida, setRetiradaRapida] = useState(Boolean(post.retiradaRapida));
  const [atendeDomicilio, setAtendeDomicilio] = useState(Boolean(post.atendeDomicilio));
  const [isFlashOffer, setIsFlashOffer] = useState(Boolean(post.isFlashOffer));
  const [cropQueue, setCropQueue] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !saving) onClose();
    }
    function onPaste(e: ClipboardEvent) {
      const pasted = extractClipboardImages(e);
      if (!pasted.length || uploading || saving) return;
      const available = 4 - fotos.length;
      if (available <= 0) return;
      e.preventDefault();
      setCropQueue((prev) => [...prev, ...pasted].slice(0, available));
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
    };
  }, [onClose, saving, uploading, fotos.length]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 4 - fotos.length);
    if (!files.length || uploading) return;
    setCropQueue((prev) => [...prev, ...files].slice(0, 4 - fotos.length));
    e.target.value = '';
  }

  async function uploadCroppedFile(croppedFile: File) {
    if (uploading) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('fotos', croppedFile);
      const data = await apiFetch<{ urls: string[] }>('/posts/upload', {
        method: 'POST',
        token,
        body: formData,
      });
      setFotos((prev) => [...prev, ...data.urls].slice(0, 4));
      setCropQueue((prev) => prev.slice(1));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar foto.');
      setCropQueue((prev) => prev.slice(1));
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (saving || uploading) return;
    setSaving(true);
    setError(null);

    try {
      const parsedPrice =
        precoTipo === 'a-combinar' || !preco ? null : Number(preco.replace(',', '.'));
      const { post: updated } = await apiFetch<{ post: PostItem }>(`/posts/${post._id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          titulo: titulo.trim(),
          descricao: descricao.trim(),
          categoria,
          precoTipo,
          preco: parsedPrice,
          fotos,
          entregaBairro,
          retiradaRapida,
          atendeDomicilio,
          isFlashOffer,
        }),
      });
      onSaved(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar alterações.');
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-post-title"
    >
      <div className="bg-white rounded-card max-w-lg w-full p-5 sm:p-6 shadow-xl my-8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 id="edit-post-title" className="font-bold text-lg text-ink">
            Editar anúncio
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-500 hover:text-ink"
            aria-label="Fechar edição"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <FieldLabel htmlFor="edit-post-titulo">Título ({titulo.length}/60)</FieldLabel>
            <InputField
              id="edit-post-titulo"
              required
              maxLength={60}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />
          </div>

          <div>
            <FieldLabel htmlFor="edit-post-desc">Descrição ({descricao.length}/500)</FieldLabel>
            <TextareaField
              id="edit-post-desc"
              rows={3}
              required
              maxLength={500}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <FieldLabel htmlFor="edit-post-cat">Categoria</FieldLabel>
              <SelectField
                id="edit-post-cat"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </SelectField>
            </div>

            <div>
              <FieldLabel htmlFor="edit-post-preco-tipo">Tipo de preço</FieldLabel>
              <SelectField
                id="edit-post-preco-tipo"
                value={precoTipo}
                onChange={(e) => setPrecoTipo(e.target.value as typeof precoTipo)}
              >
                <option value="fixo">Preço fixo</option>
                <option value="a-partir-de">A partir de</option>
                <option value="a-combinar">A combinar</option>
              </SelectField>
            </div>

            {precoTipo !== 'a-combinar' && (
              <div>
                <FieldLabel htmlFor="edit-post-preco">Valor (R$)</FieldLabel>
                <InputField
                  id="edit-post-preco"
                  type="number"
                  step="0.01"
                  min="0"
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold text-ink">
              Fotos (até 4 — escolha ou cole com Ctrl+V)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {fotos.map((url, idx) => (
                <div key={url} className="relative aspect-square rounded-lg overflow-hidden border bg-white">
                  <SafeImage src={url} alt={`Foto ${idx + 1}`} className="w-full h-full object-contain" />
                  <button
                    type="button"
                    onClick={() => setFotos((prev) => prev.filter((f) => f !== url))}
                    className="absolute top-1 right-1 bg-black/70 text-white p-1.5 rounded-full"
                    aria-label={`Remover foto ${idx + 1}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {fotos.length < 4 && (
                <label className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-xs text-gray-500 cursor-pointer hover:border-brand-green">
                  <ImagePlus className="w-5 h-5 mb-1 text-brand-green" aria-hidden="true" />
                  <span>{uploading ? 'Enviando...' : 'Adicionar'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploading}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={entregaBairro}
                onChange={(e) => setEntregaBairro(e.target.checked)}
                className="w-4 h-4 accent-brand-green"
              />
              <span>Entrega no bairro</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={retiradaRapida}
                onChange={(e) => setRetiradaRapida(e.target.checked)}
                className="w-4 h-4 accent-brand-green"
              />
              <span>Retirada rápida</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={atendeDomicilio}
                onChange={(e) => setAtendeDomicilio(e.target.checked)}
                className="w-4 h-4 accent-brand-blue"
              />
              <span>Atende a domicílio</span>
            </label>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-lg border border-amber-200 bg-amber-50/70 text-sm text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={isFlashOffer}
              onChange={(e) => setIsFlashOffer(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-brand-orange shrink-0"
            />
            <span className="space-y-0.5">
              <span className="font-semibold inline-flex items-center gap-1">
                <Flame className="w-4 h-4 text-brand-orange" aria-hidden="true" />
                Colocar em Oferta Relâmpago (/ofertas)
              </span>
              <span className="block text-xs text-gray-600">
                1 oferta grátis por mês. Dica: se também baixar o preço acima, seu anúncio ganha o selo verde Baixou! por 72h.
              </span>
            </span>
          </label>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="min-h-[44px] px-4 rounded-btn border border-gray-300 text-sm font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="flex-1 min-h-[44px] rounded-btn bg-brand-green text-white text-sm font-bold disabled:opacity-60"
            >
              {saving ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </div>

      {cropQueue[0] && (
        <ImageCropModal
          file={cropQueue[0]}
          aspect={4 / 3}
          cropShape="rect"
          title={`Recortar foto (${fotos.length + 1}/4)`}
          onCancel={() => setCropQueue((prev) => prev.slice(1))}
          onConfirm={uploadCroppedFile}
        />
      )}
    </div>
  );
}
