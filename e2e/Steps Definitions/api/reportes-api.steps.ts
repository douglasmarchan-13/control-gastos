import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';
import { valorEn } from '../../Funciones Personalizadas/api';
import { ReportesApi } from '../../Servicios API/ReportesApi';
import { cliente, describir, respuestaActual } from './comunes-api.steps';
import type { ContextoEscenario } from '../../Funciones Personalizadas/fixtures';

// Reportes por API (/reports/fortnight, /reports/period y /reports/history)

interface Recomendacion {
  id: string;
  level: string;
  potentialSavings?: number;
}

function recomendaciones(contexto: ContextoEscenario): Recomendacion[] {
  const r = respuestaActual(contexto);
  expect(Array.isArray(r.body?.insights), describir(r)).toBe(true);
  return r.body.insights;
}

/** Algunas recomendaciones llevan la categoría en el id (growth-<id>, concentration-<id>) */
const coincide = (id: string) => (i: Recomendacion) => i.id === id || i.id.startsWith(`${id}-`);

When('consulto el reporte de la quincena del {string} con hoy {string}', async ({ contexto }, fecha: string, hoy: string) => {
  contexto.respuesta = await new ReportesApi(cliente(contexto)).quincena(fecha, hoy);
});

When('consulto el reporte del mes del {string} con hoy {string}', async ({ contexto }, fecha: string, hoy: string) => {
  contexto.respuesta = await new ReportesApi(cliente(contexto)).mes(fecha, hoy);
});

When(
  'consulto el reporte desde el {string} hasta el {string} con hoy {string}',
  async ({ contexto }, desde: string, hasta: string, hoy: string) => {
    contexto.respuesta = await new ReportesApi(cliente(contexto)).rango(desde, hasta, hoy);
  },
);

When('consulto el historial de {int} quincenas hasta el {string}', async ({ contexto }, cantidad: number, fecha: string) => {
  contexto.respuesta = await new ReportesApi(cliente(contexto)).historial(fecha, cantidad);
});

Then('los montos de {string} son, en orden:', async ({ contexto }, campo: string, tabla) => {
  const lista = valorEn(respuestaActual(contexto).body, campo) as { amount: number }[];
  const esperados = (tabla.raw() as string[][]).map(([m]) => Number(m));
  expect(lista.map((x) => x.amount)).toEqual(esperados);
});

Then('el reporte trae solo la recomendación {string}', async ({ contexto }, id: string) => {
  expect(recomendaciones(contexto).map((i) => i.id)).toEqual([id]);
});

Then('el reporte incluye la recomendación {string}', async ({ contexto }, id: string) => {
  const ids = recomendaciones(contexto).map((i) => i.id);
  expect(ids.some((x) => coincide(id)({ id: x, level: '' })), `Recomendaciones: ${ids.join(', ')}`).toBe(true);
});

Then('el reporte no incluye la recomendación {string}', async ({ contexto }, id: string) => {
  const ids = recomendaciones(contexto).map((i) => i.id);
  expect(ids.some((x) => coincide(id)({ id: x, level: '' })), `Recomendaciones: ${ids.join(', ')}`).toBe(false);
});

Then('la recomendación {string} tiene un ahorro posible de {float}', async ({ contexto }, id: string, monto: number) => {
  const recomendacion = recomendaciones(contexto).find(coincide(id));
  expect(recomendacion, `No llegó la recomendación "${id}"`).toBeDefined();
  expect(recomendacion!.potentialSavings).toBe(monto);
});
