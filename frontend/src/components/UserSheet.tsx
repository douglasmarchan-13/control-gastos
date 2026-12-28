import { useState, type FormEvent } from 'react';
import { Sheet } from './Sheet';
import { useToast } from '../context/ToastContext';
import { useSaveCompanyUser } from '../hooks/admin';
import { ROLE_LABELS, type CompanyRole, type CompanyUser } from '../types';

const ROLE_HELP: Record<CompanyRole, string> = {
  manager: 'Registra ingresos y gastos, y ve todo lo de la empresa.',
  employee: 'Solo registra gastos y ve únicamente los suyos.',
};

interface Props {
  companyId: string;
  user?: CompanyUser;
  onClose: () => void;
}

export function UserSheet({ companyId, user, onClose }: Props) {
  const toast = useToast();
  const save = useSaveCompanyUser(companyId);
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<CompanyRole>(user?.role ?? 'employee');
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  async function submit(active?: boolean) {
    setError(null);
    if (name.trim().length < 2) return setError('Escribe el nombre');
    if (!user && !email.trim()) return setError('Escribe el correo');
    if ((!user || password) && password.length < 8) {
      return setError('La contraseña debe tener al menos 8 caracteres');
    }
    try {
      await save.mutateAsync({
        id: user?.id,
        data: {
          name: name.trim(),
          role,
          ...(!user && { email: email.trim() }),
          ...(password && { password }),
          ...(active !== undefined && { active }),
        },
      });
      toast(
        active === undefined
          ? user ? 'Cambios guardados' : 'Usuario creado'
          : active ? 'Usuario reactivado' : 'Usuario desactivado',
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
      title={user ? 'Editar usuario' : 'Nuevo usuario'}
      onClose={onClose}
      footer={
        <div className="sheet__actions">
          {user && (
            <button
              type="button"
              className={`btn ${confirm ? 'btn--danger' : 'btn--ghost'}`}
              disabled={save.isPending}
              onClick={() => (user.active && !confirm ? setConfirm(true) : void submit(!user.active))}
            >
              {confirm ? '¿Seguro?' : user.active ? 'Desactivar' : 'Reactivar'}
            </button>
          )}
          <button type="submit" form="user-form" className="btn btn--primary btn--block" disabled={save.isPending}>
            Guardar
          </button>
        </div>
      }
    >
      <form id="user-form" className="form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span className="field__label">Nombre</span>
          <input className="input" maxLength={100} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </label>
        <label className="field">
          <span className="field__label">Correo</span>
          <input
            className="input"
            type="email"
            inputMode="email"
            autoComplete="off"
            maxLength={160}
            disabled={Boolean(user)}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <fieldset className="field">
          <legend className="field__label">Rol</legend>
          <div className="segmented">
            {(['employee', 'manager'] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`segmented__item${role === r ? ' segmented__item--active' : ''}`}
                onClick={() => setRole(r)}
                aria-pressed={role === r}
              >
                {ROLE_LABELS[r]}
              </button>
            ))}
          </div>
          <small className="muted">{ROLE_HELP[role]}</small>
        </fieldset>
        <label className="field">
          <span className="field__label">{user ? 'Nueva contraseña (opcional)' : 'Contraseña inicial'}</span>
          {/* Visible a propósito: el administrador la tiene que compartir con la persona. */}
          <input
            className="input"
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={72}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <small className="muted">Mínimo 8 caracteres</small>
        </label>
        {error && (
          <p className="form__error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Sheet>
  );
}
