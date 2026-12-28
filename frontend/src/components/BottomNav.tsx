import { NavLink } from 'react-router-dom';
import { ChartPie, House, List, Plus, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTransactionSheet } from '../context/TransactionSheetContext';

const link = ({ isActive }: { isActive: boolean }) => `nav__item${isActive ? ' nav__item--active' : ''}`;

export function BottomNav() {
  const openSheet = useTransactionSheet();
  const isManager = useAuth().user?.role === 'manager';
  return (
    <nav className={`nav${isManager ? '' : ' nav--compact'}`} aria-label="Navegación principal">
      {isManager && (
        <NavLink to="/" end className={link}>
          <House size={22} />
          <span>Inicio</span>
        </NavLink>
      )}
      <NavLink to="/movimientos" className={link}>
        <List size={22} />
        <span>{isManager ? 'Movimientos' : 'Mis gastos'}</span>
      </NavLink>
      <button className="nav__fab" onClick={() => openSheet({ type: 'expense' })} aria-label="Agregar gasto">
        <Plus size={28} strokeWidth={2.5} />
      </button>
      {isManager && (
        <NavLink to="/analisis" className={link}>
          <ChartPie size={22} />
          <span>Análisis</span>
        </NavLink>
      )}
      <NavLink to="/ajustes" className={link}>
        <Settings size={22} />
        <span>Ajustes</span>
      </NavLink>
    </nav>
  );
}
