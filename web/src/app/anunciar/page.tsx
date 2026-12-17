'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Trash2 } from 'lucide-react';
import { apiFetch, getToken, type PostItem } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';

export default function AnunciarPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [token, setToken] = useState<string | null>(null);

  // Passo 1
  const [tipo, setTipo] = useState<'produto' | 'servico' | 'oferta' | 'evento'>('produto');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');

  // Passo 2
  const [precoTipo, setPrecoTipo] = useState<'fixo' | 'a-combinar' | 'a-partir-de'>('fixo');
  const [preco, setPreco] = useState('');
  const [fotos, setFotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // Passo 3
  const [categoria, setCategoria] = useState('comida');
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

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 4 - fotos.length);
    if (!files.length || !token) return;

    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('fotos', f));
      const data = await apiFetch<{ urls: string[] }>('/posts/upload', {
        method: 'POST',
        token,
        body: formData,
      });
      setFotos((prev) => [...prev, ...data.urls].slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar fotos.');
    } finally {
      setUploading(false);
    }
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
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

        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full ${s <= step ? 'bg-brand-green' : 'bg-gray-200'}`}
            />
          ))}
        </div>

        {error && (
          <div className="p-3 rounded-btn bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handlePublish} className="space-y-4">
          {step === 1 && (
            <>
              <div>
                <label htmlFor="post-tipo" className="block text-sm font-semibold text-ink mb-1">
                  O que você está anunciando?
                </label>
                <select
                  id="post-tipo"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as typeof tipo)}
                  className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm bg-white"
                >
                  <option value="produto">Produto</option>
                  <option value="servico">Serviço</option>
                  <option value="oferta">Oferta / Promoção</option>
                  <option value="evento">Evento do bairro</option>
                </select>
              </div>

              <div>
                <label htmlFor="post-titulo" className="block text-sm font-semibold text-ink mb-1">
                  Título curto ({titulo.length}/60)
                </label>
                <input
                  id="post-titulo"
                  type="text"
                  maxLength={60}
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ex.: Marmita de peixe frito + açaí"
                  className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
                />
              </div>

              <div>
                <label htmlFor="post-desc" className="block text-sm font-semibold text-ink mb-1">
                  Descrição ({descricao.length}/500)
                </label>
                <textarea
                  id="post-desc"
                  rows={4}
                  maxLength={500}
                  required
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Detalhes, horário de atendimento, entrega no bairro..."
                  className="w-full p-3 rounded-btn border border-gray-300 text-sm"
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
                  <label htmlFor="preco-tipo" className="block text-sm font-semibold text-ink mb-1">
                    Tipo de preço
                  </label>
                  <select
                    id="preco-tipo"
                    value={precoTipo}
                    onChange={(e) => setPrecoTipo(e.target.value as typeof precoTipo)}
                    className="w-full min-h-[44px] px-2.5 rounded-btn border border-gray-300 text-sm bg-white"
                  >
                    <option value="fixo">Preço fixo</option>
                    <option value="a-partir-de">A partir de</option>
                    <option value="a-combinar">A combinar</option>
                  </select>
                </div>

                {precoTipo !== 'a-combinar' && (
                  <div>
                    <label htmlFor="post-preco" className="block text-sm font-semibold text-ink mb-1">
                      Valor (R$)
                    </label>
                    <input
                      id="post-preco"
                      type="number"
                      step="0.01"
                      min="0"
                      value={preco}
                      onChange={(e) => setPreco(e.target.value)}
                      placeholder="25.00"
                      className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-ink">
                  Fotos (até 4, comprimidas automaticamente)
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {fotos.map((url, idx) => (
                    <div key={url} className="relative aspect-square rounded-lg overflow-hidden border">
                      <img src={url} alt={`Foto ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFotos((prev) => prev.filter((f) => f !== url))}
                        className="absolute top-1 right-1 bg-black/65 text-white p-1 rounded-full"
                        aria-label="Remover foto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {fotos.length < 4 && (
                    <label className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-xs text-gray-500 cursor-pointer hover:border-brand-green">
                      <ImagePlus className="w-5 h-5 mb-1 text-brand-green" />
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
                  onClick={() => setStep(3)}
                  className="flex-1 min-h-[48px] rounded-btn bg-brand-green text-white font-bold"
                >
                  Escolher categoria
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <label htmlFor="post-cat" className="block text-sm font-semibold text-ink mb-1">
                  Categoria do anúncio
                </label>
                <select
                  id="post-cat"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-card bg-surface text-sm space-y-1">
                <p className="font-bold text-ink">{titulo}</p>
                <p className="text-gray-600 line-clamp-2">{descricao}</p>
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
    </div>
  );
}
