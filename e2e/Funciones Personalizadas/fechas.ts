// Fechas 'YYYY-MM-DD' (como las maneja la app), sin depender de la zona horaria de la máquina.

const pad = (n: number) => String(n).padStart(2, '0');

export function hoyIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function sumarDias(iso: string, dias: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const fecha = new Date(Date.UTC(y, m - 1, d + dias));
  return fecha.toISOString().slice(0, 10);
}

/**
 * Permite escribir en el .feature fechas fijas ("2026-07-20") o relativas a la fecha del
 * escenario: "hoy", "ayer", "hoy-3", "hoy+1".
 */
export function resolverFecha(texto: string, hoy: string): string {
  const t = texto.trim().toLowerCase();
  if (t === 'hoy') return hoy;
  if (t === 'ayer') return sumarDias(hoy, -1);
  const relativa = /^hoy([+-]\d+)$/.exec(t);
  if (relativa) return sumarDias(hoy, Number(relativa[1]));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) throw new Error(`Fecha no reconocida en el escenario: "${texto}"`);
  return t;
}
