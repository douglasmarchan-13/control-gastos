import { useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatMoney } from '../lib/format';

/** Formatea montos con la moneda del usuario. */
export function useMoney() {
  const currency = useAuth().user?.currency ?? 'USD';
  return useCallback(
    (value: number, compact = false) => formatMoney(value, currency, compact),
    [currency],
  );
}
