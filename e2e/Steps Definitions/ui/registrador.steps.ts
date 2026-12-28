import { expect } from '@playwright/test';
import { Given, Then } from '../../Funciones Personalizadas/fixtures';
import { fijarHoy, sembrarSesion } from '../../Funciones Personalizadas/sesion';
import { miRegistrador } from '../comunes.steps';

// La app vista por el registrador, y lo que el gerente ve de él

Given('que entré a la app como el registrador', async ({ page, contexto, navegacion }) => {
  await sembrarSesion(page, miRegistrador(contexto).token);
  await fijarHoy(page, contexto.hoy);
  await page.goto('/');
  await expect(navegacion.enlace('Mis gastos')).toBeVisible();
});

Then('la barra de navegación solo tiene "Mis gastos" y "Ajustes"', async ({ navegacion }) => {
  await expect(navegacion.barra.getByRole('link')).toHaveText(['Mis gastos', 'Ajustes']);
});

Then('no veo el movimiento {string}', async ({ movimientosPage }, titulo: string) => {
  await expect(movimientosPage.sinMovimientos('gastos')).toBeVisible();
  await expect(movimientosPage.movimiento(titulo)).toHaveCount(0);
});

Then('veo el movimiento {string}', async ({ movimientosPage }, titulo: string) => {
  await expect(movimientosPage.movimiento(titulo)).toBeVisible();
});

Then('el movimiento {string} dice {string}', async ({ movimientosPage }, titulo: string, texto: string) => {
  await expect(movimientosPage.movimiento(titulo)).toContainText(texto);
});

Then('la hoja no ofrece registrar ingresos', async ({ hojaMovimiento }) => {
  await hojaMovimiento.debeEstarAbierta('Nuevo gasto');
  await expect(hojaMovimiento.pestanaTipo('Ingreso')).toHaveCount(0);
});

Then('Ajustes solo muestra mi perfil de registrador', async ({ ajustesPage, contexto }) => {
  const { nombre, empresa } = miRegistrador(contexto);
  await ajustesPage.debeMostrarTexto(nombre);
  await ajustesPage.debeMostrarTexto(`${empresa.nombre} · Registrador`);
  await expect(ajustesPage.moneda).toHaveCount(0);
  await expect(ajustesPage.botonNuevaCategoria).toHaveCount(0);
});
