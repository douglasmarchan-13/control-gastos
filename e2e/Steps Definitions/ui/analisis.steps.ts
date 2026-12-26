import { expect } from '@playwright/test';
import { Then } from '../../Funciones Personalizadas/fixtures';

// Pantalla de Análisis (AnalysisPage)

Then('el Análisis es de la {string}', async ({ analisisPage }, periodo: string) => {
  await expect(analisisPage.etiquetaPeriodo).toHaveText(periodo);
});

Then('el Análisis muestra que gastaste {float} {string}', async ({ analisisPage }, monto: number, variacion: string) => {
  await expect(analisisPage.gastaste).toHaveText(await analisisPage.dinero(monto));
  await expect(analisisPage.variacion).toHaveText(variacion);
});

Then('veo la recomendación {string} con el título {string}', async ({ analisisPage }, id: string, titulo: string) => {
  await expect(analisisPage.recomendacion(id)).toBeVisible();
  await expect(analisisPage.recomendacion(id)).toContainText(titulo);
});

Then('la recomendación {string} muestra un ahorro posible de {float}', async ({ analisisPage }, id: string, monto: number) => {
  await expect(analisisPage.recomendacion(id)).toContainText(`Ahorro posible: ${await analisisPage.dinero(monto)}`);
});

Then('el ahorro del Análisis es {string}', async ({ analisisPage }, ahorro: string) => {
  await expect(analisisPage.ahorro).toHaveText(ahorro);
});

Then('los mayores gastos son, en orden:', async ({ analisisPage }, tabla) => {
  const esperados = (tabla.raw() as string[][]).map(([d]) => d);
  await expect(analisisPage.mayoresGastos).toHaveCount(esperados.length);
  for (const [i, descripcion] of esperados.entries()) {
    await expect(analisisPage.mayoresGastos.nth(i)).toContainText(descripcion);
  }
});

Then(
  'el Análisis muestra {int} gastos hormiga de hasta {float} que suman {float}',
  async ({ analisisPage }, cantidad: number, hasta: number, total: number) => {
    await expect(analisisPage.gastosHormiga).toContainText(
      `${cantidad} gastos de hasta ${await analisisPage.dinero(hasta)} que suman ${await analisisPage.dinero(total)}`,
    );
  },
);
