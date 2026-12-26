import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { ExpenseType, PaymentMethod } from '../types';
import { formatCurrency, formatDate } from '../utils/format';
import { Modal } from '../components/Modal';

export const ExpensesView: React.FC = () => {
  const { activeCompany, addExpense, toggleExpenseStatus } = useErp();
  const [typeFilter, setTypeFilter] = useState<string>('Todos');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    description: '',
    category: 'Insumos',
    amount: 0,
    date: new Date().toISOString().slice(0, 10),
    paymentMethod: 'Pix' as PaymentMethod | 'Boleto' | 'Transferência',
    type: 'Despesa Operacional' as ExpenseType,
    status: 'Pago' as 'Pago' | 'Pendente',
  });

  const totalsByType = useMemo(() => {
    const sum = (t: ExpenseType) =>
      activeCompany.expenses.filter((e) => e.type === t).reduce((a, b) => a + b.amount, 0);
    return {
      investimento: sum('Investimento Inicial'),
      mercadoria: sum('Custo de Mercadoria'),
      operacional: sum('Despesa Operacional'),
    };
  }, [activeCompany.expenses]);

  const filtered = useMemo(() => {
    return activeCompany.expenses.filter(
      (e) => typeFilter === 'Todos' || e.type === typeFilter
    );
  }, [activeCompany.expenses, typeFilter]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addExpense({
      description: form.description,
      category: form.category,
      amount: Number(form.amount),
      date: new Date(`${form.date}T12:00:00`).toISOString(),
      paymentMethod: form.paymentMethod,
      type: form.type,
      status: form.status,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Distinction Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <span className="text-xs font-medium text-neutral-500">Investimentos iniciais</span>
          <p className="text-xl font-bold mt-2 tabular-nums">
            {formatCurrency(totalsByType.investimento)}
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">Equipamentos, reformas e estrutura</p>
        </div>
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <span className="text-xs font-medium text-neutral-500">Custos de mercadorias</span>
          <p className="text-xl font-bold mt-2 tabular-nums">
            {formatCurrency(totalsByType.mercadoria)}
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">Insumos, polpas e embalagens</p>
        </div>
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <span className="text-xs font-medium text-neutral-500">Despesas operacionais</span>
          <p className="text-xl font-bold mt-2 tabular-nums">
            {formatCurrency(totalsByType.operacional)}
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">Aluguel, energia, marketing e taxas</p>
        </div>
      </div>

      {/* Filter & Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs self-start"
        >
          <option value="Todos">Todos os tipos de despesa</option>
          <option value="Investimento Inicial">Investimento Inicial</option>
          <option value="Custo de Mercadoria">Custo de Mercadoria</option>
          <option value="Despesa Operacional">Despesa Operacional</option>
        </select>

        <button
          onClick={() => {
            setForm({
              description: '',
              category: 'Insumos',
              amount: 0,
              date: new Date().toISOString().slice(0, 10),
              paymentMethod: 'Pix',
              type: 'Despesa Operacional',
              status: 'Pago',
            });
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Nova despesa
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Descrição</th>
                <th className="px-4 py-3 font-medium">Categoria</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Pagamento</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filtered.map((exp) => (
                <tr key={exp.id}>
                  <td className="px-4 py-3 font-medium">{exp.description}</td>
                  <td className="px-4 py-3 text-neutral-500">{exp.category}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-900 text-[11px]">
                      {exp.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-neutral-500 tabular-nums">{formatDate(exp.date)}</td>
                  <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                    {exp.paymentMethod}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleExpenseStatus(exp.id)}
                      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium cursor-pointer ${
                        exp.status === 'Pago'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      }`}
                      title="Clique para alternar status"
                    >
                      {exp.status}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatCurrency(exp.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Expense Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Registrar despesa"
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1">Descrição</label>
            <input
              type="text"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Ex: Compra de morangos frescos"
              className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Tipo de despesa</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as ExpenseType })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                <option value="Despesa Operacional">Despesa Operacional</option>
                <option value="Custo de Mercadoria">Custo de Mercadoria</option>
                <option value="Investimento Inicial">Investimento Inicial</option>
              </select>
            </div>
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
          </div>
          <div className="grid grid-cols-2 gap-3">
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
            <div>
              <label className="block text-xs font-medium mb-1">Data</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Forma de pagamento</label>
              <select
                value={form.paymentMethod}
                onChange={(e) =>
                  setForm({
                    ...form,
                    paymentMethod: e.target.value as PaymentMethod | 'Boleto' | 'Transferência',
                  })
                }
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                <option value="Pix">Pix</option>
                <option value="Boleto">Boleto</option>
                <option value="Transferência">Transferência</option>
                <option value="Cartão de Crédito">Cartão de Crédito</option>
                <option value="Dinheiro">Dinheiro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as 'Pago' | 'Pendente' })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                <option value="Pago">Pago</option>
                <option value="Pendente">Pendente</option>
              </select>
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
              Salvar despesa
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
