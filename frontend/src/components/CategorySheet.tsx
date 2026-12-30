import { useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { Sheet } from './Sheet';
import { useToast } from '../context/ToastContext';
import { useDeleteCategory, useSaveCategory } from '../hooks/queries';
import type { Category, CategoryKind } from '../types';

const EMOJIS = ['🛒', '🏠', '💡', '🚌', '⛽', '💊', '📚', '💳', '🐷', '🍔', '☕', '🎮', '🎬', '🛍️', '📺', '🐶', '👶', '🎁', '✈️', '💪', '💸'];
/** Paleta categórica validada (luz/oscuro) + neutro. */
const COLORS = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647', '#94a3b8'];

export function CategorySheet({ category, onClose }: { category?: Category; onClose: () => void }) {
  const toast = useToast();
  const save = useSaveCategory();
  const remove = useDeleteCategory();
  const [name, setName] = useState(category?.name ?? '');
  const [icon, setIcon] = useState(category?.icon ?? '💸');
  const [color, setColor] = useState(category?.color ?? COLORS[0]);
  const [kind, setKind] = useState<CategoryKind>(category?.kind ?? 'essential');
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError('Escribe un nombre');
    try {
      await save.mutateAsync({ id: category?.id, data: { name: name.trim(), icon, color, kind } });
      toast(category ? 'Categoría actualizada' : 'Categoría creada');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    }
  }

  async function handleDelete() {
    if (!category) return;
    if (!confirm) return setConfirm(true);
    try {
      await remove.mutateAsync(category.id);
      toast('Categoría eliminada');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar');
      setConfirm(false);
    }
  }

  return (
    <Sheet
      title={category ? 'Editar categoría' : 'Nueva categoría'}
      onClose={onClose}
      footer={
        <div className="sheet__actions">
          {category && (
            <button type="button" className={`btn ${confirm ? 'btn--danger' : 'btn--ghost'}`} onClick={handleDelete}>
              <Trash2 size={18} /> {confirm ? '¿Seguro?' : 'Eliminar'}
            </button>
          )}
          <button type="submit" form="cat-form" className="btn btn--primary btn--block" disabled={save.isPending}>
            Guardar
          </button>
        </div>
      }
    >
      <form id="cat-form" className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Nombre</span>
          <input className="input" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </label>
        <fieldset className="field">
          <legend className="field__label">Tipo</legend>
          <div className="segmented">
            {(['essential', 'discretionary'] as const).map((k) => (
              <button
                key={k}
                type="button"
                className={`segmented__item${kind === k ? ' segmented__item--active' : ''}`}
                onClick={() => setKind(k)}
                aria-pressed={kind === k}
              >
                {k === 'essential' ? 'Esencial' : 'No esencial'}
              </button>
            ))}
          </div>
          <small className="muted">
            Los no esenciales (ocio, antojos, compras) son donde el análisis buscará ahorros.
          </small>
        </fieldset>
        <fieldset className="field">
          <legend className="field__label">Icono</legend>
          <div className="emoji-grid">
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                className={`emoji-btn${icon === e ? ' emoji-btn--active' : ''}`}
                onClick={() => setIcon(e)}
                aria-pressed={icon === e}
              >
                {e}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend className="field__label">Color</legend>
          <div className="color-row">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`color-btn${color === c ? ' color-btn--active' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
                aria-label={`Color ${c}`}
                aria-pressed={color === c}
              />
            ))}
          </div>
        </fieldset>
        {error && (
          <p className="form__error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Sheet>
  );
}
