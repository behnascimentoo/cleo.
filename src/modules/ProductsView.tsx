import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Power, Trash2, AlertCircle } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { Product } from '../types';
import { formatCurrency } from '../utils/format';
import { Modal } from '../components/Modal';

export const ProductsView: React.FC = () => {
  const { activeCompany, saveProduct, toggleProductStatus, deleteProduct } = useErp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'ativo' | 'inativo'>('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteBlocked, setDeleteBlocked] = useState<{ product: Product; message: string } | null>(
    null
  );

  const [form, setForm] = useState({
    name: '',
    code: '',
    category: 'Bowls & Copos',
    costPrice: 0,
    salePrice: 0,
    stock: 0,
    minStock: 10,
    unit: 'un',
    status: 'ativo' as 'ativo' | 'inativo',
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      code: '',
      category: 'Bowls & Copos',
      costPrice: 0,
      salePrice: 0,
      stock: 0,
      minStock: 10,
      unit: 'un',
      status: 'ativo',
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      code: p.code,
      category: p.category,
      costPrice: p.costPrice,
      salePrice: p.salePrice,
      stock: p.stock,
      minStock: p.minStock,
      unit: p.unit,
      status: p.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveProduct({
      id: editing?.id,
      ...form,
      costPrice: Number(form.costPrice),
      salePrice: Number(form.salePrice),
      stock: Number(form.stock),
      minStock: Number(form.minStock),
    });
    setModalOpen(false);
  };

  const handleDeleteClick = (p: Product) => {
    const res = deleteProduct(p.id);
    if (!res.ok && res.message) {
      setDeleteBlocked({ product: p, message: res.message });
    }
  };

  const filtered = useMemo(() => {
    return activeCompany.products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.code.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'todos' || p.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [activeCompany.products, search, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-2.5 max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, código ou categoria..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'todos' | 'ativo' | 'inativo')}
            className="h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
          >
            <option value="todos">Todos os status</option>
            <option value="ativo">Ativos</option>
            <option value="inativo">Inativos</option>
          </select>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold hover:opacity-90 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Cadastrar produto
        </button>
      </div>

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Código</th>
                <th className="px-4 py-3 font-medium">Categoria</th>
                <th className="px-4 py-3 font-medium text-right">Preço de compra</th>
                <th className="px-4 py-3 font-medium text-right">Preço de venda</th>
                <th className="px-4 py-3 font-medium text-right">Estoque</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/40">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-neutral-500 font-mono text-[11px]">{p.code}</td>
                  <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">{p.category}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-neutral-500">
                    {formatCurrency(p.costPrice)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatCurrency(p.salePrice)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    <span
                      className={
                        p.stock === 0
                          ? 'text-rose-600 dark:text-rose-400 font-semibold'
                          : p.stock <= p.minStock
                          ? 'text-amber-600 dark:text-amber-400 font-semibold'
                          : ''
                      }
                    >
                      {p.stock} {p.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        p.status === 'ativo'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {p.status === 'ativo' ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        title="Editar"
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => toggleProductStatus(p.id)}
                        title={p.status === 'ativo' ? 'Inativar' : 'Reativar'}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(p)}
                        title="Excluir"
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-600 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar produto' : 'Cadastrar produto'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Nome do produto</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Açaí Tradicional 500ml"
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Código</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="ACA-500"
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Categoria</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              >
                <option value="Bowls & Copos">Bowls & Copos</option>
                <option value="Adicionais">Adicionais</option>
                <option value="Bebidas">Bebidas</option>
                <option value="Serviços">Serviços</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Preço de compra (R$)</label>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={form.costPrice}
                onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Preço de venda (R$)</label>
              <input
                type="number"
                step="0.01"
                min={0}
                required
                value={form.salePrice}
                onChange={(e) => setForm({ ...form, salePrice: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Estoque disponível</label>
              <input
                type="number"
                min={0}
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Estoque mínimo (alerta)</label>
              <input
                type="number"
                min={0}
                required
                value={form.minStock}
                onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-neutral-200 dark:border-neutral-800">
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
              Salvar produto
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Blocked Explanation Modal */}
      <Modal
        open={!!deleteBlocked}
        onClose={() => setDeleteBlocked(null)}
        title="Exclusão não permitida"
        maxWidth="md"
      >
        {deleteBlocked && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{deleteBlocked.message}</p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteBlocked(null)}
                className="h-9 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium cursor-pointer"
              >
                Entendi
              </button>
              {deleteBlocked.product.status === 'ativo' && (
                <button
                  onClick={() => {
                    toggleProductStatus(deleteBlocked.product.id);
                    setDeleteBlocked(null);
                  }}
                  className="h-9 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
                >
                  Inativar produto agora
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
