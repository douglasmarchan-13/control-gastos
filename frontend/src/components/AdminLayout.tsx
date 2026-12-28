import { LogOut } from 'lucide-react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from './States';

/** Panel del super administrador: empresas y usuarios, sin acceso a los movimientos. */
export function AdminLayout() {
  const { user, loading, logout } = useAuth();
  if (loading) return <Loader label="Abriendo tu cuenta…" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'super_admin') return <Navigate to="/" replace />;

  return (
    <div className="app">
      <main className="app__main">
        <Outlet />
        <button className="btn btn--ghost btn--block btn--logout" onClick={logout}>
          <LogOut size={18} /> Cerrar sesión
        </button>
      </main>
    </div>
  );
}
