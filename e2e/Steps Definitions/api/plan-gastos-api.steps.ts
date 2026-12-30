import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';
import { cliente, describir, resolver, respuestaActual } from './comunes-api.steps';

// Plan de gastos por API (/budgets)

When('envío un PUT a {string} con:', async ({ contexto }, ruta: string, cuerpo: string) => {
  contexto.respuesta = await cliente(contexto).put(resolver(ruta, contexto), JSON.parse(resolver(cuerpo, contexto)));
});

Then('la lista del plan tiene {int} categorías', async ({ contexto }, cantidad: number) => {
  const r = respuestaActual(contexto);
  expect(r.body.items, describir(r)).toHaveLength(cantidad);
});
