'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Trash2 } from 'lucide-react';
import { apiFetch, getToken, type PostItem } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';
import { Alert } from '@/components/ui/Alert';
import { FieldLabel, InputField, SelectField, TextareaField } from '@/components/ui/FormControls';
import { SafeImage } from '@/components/ui/SafeImage';
import { ImageCropModal } from '@/components/ImageCropModal';
import { extractClipboardImages } from '@/lib/clipboardImage';

export default function AnunciarPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [token, setToken] = useState<string | null>(null);

  const [tipo, setTipo] = useState<'produto' | 'servico' | 'oferta' | 'evento'>('produto');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');

  const [precoTipo, setPrecoTipo] = useState<'fixo' | 'a-combinar' | 'a-partir-de'>('fixo');
  const [preco, setPreco] = useState('');
  const [fotos, setFotos] = useState<string[]>([]);
  const [cropQueue, setCropQueue] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const [categoria, setCategoria] = useState('comida');
  const [entregaBairro, setEntregaBairro] = useState(false);
  const [retiradaRapida, setRetiradaRapida] = useState(false);
  const [atendeDomicilio, setAtendeDomicilio] = useState(false);
  const [isFlashOffer, setIsFlashOffer] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = getToken();
    if (!t) {
      router.replace('/entrar');
      return;
    }
    setToken(t);
  }, [router]);

  useEffect(() => {
    if (step !== 2) return;
    function onPaste(e: ClipboardEvent) {
      const pasted = extractClipboardImages(e);
      if (!pasted.length || uploading) return;
      const available = 4 - fotos.length;
      if (available <= 0) return;
      e.preventDefault();
      setCropQueue((prev) => [...prev, ...pasted].slice(0, available));
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [step, fotos.length, uploading]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 4 - fotos.length);
    if (!files.length || uploading) return;
    setCropQueue((prev) => [...prev, ...files].slice(0, 4 - fotos.length));
    e.target.value = '';
  }

  async function uploadCroppedFile(croppedFile: File) {
    if (!token || uploading) return;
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

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!token || saving) return;
    setSaving(true);
    setError(null);

    try {
      const payload = {
        tipo,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        categoria,
        precoTipo,
        preco: precoTipo === 'a-combinar' || !preco ? undefined : Number(preco.replace(',', '.')),
        fotos,
        entregaBairro,
        retiradaRapida,
        atendeDomicilio,
        isFlashOffer,
      };
      const { post } = await apiFetch<{ post: PostItem }>('/posts', {
        method: 'POST',
        token,
        body: JSON.stringify(payload),
      });
      router.push(`/p/${post._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível publicar.');
    } finally {
      setSaving(false);
    }
  }

  if (!token) return null;

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="bg-white rounded-card shadow-card border border-gray-100 p-6 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase text-brand-green">
            Passo {step} de 3
          </span>
          <h1 className="text-2xl font-bold text-ink mt-1">Anunciar grátis no bairro</h1>
        </div>

        <div className="grid grid-cols-3 gap-2" aria-hidden="true">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full ${s <= step ? 'bg-brand-green' : 'bg-gray-200'}`}
            />
          ))}
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        <form onSubmit={handlePublish} className="space-y-4">
          {step === 1 && (
            <>
              <div>
                <FieldLabel htmlFor="post-tipo">O que você está anunciando?</FieldLabel>
                <SelectField
                  id="post-tipo"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as typeof tipo)}
                >
                  <option value="produto">Produto</option>
                  <option value="servico">Serviço</option>
                  <option value="oferta">Oferta / Promoção</option>
                  <option value="evento">Evento do bairro</option>
                </SelectField>
              </div>

              <div>
                <FieldLabel htmlFor="post-titulo">Título curto ({titulo.length}/60)</FieldLabel>
                <InputField
                  id="post-titulo"
                  type="text"
                  maxLength={60}
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ex.: Marmita de peixe frito + açaí"
                />
              </div>

              <div>
                <FieldLabel htmlFor="post-desc">Descrição ({descricao.length}/500)</FieldLabel>
                <TextareaField
                  id="post-desc"
                  rows={4}
                  maxLength={500}
                  required
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Detalhes, horário de atendimento, entrega no bairro..."
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  if (titulo.trim().length < 3 || descricao.trim().length < 5) {
                    setError('Preencha o título e a descrição para continuar.');
                    return;
                  }
                  setError(null);
                  setStep(2);
                }}
                className="w-full min-h-[48px] rounded-btn bg-brand-green text-white font-bold"
              >
                Continuar para preço e fotos
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel htmlFor="preco-tipo">Tipo de preço</FieldLabel>
                  <SelectField
                    id="preco-tipo"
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
                    <FieldLabel htmlFor="post-preco">Valor (R$)</FieldLabel>
                    <InputField
                      id="post-preco"
                      type="number"
                      step="0.01"
                      min="0"
                      value={preco}
                      onChange={(e) => setPreco(e.target.value)}
                      placeholder="25.00"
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
                        className="absolute top-1 right-1 bg-black/70 text-white p-1.5 rounded-full min-h-[28px] min-w-[28px]"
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

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[48px] px-4 rounded-btn border border-gray-300 text-sm font-semibold"
                >
                  Voltar
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setStep(3)}
                  className="flex-1 min-h-[48px] rounded-btn bg-brand-green text-white font-bold disabled:opacity-60"
                >
                  Escolher categoria
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <FieldLabel htmlFor="post-cat">Categoria do anúncio</FieldLabel>
                <SelectField
                  id="post-cat"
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

              <div className="space-y-2 pt-1">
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
                  <span>Retirada rápida no local</span>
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

                <label className="flex items-start gap-2 text-sm text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFlashOffer}
                    onChange={(e) => setIsFlashOffer(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-brand-orange"
                  />
                  <span>
                    <strong>Promoção relâmpago</strong> (aparece em /ofertas • 1 grátis por mês)
                  </span>
                </label>
              </div>

              <div className="p-4 rounded-card bg-surface text-sm space-y-1">
                <p className="font-bold text-ink break-words">{titulo}</p>
                <p className="text-gray-600 line-clamp-2 break-words">{descricao}</p>
                <p className="text-xs text-brand-green font-semibold">
                  Válido por 30 dias no Sideral/Coqueiro • 100% grátis
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[48px] px-4 rounded-btn border border-gray-300 text-sm font-semibold"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 min-h-[48px] rounded-btn bg-brand-orange text-white font-bold hover:opacity-95 disabled:opacity-60"
                >
                  {saving ? 'Publicando...' : 'Publicar anúncio'}
                </button>
              </div>
            </>
          )}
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
