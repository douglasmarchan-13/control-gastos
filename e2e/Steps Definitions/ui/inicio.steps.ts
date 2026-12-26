import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';

// Pantalla de Inicio (HomePage). Los montos se comparan con el mismo formato que usa la app.

Then(
  'el Inicio muestra ingresos por {float}, gastos por {float} y disponible por {float}',
  async ({ inicioPage }, ingresos: number, gastos: number, disponible: number) => {
    await expect(inicioPage.ingresos).toHaveText(await inicioPage.dinero(ingresos));
    await expect(inicioPage.gastos).toHaveText(await inicioPage.dinero(gastos));
    await expect(inicioPage.disponible).toHaveText(await inicioPage.dinero(disponible));
  },
);

Then('el Inicio muestra ingresos por {float} en {string}', async ({ inicioPage }, ingresos: number, moneda: string) => {
  await inicioPage.esperarQueCargue();
  await expect(inicioPage.ingresos).toHaveText(await inicioPage.dinero(ingresos, moneda));
});

Then('la quincena no tiene movimientos', async ({ inicioPage }) => {
  await expect(inicioPage.sinMovimientos).toBeVisible();
});

Then('el Inicio dice {string}', async ({ inicioPage }, texto: string) => {
  await inicioPage.debeMostrarTexto(texto);
});

Then(
  'el Inicio dice que quedan {int} días y que puedo gastar {float} por día',
  async ({ inicioPage }, dias: number, porDia: number) => {
    await expect(inicioPage.piePeriodo).toHaveText(`Quedan ${dias} días · puedes gastar ${await inicioPage.dinero(porDia)} por día`);
  },
);

Then('en mayores gastos la primera categoría es {string}', async ({ inicioPage }, categoria: string) => {
  await expect(inicioPage.mayoresGastos.getByRole('listitem').first()).toContainText(categoria);
});

Then('en últimos movimientos aparece {string} con {string}', async ({ inicioPage }, titulo: string, detalle: string) => {
  await expect(inicioPage.movimiento(titulo)).toBeVisible();
  await expect(inicioPage.movimiento(titulo)).toContainText(detalle);
});

Then('el disponible del Inicio es {float} y se marca como negativo', async ({ inicioPage }, disponible: number) => {
  await expect(inicioPage.disponible).toHaveText(await inicioPage.dinero(disponible));
  await expect(inicioPage.disponible).toHaveClass(/hero__value--negative/);
});

When('toco la alerta principal del Inicio', async ({ inicioPage }) => {
  await inicioPage.recomendacionPrincipal.click();
});
