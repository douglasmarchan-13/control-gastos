import { NavLink } from 'react-router-dom';

const link = ({ isActive }: { isActive: boolean }) => `segmented__item${isActive ? ' segmented__item--active' : ''}`;

/** Cambia entre el análisis y el plan de gastos (comparten el botón Análisis de la barra). */
export function AnalysisTabs() {
  return (
    <nav className="segmented" aria-label="Secciones del análisis">
      <NavLink to="/analisis" end className={link}>
        Resumen
      </NavLink>
      <NavLink to="/analisis/plan" className={link}>
        Plan de gastos
      </NavLink>
    </nav>
  );
}
