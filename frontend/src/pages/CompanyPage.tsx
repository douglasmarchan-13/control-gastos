import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pencil, Plus } from 'lucide-react';
import { CompanySheet } from '../components/CompanySheet';
import { EmptyState, ErrorState, Loader } from '../components/States';
import { UserSheet } from '../components/UserSheet';
import { useCompanies, useCompanyUsers } from '../hooks/admin';
import { ROLE_LABELS, type CompanyUser } from '../types';

export function CompanyPage() {
  const { id = '' } = useParams();
  const companies = useCompanies();
  const users = useCompanyUsers(id);
  const [editingCompany, setEditingCompany] = useState(false);
  const [editingUser, setEditingUser] = useState<CompanyUser | 'new' | null>(null);

  const company = companies.data?.find((c) => c.id === id);
  const error = companies.error ?? users.error;

  return (
    <>
      <Link to="/admin" className="link back-link">
        <ChevronLeft size={18} /> Empresas
      </Link>

      {(companies.isLoading || users.isLoading) && <Loader />}
      {error && (
        <ErrorState
          error={error}
          onRetry={() => {
            void companies.refetch();
            void users.refetch();
          }}
        />
      )}

      {company && users.data && (
        <>
          <header className="page-header">
            <div>
              <h1>{company.name}</h1>
              <p className="muted">
                {company.currency}
                {!company.active && <span className="tag">Suspendida</span>}
              </p>
            </div>
            <button className="btn btn--ghost btn--sm" onClick={() => setEditingCompany(true)}>
              <Pencil size={16} /> Editar empresa
            </button>
          </header>

          <section className="section">
            <div className="section__header">
              <h2>Usuarios</h2>
              <button className="btn btn--primary btn--sm" onClick={() => setEditingUser('new')}>
                <Plus size={16} /> Nuevo usuario
              </button>
            </div>
            {users.data.length === 0 ? (
              <EmptyState icon="👥" title="Esta empresa aún no tiene usuarios">
                <p className="muted">Crea primero al gerente.</p>
              </EmptyState>
            ) : (
              <ul className="card settings-list">
                {users.data.map((u) => (
                  <li key={u.id}>
                    <button className="settings-list__item" onClick={() => setEditingUser(u)}>
                      <span className="settings-list__text">
                        <span>
                          {u.name}
                          <span className="tag">{ROLE_LABELS[u.role]}</span>
                          {!u.active && <span className="tag">Desactivado</span>}
                        </span>
                        <small>{u.email}</small>
                      </span>
                      <ChevronRight size={18} className="muted" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {editingCompany && <CompanySheet company={company} onClose={() => setEditingCompany(false)} />}
          {editingUser && (
            <UserSheet
              companyId={id}
              user={editingUser === 'new' ? undefined : editingUser}
              onClose={() => setEditingUser(null)}
            />
          )}
        </>
      )}
    </>
  );
}
