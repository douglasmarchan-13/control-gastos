import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Plus } from 'lucide-react';
import { CompanySheet } from '../components/CompanySheet';
import { EmptyState, ErrorState, Loader } from '../components/States';
import { useCompanies } from '../hooks/admin';

export function CompaniesPage() {
  const companies = useCompanies();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <header className="page-header">
        <div>
          <p className="muted">Super administrador</p>
          <h1>Empresas</h1>
        </div>
        <button className="btn btn--primary btn--sm" onClick={() => setCreating(true)}>
          <Plus size={16} /> Nueva empresa
        </button>
      </header>

      {companies.isLoading && <Loader />}
      {companies.error && <ErrorState error={companies.error} onRetry={() => companies.refetch()} />}
      {companies.data?.length === 0 && <EmptyState icon="🏢" title="Aún no hay empresas" />}
      {companies.data && companies.data.length > 0 && (
        <ul className="card settings-list">
          {companies.data.map((c) => (
            <li key={c.id}>
              <Link to={`/admin/empresas/${c.id}`} className="settings-list__item settings-list__item--link">
                <span className="tx__icon" aria-hidden>
                  🏢
                </span>
                <span className="settings-list__text">
                  <span>
                    {c.name}
                    {!c.active && <span className="tag">Suspendida</span>}
                  </span>
                  <small>
                    {c.userCount} {c.userCount === 1 ? 'usuario' : 'usuarios'} · {c.currency}
                  </small>
                </span>
                <ChevronRight size={18} className="muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {creating && <CompanySheet onClose={() => setCreating(false)} />}
    </>
  );
}
