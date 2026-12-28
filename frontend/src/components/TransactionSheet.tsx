import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Sheet } from './Sheet';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { SheetTarget } from '../context/TransactionSheetContext';
import {
  useCategories,
  useDeleteExpense,
  useDeleteIncome,
  useSaveExpense,
  useSaveIncome,
} from '../hooks/queries';
import { addDays, todayIso } from '../lib/dates';
import { parseAmount } from '../lib/format';

interface Props {
  target: SheetTarget;
  onClose: () => void;
}

export function TransactionSheet({ target, onClose }: Props) {
  const toast = useToast();
  const isManager = useAuth().user?.role === 'manager';
  const editing = target.item;
  const [type, setType] = useState(target.type);
  const isExpense = type === 'expense';

  const expense = target.type === 'expense' ? target.item : undefined;
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [date, setDate] = useState(editing?.date ?? todayIso());
  const [categoryId, setCategoryId] = useState(expense?.categoryId ?? '');
  const [note, setNote] = useState(expense?.note ?? '');
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const categories = useCategories();
  const saveExpense = useSaveExpense();
  const saveIncome = useSaveIncome();
  const deleteExpense = useDeleteExpense();
  const deleteIncome = useDeleteIncome();
  const busy = saveExpense.isPending || saveIncome.isPending || deleteExpense.isPending || deleteIncome.isPending;

  const today = todayIso();
  const yesterday = addDays(today, -1);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const value = parseAmount(amount);
    if (value === null) return setError('Escribe un monto válido (máximo 2 decimales)');
    try {
      if (isExpense) {
        if (!categoryId) return setError('Elige una categoría');
        const category = categories.data?.find((c) => c.id === categoryId);
        await saveExpense.mutateAsync({
          id: editing?.id,
          data: {
            amount: value,
            description: description.trim() || category?.name || 'Gasto',
            date,
            categoryId,
            ...(note.trim() && { note: note.trim() }),
          },
        });
      } else {
        await saveIncome.mutateAsync({
          id: editing?.id,
          data: { amount: value, description: description.trim() || 'Ingreso', date },
        });
      }
      toast(editing ? 'Cambios guardados' : isExpense ? 'Gasto registrado' : 'Ingreso registrado');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    }
  }

  async function handleDelete() {
    if (!editing) return;
    if (!confirmDelete) return setConfirmDelete(true);
    try {
      await (isExpense ? deleteExpense : deleteIncome).mutateAsync(editing.id);
      toast(isExpense ? 'Gasto eliminado' : 'Ingreso eliminado');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar');
    }
  }

  const title = editing
    ? isExpense ? 'Editar gasto' : 'Editar ingreso'
    : isExpense ? 'Nuevo gasto' : 'Nuevo ingreso';

  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={
        <div className="sheet__actions">
          {editing && (
            <button
              type="button"
              className={`btn ${confirmDelete ? 'btn--danger' : 'btn--ghost'}`}
              onClick={handleDelete}
              disabled={busy}
            >
              <Trash2 size={18} />
              {confirmDelete ? '¿Seguro?' : 'Eliminar'}
            </button>
          )}
          <button type="submit" form="tx-form" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      }
    >
      <form id="tx-form" className="form" onSubmit={handleSubmit} noValidate>
        {!editing && isManager && (
          <div className="segmented" role="tablist" aria-label="Tipo de movimiento">
            {(['expense', 'income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={type === t}
                className={`segmented__item${type === t ? ' segmented__item--active' : ''}`}
                onClick={() => setType(t)}
              >
                {t === 'expense' ? 'Gasto' : 'Ingreso'}
              </button>
            ))}
          </div>
        )}

        <label className="amount-field">
          <span className="sr-only">Monto</span>
          <input
            className={`amount-field__input${isExpense ? '' : ' amount-field__input--income'}`}
            inputMode="decimal"
            placeholder="0,00"
            autoFocus={!editing}
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ''))}
            aria-label="Monto"
          />
        </label>

        {isExpense && (
          <fieldset className="field">
            <legend className="field__label">Categoría</legend>
            {categories.isLoading ? (
              <p className="muted">Cargando categorías…</p>
            ) : (
              <div className="chips-grid">
                {categories.data?.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`cat-chip${categoryId === c.id ? ' cat-chip--active' : ''}`}
                    style={{ '--chip-color': c.color } as React.CSSProperties}
                    onClick={() => setCategoryId(c.id)}
                    aria-pressed={categoryId === c.id}
                  >
                    <span aria-hidden>{c.icon}</span>
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            )}
          </fieldset>
        )}

        <label className="field">
          <span className="field__label">Descripción {isExpense && <small>(opcional)</small>}</span>
          <input
            className="input"
            maxLength={120}
            placeholder={isExpense ? 'Ej. Supermercado' : 'Ej. Salario quincena'}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>

        <div className="field">
          <span className="field__label">Fecha</span>
          <div className="date-row">
            <button type="button" className={`chip${date === today ? ' chip--active' : ''}`} onClick={() => setDate(today)}>
              Hoy
            </button>
            <button
              type="button"
              className={`chip${date === yesterday ? ' chip--active' : ''}`}
              onClick={() => setDate(yesterday)}
            >
              Ayer
            </button>
            <input
              type="date"
              className="input input--date"
              value={date}
              max={addDays(today, 365)}
              onChange={(e) => e.target.value && setDate(e.target.value)}
              aria-label="Elegir otra fecha"
            />
          </div>
        </div>

        {isExpense && (
          <label className="field">
            <span className="field__label">
              Nota <small>(opcional)</small>
            </span>
            <textarea className="input" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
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
