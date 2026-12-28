import { expect } from '@playwright/test';
import { Given, When, Then } from '../../Funciones Personalizadas/fixtures';
import { passwordAleatoria } from '../../Funciones Personalizadas/cuentas';
import { fijarHoy, leerToken, sembrarSesion } from '../../Funciones Personalizadas/sesion';
import { miCuenta } from '../comunes.steps';

// Inicio y cierre de sesión por la pantalla (el resto de los escenarios entra
// con la sesión ya sembrada; aquí se prueba el formulario en sí).

When('abro la app sin sesión', async ({ page, contexto }) => {
  await fijarHoy(page, contexto.hoy);
  await page.goto('/');
});

When('abro la app', async ({ page, contexto }) => {
  await fijarHoy(page, contexto.hoy);
  await page.goto('/');
});

When('abro la dirección {string}', async ({ page }, ruta: string) => {
  await page.goto(ruta);
});

Given('que mi sesión guardada tiene un token inválido', async ({ page }) => {
  await sembrarSesion(page, 'token.que-no.es-valido');
});

Given('que abro la pantalla de inicio de sesión', async ({ page, contexto, accesoPage }) => {
  await fijarHoy(page, contexto.hoy);
  await accesoPage.abrir();
});

Then('veo el formulario de inicio de sesión', async ({ page, accesoPage }) => {
  await expect(page).toHaveURL(/\/login$/);
  await accesoPage.esperarQueCargue();
  await expect(accesoPage.campoCorreo).toBeVisible();
  await expect(accesoPage.campoPassword).toBeVisible();
  await expect(accesoPage.botonEntrar).toBeEnabled();
});

When('inicio sesión con mi correo y mi contraseña', async ({ accesoPage, contexto }) => {
  const { email, password } = miCuenta(contexto);
  await accesoPage.iniciarSesion(email, password);
});

When('inicio sesión con mi correo y otra contraseña', async ({ accesoPage, contexto }) => {
  await accesoPage.iniciarSesion(miCuenta(contexto).email, passwordAleatoria());
});

Then('veo el error {string}', async ({ accesoPage }, mensaje: string) => {
  await accesoPage.debeMostrarError(mensaje);
});

Then('veo el Inicio con el saludo {string}', async ({ page, inicioPage }, saludo: string) => {
  await expect(page).toHaveURL(/\/$/);
  await inicioPage.esperarQueCargue();
  await expect(inicioPage.saludo).toHaveText(saludo);
});

Then('queda guardada una sesión', async ({ page }) => {
  expect(await leerToken(page), 'Debe guardarse el JWT en localStorage').toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
});

Then('no queda ninguna sesión guardada', async ({ page }) => {
  expect(await leerToken(page)).toBeNull();
});

When('cierro la sesión', async ({ ajustesPage }) => {
  await ajustesPage.esperarQueCargue();
  await ajustesPage.botonCerrarSesion.click();
});
