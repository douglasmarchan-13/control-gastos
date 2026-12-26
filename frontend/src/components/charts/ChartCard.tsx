import { useState, type ReactNode } from 'react';
import { ChartColumn, Table } from 'lucide-react';

interface Props {
  title: string;
  subtitle?: string;
  /** Si se pasa, se muestra un botón para alternar a una vista de tabla accesible. */
  table?: ReactNode;
  children: ReactNode;
}

export function ChartCard({ title, subtitle, table, children }: Props) {
  const [showTable, setShowTable] = useState(false);
  return (
    <section className="card">
      <header className="card__header">
        <div>
          <h3 className="card__title">{title}</h3>
          {subtitle && <p className="card__subtitle">{subtitle}</p>}
        </div>
        {table && (
          <button
            className="icon-btn icon-btn--sm"
            onClick={() => setShowTable((v) => !v)}
            aria-label={showTable ? 'Ver gráfico' : 'Ver como tabla'}
            title={showTable ? 'Ver gráfico' : 'Ver como tabla'}
          >
            {showTable ? <ChartColumn size={18} /> : <Table size={18} />}
          </button>
        )}
      </header>
      {showTable ? <div className="table-wrap">{table}</div> : children}
    </section>
  );
}
