import React, { useState } from 'react';
import { Eye, EyeOff, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { CleoLogo } from './CleoLogo';
import { useErp } from '../context/ErpContext';

type AuthView = 'login' | 'forgot' | 'register';

export const LoginScreen: React.FC = () => {
  const { login } = useErp();
  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState('clara@acaidapraia.com.br');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [recoverySent, setRecoverySent] = useState(false);
  const [registerName, setRegisterName] = useState('');
  const [registerCompany, setRegisterCompany] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(email);
  };

  const handleRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoverySent(true);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterSuccess(true);
  };

  return (
    <div className="min-h-screen w-full bg-[#000000] text-white flex flex-col justify-between p-6">
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-[380px]">
          <div className="flex flex-col items-center mb-10">
            <CleoLogo size="xl" className="text-white" />
            <p className="text-xs text-neutral-500 mt-3 tracking-wide">
              Gestão simples para pequenos e médios negócios
            </p>
          </div>

          {view === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-400 mb-1.5">
                  E-mail
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full h-11 px-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-neutral-400">
                    Senha
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setRecoverySent(false);
                      setView('forgot');
                    }}
                    className="text-xs text-neutral-400 hover:text-white transition-colors"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors p-1"
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 mt-2 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 active:scale-[0.99] transition-all cursor-pointer"
              >
                Entrar
              </button>

              <div className="pt-4 text-center">
                <span className="text-xs text-neutral-500">Ainda não tem acesso? </span>
                <button
                  type="button"
                  onClick={() => {
                    setRegisterSuccess(false);
                    setView('register');
                  }}
                  className="text-xs text-white font-medium hover:underline underline-offset-4 cursor-pointer"
                >
                  Criar conta
                </button>
              </div>
            </form>
          )}

          {view === 'forgot' && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar ao login
              </button>
              <h2 className="text-lg font-semibold text-white">Recuperar senha</h2>
              {recoverySent ? (
                <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950 text-xs text-neutral-300 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    Enviamos as instruções de redefinição para <strong className="text-white">{email}</strong>.
                  </span>
                </div>
              ) : (
                <form onSubmit={handleRecovery} className="space-y-4">
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Informe seu e-mail cadastrado e enviaremos um link para criar uma nova senha.
                  </p>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 transition-colors cursor-pointer"
                  >
                    Enviar link de recuperação
                  </button>
                </form>
              )}
            </div>
          )}

          {view === 'register' && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar ao login
              </button>
              <h2 className="text-lg font-semibold text-white">Criar conta no cleo.</h2>
              {registerSuccess ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950 text-xs text-neutral-300 flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      Conta de demonstração preparada para <strong className="text-white">{registerCompany || 'sua empresa'}</strong>.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => login(email)}
                    className="w-full h-11 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 transition-colors cursor-pointer"
                  >
                    Acessar sistema
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-3.5">
                  <input
                    type="text"
                    required
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full h-11 px-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <input
                    type="text"
                    required
                    value={registerCompany}
                    onChange={(e) => setRegisterCompany(e.target.value)}
                    placeholder="Nome da sua empresa"
                    className="w-full h-11 px-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full h-11 px-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-white transition-colors"
                  />
                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 transition-colors cursor-pointer"
                  >
                    Criar conta gratuita
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="text-center text-[11px] text-neutral-600">
        cleo. — Protótipo MVP · Ambiente de demonstração
      </div>
    </div>
  );
};
