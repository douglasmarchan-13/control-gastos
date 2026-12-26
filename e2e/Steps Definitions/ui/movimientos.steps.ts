import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';

// Pantalla de Movimientos (MovementsPage)

Then('Movimientos muestra {string} por {float}', async ({ movimientosPage }, cantidad: string, monto: number) => {
  await expect(movimientosPage.cantidad).toHaveText(cantidad);
  await expect(movimientosPage.montoTotal).toHaveText(await movimientosPage.dinero(monto));
});

Then('los días aparecen en este orden:', async ({ movimientosPage }, tabla) => {
  const esperados = (tabla.raw() as string[][]).map(([d]) => d);
  await expect(movimientosPage.etiquetasDeDia).toHaveText(esperados);
});

Then('el día {string} suma {float}', async ({ movimientosPage }, dia: string, monto: number) => {
  await expect(movimientosPage.grupoDelDia(dia).getByRole('heading', { level: 2 })).toContainText(await movimientosPage.dinero(monto));
});

Then('el movimiento {string} no aparece', async ({ movimientosPage }, titulo: string) => {
  await expect(movimientosPage.movimiento(titulo)).toHaveCount(0);
});

Then('el movimiento {string} ya no aparece', async ({ movimientosPage }, titulo: string) => {
  await expect(movimientosPage.movimiento(titulo)).toHaveCount(0);
});

Then('el movimiento {string} muestra el monto {float}', async ({ movimientosPage }, titulo: string, monto: number) => {
  await expect(movimientosPage.movimiento(titulo)).toContainText(await movimientosPage.dinero(monto));
});

When('filtro por la categoría {string}', async ({ movimientosPage }, categoria: string) => {
  await movimientosPage.chipFiltro(categoria).click();
});

When('elijo la pestaña {string}', async ({ movimientosPage }, pestana: string) => {
  await movimientosPage.pestana(pestana as 'Gastos' | 'Ingresos').click();
});

Then(
  'en Movimientos aparece el día {string} con el {word} {string}',
  async ({ movimientosPage }, dia: string, _tipo: string, titulo: string) => {
    await expect(movimientosPage.grupoDelDia(dia).getByRole('button').filter({ hasText: titulo })).toBeVisible();
  },
);
