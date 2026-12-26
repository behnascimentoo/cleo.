import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  Users,
  Truck,
  Wallet,
  Receipt,
  BarChart3,
  ShieldCheck,
  Settings,
  Building2,
  ChevronDown,
  Bell,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Bot,
  ArrowUpRight,
  Check,
} from 'lucide-react';
import { CleoLogo } from './CleoLogo';
import { useErp } from '../context/ErpContext';
import { ModuleId } from '../types';

const NAV_ITEMS: { id: ModuleId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'visao-geral', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'vendas', label: 'Vendas', icon: ShoppingBag },
  { id: 'produtos', label: 'Produtos', icon: Package },
  { id: 'estoque', label: 'Estoque', icon: Boxes },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'fornecedores', label: 'Fornecedores', icon: Truck },
  { id: 'financeiro', label: 'Financeiro', icon: Wallet },
  { id: 'despesas', label: 'Despesas', icon: Receipt },
  { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
  { id: 'equipe', label: 'Equipe', icon: ShieldCheck },
  { id: 'configuracoes', label: 'Configurações', icon: Settings },
];

const FAQS = [
  {
    q: 'Como registrar uma nova venda?',
    a: 'Acesse Vendas no menu lateral e clique em "Nova venda". O estoque e o financeiro serão atualizados automaticamente.',
    module: 'vendas' as ModuleId,
  },
  {
    q: 'Por que não consigo excluir um produto?',
    a: 'Produtos com histórico de vendas ou estoque não podem ser excluídos para preservar seus relatórios. Use a opção Inativar.',
    module: 'produtos' as ModuleId,
  },
  {
    q: 'Como dar acesso a um novo funcionário?',
    a: 'Em Equipe, convide o funcionário por e-mail e marque individualmente o que ele pode visualizar, cadastrar, editar ou excluir.',
    module: 'equipe' as ModuleId,
  },
  {
    q: 'Como alternar entre empresas?',
    a: 'Use o seletor de empresas logo abaixo do logotipo cleo. no menu lateral esquerdo.',
    module: 'visao-geral' as ModuleId,
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeModule,
    setActiveModule,
    companies,
    activeCompany,
    setActiveCompanyId,
    theme,
    toggleTheme,
    currentUser,
    logout,
    markAllNotificationsRead,
    toast,
  } = useErp();

  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const unreadCount = activeCompany.notifications.filter((n) => !n.read).length;
  const activeNav = NAV_ITEMS.find((i) => i.id === activeModule);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Top logo */}
      <div className="px-5 pt-5 pb-4">
        <CleoLogo size="md" className="text-neutral-950 dark:text-white" />
      </div>

      {/* Company Selector */}
      <div className="px-3 pb-3 relative">
        <button
          onClick={() => setCompanyDropdownOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/70 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-neutral-950 dark:bg-white text-white dark:text-black flex items-center justify-center shrink-0">
              <Building2 className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                {activeCompany.name}
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                {activeCompany.segment}
              </p>
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
        </button>

        {companyDropdownOpen && (
          <div className="absolute left-3 right-3 mt-1.5 z-30 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-lg p-1.5">
            {companies.map((comp) => {
              const selected = comp.id === activeCompany.id;
              return (
                <button
                  key={comp.id}
                  onClick={() => {
                    setActiveCompanyId(comp.id);
                    setCompanyDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'bg-neutral-100 dark:bg-neutral-900 text-neutral-950 dark:text-white font-medium'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-900/50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate">{comp.name}</p>
                    <p className="text-[10px] text-neutral-400 truncate">{comp.city}</p>
                  </div>
                  {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveModule(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                active
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-black font-medium'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sidebar footer */}
      <div className="p-3 border-t border-neutral-200 dark:border-neutral-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-neutral-500 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#fafafa] dark:bg-[#09090b] text-neutral-950 dark:text-neutral-50">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:fixed lg:inset-y-0 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 z-20">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white dark:bg-neutral-950 border-r border-neutral-200 dark:border-neutral-800 z-10 flex flex-col">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-3 p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900"
            >
              <X className="w-4 h-4" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-10 h-16 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900"
              aria-label="Abrir menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-neutral-950 dark:text-white truncate">
                {activeNav?.label ?? 'cleo.'}
              </h1>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate hidden sm:block">
                {activeCompany.name} · {activeCompany.city}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
              title={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}
              aria-label="Alternar tema"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-xl border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
                aria-label="Notificações"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-xl p-3 z-40">
                  <div className="flex items-center justify-between px-1 pb-2 border-b border-neutral-100 dark:border-neutral-900">
                    <span className="text-xs font-semibold">Notificações</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-[11px] text-neutral-500 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                      >
                        Marcar como lidas
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-900 max-h-72 overflow-y-auto">
                    {activeCompany.notifications.map((n) => (
                      <div key={n.id} className="py-2.5 px-1 flex gap-2.5">
                        <span
                          className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                            n.read
                              ? 'bg-neutral-300 dark:bg-neutral-700'
                              : n.type === 'alert'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-neutral-900 dark:text-white">
                            {n.title}
                          </p>
                          <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 leading-relaxed">
                            {n.description}
                          </p>
                          <span className="text-[10px] text-neutral-400 mt-1 block">{n.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold flex items-center justify-center">
                  {currentUser.name
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-medium leading-tight">{currentUser.name}</p>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400 leading-tight">
                    {currentUser.role}
                  </p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-xl p-1.5 z-40">
                  <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-900">
                    <p className="text-xs font-medium">{currentUser.name}</p>
                    <p className="text-[11px] text-neutral-500 truncate">{currentUser.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveModule('configuracoes');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-900 mt-1 cursor-pointer"
                  >
                    Minha conta & Configurações
                  </button>
                  <button
                    onClick={logout}
                    className="w-full text-left px-3 py-2 text-xs text-rose-600 dark:text-rose-400 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                  >
                    Sair do sistema
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 right-6 z-50 px-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-medium shadow-lg">
          {toast.message}
        </div>
      )}

      {/* Assistente Cleo Ajuda Floating Button & Panel */}
      <div className="fixed bottom-5 right-5 z-40">
        {helpOpen && (
          <div className="mb-3 w-80 sm:w-96 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 shadow-2xl overflow-hidden">
            <div className="px-4 py-3.5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-950 text-white">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4" />
                <div>
                  <p className="text-xs font-semibold">Cleo Ajuda</p>
                  <p className="text-[10px] text-neutral-400">Assistente rápido do ERP</p>
                </div>
              </div>
              <button
                onClick={() => setHelpOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
              <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider">
                Perguntas frequentes
              </p>
              <div className="space-y-2">
                {FAQS.map((faq, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40"
                  >
                    <p className="text-xs font-semibold text-neutral-900 dark:text-white">{faq.q}</p>
                    <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed">
                      {faq.a}
                    </p>
                    <button
                      onClick={() => {
                        setActiveModule(faq.module);
                        setHelpOpen(false);
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-neutral-900 dark:text-white hover:underline cursor-pointer"
                    >
                      Ir para o módulo
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="pt-1">
                <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider mb-2">
                  Atalhos rápidos
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'vendas', label: 'Nova venda' },
                      { id: 'estoque', label: 'Estoque' },
                      { id: 'financeiro', label: 'Financeiro' },
                      { id: 'relatorios', label: 'Relatórios' },
                    ] as { id: ModuleId; label: string }[]
                  ).map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => {
                        setActiveModule(sc.id);
                        setHelpOpen(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => setHelpOpen((o) => !o)}
          className="w-12 h-12 rounded-2xl bg-neutral-950 dark:bg-white text-white dark:text-black shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center border border-neutral-800 dark:border-neutral-200 cursor-pointer"
          aria-label="Abrir assistente Cleo Ajuda"
          title="Cleo Ajuda"
        >
          <Bot className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
