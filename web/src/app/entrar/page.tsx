'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, setSession, type UserSummary } from '@/lib/api';
import { CATEGORIES } from '@/lib/categories';

export default function EntrarPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login state
  const [loginWhatsapp, setLoginWhatsapp] = useState('');
  const [loginPin, setLoginPin] = useState('');

  // Register state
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
        <div className="grid grid-cols-2 gap-2 p-1 bg-surface rounded-btn">
          <button
            type="button"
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

        {error && (
          <div className="p-3 rounded-btn bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-wa" className="block text-sm font-semibold text-ink mb-1">
                WhatsApp (com DDD)
              </label>
              <input
                id="login-wa"
                type="tel"
                required
                value={loginWhatsapp}
                onChange={(e) => setLoginWhatsapp(e.target.value)}
                placeholder="91 98888-0000"
                className="w-full min-h-[46px] px-3 rounded-btn border border-gray-300 text-sm"
              />
            </div>

            <div>
              <label htmlFor="login-pin" className="block text-sm font-semibold text-ink mb-1">
                PIN de 4 dígitos
              </label>
              <input
                id="login-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={loginPin}
                onChange={(e) => setLoginPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-full min-h-[46px] px-3 rounded-btn border border-gray-300 text-sm tracking-widest"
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
              <label htmlFor="reg-nome" className="block text-sm font-semibold text-ink mb-1">
                Nome do negócio ou seu nome
              </label>
              <input
                id="reg-nome"
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Padaria da Dona Maria"
                className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-wa" className="block text-sm font-semibold text-ink mb-1">
                WhatsApp (com DDD)
              </label>
              <input
                id="reg-wa"
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="91 98888-0000"
                className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-tipo" className="block text-sm font-semibold text-ink mb-1">
                  Você é
                </label>
                <select
                  id="reg-tipo"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as 'negocio' | 'autonomo')}
                  className="w-full min-h-[44px] px-2.5 rounded-btn border border-gray-300 text-sm bg-white"
                >
                  <option value="negocio">Comércio / Negócio</option>
                  <option value="autonomo">Autônomo / Vizinho</option>
                </select>
              </div>

              <div>
                <label htmlFor="reg-cat" className="block text-sm font-semibold text-ink mb-1">
                  Categoria
                </label>
                <select
                  id="reg-cat"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full min-h-[44px] px-2.5 rounded-btn border border-gray-300 text-sm bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="reg-pin" className="block text-sm font-semibold text-ink mb-1">
                Crie um PIN de 4 números
              </label>
              <input
                id="reg-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="Ex.: 1234"
                className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm tracking-widest"
              />
            </div>

            <div>
              <label htmlFor="reg-rua" className="block text-sm font-semibold text-ink mb-1">
                Rua ou referência no Sideral/Coqueiro (opcional)
              </label>
              <input
                id="reg-rua"
                type="text"
                value={rua}
                onChange={(e) => setRua(e.target.value)}
                placeholder="Ex.: Av. Sideral, próximo à praça"
                className="w-full min-h-[44px] px-3 rounded-btn border border-gray-300 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-desc" className="block text-sm font-semibold text-ink mb-1">
                Descrição curta (opcional)
              </label>
              <textarea
                id="reg-desc"
                rows={2}
                maxLength={300}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="O que você vende ou faz no bairro?"
                className="w-full p-2.5 rounded-btn border border-gray-300 text-sm"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-ink cursor-pointer py-1">
              <input
                type="checkbox"
                checked={lgpd}
                onChange={(e) => setLgpd(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-brand-green"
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
