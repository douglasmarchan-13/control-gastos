import { useState, type FormEvent } from 'react';
import { Sheet } from './Sheet';
import { useToast } from '../context/ToastContext';
import { useSaveCompany } from '../hooks/admin';
import { CURRENCIES } from '../lib/currencies';
import type { Company } from '../types';

export function CompanySheet({ company, onClose }: { company?: Company; onClose: () => void }) {
  const toast = useToast();
  const save = useSaveCompany();
  const [name, setName] = useState(company?.name ?? '');
  const [currency, setCurrency] = useState(company?.currency ?? 'USD');
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  async function submit(active?: boolean) {
    setError(null);
    if (name.trim().length < 2) return setError('Escribe el nombre de la empresa');
    try {
      await save.mutateAsync({
        id: company?.id,
        data: { name: name.trim(), currency, ...(active !== undefined && { active }) },
      });
      toast(
        active === undefined
          ? company ? 'Cambios guardados' : 'Empresa creada'
          : active ? 'Empresa reactivada' : 'Empresa suspendida',
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
      setConfirm(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submit();
  }

  return (
    <Sheet
      title={company ? 'Editar empresa' : 'Nueva empresa'}
      onClose={onClose}
      footer={
        <div className="sheet__actions">
          {company && (
            <button
              type="button"
              className={`btn ${confirm ? 'btn--danger' : 'btn--ghost'}`}
              disabled={save.isPending}
              onClick={() => (company.active && !confirm ? setConfirm(true) : void submit(!company.active))}
            >
              {confirm ? '¿Seguro?' : company.active ? 'Suspender' : 'Reactivar'}
            </button>
          )}
          <button type="submit" form="company-form" className="btn btn--primary btn--block" disabled={save.isPending}>
            Guardar
          </button>
        </div>
      }
    >
      <form id="company-form" className="form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span className="field__label">Nombre de la empresa</span>
          <input className="input" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </label>
        <label className="field">
          <span className="field__label">Moneda</span>
          <select className="input" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {!CURRENCIES.some(([code]) => code === currency) && <option value={currency}>{currency}</option>}
            {CURRENCIES.map(([code, label]) => (
              <option key={code} value={code}>
                {code} — {label}
              </option>
            ))}
          </select>
        </label>
        {confirm && (
          <p className="muted">Nadie de esta empresa podrá entrar hasta que la reactives. Sus datos se conservan.</p>
        )}
        {error && (
          <p className="form__error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Sheet>
  );
}
