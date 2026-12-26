import type { ClienteApi } from '../Funciones Personalizadas/api';

// Gastos (/expenses) e ingresos (/incomes) por API: para preparar los datos de un escenario.

export interface Gasto {
  id: string;
  amount: number;
  description: string;
  note: string | null;
  date: string;
  categoryId: string;
  category: { id: string; name: string };
}

export interface Ingreso {
  id: string;
  amount: number;
  description: string;
  date: string;
}

export class MovimientosApi {
  constructor(private readonly cliente: ClienteApi) {}

  crearGasto(datos: { amount: number; description: string; date: string; categoryId: string; note?: string }) {
    return this.cliente.preparar<Gasto>('POST', '/expenses', datos);
  }

  crearIngreso(datos: { amount: number; description: string; date: string }) {
    return this.cliente.preparar<Ingreso>('POST', '/incomes', datos);
  }

  listarGastos(filtro: { from?: string; to?: string; categoryId?: string } = {}) {
    return this.cliente.preparar<Gasto[]>('GET', '/expenses', undefined, filtro);
  }
}
