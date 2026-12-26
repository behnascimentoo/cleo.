import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { CleoLogo } from '../components/CleoLogo';

type SettingsTab =
  | 'conta'
  | 'empresa'
  | 'aparencia'
  | 'permissoes'
  | 'notificacoes'
  | 'seguranca'
  | 'sobre';

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'conta', label: 'Minha conta' },
  { id: 'empresa', label: 'Minha empresa' },
  { id: 'aparencia', label: 'Aparência' },
  { id: 'permissoes', label: 'Usuários e permissões' },
  { id: 'notificacoes', label: 'Notificações' },
  { id: 'seguranca', label: 'Segurança' },
  { id: 'sobre', label: 'Sobre o cleo.' },
];

export const SettingsView: React.FC = () => {
  const {
    currentUser,
    updateCurrentUser,
    activeCompany,
    updateCompanyInfo,
    theme,
    setTheme,
    setActiveModule,
    resetDemoData,
    showToast,
  } = useErp();

  const [tab, setTab] = useState<SettingsTab>('conta');
  const [accountName, setAccountName] = useState(currentUser.name);
  const [accountEmail, setAccountEmail] = useState(currentUser.email);

  const [compForm, setCompForm] = useState({
    name: activeCompany.name,
    cnpj: activeCompany.cnpj,
    segment: activeCompany.segment,
    address: activeCompany.address,
    phone: activeCompany.phone,
  });

  const [notifPrefs, setNotifPrefs] = useState({
    lowStock: true,
    dueBills: true,
    dailySummary: false,
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Left sub-menu */}
      <div className="lg:col-span-1 space-y-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-neutral-950 text-white dark:bg-white dark:text-black'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="lg:col-span-3 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
        {tab === 'conta' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCurrentUser({ name: accountName, email: accountEmail });
            }}
            className="space-y-4 max-w-md"
          >
            <div>
              <h3 className="text-sm font-semibold">Minha conta</h3>
              <p className="text-xs text-neutral-500 mt-0.5">Seus dados de acesso ao cleo.</p>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Nome</label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">E-mail</label>
              <input
                type="email"
                value={accountEmail}
                onChange={(e) => setAccountEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent text-xs"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
            >
              Salvar alterações
            </button>
          </form>
        )}

        {tab === 'empresa' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCompanyInfo(compForm);
            }}
            className="space-y-4 max-w-lg"
          >
            <div>
              <h3 className="text-sm font-semibold">Minha empresa</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Dados cadastrais de {activeCompany.name}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Nome de exibição</label>
                <input
                  type="text"
                  value={compForm.name}
                  onChange={(e) => setCompForm({ ...compForm, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">CNPJ</label>
                <input
                  type="text"
                  value={compForm.cnpj}
                  onChange={(e) => setCompForm({ ...compForm, cnpj: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Telefone</label>
                <input
                  type="text"
                  value={compForm.phone}
                  onChange={(e) => setCompForm({ ...compForm, phone: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Endereço</label>
                <input
                  type="text"
                  value={compForm.address}
                  onChange={(e) => setCompForm({ ...compForm, address: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-transparent text-xs"
                />
              </div>
            </div>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
            >
              Salvar empresa
            </button>
          </form>
        )}

        {tab === 'aparencia' && (
          <div className="space-y-4 max-w-md">
            <div>
              <h3 className="text-sm font-semibold">Aparência</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Escolha entre o tema claro ou escuro. A tela de login permanece sempre preta.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setTheme('light')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'border-neutral-950 dark:border-white ring-1 ring-neutral-950 dark:ring-white'
                    : 'border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <div className="w-full h-10 rounded-lg bg-[#fafafa] border border-neutral-200 mb-2" />
                <p className="text-xs font-semibold">Tema claro</p>
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'border-neutral-950 dark:border-white ring-1 ring-neutral-950 dark:ring-white'
                    : 'border-neutral-200 dark:border-neutral-800'
                }`}
              >
                <div className="w-full h-10 rounded-lg bg-[#09090b] border border-neutral-800 mb-2" />
                <p className="text-xs font-semibold">Tema escuro</p>
              </button>
            </div>
          </div>
        )}

        {tab === 'permissoes' && (
          <div className="space-y-4 max-w-lg">
            <div>
              <h3 className="text-sm font-semibold">Usuários e permissões</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Gerencie convites, desativações e permissões granulares por módulo no painel de Equipe.
              </p>
            </div>
            <button
              onClick={() => setActiveModule('equipe')}
              className="h-10 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
            >
              Abrir gestão de equipe
            </button>
          </div>
        )}

        {tab === 'notificacoes' && (
          <div className="space-y-4 max-w-md">
            <div>
              <h3 className="text-sm font-semibold">Notificações</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Defina quais alertas operacionais deseja receber.
              </p>
            </div>
            <div className="space-y-3 text-xs">
              {[
                { key: 'lowStock', label: 'Alertar quando produto atingir estoque mínimo' },
                { key: 'dueBills', label: 'Lembrar contas a pagar próximas do vencimento' },
                { key: 'dailySummary', label: 'Enviar resumo diário de vendas por e-mail' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 cursor-pointer"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={notifPrefs[item.key as keyof typeof notifPrefs]}
                    onChange={() =>
                      setNotifPrefs((p) => ({
                        ...p,
                        [item.key]: !p[item.key as keyof typeof notifPrefs],
                      }))
                    }
                    className="w-4 h-4 accent-neutral-950 dark:accent-white"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {tab === 'seguranca' && (
          <div className="space-y-4 max-w-md">
            <div>
              <h3 className="text-sm font-semibold">Segurança</h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                Proteja o acesso à sua conta e aos registros financeiros.
              </p>
            </div>
            <button
              onClick={() => showToast('Link de alteração de senha enviado para seu e-mail.')}
              className="h-10 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
            >
              Alterar senha de acesso
            </button>
          </div>
        )}

        {tab === 'sobre' && (
          <div className="space-y-5 max-w-md">
            <div>
              <CleoLogo size="lg" className="text-neutral-950 dark:text-white" />
              <p className="text-xs text-neutral-500 mt-2 leading-relaxed">
                Versão MVP 1.0 · ERP SaaS minimalista desenvolvido para pequenos e médios
                empreendedores organizarem vendas, estoque, clientes e finanças sem complexidade.
              </p>
            </div>
            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800">
              <button
                onClick={resetDemoData}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar dados de demonstração
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
