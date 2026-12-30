import type { ClienteApi } from '../Funciones Personalizadas/api';

// Plan de gastos (/budgets): máximo por categoría, para preparar los datos de un escenario.

export interface Limite {
  type: 'percent' | 'amount';
  value: number;
}

export class PlanGastosApi {
  constructor(private readonly cliente: ClienteApi) {}

  ponerLimite(idCategoria: string, limite: Limite) {
    return this.cliente.preparar<Limite>('PUT', `/budgets/${idCategoria}`, limite);
  }
}
