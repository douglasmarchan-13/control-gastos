import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';

// Plan de gastos (BudgetPage), hoja del límite (BudgetSheet) y su resumen en el Inicio

When('abro la sección {string} del Análisis', async ({ planGastosPage }, seccion: string) => {
  await planGastosPage.seccion(seccion).click();
});

When(
  'pongo a {string} un límite de {string} por {string}',
  async ({ planGastosPage }, categoria: string, valor: string, tipo: string) => {
    await planGastosPage.ponerLimite(categoria, valor, tipo);
  },
);

When('cambio el límite de {string} a {string}', async ({ planGastosPage }, categoria: string, valor: string) => {
  await planGastosPage.medidor(categoria).click();
  await planGastosPage.guardarLimite(valor);
});

When('quito el límite de {string}', async ({ planGastosPage }, categoria: string) => {
  await planGastosPage.medidor(categoria).click();
  await planGastosPage.botonQuitar.click();
});

Then(
  'el plan muestra {string} como {string} con {float} de {float}',
  async ({ planGastosPage }, categoria: string, estado: string, gastado: number, maximo: number) => {
    const medidor = planGastosPage.medidor(categoria);
    await expect(medidor).toContainText(estado);
    await expect(medidor).toContainText(
      `${await planGastosPage.dinero(gastado)} de ${await planGastosPage.dinero(maximo)}`,
    );
  },
);

Then('el plan suma {float} gastados de un máximo de {float}', async ({ planGastosPage }, gastado: number, maximo: number) => {
  await expect(planGastosPage.gastado).toHaveText(await planGastosPage.dinero(gastado));
  await expect(planGastosPage.maximo).toHaveText(await planGastosPage.dinero(maximo));
});

Then('la hoja del límite muestra el error {string}', async ({ planGastosPage }, mensaje: string) => {
  await expect(planGastosPage.errorHoja).toHaveText(mensaje);
});

Then('el Inicio avisa del plan {string} como {string}', async ({ planGastosPage }, categoria: string, estado: string) => {
  await expect(planGastosPage.resumenInicio).toContainText(categoria);
  await expect(planGastosPage.resumenInicio).toContainText(estado);
});
