import React, { useMemo, useState } from 'react';
import { FileDown, FileSpreadsheet } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { formatCurrency, formatDate } from '../utils/format';

type ReportType = 'vendas' | 'produtos' | 'despesas' | 'funcionarios' | 'fluxo';

export const ReportsView: React.FC = () => {
  const { activeCompany, showToast } = useErp();
  const [report, setReport] = useState<ReportType>('vendas');
  const [period, setPeriod] = useState<'7dias' | 'mes' | 'todos'>('todos');

  const filteredSales = useMemo(() => {
    const now = new Date();
    return activeCompany.sales.filter((s) => {
      if (period === 'todos') return true;
      const d = new Date(s.date);
      if (period === '7dias') {
        return (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24) <= 7;
      }
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  }, [activeCompany.sales, period]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; total: number }>();
    for (const s of filteredSales) {
      for (const it of s.items) {
        const cur = map.get(it.productId) ?? { name: it.productName, qty: 0, total: 0 };
        cur.qty += it.quantity;
        cur.total += it.subtotal;
        map.set(it.productId, cur);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.qty - a.qty);
  }, [filteredSales]);

  const expensesByCat = useMemo(() => {
    const map = new Map<string, { category: string; type: string; total: number }>();
    for (const e of activeCompany.expenses) {
      const cur = map.get(e.category) ?? { category: e.category, type: e.type, total: 0 };
      cur.total += e.amount;
      map.set(e.category, cur);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [activeCompany.expenses]);

  const empPerformance = useMemo(() => {
    return activeCompany.employees.map((emp) => {
      const empSales = filteredSales.filter((s) => s.employeeId === emp.id);
      return {
        id: emp.id,
        name: emp.name,
        role: emp.role,
        leads: emp.leadsGenerated,
        count: empSales.length,
        total: empSales.reduce((a, b) => a + b.total, 0),
      };
    });
  }, [activeCompany.employees, filteredSales]);

  const simulateExport = (format: 'PDF' | 'Excel') => {
    showToast(`Relatório exportado em ${format} (simulação de demonstração).`);
  };

  return (
    <div className="space-y-5">
      {/* Report Selector & Export */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'vendas', label: 'Vendas por período' },
            { id: 'produtos', label: 'Produtos mais vendidos' },
            { id: 'despesas', label: 'Despesas por categoria' },
            { id: 'funcionarios', label: 'Desempenho dos funcionários' },
            { id: 'fluxo', label: 'Fluxo de caixa' },
          ].map((r) => (
            <button
              key={r.id}
              onClick={() => setReport(r.id as ReportType)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                report === r.id
                  ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-black dark:border-white'
                  : 'bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as '7dias' | 'mes' | 'todos')}
            className="h-9 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
          >
            <option value="todos">Todo o período</option>
            <option value="7dias">Últimos 7 dias</option>
            <option value="mes">Este mês</option>
          </select>

          <button
            onClick={() => simulateExport('PDF')}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            PDF
          </button>
          <button
            onClick={() => simulateExport('Excel')}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs font-medium hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Excel
          </button>
        </div>
      </div>

      {/* Report Content */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
        {report === 'vendas' && (
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Venda</th>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Pagamento</th>
                <th className="px-4 py-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filteredSales.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-semibold">{s.number}</td>
                  <td className="px-4 py-3 text-neutral-500 tabular-nums">{formatDate(s.date)}</td>
                  <td className="px-4 py-3">{s.customerName}</td>
                  <td className="px-4 py-3">{s.paymentMethod}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatCurrency(s.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {report === 'produtos' && (
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Produto</th>
                <th className="px-4 py-3 font-medium text-right">Unidades vendidas</th>
                <th className="px-4 py-3 font-medium text-right">Faturamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {topProducts.map((p) => (
                <tr key={p.name}>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{p.qty}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatCurrency(p.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {report === 'despesas' && (
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Categoria</th>
                <th className="px-4 py-3 font-medium">Classificação</th>
                <th className="px-4 py-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {expensesByCat.map((c) => (
                <tr key={c.category}>
                  <td className="px-4 py-3 font-medium">{c.category}</td>
                  <td className="px-4 py-3 text-neutral-500">{c.type}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatCurrency(c.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {report === 'funcionarios' && (
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Funcionário</th>
                <th className="px-4 py-3 font-medium">Cargo</th>
                <th className="px-4 py-3 font-medium text-right">Leads</th>
                <th className="px-4 py-3 font-medium text-right">Vendas</th>
                <th className="px-4 py-3 font-medium text-right">Total vendido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {empPerformance.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-medium">{e.name}</td>
                  <td className="px-4 py-3 text-neutral-500">{e.role}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{e.leads}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{e.count}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatCurrency(e.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {report === 'fluxo' && (
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Data</th>
                <th className="px-4 py-3 font-medium">Descrição</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {activeCompany.financialRecords.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 text-neutral-500 tabular-nums">{formatDate(r.date)}</td>
                  <td className="px-4 py-3 font-medium">{r.description}</td>
                  <td className="px-4 py-3">{r.type}</td>
                  <td className="px-4 py-3">{r.status}</td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {r.type === 'Entrada' ? '+' : '-'}
                    {formatCurrency(r.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
