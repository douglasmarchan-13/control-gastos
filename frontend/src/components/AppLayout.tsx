import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PeriodProvider } from '../context/PeriodContext';
import { TransactionSheetProvider } from '../context/TransactionSheetContext';
import { BottomNav } from './BottomNav';
import { Loader } from './States';

export function AppLayout() {
  const { user, loading } = useAuth();
  if (loading) return <Loader label="Abriendo tu cuenta…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'super_admin') return <Navigate to="/admin" replace />;

  return (
    <PeriodProvider>
      <TransactionSheetProvider>
        <div className="app">
          <main className="app__main">
            <Outlet />
          </main>
          <BottomNav />
        </div>
      </TransactionSheetProvider>
    </PeriodProvider>
  );
}
