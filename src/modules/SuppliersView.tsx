import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Power, Eye } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { Supplier } from '../types';
import { formatDate } from '../utils/format';
import { Modal } from '../components/Modal';

export const SuppliersView: React.FC = () => {
  const { activeCompany, saveSupplier, toggleSupplierStatus } = useErp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [viewing, setViewing] = useState<Supplier | null>(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    category: 'Insumos',
    notes: '',
    status: 'ativo' as 'ativo' | 'inativo',
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', phone: '', email: '', category: 'Insumos', notes: '', status: 'ativo' });
    setModalOpen(true);
  };

  const openEdit = (s: Supplier) => {
    setEditing(s);
    setForm({
      name: s.name,
      phone: s.phone,
      email: s.email,
      category: s.category,
      notes: s.notes,
      status: s.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveSupplier({ id: editing?.id, ...form });
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    return activeCompany.suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.category.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [activeCompany.suppliers, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar fornecedor por nome, categoria ou e-mail..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs focus:outline-none"
          />
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Cadastrar fornecedor
        </button>
      </div>

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Fornecedor</th>
                <th className="px-4 py-3 font-medium">Categoria</th>
                <th className="px-4 py-3 font-medium">Telefone</th>
                <th className="px-4 py-3 font-medium">E-mail</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-900/40">
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">{s.category}</td>
                  <td className="px-4 py-3 text-neutral-500 tabular-nums">{s.phone}</td>
                  <td className="px-4 py-3 text-neutral-500">{s.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        s.status === 'ativo'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {s.status === 'ativo' ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => setViewing(s)}
                        title="Visualizar detalhes"
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openEdit(s)}
                        title="Editar"
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => toggleSupplierStatus(s.id)}
                        title={s.status === 'ativo' ? 'Inativar' : 'Reativar'}
                        className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                      >
                        <Power className="w-3.5 h-3.5" />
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
        title={editing ? 'Editar fornecedor' : 'Cadastrar fornecedor'}
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1">Razão social / Nome</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Categoria</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Ex: Polpas & Açaí"
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Telefone</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">E-mail</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Observações</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs resize-none"
            />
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

      {/* View Modal */}
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? ''}
        subtitle={`${viewing?.category ?? ''} · Desde ${viewing ? formatDate(viewing.createdAt) : ''}`}
        maxWidth="md"
      >
        {viewing && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
              <div>
                <span className="text-neutral-500 block">Telefone</span>
                <span className="font-medium">{viewing.phone}</span>
              </div>
              <div>
                <span className="text-neutral-500 block">E-mail</span>
                <span className="font-medium">{viewing.email}</span>
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50">
              <span className="text-neutral-500 block mb-1">Condições e observações</span>
              <p>{viewing.notes || 'Sem observações.'}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
