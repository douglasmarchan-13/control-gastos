import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { AppLayout } from './components/AppLayout';
import { useAuth } from './context/AuthContext';
import { AnalysisPage } from './pages/AnalysisPage';
import { AuthPage } from './pages/AuthPage';
import { BudgetPage } from './pages/BudgetPage';
import { CompaniesPage } from './pages/CompaniesPage';
import { CompanyPage } from './pages/CompanyPage';
import { HomePage } from './pages/HomePage';
import { MovementsPage } from './pages/MovementsPage';
import { SettingsPage } from './pages/SettingsPage';

/** Pantallas con ingresos o reportes: el registrador va directo a sus gastos. */
function ManagerOnly({ children }: { children: ReactNode }) {
  return useAuth().user?.role === 'manager' ? children : <Navigate to="/movimientos" replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route element={<AppLayout />}>
        <Route index element={<ManagerOnly><HomePage /></ManagerOnly>} />
        <Route path="movimientos" element={<MovementsPage />} />
        <Route path="analisis" element={<ManagerOnly><AnalysisPage /></ManagerOnly>} />
        <Route path="analisis/plan" element={<ManagerOnly><BudgetPage /></ManagerOnly>} />
        <Route path="ajustes" element={<SettingsPage />} />
      </Route>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<CompaniesPage />} />
        <Route path="empresas/:id" element={<CompanyPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
