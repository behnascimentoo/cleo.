import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ActivityLog,
  CompanyData,
  Customer,
  Employee,
  Expense,
  FinancialRecord,
  ModuleId,
  Product,
  RolePermissions,
  Sale,
  StockMovement,
  Supplier,
} from '../types';
import { createEmptyPermissions, getInitialCompanies } from '../data/demoData';

export type ThemeMode = 'light' | 'dark';

interface ErpContextValue {
  isAuthenticated: boolean;
  login: (email: string) => void;
  logout: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;
  companies: CompanyData[];
  activeCompanyId: string;
  activeCompany: CompanyData;
  setActiveCompanyId: (id: string) => void;
  currentUser: { name: string; email: string; role: string };
  updateCurrentUser: (patch: Partial<{ name: string; email: string }>) => void;
  updateCompanyInfo: (patch: Partial<CompanyData>) => void;
  // Sales
  createSale: (sale: Omit<Sale, 'id' | 'number' | 'date'>) => Sale;
  // Products
  saveProduct: (product: Omit<Product, 'id' | 'hasHistory'> & { id?: string }) => void;
  toggleProductStatus: (id: string) => void;
  deleteProduct: (id: string) => { ok: boolean; message?: string };
  // Stock
  addStockMovement: (mov: Omit<StockMovement, 'id' | 'date' | 'user'>) => void;
  // Customers
  saveCustomer: (customer: Omit<Customer, 'id' | 'createdAt'> & { id?: string }) => void;
  toggleCustomerStatus: (id: string) => void;
  // Suppliers
  saveSupplier: (supplier: Omit<Supplier, 'id' | 'createdAt'> & { id?: string }) => void;
  toggleSupplierStatus: (id: string) => void;
  // Expenses
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  toggleExpenseStatus: (id: string) => void;
  // Financial
  addFinancialRecord: (rec: Omit<FinancialRecord, 'id'>) => void;
  markFinancialPaid: (id: string) => void;
  // Team
  inviteEmployee: (data: { name: string; email: string; role: string }) => void;
  updateEmployeePermissions: (employeeId: string, permissions: RolePermissions) => void;
  toggleEmployeeStatus: (employeeId: string) => void;
  // Notifications
  markAllNotificationsRead: () => void;
  // Demo reset
  resetDemoData: () => void;
  // Toast
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

export const ErpProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [activeModule, setActiveModule] = useState<ModuleId>('visao-geral');
  const [companies, setCompanies] = useState<CompanyData[]>(() => getInitialCompanies());
  const [activeCompanyId, setActiveCompanyId] = useState<string>('emp-1');
  const [currentUser, setCurrentUser] = useState({
    name: 'Clara Mendes',
    email: 'clara@acaidapraia.com.br',
    role: 'Proprietária',
  });
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(
    null
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark' && isAuthenticated) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme, isAuthenticated]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const activeCompany = companies.find((c) => c.id === activeCompanyId) ?? companies[0];

  const updateActiveCompany = (updater: (company: CompanyData) => CompanyData) => {
    setCompanies((prev) => prev.map((c) => (c.id === activeCompany.id ? updater(c) : c)));
  };

  const appendLog = (company: CompanyData, action: string, target: string, module: string): ActivityLog[] => [
    {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      user: currentUser.name,
      action,
      target,
      module,
      date: new Date().toISOString(),
    },
    ...company.activityLogs,
  ];

  const login = (email: string) => {
    if (email.trim()) {
      setCurrentUser((prev) => ({ ...prev, email: email.trim() }));
    }
    setIsAuthenticated(true);
    setActiveModule('visao-geral');
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setTheme = (t: ThemeMode) => setThemeState(t);

  const updateCurrentUser = (patch: Partial<{ name: string; email: string }>) => {
    setCurrentUser((prev) => ({ ...prev, ...patch }));
    showToast('Dados da conta atualizados.');
  };

  const updateCompanyInfo = (patch: Partial<CompanyData>) => {
    updateActiveCompany((c) => ({
      ...c,
      ...patch,
      activityLogs: appendLog(c, 'Atualizou dados da empresa', c.name, 'Configurações'),
    }));
    showToast('Informações da empresa atualizadas.');
  };

  const createSale = (saleInput: Omit<Sale, 'id' | 'number' | 'date'>): Sale => {
    const nextNum = 1000 + activeCompany.sales.length + 1;
    const newSale: Sale = {
      ...saleInput,
      id: `v-${Date.now()}`,
      number: `#${nextNum}`,
      date: new Date().toISOString(),
    };

    updateActiveCompany((c) => {
      // Deduct stock and mark products as having history
      const updatedProducts = c.products.map((prod) => {
        const soldItem = newSale.items.find((i) => i.productId === prod.id);
        if (!soldItem) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - soldItem.quantity),
          hasHistory: true,
        };
      });

      // Record stock movements
      const newMovements: StockMovement[] = newSale.items.map((item, idx) => ({
        id: `mov-${Date.now()}-${idx}`,
        date: newSale.date,
        productId: item.productId,
        productName: item.productName,
        type: 'Saída',
        quantity: item.quantity,
        reason: `Venda ${newSale.number}`,
        user: newSale.employeeName,
      }));

      // Record financial entry
      const newFin: FinancialRecord = {
        id: `fin-${Date.now()}`,
        date: newSale.date,
        description: `Venda ${newSale.number} — ${newSale.customerName}`,
        category: 'Vendas',
        type: 'Entrada',
        amount: newSale.total,
        status: newSale.paymentMethod === 'Cartão de Crédito' ? 'A Receber' : 'Recebido',
      };

      return {
        ...c,
        products: updatedProducts,
        sales: [newSale, ...c.sales],
        stockMovements: [...newMovements, ...c.stockMovements],
        financialRecords: [newFin, ...c.financialRecords],
        activityLogs: appendLog(
          c,
          'Registrou venda',
          `Venda ${newSale.number} (R$ ${newSale.total.toFixed(2)})`,
          'Vendas'
        ),
      };
    });

    showToast(`Venda ${newSale.number} finalizada e estoque atualizado.`);
    return newSale;
  };

  const saveProduct = (prodInput: Omit<Product, 'id' | 'hasHistory'> & { id?: string }) => {
    updateActiveCompany((c) => {
      if (prodInput.id) {
        const updated = c.products.map((p) =>
          p.id === prodInput.id ? { ...p, ...prodInput } : p
        );
        return {
          ...c,
          products: updated,
          activityLogs: appendLog(c, 'Editou produto', prodInput.name, 'Produtos'),
        };
      }
      const newProd: Product = {
        ...prodInput,
        id: `p-${Date.now()}`,
        hasHistory: false,
      };
      return {
        ...c,
        products: [newProd, ...c.products],
        activityLogs: appendLog(c, 'Cadastrou produto', newProd.name, 'Produtos'),
      };
    });
    showToast(prodInput.id ? 'Produto atualizado com sucesso.' : 'Produto cadastrado com sucesso.');
  };

  const toggleProductStatus = (id: string) => {
    updateActiveCompany((c) => {
      const target = c.products.find((p) => p.id === id);
      const nextStatus = target?.status === 'ativo' ? 'inativo' : 'ativo';
      return {
        ...c,
        products: c.products.map((p) => (p.id === id ? { ...p, status: nextStatus } : p)),
        activityLogs: appendLog(
          c,
          nextStatus === 'inativo' ? 'Inativou produto' : 'Reativou produto',
          target?.name ?? id,
          'Produtos'
        ),
      };
    });
    showToast('Status do produto alterado.');
  };

  const deleteProduct = (id: string): { ok: boolean; message?: string } => {
    const prod = activeCompany.products.find((p) => p.id === id);
    if (!prod) return { ok: false, message: 'Produto não encontrado.' };
    if (prod.hasHistory) {
      return {
        ok: false,
        message:
          'Este produto possui histórico de operações e não pode ser excluído. Inative o produto para preservar os registros anteriores.',
      };
    }
    updateActiveCompany((c) => ({
      ...c,
      products: c.products.filter((p) => p.id !== id),
      activityLogs: appendLog(c, 'Excluiu produto', prod.name, 'Produtos'),
    }));
    showToast('Produto excluído.');
    return { ok: true };
  };

  const addStockMovement = (mov: Omit<StockMovement, 'id' | 'date' | 'user'>) => {
    updateActiveCompany((c) => {
      const updatedProducts = c.products.map((p) => {
        if (p.id !== mov.productId) return p;
        let nextStock = p.stock;
        if (mov.type === 'Entrada') nextStock += Math.abs(mov.quantity);
        else if (mov.type === 'Saída') nextStock = Math.max(0, nextStock - Math.abs(mov.quantity));
        else nextStock = Math.max(0, nextStock + mov.quantity);
        return { ...p, stock: nextStock, hasHistory: true };
      });
      const newMov: StockMovement = {
        ...mov,
        id: `mov-${Date.now()}`,
        date: new Date().toISOString(),
        user: currentUser.name,
      };
      return {
        ...c,
        products: updatedProducts,
        stockMovements: [newMov, ...c.stockMovements],
        activityLogs: appendLog(
          c,
          `Movimentou estoque (${mov.type})`,
          `${mov.productName} (${mov.quantity > 0 ? `+${mov.quantity}` : mov.quantity})`,
          'Estoque'
        ),
      };
    });
    showToast('Movimentação de estoque registrada.');
  };

  const saveCustomer = (cust: Omit<Customer, 'id' | 'createdAt'> & { id?: string }) => {
    updateActiveCompany((c) => {
      if (cust.id) {
        return {
          ...c,
          customers: c.customers.map((item) => (item.id === cust.id ? { ...item, ...cust } : item)),
          activityLogs: appendLog(c, 'Editou cliente', cust.name, 'Clientes'),
        };
      }
      const newCust: Customer = {
        ...cust,
        id: `c-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      return {
        ...c,
        customers: [newCust, ...c.customers],
        activityLogs: appendLog(c, 'Cadastrou cliente', newCust.name, 'Clientes'),
      };
    });
    showToast(cust.id ? 'Cliente atualizado.' : 'Cliente cadastrado.');
  };

  const toggleCustomerStatus = (id: string) => {
    updateActiveCompany((c) => {
      const target = c.customers.find((x) => x.id === id);
      const next = target?.status === 'ativo' ? 'inativo' : 'ativo';
      return {
        ...c,
        customers: c.customers.map((x) => (x.id === id ? { ...x, status: next } : x)),
        activityLogs: appendLog(
          c,
          next === 'inativo' ? 'Inativou cliente' : 'Reativou cliente',
          target?.name ?? id,
          'Clientes'
        ),
      };
    });
    showToast('Status do cliente atualizado.');
  };

  const saveSupplier = (sup: Omit<Supplier, 'id' | 'createdAt'> & { id?: string }) => {
    updateActiveCompany((c) => {
      if (sup.id) {
        return {
          ...c,
          suppliers: c.suppliers.map((item) => (item.id === sup.id ? { ...item, ...sup } : item)),
          activityLogs: appendLog(c, 'Editou fornecedor', sup.name, 'Fornecedores'),
        };
      }
      const newSup: Supplier = {
        ...sup,
        id: `f-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      return {
        ...c,
        suppliers: [newSup, ...c.suppliers],
        activityLogs: appendLog(c, 'Cadastrou fornecedor', newSup.name, 'Fornecedores'),
      };
    });
    showToast(sup.id ? 'Fornecedor atualizado.' : 'Fornecedor cadastrado.');
  };

  const toggleSupplierStatus = (id: string) => {
    updateActiveCompany((c) => {
      const target = c.suppliers.find((x) => x.id === id);
      const next = target?.status === 'ativo' ? 'inativo' : 'ativo';
      return {
        ...c,
        suppliers: c.suppliers.map((x) => (x.id === id ? { ...x, status: next } : x)),
        activityLogs: appendLog(
          c,
          next === 'inativo' ? 'Inativou fornecedor' : 'Reativou fornecedor',
          target?.name ?? id,
          'Fornecedores'
        ),
      };
    });
    showToast('Status do fornecedor atualizado.');
  };

  const addExpense = (exp: Omit<Expense, 'id'>) => {
    updateActiveCompany((c) => {
      const newExp: Expense = { ...exp, id: `exp-${Date.now()}` };
      const newFin: FinancialRecord = {
        id: `fin-${Date.now()}`,
        date: exp.date,
        description: exp.description,
        category: exp.category,
        type: 'Saída',
        amount: exp.amount,
        status: exp.status === 'Pago' ? 'Pago' : 'A Pagar',
      };
      return {
        ...c,
        expenses: [newExp, ...c.expenses],
        financialRecords: [newFin, ...c.financialRecords],
        activityLogs: appendLog(c, 'Registrou despesa', exp.description, 'Despesas'),
      };
    });
    showToast('Despesa registrada.');
  };

  const toggleExpenseStatus = (id: string) => {
    updateActiveCompany((c) => {
      const target = c.expenses.find((e) => e.id === id);
      const next = target?.status === 'Pago' ? 'Pendente' : 'Pago';
      return {
        ...c,
        expenses: c.expenses.map((e) => (e.id === id ? { ...e, status: next } : e)),
        activityLogs: appendLog(
          c,
          `Marcou despesa como ${next.toLowerCase()}`,
          target?.description ?? id,
          'Despesas'
        ),
      };
    });
    showToast('Status da despesa atualizado.');
  };

  const addFinancialRecord = (rec: Omit<FinancialRecord, 'id'>) => {
    updateActiveCompany((c) => ({
      ...c,
      financialRecords: [{ ...rec, id: `fin-${Date.now()}` }, ...c.financialRecords],
      activityLogs: appendLog(c, `Registrou ${rec.type.toLowerCase()}`, rec.description, 'Financeiro'),
    }));
    showToast('Lançamento financeiro adicionado.');
  };

  const markFinancialPaid = (id: string) => {
    updateActiveCompany((c) => ({
      ...c,
      financialRecords: c.financialRecords.map((r) => {
        if (r.id !== id) return r;
        return { ...r, status: r.type === 'Entrada' ? 'Recebido' : 'Pago' };
      }),
    }));
    showToast('Lançamento baixado.');
  };

  const inviteEmployee = (data: { name: string; email: string; role: string }) => {
    updateActiveCompany((c) => {
      const newEmp: Employee = {
        id: `e-${Date.now()}`,
        name: data.name,
        email: data.email,
        role: data.role,
        status: 'ativo',
        leadsGenerated: 0,
        permissions: createEmptyPermissions(), // Zero automatic permissions!
        joinedAt: new Date().toISOString(),
      };
      return {
        ...c,
        employees: [...c.employees, newEmp],
        activityLogs: appendLog(c, 'Convidou funcionário', `${data.name} (${data.email})`, 'Equipe'),
      };
    });
    showToast('Convite enviado. Configure as permissões do funcionário.');
  };

  const updateEmployeePermissions = (employeeId: string, permissions: RolePermissions) => {
    updateActiveCompany((c) => {
      const target = c.employees.find((e) => e.id === employeeId);
      return {
        ...c,
        employees: c.employees.map((e) => (e.id === employeeId ? { ...e, permissions } : e)),
        activityLogs: appendLog(
          c,
          'Alterou permissões',
          target?.name ?? employeeId,
          'Equipe'
        ),
      };
    });
    showToast('Permissões atualizadas.');
  };

  const toggleEmployeeStatus = (employeeId: string) => {
    updateActiveCompany((c) => {
      const target = c.employees.find((e) => e.id === employeeId);
      if (target?.isOwner) return c;
      const next = target?.status === 'ativo' ? 'inativo' : 'ativo';
      return {
        ...c,
        employees: c.employees.map((e) => (e.id === employeeId ? { ...e, status: next } : e)),
        activityLogs: appendLog(
          c,
          next === 'inativo' ? 'Desativou funcionário' : 'Reativou funcionário',
          target?.name ?? employeeId,
          'Equipe'
        ),
      };
    });
    showToast('Status do funcionário atualizado.');
  };

  const markAllNotificationsRead = () => {
    updateActiveCompany((c) => ({
      ...c,
      notifications: c.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const resetDemoData = () => {
    setCompanies(getInitialCompanies());
    setActiveCompanyId('emp-1');
    showToast('Dados de demonstração restaurados.');
  };

  return (
    <ErpContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        theme,
        toggleTheme,
        setTheme,
        activeModule,
        setActiveModule,
        companies,
        activeCompanyId,
        activeCompany,
        setActiveCompanyId,
        currentUser,
        updateCurrentUser,
        updateCompanyInfo,
        createSale,
        saveProduct,
        toggleProductStatus,
        deleteProduct,
        addStockMovement,
        saveCustomer,
        toggleCustomerStatus,
        saveSupplier,
        toggleSupplierStatus,
        addExpense,
        toggleExpenseStatus,
        addFinancialRecord,
        markFinancialPaid,
        inviteEmployee,
        updateEmployeePermissions,
        toggleEmployeeStatus,
        markAllNotificationsRead,
        resetDemoData,
        toast,
        showToast,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
};

export function useErp(): ErpContextValue {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}
