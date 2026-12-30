import { expect } from '@playwright/test';
import { Given, When, Then } from '../../Funciones Personalizadas/fixtures';
import { fijarHoy, sembrarSesion } from '../../Funciones Personalizadas/sesion';
import { miCuenta, usarCuentaNueva } from '../comunes.steps';

// Abrir pantallas con la sesión de la cuenta del escenario y moverse con la barra inferior.
// Los steps solo orquestan: los localizadores y las acciones viven en el Repositorio de objetos.

const RUTAS: Record<string, RegExp> = {
  Inicio: /\/$/,
  Movimientos: /\/movimientos$/,
  'Mis gastos': /\/movimientos$/,
  Análisis: /\/analisis$/,
  'Plan de gastos': /\/analisis\/plan$/,
  Ajustes: /\/ajustes$/,
};

Given('que abro la pantalla {string}', async ({ page, contexto, inicioPage, movimientosPage, analisisPage, planGastosPage, ajustesPage }, pantalla: string) => {
  const pantallas = { Inicio: inicioPage, Movimientos: movimientosPage, Análisis: analisisPage, 'Plan de gastos': planGastosPage, Ajustes: ajustesPage };
  const destino = pantallas[pantalla as keyof typeof pantallas];
  if (!destino) throw new Error(`Pantalla desconocida: "${pantalla}". Usa una de: ${Object.keys(pantallas).join(', ')}`);
  if (!contexto.datos.sesionSembrada) {
    await sembrarSesion(page, miCuenta(contexto).token);
    contexto.datos.sesionSembrada = true;
  }
  await fijarHoy(page, contexto.hoy);
  await destino.abrir();
});

Given('que entré a la app con una cuenta nueva', async ({ page, api, contexto, inicioPage }) => {
  await usarCuentaNueva(api, contexto);
  await sembrarSesion(page, miCuenta(contexto).token);
  contexto.datos.sesionSembrada = true;
  await fijarHoy(page, contexto.hoy);
  await inicioPage.abrir();
});

When('voy a {string} desde la barra de navegación', async ({ navegacion }, pantalla: string) => {
  await navegacion.irA(pantalla);
});

Then('estoy en la pantalla {string}', async ({ page }, pantalla: string) => {
  const ruta = RUTAS[pantalla];
  if (!ruta) throw new Error(`Pantalla desconocida: "${pantalla}"`);
  await expect(page).toHaveURL(ruta);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(pantalla === 'Inicio' ? 'Tu quincena' : pantalla);
});

Then('{string} queda marcado en la barra de navegación', async ({ navegacion }, pantalla: string) => {
  await navegacion.debeEstarActivo(pantalla);
});

When('toco el botón + de la barra de navegación', async ({ navegacion }) => {
  await navegacion.botonAgregar.click();
});

When('toco "Quincena anterior"', async ({ navegacion }) => {
  await navegacion.quincenaAnterior.click();
});

When('toco la etiqueta del selector de quincena', async ({ navegacion }) => {
  await navegacion.etiquetaQuincena.click();
});

Then('el selector de quincena dice {string} y {string}', async ({ navegacion }, rango: string, estado: string) => {
  await expect(navegacion.etiquetaQuincena).toContainText(rango);
  await expect(navegacion.etiquetaQuincena).toContainText(estado);
});

Then('veo el texto {string}', async ({ inicioPage }, texto: string) => {
  await inicioPage.debeMostrarTexto(texto);
});

Then('veo el aviso {string}', async ({ inicioPage }, texto: string) => {
  await inicioPage.debeMostrarAviso(texto);
});

When('toco el botón {string}', async ({ inicioPage }, nombre: string) => {
  await inicioPage.boton(nombre).click();
});
