import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';
import { miCuenta } from '../comunes.steps';

// Pantalla de Ajustes (SettingsPage) y hoja de categoría (CategorySheet)

Then('Ajustes muestra mi nombre y mi correo', async ({ ajustesPage, contexto }) => {
  const { nombre, email } = miCuenta(contexto);
  await ajustesPage.debeMostrarTexto(nombre);
  await ajustesPage.debeMostrarTexto(email);
});

Then('la moneda elegida es {string}', async ({ ajustesPage }, moneda: string) => {
  await expect(ajustesPage.moneda).toHaveValue(moneda);
});

Then('Ajustes lista {int} categorías', async ({ ajustesPage }, cantidad: number) => {
  await expect(ajustesPage.listaCategorias.getByRole('button')).toHaveCount(cantidad);
});

When('cambio la moneda a {string}', async ({ ajustesPage }, moneda: string) => {
  await ajustesPage.cambiarMoneda(moneda);
});

When('toco "Nueva" en categorías', async ({ ajustesPage }) => {
  await ajustesPage.botonNuevaCategoria.click();
});

Then('se abre la hoja de categoría {string}', async ({ hojaCategoria }, titulo: string) => {
  await hojaCategoria.debeEstarAbierta(titulo);
});

When(
  'creo la categoría {string} de tipo {string} con el icono {string}',
  async ({ hojaCategoria }, nombre: string, tipo: string, icono: string) => {
    await hojaCategoria.crear(nombre, tipo as 'Esencial' | 'No esencial', icono);
  },
);

When('creo la categoría {string} de tipo {string}', async ({ hojaCategoria }, nombre: string, tipo: string) => {
  await hojaCategoria.crear(nombre, tipo as 'Esencial' | 'No esencial');
});

Then('Ajustes lista la categoría {string} como {string}', async ({ ajustesPage }, nombre: string, tipo: string) => {
  await expect(ajustesPage.categoria(nombre)).toBeVisible();
  await expect(ajustesPage.categoria(nombre)).toContainText(tipo);
});

Then('Ajustes ya no lista la categoría {string}', async ({ ajustesPage }, nombre: string) => {
  await expect(ajustesPage.categoria(nombre)).toHaveCount(0);
});

Then('la hoja de categoría muestra el error {string}', async ({ hojaCategoria }, mensaje: string) => {
  await expect(hojaCategoria.error).toHaveText(mensaje);
});

When('abro la categoría {string}', async ({ ajustesPage, hojaCategoria }, nombre: string) => {
  await ajustesPage.categoria(nombre).click();
  await hojaCategoria.debeEstarAbierta('Editar categoría');
});

When('elimino la categoría y confirmo', async ({ hojaCategoria }) => {
  await hojaCategoria.eliminar();
});
