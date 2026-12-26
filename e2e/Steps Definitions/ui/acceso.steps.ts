import { expect } from '@playwright/test';
import { Given, When, Then } from '../../Funciones Personalizadas/fixtures';
import { correoUnico, passwordAleatoria } from '../../Funciones Personalizadas/cuentas';
import { fijarHoy, leerToken, sembrarSesion } from '../../Funciones Personalizadas/sesion';
import { miCuenta } from '../comunes.steps';

// Inicio de sesión, registro y cierre de sesión por la pantalla (el resto de los escenarios entra
// con la sesión ya sembrada; aquí se prueba el formulario en sí).

When('abro la app sin sesión', async ({ page, contexto }) => {
  await fijarHoy(page, contexto.hoy);
  await page.goto('/');
});

When('abro la app', async ({ page, contexto }) => {
  await fijarHoy(page, contexto.hoy);
  await page.goto('/');
});

Given('que mi sesión guardada tiene un token inválido', async ({ page }) => {
  await sembrarSesion(page, 'token.que-no.es-valido');
});

Given('que abro la pantalla de inicio de sesión', async ({ page, contexto, accesoPage }) => {
  await fijarHoy(page, contexto.hoy);
  await accesoPage.abrir();
});

Given('que abro la pantalla de registro', async ({ page, contexto, accesoPage }) => {
  await fijarHoy(page, contexto.hoy);
  await accesoPage.abrirRegistro();
});

Then('veo el formulario de inicio de sesión', async ({ page, accesoPage }) => {
  await expect(page).toHaveURL(/\/login$/);
  await accesoPage.esperarQueCargue();
  await expect(accesoPage.campoCorreo).toBeVisible();
  await expect(accesoPage.campoPassword).toBeVisible();
  await expect(accesoPage.botonEntrar).toBeEnabled();
});

Then('veo el formulario de registro', async ({ page, accesoPage }) => {
  await expect(page).toHaveURL(/\/registro$/);
  await expect(accesoPage.tituloRegistro).toBeVisible();
  await expect(accesoPage.campoNombre).toBeVisible();
  await expect(accesoPage.botonCrearCuenta).toBeEnabled();
});

When('toco el enlace {string}', async ({ accesoPage }, nombre: string) => {
  await accesoPage.enlace(nombre).click();
});

When('me registro con el nombre {string} y un correo nuevo', async ({ accesoPage }, nombre: string) => {
  await accesoPage.registrarse(nombre, correoUnico(), passwordAleatoria());
});

When('me registro con el nombre {string} y el correo de mi cuenta', async ({ accesoPage, contexto }, nombre: string) => {
  await accesoPage.registrarse(nombre, miCuenta(contexto).email, passwordAleatoria());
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
