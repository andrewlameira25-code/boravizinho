'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiFetch, setSession, type UserSummary } from '@/lib/api';
import { getOrCreateGuestId } from '@/lib/pushClient';
import { CATEGORIES } from '@/lib/categories';
import { Alert } from '@/components/ui/Alert';
import { FieldLabel, InputField, SelectField, TextareaField } from '@/components/ui/FormControls';

function EntrarContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const referralSlug = searchParams.get('ind') ?? '';
  const [tab, setTab] = useState<'login' | 'register'>(referralSlug ? 'register' : 'login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [loginWhatsapp, setLoginWhatsapp] = useState('');
  const [loginPin, setLoginPin] = useState('');

  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [pin, setPin] = useState('');
  const [tipo, setTipo] = useState<'negocio' | 'autonomo'>('negocio');
  const [categoria, setCategoria] = useState('comida');
  const [descricao, setDescricao] = useState('');
  const [rua, setRua] = useState('');
  const [lgpd, setLgpd] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ token: string; user: UserSummary }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ whatsapp: loginWhatsapp, pin: loginPin }),
      });
      setSession(data.token, data.user);
      router.push('/painel');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao entrar.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ token: string; user: UserSummary }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          nome,
          whatsapp,
          pin,
          tipo,
          categoria,
          descricao,
          bairro: 'Sideral/Coqueiro',
          rua,
          consentimentoLGPD: lgpd,
          guestId: getOrCreateGuestId(),
          ...(referralSlug ? { referralSlug } : {}),
        }),
      });
      setSession(data.token, data.user);
      router.push('/anunciar');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="bg-white rounded-card shadow-card border border-gray-100 p-6 space-y-5">
        <div className="grid grid-cols-2 gap-2 p-1 bg-surface rounded-btn" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            onClick={() => {
              setTab('login');
              setError(null);
            }}
            className={`min-h-[44px] rounded-btn text-sm font-bold transition-colors ${
              tab === 'login' ? 'bg-white text-brand-green shadow-sm' : 'text-ink'
            }`}
          >
            Já tenho conta
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            onClick={() => {
              setTab('register');
              setError(null);
            }}
            className={`min-h-[44px] rounded-btn text-sm font-bold transition-colors ${
              tab === 'register' ? 'bg-white text-brand-green shadow-sm' : 'text-ink'
            }`}
          >
            Criar conta grátis
          </button>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <FieldLabel htmlFor="login-wa">WhatsApp (com DDD)</FieldLabel>
              <InputField
                id="login-wa"
                type="tel"
                required
                value={loginWhatsapp}
                onChange={(e) => setLoginWhatsapp(e.target.value)}
                placeholder="91 98888-0000"
              />
            </div>

            <div>
              <FieldLabel htmlFor="login-pin">PIN de 4 dígitos</FieldLabel>
              <InputField
                id="login-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="tracking-widest"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-btn bg-brand-green text-white font-bold hover:opacity-95 disabled:opacity-60"
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <FieldLabel htmlFor="reg-nome">Nome do negócio ou seu nome</FieldLabel>
              <InputField
                id="reg-nome"
                type="text"
                required
                maxLength={80}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Padaria da Dona Maria"
              />
            </div>

            <div>
              <FieldLabel htmlFor="reg-wa">WhatsApp (com DDD)</FieldLabel>
              <InputField
                id="reg-wa"
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="91 98888-0000"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="reg-tipo">Você é</FieldLabel>
                <SelectField
                  id="reg-tipo"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as 'negocio' | 'autonomo')}
                >
                  <option value="negocio">Comércio / Negócio</option>
                  <option value="autonomo">Autônomo / Vizinho</option>
                </SelectField>
              </div>

              <div>
                <FieldLabel htmlFor="reg-cat">Categoria</FieldLabel>
                <SelectField
                  id="reg-cat"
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
            </div>

            <div>
              <FieldLabel htmlFor="reg-pin">Crie um PIN de 4 números</FieldLabel>
              <InputField
                id="reg-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Ex.: 1234"
                className="tracking-widest"
              />
            </div>

            <div>
              <FieldLabel htmlFor="reg-rua">Rua ou referência no Sideral/Coqueiro (opcional)</FieldLabel>
              <InputField
                id="reg-rua"
                type="text"
                maxLength={120}
                value={rua}
                onChange={(e) => setRua(e.target.value)}
                placeholder="Ex.: Av. Sideral, próximo à praça"
              />
            </div>

            <div>
              <FieldLabel htmlFor="reg-desc">Descrição curta (opcional)</FieldLabel>
              <TextareaField
                id="reg-desc"
                rows={2}
                maxLength={300}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="O que você vende ou faz no bairro?"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-ink cursor-pointer py-1">
              <input
                type="checkbox"
                checked={lgpd}
                onChange={(e) => setLgpd(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-brand-green shrink-0"
              />
              <span>
                Concordo em exibir meu nome, bairro e WhatsApp na vitrine pública do Bora Vizinho (LGPD).
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-btn bg-brand-orange text-white font-bold hover:opacity-95 disabled:opacity-60"
            >
              {loading ? 'Criando conta...' : 'Cadastrar grátis'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function EntrarPage() {
  return (
    <Suspense fallback={<div className="max-w-md mx-auto px-4 py-8 text-sm text-gray-500">Carregando...</div>}>
      <EntrarContent />
    </Suspense>
  );
}
