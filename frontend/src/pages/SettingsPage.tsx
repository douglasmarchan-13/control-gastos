import { useState } from 'react';
import { ChevronRight, LogOut, Plus } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { CategorySheet } from '../components/CategorySheet';
import { Loader } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCategories } from '../hooks/queries';
import type { Category } from '../types';

const CURRENCIES = [
  ['USD', 'Dólar estadounidense'],
  ['EUR', 'Euro'],
  ['MXN', 'Peso mexicano'],
  ['COP', 'Peso colombiano'],
  ['ARS', 'Peso argentino'],
  ['CLP', 'Peso chileno'],
  ['PEN', 'Sol peruano'],
  ['VES', 'Bolívar venezolano'],
  ['DOP', 'Peso dominicano'],
  ['GTQ', 'Quetzal'],
  ['CRC', 'Colón costarricense'],
  ['PAB', 'Balboa'],
];

export function SettingsPage() {
  const { user, setUser, logout } = useAuth();
  const toast = useToast();
  const categories = useCategories();
  const [editing, setEditing] = useState<Category | 'new' | null>(null);

  async function changeCurrency(currency: string) {
    try {
      setUser(await authApi.updateProfile({ currency }));
      toast('Moneda actualizada');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'No se pudo actualizar', 'error');
    }
  }

  return (
    <>
      <header className="page-header">
        <h1>Ajustes</h1>
      </header>

      <section className="card">
        <div className="profile">
          <span className="profile__avatar" aria-hidden>
            {user?.name.charAt(0).toUpperCase()}
          </span>
          <div>
            <strong>{user?.name}</strong>
            <p className="muted">{user?.email}</p>
          </div>
        </div>
        <label className="field">
          <span className="field__label">Moneda</span>
          <select className="input" value={user?.currency} onChange={(e) => changeCurrency(e.target.value)}>
            {CURRENCIES.map(([code, label]) => (
              <option key={code} value={code}>
                {code} — {label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="section">
        <div className="section__header">
          <h2>Categorías</h2>
          <button className="btn btn--ghost btn--sm" onClick={() => setEditing('new')}>
            <Plus size={16} /> Nueva
          </button>
        </div>
        {categories.isLoading ? (
          <Loader />
        ) : (
          <ul className="card settings-list">
            {categories.data?.map((c) => (
              <li key={c.id}>
                <button className="settings-list__item" onClick={() => setEditing(c)}>
                  <span className="tx__icon" style={{ background: `${c.color}22` }} aria-hidden>
                    {c.icon}
                  </span>
                  <span className="settings-list__text">
                    {c.name}
                    <small>{c.kind === 'essential' ? 'Esencial' : 'No esencial'}</small>
                  </span>
                  <ChevronRight size={18} className="muted" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button className="btn btn--ghost btn--block btn--logout" onClick={logout}>
        <LogOut size={18} /> Cerrar sesión
      </button>

      {editing && <CategorySheet category={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </>
  );
}
