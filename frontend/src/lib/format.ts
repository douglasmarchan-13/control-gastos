const cache = new Map<string, Intl.NumberFormat>();

function formatter(currency: string, compact = false) {
  const key = `${currency}-${compact}`;
  if (!cache.has(key)) {
    cache.set(
      key,
      new Intl.NumberFormat('es', {
        style: 'currency',
        currency,
        ...(compact
          ? { notation: 'compact', maximumFractionDigits: 1 }
          : { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      }),
    );
  }
  return cache.get(key)!;
}

export const formatMoney = (value: number, currency: string, compact = false) =>
  formatter(currency, compact).format(value);

export const formatPercent = (ratio: number, signed = false) => {
  const value = Math.round(ratio * 100);
  return `${signed && value > 0 ? '+' : ''}${value}%`;
};

/** Convierte lo escrito por el usuario ("12,50" o "12.50") a número. */
export function parseAmount(raw: string): number | null {
  const normalized = raw.replace(/\s/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const n = Number(normalized);
  return n > 0 ? n : null;
}
