import React, { useMemo, useState } from 'react';
import { Award, ChevronRight, TrendingUp, ShoppingBag, Package, Receipt, DollarSign } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { formatCurrency, formatDate, formatShortDate, getGreeting, isSameDay } from '../utils/format';
import { Modal } from '../components/Modal';

type PeriodFilter = 'hoje' | 'ontem' | '7dias' | 'mes';

const PERIOD_LABELS: { id: PeriodFilter; label: string }[] = [
  { id: 'hoje', label: 'Hoje' },
  { id: 'ontem', label: 'Ontem' },
  { id: '7dias', label: 'Últimos 7 dias' },
  { id: 'mes', label: 'Este mês' },
];

export const DashboardView: React.FC = () => {
  const { activeCompany, setActiveModule } = useErp();
  const [period, setPeriod] = useState<PeriodFilter>('hoje');
  const [employeeModalOpen, setEmployeeModalOpen] = useState(false);

  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const filterByPeriod = (iso: string) => {
    const d = new Date(iso);
    if (period === 'hoje') return isSameDay(d, now);
    if (period === 'ontem') return isSameDay(d, yesterday);
    if (period === '7dias') {
      const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= 7;
    }
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  };

  const filteredSales = useMemo(
    () => activeCompany.sales.filter((s) => s.status !== 'Cancelada' && filterByPeriod(s.date)),
    [activeCompany.sales, period]
  );

  const filteredExpenses = useMemo(
    () => activeCompany.expenses.filter((e) => filterByPeriod(e.date)),
    [activeCompany.expenses, period]
  );

  const totalSales = filteredSales.reduce((acc, s) => acc + s.total, 0);
  const salesCount = filteredSales.length;
  const productsSold = filteredSales.reduce(
    (acc, s) => acc + s.items.reduce((sum, i) => sum + i.quantity, 0),
    0
  );
  const totalExpenses = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
  const periodResult = totalSales - totalExpenses;

  // Chart data: last 7 days
  const chartData = useMemo(() => {
    const days: { label: string; total: number; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const target = new Date();
      target.setDate(target.getDate() - i);
      const daySales = activeCompany.sales.filter(
        (s) => s.status !== 'Cancelada' && isSameDay(new Date(s.date), target)
      );
      days.push({
        label: formatShortDate(target.toISOString()),
        total: daySales.reduce((acc, s) => acc + s.total, 0),
        count: daySales.length,
      });
    }
    return days;
  }, [activeCompany.sales]);

  const maxChartValue = Math.max(...chartData.map((d) => d.total), 100);

  // Payment methods breakdown
  const paymentBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredSales) {
      map.set(s.paymentMethod, (map.get(s.paymentMethod) ?? 0) + s.total);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [filteredSales]);

  // Employee of the month (highest total sales)
  const employeeOfMonth = useMemo(() => {
    const nonOwners = activeCompany.employees.filter((e) => !e.isOwner && e.status === 'ativo');
    const pool = nonOwners.length > 0 ? nonOwners : activeCompany.employees;

    const ranked = pool.map((emp) => {
      const empSales = activeCompany.sales.filter(
        (s) => s.employeeId === emp.id && s.status !== 'Cancelada'
      );
      const total = empSales.reduce((acc, s) => acc + s.total, 0);
      return {
        employee: emp,
        sales: empSales,
        totalSold: total,
        salesCount: empSales.length,
      };
    });

    ranked.sort((a, b) => b.totalSold - a.totalSold);
    return ranked[0];
  }, [activeCompany.employees, activeCompany.sales]);

  // Daily history for Employee of the Month modal
  const employeeDailyHistory = useMemo(() => {
    if (!employeeOfMonth) return [];
    const byDay = new Map<string, { date: string; count: number; total: number }>();
    for (const s of employeeOfMonth.sales) {
      const key = formatDate(s.date);
      const current = byDay.get(key) ?? { date: key, count: 0, total: 0 };
      current.count += 1;
      current.total += s.total;
      byDay.set(key, current);
    }
    return Array.from(byDay.values());
  }, [employeeOfMonth]);

  const periodText = PERIOD_LABELS.find((p) => p.id === period)?.label ?? 'Hoje';

  return (
    <div className="space-y-6">
      {/* Greeting & Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white">
            {getGreeting()}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Resumo operacional de {activeCompany.name} · {periodText}
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 self-start">
          {PERIOD_LABELS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                period === p.id
                  ? 'bg-neutral-950 text-white dark:bg-white dark:text-black'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 5 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-3">
            <span className="text-xs font-medium">Total de vendas</span>
            <DollarSign className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold tabular-nums">{formatCurrency(totalSales)}</p>
          <p className="text-[11px] text-neutral-400 mt-1">{periodText}</p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-3">
            <span className="text-xs font-medium">Quantidade de vendas</span>
            <ShoppingBag className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold tabular-nums">{salesCount}</p>
          <p className="text-[11px] text-neutral-400 mt-1">pedidos concluídos</p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-3">
            <span className="text-xs font-medium">Produtos vendidos</span>
            <Package className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold tabular-nums">{productsSold}</p>
          <p className="text-[11px] text-neutral-400 mt-1">unidades no período</p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-3">
            <span className="text-xs font-medium">Despesas ({periodText.toLowerCase()})</span>
            <Receipt className="w-4 h-4" />
          </div>
          <p className="text-xl font-bold tabular-nums">{formatCurrency(totalExpenses)}</p>
          <p className="text-[11px] text-neutral-400 mt-1">
            {filteredExpenses.length} lançamento(s)
          </p>
        </div>

        <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
          <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 mb-3">
            <span className="text-xs font-medium">Resultado ({periodText.toLowerCase()})</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <p
            className={`text-xl font-bold tabular-nums ${
              periodResult >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatCurrency(periodResult)}
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">vendas menos despesas</p>
        </div>
      </div>

      {/* Charts + Employee of the month */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Sales Chart (7 days) */}
        <div className="lg:col-span-2 p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-semibold">Desempenho de vendas</h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Faturamento diário nos últimos 7 dias
              </p>
            </div>
            <button
              onClick={() => setActiveModule('relatorios')}
              className="text-xs text-neutral-500 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              Ver relatórios →
            </button>
          </div>

          <div className="h-52 flex items-end gap-3 pt-4">
            {chartData.map((d, idx) => {
              const heightPct = Math.max(6, Math.round((d.total / maxChartValue) * 100));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <span className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                    {formatCurrency(d.total)}
                  </span>
                  <div className="w-full max-w-[44px] flex items-end h-36">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-t-lg bg-neutral-950 dark:bg-white group-hover:opacity-80 transition-all"
                      title={`${d.label}: ${formatCurrency(d.total)} (${d.count} vendas)`}
                    />
                  </div>
                  <span className="text-[11px] text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Employee of the Month + Payment Methods */}
        <div className="space-y-4">
          {employeeOfMonth && (
            <button
              onClick={() => setEmployeeModalOpen(true)}
              className="w-full text-left p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 hover:border-neutral-400 dark:hover:border-neutral-600 transition-all group cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <Award className="w-4 h-4 text-neutral-950 dark:text-white" />
                  <span>Funcionário do mês</span>
                </div>
                <ChevronRight className="w-4 h-4 text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <p className="text-lg font-bold mt-3 text-neutral-950 dark:text-white">
                {employeeOfMonth.employee.name}
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Destaque em vendas · {employeeOfMonth.salesCount} vendas ({formatCurrency(employeeOfMonth.totalSold)})
              </p>
            </button>
          )}

          <div className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
            <h3 className="text-sm font-semibold mb-3">Formas de pagamento ({periodText})</h3>
            {paymentBreakdown.length === 0 ? (
              <p className="text-xs text-neutral-500 py-4">Sem vendas no período selecionado.</p>
            ) : (
              <div className="space-y-2.5">
                {paymentBreakdown.map(([method, value]) => {
                  const pct = totalSales > 0 ? Math.round((value / totalSales) * 100) : 0;
                  return (
                    <div key={method}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-neutral-600 dark:text-neutral-300">{method}</span>
                        <span className="font-medium tabular-nums">
                          {formatCurrency(value)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-900 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-neutral-950 dark:bg-white"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Employee of the month detail modal */}
      {employeeOfMonth && (
        <Modal
          open={employeeModalOpen}
          onClose={() => setEmployeeModalOpen(false)}
          title="Funcionário do mês"
          subtitle={`${employeeOfMonth.employee.name} · ${employeeOfMonth.employee.role}`}
          maxWidth="lg"
        >
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
                <p className="text-[11px] text-neutral-500">Leads gerados</p>
                <p className="text-lg font-bold mt-1 tabular-nums">
                  {employeeOfMonth.employee.leadsGenerated}
                </p>
              </div>
              <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
                <p className="text-[11px] text-neutral-500">Vendas realizadas</p>
                <p className="text-lg font-bold mt-1 tabular-nums">{employeeOfMonth.salesCount}</p>
              </div>
              <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
                <p className="text-[11px] text-neutral-500">Valor total vendido</p>
                <p className="text-lg font-bold mt-1 tabular-nums">
                  {formatCurrency(employeeOfMonth.totalSold)}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2.5">
                Histórico diário de vendas
              </h4>
              <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 dark:bg-neutral-900 text-neutral-500">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Data</th>
                      <th className="px-4 py-2.5 font-medium">Quantidade</th>
                      <th className="px-4 py-2.5 font-medium text-right">Valor total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                    {employeeDailyHistory.map((row) => (
                      <tr key={row.date}>
                        <td className="px-4 py-2.5 tabular-nums">{row.date}</td>
                        <td className="px-4 py-2.5 tabular-nums">{row.count} venda(s)</td>
                        <td className="px-4 py-2.5 text-right font-medium tabular-nums">
                          {formatCurrency(row.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
