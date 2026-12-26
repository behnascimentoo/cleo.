import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Plus, Wallet, CheckCircle2 } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { formatCurrency, formatDate } from '../utils/format';
import { Modal } from '../components/Modal';

export const FinanceView: React.FC = () => {
  const { activeCompany, addFinancialRecord, markFinancialPaid } = useErp();
  const [tab, setTab] = useState<'historico' | 'pagar' | 'receber'>('historico');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    description: '',
    category: 'Vendas',
    type: 'Entrada' as 'Entrada' | 'Saída',
    amount: 0,
    status: 'Recebido' as 'Recebido' | 'Pago' | 'A Receber' | 'A Pagar',
  });

  const receivedInflows = activeCompany.financialRecords
    .filter((r) => r.type === 'Entrada' && r.status === 'Recebido')
    .reduce((acc, r) => acc + r.amount, 0);

  const paidOutflows = activeCompany.financialRecords
    .filter((r) => r.type === 'Saída' && r.status === 'Pago')
    .reduce((acc, r) => acc + r.amount, 0);

  const availableBalance = activeCompany.initialBalance + receivedInflows - paidOutflows;

  const toReceive = activeCompany.financialRecords.filter(
    (r) => r.type === 'Entrada' && r.status === 'A Receber'
  );
  const toPay = activeCompany.financialRecords.filter(
    (r) => r.type === 'Saída' && r.status === 'A Pagar'
  );

  // Distinction between Faturamento, Dinheiro Recebido, and Lucro Operacional
  const faturamentoTotal = activeCompany.sales
    .filter((s) => s.status !== 'Cancelada')
    .reduce((acc, s) => acc + s.total, 0);
  const custosAndOperacionais = activeCompany.expenses
    .filter((e) => e.type !== 'Investimento Inicial')
    .reduce((acc, e) => acc + e.amount, 0);
  const lucroOperacional = faturamentoTotal - custosAndOperacionais;

  const displayedRecords =
    tab === 'pagar'
      ? toPay
      : tab === 'receber'
      ? toReceive
      : activeCompany.financialRecords;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addFinancialRecord({
      date: new Date().toISOString(),
      description: form.description,
      category: form.category,
      type: form.type,
      amount: Number(form.amount),
      status: form.status,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Main Balance & Cashflow KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-medium">Saldo disponível</span>
            <Wallet className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold tabular-nums">{formatCurrency(availableBalance)}</p>
          <p className="text-[11px] text-neutral-400 mt-1">Caixa atual da empresa</p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 mb-2">
            <span className="text-xs font-medium">Entradas (recebido)</span>
            <ArrowDownLeft className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold tabular-nums">{formatCurrency(receivedInflows)}</p>
          <p className="text-[11px] text-neutral-400 mt-1">Dinheiro que entrou no caixa</p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 mb-2">
            <span className="text-xs font-medium">Saídas (pago)</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold tabular-nums">{formatCurrency(paidOutflows)}</p>
          <p className="text-[11px] text-neutral-400 mt-1">Pagamentos realizados</p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <span className="text-xs font-medium text-neutral-500 block mb-2">
            Contas pendentes
          </span>
          <div className="flex items-baseline justify-between text-xs mt-1">
            <span className="text-neutral-500">A receber:</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatCurrency(toReceive.reduce((a, b) => a + b.amount, 0))}
            </span>
          </div>
          <div className="flex items-baseline justify-between text-xs mt-1.5">
            <span className="text-neutral-500">A pagar:</span>
            <span className="font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
              {formatCurrency(toPay.reduce((a, b) => a + b.amount, 0))}
            </span>
          </div>
        </div>
      </div>

      {/* Clarity Banner: Faturamento vs Dinheiro Recebido vs Lucro */}
      <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider">
            Faturamento (vendas)
          </p>
          <p className="text-base font-bold mt-1 tabular-nums">{formatCurrency(faturamentoTotal)}</p>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Total vendido no período, incluindo vendas a prazo.
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider">
            Dinheiro recebido (caixa)
          </p>
          <p className="text-base font-bold mt-1 tabular-nums">{formatCurrency(receivedInflows)}</p>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Valores que já caíram efetivamente na conta.
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-neutral-500 uppercase tracking-wider">
            Lucro operacional estimado
          </p>
          <p
            className={`text-base font-bold mt-1 tabular-nums ${
              lucroOperacional >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatCurrency(lucroOperacional)}
          </p>
          <p className="text-[11px] text-neutral-500 mt-0.5">
            Faturamento menos custos de mercadoria e despesas operacionais.
          </p>
        </div>
      </div>

      {/* Tabs & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 self-start">
          {[
            { id: 'historico', label: 'Fluxo & Histórico' },
            { id: 'receber', label: `Contas a receber (${toReceive.length})` },
            { id: 'pagar', label: `Contas a pagar (${toPay.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as 'historico' | 'pagar' | 'receber')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                tab === t.id
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-black'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            setForm({
              description: '',
              category: 'Vendas',
              type: 'Entrada',
              amount: 0,
              status: 'Recebido',
            });
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Novo lançamento
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Descrição</th>
                <th className="px-4 py-3 font-medium">Categoria</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Valor</th>
                <th className="px-4 py-3 font-medium text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {displayedRecords.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 text-neutral-500 tabular-nums">{formatDate(r.date)}</td>
                  <td className="px-4 py-3 font-medium">{r.description}</td>
                  <td className="px-4 py-3 text-neutral-500">{r.category}</td>
                  <td className="px-4 py-3">{r.type}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        r.status === 'Recebido' || r.status === 'Pago'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-semibold tabular-nums ${
                      r.type === 'Entrada'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {r.type === 'Entrada' ? '+' : '-'}
                    {formatCurrency(r.amount)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {(r.status === 'A Pagar' || r.status === 'A Receber') && (
                      <button
                        onClick={() => markFinancialPaid(r.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-800 text-[11px] hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Baixar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Financial Record Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Novo lançamento financeiro"
        maxWidth="md"
      >
        <form onSubmit={handleAdd} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1">Descrição</label>
            <input
              type="text"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Tipo</label>
              <select
                value={form.type}
                onChange={(e) => {
                  const t = e.target.value as 'Entrada' | 'Saída';
                  setForm({
                    ...form,
                    type: t,
                    status: t === 'Entrada' ? 'Recebido' : 'Pago',
                  });
                }}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                <option value="Entrada">Entrada</option>
                <option value="Saída">Saída</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as 'Recebido' | 'Pago' | 'A Receber' | 'A Pagar',
                  })
                }
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                {form.type === 'Entrada' ? (
                  <>
                    <option value="Recebido">Recebido</option>
                    <option value="A Receber">A Receber</option>
                  </>
                ) : (
                  <>
                    <option value="Pago">Pago</option>
                    <option value="A Pagar">A Pagar</option>
                  </>
                )}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Categoria</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Valor (R$)</label>
              <input
                type="number"
                step="0.01"
                min={0.01}
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-10 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
