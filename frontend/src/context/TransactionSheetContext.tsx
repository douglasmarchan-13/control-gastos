import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { TransactionSheet } from '../components/TransactionSheet';
import type { Expense, Income } from '../types';

export type SheetTarget =
  | { type: 'expense'; item?: Expense }
  | { type: 'income'; item?: Income };

const SheetContext = createContext<((target?: SheetTarget) => void) | null>(null);

/** Permite abrir el formulario de gasto/ingreso desde cualquier pantalla. */
export function TransactionSheetProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<SheetTarget | null>(null);
  const open = useCallback((t: SheetTarget = { type: 'expense' }) => setTarget(t), []);

  return (
    <SheetContext.Provider value={open}>
      {children}
      {target && <TransactionSheet target={target} onClose={() => setTarget(null)} />}
    </SheetContext.Provider>
  );
}

export function useTransactionSheet() {
  const ctx = useContext(SheetContext);
  if (!ctx) throw new Error('useTransactionSheet debe usarse dentro de TransactionSheetProvider');
  return ctx;
}
