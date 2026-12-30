import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';

// Filtro de fechas compartido (PeriodSwitcher): quincena, mes o periodo desde - hasta

When('filtro las fechas por {string}', async ({ navegacion }, tipo: string) => {
  await navegacion.tipoDePeriodo(tipo).click();
});

When('elijo el periodo desde {string} hasta {string}', async ({ navegacion }, desde: string, hasta: string) => {
  await navegacion.fechaDesde.fill(desde);
  await navegacion.fechaHasta.fill(hasta);
});

Then('el filtro de mes dice {string} y {string}', async ({ navegacion }, mes: string, estado: string) => {
  await expect(navegacion.etiquetaMes).toContainText(mes);
  await expect(navegacion.etiquetaMes).toContainText(estado);
});

Then('el botón {string} está deshabilitado', async ({ inicioPage }, nombre: string) => {
  await expect(inicioPage.boton(nombre)).toBeDisabled();
});

Then('el botón {string} está habilitado', async ({ inicioPage }, nombre: string) => {
  await expect(inicioPage.boton(nombre)).toBeEnabled();
});

Then('el filtro de fechas avisa {string}', async ({ navegacion }, texto: string) => {
  await expect(navegacion.avisoPeriodo).toContainText(texto);
});

Then('la gráfica {string} tiene {int} barras', async ({ analisisPage }, titulo: string, cantidad: number) => {
  await expect(analisisPage.barrasDeGasto(titulo)).toHaveCount(cantidad);
});
