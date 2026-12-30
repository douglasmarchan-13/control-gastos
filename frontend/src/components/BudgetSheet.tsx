import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Sheet } from './Sheet';
import { useToast } from '../context/ToastContext';
import { useDeleteBudget, useSaveBudget } from '../hooks/queries';
import { useMoney } from '../hooks/useMoney';
import { parseAmount } from '../lib/format';
import type { BudgetPlanItem, LimitType } from '../types';

interface Props {
  item: BudgetPlanItem;
  /** Ingresos del periodo que se está viendo, para mostrar a cuánto equivale el porcentaje. */
  income: number;
  onClose: () => void;
}

export function BudgetSheet({ item, income, onClose }: Props) {
  const toast = useToast();
  const money = useMoney();
  const save = useSaveBudget();
  const remove = useDeleteBudget();
  const [type, setType] = useState<LimitType>(item.budget?.type ?? 'percent');
  const [raw, setRaw] = useState(item.budget ? String(item.budget.value) : '');
  const [error, setError] = useState<string | null>(null);
  const value = parseAmount(raw);

  function changeType(next: LimitType) {
    if (next === type) return;
    setType(next);
    // 15 % y 15 de dinero no son lo mismo: al cambiar de tipo se escribe de nuevo.
    setRaw(item.budget?.type === next ? String(item.budget.value) : '');
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (value === null) return setError('Escribe un límite mayor a 0');
    if (type === 'percent' && value > 100) return setError('El porcentaje no puede ser mayor a 100');
    try {
      await save.mutateAsync({ categoryId: item.categoryId, data: { type, value } });
      toast('Límite guardado');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    }
  }

  async function handleRemove() {
    try {
      await remove.mutateAsync(item.categoryId);
      toast('Límite quitado');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo quitar');
    }
  }

  return (
    <Sheet
      title={`Límite de ${item.name}`}
      onClose={onClose}
      footer={
        <div className="sheet__actions">
          {item.budget && (
            <button type="button" className="btn btn--ghost" onClick={handleRemove} disabled={remove.isPending}>
              <Trash2 size={18} /> Quitar
            </button>
          )}
          <button type="submit" form="budget-form" className="btn btn--primary btn--block" disabled={save.isPending}>
            Guardar
          </button>
        </div>
      }
    >
      <form id="budget-form" className="form" onSubmit={handleSubmit}>
        <div className="segmented" role="group" aria-label="Tipo de límite">
          {(['percent', 'amount'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={`segmented__item${type === t ? ' segmented__item--active' : ''}`}
              onClick={() => changeType(t)}
              aria-pressed={type === t}
            >
              {t === 'percent' ? '% del ingreso' : 'Monto fijo'}
            </button>
          ))}
        </div>
        <label className="field">
          <span className="field__label">{type === 'percent' ? 'Porcentaje máximo' : 'Monto máximo por quincena'}</span>
          <input
            className="input"
            inputMode="decimal"
            autoComplete="off"
            placeholder={type === 'percent' ? 'Ej. 15' : 'Ej. 200'}
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            autoFocus
          />
        </label>
        <p className="muted">
          {type === 'amount'
            ? 'Se repite cada quincena. En la vista por mes cuenta dos quincenas.'
            : income <= 0
              ? 'Se calcula sobre los ingresos que registres en cada periodo.'
              : value !== null && value <= 100
                ? `Con tus ingresos de ${money(income)} equivale a ${money((income * value) / 100)}.`
                : `Se calcula sobre tus ingresos: ${money(income)} en el periodo que estás viendo.`}
        </p>
        {error && (
          <p className="form__error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Sheet>
  );
}
