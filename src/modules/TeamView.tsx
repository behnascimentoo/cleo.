import React, { useState } from 'react';
import { UserPlus, Shield, Power, History } from 'lucide-react';
import { useErp } from '../context/ErpContext';
import { ALL_MODULES } from '../data/demoData';
import { Employee, ModuleId, PermissionAction, RolePermissions } from '../types';
import { formatDateTime } from '../utils/format';
import { Modal } from '../components/Modal';

const ACTIONS: { id: PermissionAction; label: string }[] = [
  { id: 'visualizar', label: 'Visualizar' },
  { id: 'cadastrar', label: 'Cadastrar' },
  { id: 'editar', label: 'Editar' },
  { id: 'excluir', label: 'Excluir' },
];

export const TeamView: React.FC = () => {
  const { activeCompany, inviteEmployee, updateEmployeePermissions, toggleEmployeeStatus } =
    useErp();

  const [tab, setTab] = useState<'membros' | 'historico'>('membros');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [permEmployee, setPermEmployee] = useState<Employee | null>(null);
  const [draftPerms, setDraftPerms] = useState<RolePermissions>({});

  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'Atendente' });

  const openPermissions = (emp: Employee) => {
    setPermEmployee(emp);
    setDraftPerms(JSON.parse(JSON.stringify(emp.permissions)));
  };

  const togglePerm = (modId: ModuleId, action: PermissionAction) => {
    setDraftPerms((prev) => {
      const currentMod = prev[modId] ?? {
        visualizar: false,
        cadastrar: false,
        editar: false,
        excluir: false,
      };
      return {
        ...prev,
        [modId]: {
          ...currentMod,
          [action]: !currentMod[action],
        },
      };
    });
  };

  const handleSavePermissions = () => {
    if (!permEmployee) return;
    updateEmployeePermissions(permEmployee.id, draftPerms);
    setPermEmployee(null);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    inviteEmployee(inviteForm);
    setInviteOpen(false);
    setInviteForm({ name: '', email: '', role: 'Atendente' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 self-start">
          <button
            onClick={() => setTab('membros')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              tab === 'membros'
                ? 'bg-neutral-950 text-white dark:bg-white dark:text-black'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Funcionários ({activeCompany.employees.length})
          </button>
          <button
            onClick={() => setTab('historico')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
              tab === 'historico'
                ? 'bg-neutral-950 text-white dark:bg-white dark:text-black'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Histórico de atividades
          </button>
        </div>

        <button
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          Convidar funcionário
        </button>
      </div>

      {tab === 'membros' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
                <tr>
                  <th className="px-4 py-3 font-medium">Nome</th>
                  <th className="px-4 py-3 font-medium">E-mail</th>
                  <th className="px-4 py-3 font-medium">Função</th>
                  <th className="px-4 py-3 font-medium">Permissões ativas</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {activeCompany.employees.map((emp) => {
                  const grantedCount = Object.values(emp.permissions).reduce(
                    (acc, p) => acc + (p ? Object.values(p).filter(Boolean).length : 0),
                    0
                  );
                  return (
                    <tr key={emp.id}>
                      <td className="px-4 py-3 font-medium">
                        {emp.name}{' '}
                        {emp.isOwner && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-[10px] text-neutral-500">
                            Proprietária
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-neutral-500">{emp.email}</td>
                      <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">{emp.role}</td>
                      <td className="px-4 py-3 text-neutral-500 tabular-nums">
                        {emp.isOwner ? 'Acesso total' : `${grantedCount} permissão(ões)`}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            emp.status === 'ativo'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                              : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                          }`}
                        >
                          {emp.status === 'ativo' ? 'Ativo' : 'Desativado'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {!emp.isOwner && (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openPermissions(emp)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-[11px] font-medium hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                            >
                              <Shield className="w-3 h-3" />
                              Permissões
                            </button>
                            <button
                              onClick={() => toggleEmployeeStatus(emp.id)}
                              title={emp.status === 'ativo' ? 'Desativar' : 'Reativar'}
                              className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'historico' && (
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 dark:bg-neutral-900/70 text-neutral-500 border-b border-neutral-200 dark:border-neutral-800">
                <tr>
                  <th className="px-4 py-3 font-medium">Usuário</th>
                  <th className="px-4 py-3 font-medium">Ação</th>
                  <th className="px-4 py-3 font-medium">Registro afetado</th>
                  <th className="px-4 py-3 font-medium">Módulo</th>
                  <th className="px-4 py-3 font-medium">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {activeCompany.activityLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 font-medium">{log.user}</td>
                    <td className="px-4 py-3">{log.action}</td>
                    <td className="px-4 py-3 text-neutral-600 dark:text-neutral-300">
                      {log.target}
                    </td>
                    <td className="px-4 py-3 text-neutral-500">{log.module}</td>
                    <td className="px-4 py-3 text-neutral-500 tabular-nums">
                      {formatDateTime(log.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite Employee Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Convidar funcionário"
        subtitle="Novos funcionários iniciam sem permissões até que você libere cada módulo."
        maxWidth="md"
      >
        <form onSubmit={handleInvite} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1">Nome</label>
            <input
              type="text"
              required
              value={inviteForm.name}
              onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">E-mail de acesso</label>
            <input
              type="email"
              required
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
              placeholder="nome@empresa.com.br"
              className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Função / Cargo</label>
            <input
              type="text"
              required
              value={inviteForm.role}
              onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="h-10 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
            >
              Enviar convite
            </button>
          </div>
        </form>
      </Modal>

      {/* Granular Permissions Modal */}
      <Modal
        open={!!permEmployee}
        onClose={() => setPermEmployee(null)}
        title={`Permissões — ${permEmployee?.name ?? ''}`}
        subtitle="Defina exatamente o que este funcionário pode fazer em cada módulo"
        maxWidth="2xl"
      >
        {permEmployee && (
          <div className="space-y-4">
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50 dark:bg-neutral-900 text-neutral-500">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Módulo</th>
                    {ACTIONS.map((a) => (
                      <th key={a.id} className="px-3 py-2.5 font-medium text-center">
                        {a.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                  {ALL_MODULES.map((mod) => {
                    const modPerms = draftPerms[mod.id] ?? {
                      visualizar: false,
                      cadastrar: false,
                      editar: false,
                      excluir: false,
                    };
                    return (
                      <tr key={mod.id}>
                        <td className="px-4 py-2.5 font-medium">{mod.label}</td>
                        {ACTIONS.map((act) => (
                          <td key={act.id} className="px-3 py-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={Boolean(modPerms[act.id])}
                              onChange={() => togglePerm(mod.id, act.id)}
                              className="w-4 h-4 accent-neutral-950 dark:accent-white cursor-pointer"
                            />
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPermEmployee(null)}
                className="h-10 px-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-xs font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSavePermissions}
                className="h-10 px-5 rounded-xl bg-neutral-950 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
              >
                Salvar permissões
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
