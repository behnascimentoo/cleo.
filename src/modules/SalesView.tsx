import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { PaymentMethod, Sale, SaleItem } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';
import { Modal } from '../components/Modal';

const PAYMENT_METHODS: PaymentMethod[] = [
  'Pix',
  'Cartão de Crédito',
  'Cartão de Débito',
  'Dinheiro',
  'Vale Alimentação',
];

export const SalesView: React.FC = () => {
  const { activeCompany, createSale } = useErp();
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<string>('Todos');
  const [newSaleOpen, setNewSaleOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  // New Sale Form State
  const activeProducts = activeCompany.products.filter((p) => p.status === 'ativo' && p.stock > 0);
  const activeCustomers = activeCompany.customers.filter((c) => c.status === 'ativo');
  const activeEmployees = activeCompany.employees.filter((e) => e.status === 'ativo');

  const [customerId, setCustomerId] = useState<string>(activeCustomers[0]?.id ?? '');
  const [employeeId, setEmployeeId] = useState<string>(activeEmployees[0]?.id ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pix');
  const [discount, setDiscount] = useState<number>(0);
  const [items, setItems] = useState<SaleItem[]>([]);
  const [selectedProdId, setSelectedProdId] = useState<string>(activeProducts[0]?.id ?? '');
  const [qty, setQty] = useState<number>(1);

  const openNewSaleModal = () => {
    setCustomerId(activeCustomers[0]?.id ?? '');
    setEmployeeId(activeEmployees[0]?.id ?? '');
    setPaymentMethod('Pix');
    setDiscount(0);
    setItems([]);
    setSelectedProdId(activeProducts[0]?.id ?? '');
    setQty(1);
    setNewSaleOpen(true);
  };

  const addItemToSale = () => {
    const prod = activeCompany.products.find((p) => p.id === selectedProdId);
    if (!prod || qty <= 0) return;

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      if (existing) {
        const nextQty = Math.min(prod.stock, existing.quantity + qty);
        return prev.map((i) =>
          i.productId === prod.id
            ? { ...i, quantity: nextQty, subtotal: nextQty * prod.salePrice }
            : i
        );
      }
      const clampedQty = Math.min(prod.stock, qty);
      return [
        ...prev,
        {
          productId: prod.id,
          productName: prod.name,
          quantity: clampedQty,
          unitPrice: prod.salePrice,
          subtotal: clampedQty * prod.salePrice,
        },
      ];
    });
    setQty(1);
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const subtotal = items.reduce((acc, i) => acc + i.subtotal, 0);
  const total = Math.max(0, subtotal - (Number(discount) || 0));

  const handleFinalizeSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    const cust = activeCompany.customers.find((c) => c.id === customerId);
    const emp = activeCompany.employees.find((empItem) => empItem.id === employeeId);

    createSale({
      customerId: cust?.id ?? 'avulso',
      customerName: cust?.name ?? 'Cliente Balcão',
      employeeId: emp?.id ?? 'e1',
      employeeName: emp?.name ?? 'Clara Mendes',
      items,
      subtotal,
      discount: Number(discount) || 0,
      total,
      paymentMethod,
      status: 'Concluída',
    });

    setNewSaleOpen(false);
  };

  const filteredSales = useMemo(() => {
    return activeCompany.sales.filter((s) => {
      const matchesSearch =
        s.number.toLowerCase().includes(search.toLowerCase()) ||
        s.customerName.toLowerCase().includes(search.toLowerCase()) ||
        s.employeeName.toLowerCase().includes(search.toLowerCase());
      const matchesPayment = paymentFilter === 'Todos' || s.paymentMethod === paymentFilter;
      return matchesSearch && matchesPayment;
    });
  }, [activeCompany.sales, search, paymentFilter]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2.5 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por número, cliente ou funcionário..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs focus:outline-none focus:border-neutral-950 dark:focus:border-white"
            />
          </div>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs focus:outline-none"
          >
            <option value="Todos">Todas as formas</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={openNewSaleModal}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Nova venda
        </button>
      </div>

      {/* Sales Table */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Venda</th>
                <th className="px-4 py-3 font-medium">Data e horário</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Responsável</th>
                <th className="px-4 py-3 font-medium">Itens vendidos</th>
                <th className="px-4 py-3 font-medium">Pagamento</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Valor total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filteredSales.map((sale) => (
                <tr
                  key={sale.id}
                  onClick={() => setSelectedSale(sale)}
                  className="hover:bg-neutral-50 dark:hover:bg-neutral-900/40 transition-colors cursor-pointer"
                >
                  <td className="px-4 py-3 font-semibold tabular-nums">{sale.number}</td>
                  <td className="px-4 py-3 text-neutral-500 dark:text-neutral-400 tabular-nums">
                    {formatDateTime(sale.date)}
                  </td>
                  <td className="px-4 py-3 font-medium">{sale.customerName}</td>
                  <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                    {sale.employeeName}
                  </td>
                  <td className="px-4 py-3 text-neutral-500 dark:text-neutral-400 max-w-[220px] truncate">
                    {sale.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                  </td>
                  <td className="px-4 py-3">{sale.paymentMethod}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                      {sale.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatCurrency(sale.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Sale Modal */}
      <Modal
        open={newSaleOpen}
        onClose={() => setNewSaleOpen(false)}
        title="Nova venda"
        subtitle="Adicione os itens e finalize para baixar o estoque automaticamente"
        maxWidth="2xl"
      >
        <form onSubmit={handleFinalizeSale} className="space-y-5">
          {/* Add product row */}
          <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-900/40 space-y-3">
            <label className="block text-xs font-medium">Adicionar produto</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(e.target.value)}
                className="flex-1 h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                {activeProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatCurrency(p.salePrice)} (Disp: {p.stock})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="w-24 h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs tabular-nums"
              />
              <button
                type="button"
                onClick={addItemToSale}
                className="h-10 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-medium cursor-pointer"
              >
                Adicionar
              </button>
            </div>
          </div>

          {/* Selected Items */}
          {items.length > 0 && (
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-neutral-50 dark:bg-neutral-900 text-neutral-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">Produto</th>
                    <th className="px-3 py-2 font-medium">Qtd</th>
                    <th className="px-3 py-2 font-medium text-right">Subtotal</th>
                    <th className="px-3 py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {items.map((item) => (
                    <tr key={item.productId}>
                      <td className="px-3 py-2">{item.productName}</td>
                      <td className="px-3 py-2 tabular-nums">{item.quantity}</td>
                      <td className="px-3 py-2 text-right font-medium tabular-nums">
                        {formatCurrency(item.subtotal)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="text-neutral-400 hover:text-rose-500 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Customer, Employee, Payment, Discount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Cliente</label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                <option value="avulso">Cliente Balcão</option>
                {activeCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Funcionário responsável</label>
              <select
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                {activeEmployees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Forma de pagamento</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Desconto (R$)</label>
              <input
                type="number"
                min={0}
                step="0.50"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs tabular-nums"
              />
            </div>
          </div>

          {/* Summary */}
          <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <div className="space-y-0.5 text-xs">
              <p className="text-neutral-500">
                Subtotal: <span className="tabular-nums">{formatCurrency(subtotal)}</span> · Desconto:{' '}
                <span className="tabular-nums">{formatCurrency(discount || 0)}</span>
              </p>
              <p className="text-base font-bold text-neutral-950 dark:text-white tabular-nums">
                Total: {formatCurrency(total)}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setNewSaleOpen(false)}
                className="h-10 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={items.length === 0}
                className="h-10 px-5 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Finalizar venda
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Sale Detail Modal */}
      <Modal
        open={!!selectedSale}
        onClose={() => setSelectedSale(null)}
        title={`Venda ${selectedSale?.number ?? ''}`}
        subtitle={selectedSale ? formatDateTime(selectedSale.date) : ''}
        maxWidth="md"
      >
        {selectedSale && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800">
              <div>
                <span className="text-neutral-500 block">Cliente</span>
                <span className="font-medium">{selectedSale.customerName}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Atendente</span>
                <span className="font-medium">{selectedSale.employeeName}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Pagamento</span>
                <span className="font-medium">{selectedSale.paymentMethod}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">Status</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  {selectedSale.status}
                </span>
              </div>
            </div>

            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-neutral-50 dark:bg-neutral-900 text-neutral-500">
                  <tr>
                    <th className="px-3 py-2 font-medium">Item</th>
                    <th className="px-3 py-2 font-medium">Qtd</th>
                    <th className="px-3 py-2 font-medium text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {selectedSale.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2">{it.productName}</td>
                      <td className="px-3 py-2 tabular-nums">{it.quantity}</td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {formatCurrency(it.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center pt-2 font-semibold text-sm">
              <span>Total pago</span>
              <span className="tabular-nums">{formatCurrency(selectedSale.total)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
