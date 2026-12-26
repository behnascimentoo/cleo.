export type ModuleId =
  | 'visao-geral'
  | 'vendas'
  | 'produtos'
  | 'estoque'
  | 'clientes'
  | 'fornecedores'
  | 'financeiro'
  | 'despesas'
  | 'relatorios'
  | 'equipe'
  | 'configuracoes';

export type PermissionAction = 'visualizar' | 'cadastrar' | 'editar' | 'excluir';

export type ModulePermissions = Record<PermissionAction, boolean>;

export type RolePermissions = Partial<Record<ModuleId, ModulePermissions>>;

export interface Product {
  id: string;
  name: string;
  code: string;
  category: string;
  costPrice: number;
  salePrice: number;
  stock: number;
  minStock: number;
  status: 'ativo' | 'inativo';
  hasHistory: boolean;
  unit: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export type PaymentMethod = 'Pix' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Dinheiro' | 'Vale Alimentação';

export interface Sale {
  id: string;
  number: string;
  date: string; // ISO string
  customerId: string;
  customerName: string;
  employeeId: string;
  employeeName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: 'Concluída' | 'Pendente' | 'Cancelada';
}

export interface StockMovement {
  id: string;
  date: string;
  productId: string;
  productName: string;
  type: 'Entrada' | 'Saída' | 'Ajuste';
  quantity: number;
  reason: string;
  user: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  status: 'ativo' | 'inativo';
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email: string;
  category: string;
  notes: string;
  status: 'ativo' | 'inativo';
  createdAt: string;
}

export type ExpenseType = 'Investimento Inicial' | 'Custo de Mercadoria' | 'Despesa Operacional';

export interface Expense {
  id: string;
  description: string;
  category: string;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod | 'Boleto' | 'Transferência';
  type: ExpenseType;
  status: 'Pago' | 'Pendente' | 'Vencido';
}

export interface FinancialRecord {
  id: string;
  date: string;
  description: string;
  category: string;
  type: 'Entrada' | 'Saída';
  amount: number;
  status: 'Recebido' | 'Pago' | 'A Receber' | 'A Pagar';
  dueDate?: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  isOwner?: boolean;
  status: 'ativo' | 'inativo';
  leadsGenerated: number;
  permissions: RolePermissions;
  joinedAt: string;
}

export interface ActivityLog {
  id: string;
  user: string;
  action: string;
  target: string;
  module: string;
  date: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  read: boolean;
  type: 'alert' | 'info' | 'success';
}

export interface CompanyData {
  id: string;
  name: string;
  tradeName: string;
  cnpj: string;
  segment: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  initialBalance: number;
  products: Product[];
  sales: Sale[];
  stockMovements: StockMovement[];
  customers: Customer[];
  suppliers: Supplier[];
  expenses: Expense[];
  financialRecords: FinancialRecord[];
  employees: Employee[];
  activityLogs: ActivityLog[];
  notifications: NotificationItem[];
}
