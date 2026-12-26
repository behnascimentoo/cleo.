import React from 'react';
import { ErpProvider, useErp } from './context/ErpContext';
import { LoginScreen } from './components/LoginScreen';
import { AppShell } from './components/AppShell';
import { DashboardView } from './modules/DashboardView';
import { SalesView } from './modules/SalesView';
import { ProductsView } from './modules/ProductsView';
import { StockView } from './modules/StockView';
import { CustomersView } from './modules/CustomersView';
import { SuppliersView } from './modules/SuppliersView';
import { FinanceView } from './modules/FinanceView';
import { ExpensesView } from './modules/ExpensesView';
import { ReportsView } from './modules/ReportsView';
import { TeamView } from './modules/TeamView';
import { SettingsView } from './modules/SettingsView';

const MainRouter: React.FC = () => {
  const { isAuthenticated, activeModule } = useErp();

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'visao-geral':
        return <DashboardView />;
      case 'vendas':
        return <SalesView />;
      case 'produtos':
        return <ProductsView />;
      case 'estoque':
        return <StockView />;
      case 'clientes':
        return <CustomersView />;
      case 'fornecedores':
        return <SuppliersView />;
      case 'financeiro':
        return <FinanceView />;
      case 'despesas':
        return <ExpensesView />;
      case 'relatorios':
        return <ReportsView />;
      case 'equipe':
        return <TeamView />;
      case 'configuracoes':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return <AppShell>{renderModule()}</AppShell>;
};

export function App() {
  return (
    <ErpProvider>
      <MainRouter />
    </ErpProvider>
  );
}

export default App;
