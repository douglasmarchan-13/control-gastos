import type { ClienteApi } from '../Funciones Personalizadas/api';

// Reportes (/reports): lo mismo que leen las pantallas Inicio y Análisis.

export class ReportesApi {
  constructor(private readonly cliente: ClienteApi) {}

  /** Reporte de la quincena que contiene `fecha`; `hoy` es la fecha local que manda el cliente */
  quincena(fecha: string, hoy: string) {
    return this.cliente.get('/reports/fortnight', { date: fecha, today: hoy });
  }

  /** Reporte de un rango libre, ambas fechas inclusive */
  rango(desde: string, hasta: string, hoy: string) {
    return this.cliente.get('/reports/period', { type: 'range', from: desde, to: hasta, today: hoy });
  }

  mes(fecha: string, hoy: string) {
    return this.cliente.get('/reports/period', { type: 'month', date: fecha, today: hoy });
  }

  historial(fecha: string, cantidad?: number) {
    return this.cliente.get('/reports/history', { date: fecha, count: cantidad });
  }
}
