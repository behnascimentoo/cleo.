import React, { useMemo, useState } from 'react';
import { Plus, Boxes, AlertTriangle, PackageX } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { formatDateTime, isSameDay } from '../utils/format';
import { Modal } from '../components/Modal';

export const StockView: React.FC = () => {
  const { activeCompany, addStockMovement } = useErp();
  const [productFilter, setProductFilter] = useState<string>('Todos');
  const [periodFilter, setPeriodFilter] = useState<'todos' | 'hoje' | '7dias' | 'mes'>('todos');
  const [movOpen, setMovOpen] = useState(false);

  const [movForm, setMovForm] = useState({
    productId: activeCompany.products[0]?.id ?? '',
    type: 'Entrada' as 'Entrada' | 'Saída' | 'Ajuste',
    quantity: 10,
    reason: '',
  });

  const totalItems = activeCompany.products.reduce((acc, p) => acc + p.stock, 0);
  const lowStockProducts = activeCompany.products.filter(
    (p) => p.status === 'ativo' && p.stock > 0 && p.stock <= p.minStock
  );
  const outOfStockProducts = activeCompany.products.filter(
    (p) => p.status === 'ativo' && p.stock === 0
  );

  const filteredMovements = useMemo(() => {
    const now = new Date();
    return activeCompany.stockMovements.filter((m) => {
      const matchProd = productFilter === 'Todos' || m.productId === productFilter;
      if (!matchProd) return false;
      const d = new Date(m.date);
      if (periodFilter === 'hoje') return isSameDay(d, now);
      if (periodFilter === '7dias') {
        const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
        return diff >= 0 && diff <= 7;
      }
      if (periodFilter === 'mes') {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [activeCompany.stockMovements, productFilter, periodFilter]);

  const handleSaveMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = activeCompany.products.find((p) => p.id === movForm.productId);
    if (!prod) return;
    addStockMovement({
      productId: prod.id,
      productName: prod.name,
      type: movForm.type,
      quantity: Number(movForm.quantity),
      reason: movForm.reason || `${movForm.type} manual`,
    });
    setMovOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* 3 Stock Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-neutral-500 mb-2">
            <span className="text-xs font-medium">Quantidade total de itens</span>
            <Boxes className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold tabular-nums">{totalItems}</p>
          <p className="text-[11px] text-neutral-400 mt-1">
            em {activeCompany.products.length} produtos cadastrados
          </p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 mb-2">
            <span className="text-xs font-medium">Produtos com estoque baixo</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold tabular-nums">{lowStockProducts.length}</p>
          <p className="text-[11px] text-neutral-400 mt-1 truncate">
            {lowStockProducts.map((p) => p.name).join(', ') || 'Nenhum item em alerta'}
          </p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-rose-600 dark:text-rose-400 mb-2">
            <span className="text-xs font-medium">Produtos sem estoque</span>
            <PackageX className="w-4 h-4" />
          </div>
          <p className="text-2xl font-bold tabular-nums">{outOfStockProducts.length}</p>
          <p className="text-[11px] text-neutral-400 mt-1 truncate">
            {outOfStockProducts.map((p) => p.name).join(', ') || 'Nenhum item zerado'}
          </p>
        </div>
      </div>

      {/* Filters & New Movement */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={productFilter}
            onChange={(e) => setProductFilter(e.target.value)}
            className="h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
          >
            <option value="Todos">Todos os produtos</option>
            {activeCompany.products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={periodFilter}
            onChange={(e) =>
              setPeriodFilter(e.target.value as 'todos' | 'hoje' | '7dias' | 'mes')
            }
            className="h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
          >
            <option value="todos">Todo o período</option>
            <option value="hoje">Hoje</option>
            <option value="7dias">Últimos 7 dias</option>
            <option value="mes">Este mês</option>
          </select>
        </div>

        <button
          onClick={() => {
            setMovForm({
              productId: activeCompany.products[0]?.id ?? '',
              type: 'Entrada',
              quantity: 10,
              reason: '',
            });
            setMovOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Registrar movimentação
        </button>
      </div>

      {/* Movements Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
        <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
          <h3 className="text-xs font-semibold">Histórico de movimentações</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Data e horário</th>
                <th className="px-4 py-3 font-medium">Produto</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium text-right">Quantidade</th>
                <th className="px-4 py-3 font-medium">Motivo</th>
                <th className="px-4 py-3 font-medium">Responsável</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filteredMovements.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 text-neutral-500 tabular-nums">
                    {formatDateTime(m.date)}
                  </td>
                  <td className="px-4 py-3 font-medium">{m.productName}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        m.type === 'Entrada'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : m.type === 'Saída'
                          ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {m.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {m.type === 'Entrada' ? `+${m.quantity}` : m.type === 'Saída' ? `-${m.quantity}` : m.quantity}
                  </td>
                  <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">{m.reason}</td>
                  <td className="px-4 py-3 text-neutral-500">{m.user}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movement Modal */}
      <Modal
        open={movOpen}
        onClose={() => setMovOpen(false)}
        title="Registrar movimentação de estoque"
        maxWidth="md"
      >
        <form onSubmit={handleSaveMovement} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Produto</label>
            <select
              value={movForm.productId}
              onChange={(e) => setMovForm({ ...movForm, productId: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
            >
              {activeCompany.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (Atual: {p.stock})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Tipo</label>
              <select
                value={movForm.type}
                onChange={(e) =>
                  setMovForm({ ...movForm, type: e.target.value as 'Entrada' | 'Saída' | 'Ajuste' })
                }
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                <option value="Entrada">Entrada</option>
                <option value="Saída">Saída</option>
                <option value="Ajuste">Ajuste</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Quantidade</label>
              <input
                type="number"
                required
                value={movForm.quantity}
                onChange={(e) => setMovForm({ ...movForm, quantity: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Motivo / Observação</label>
            <input
              type="text"
              required
              value={movForm.reason}
              onChange={(e) => setMovForm({ ...movForm, reason: e.target.value })}
              placeholder="Ex: Reposição de fornecedor"
              className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setMovOpen(false)}
              className="h-10 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
            >
              Confirmar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
