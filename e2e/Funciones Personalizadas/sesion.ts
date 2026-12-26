import type { Page } from '@playwright/test';

// Sesión de la pantalla sin pasar por el formulario de login: el token de la cuenta del escenario
// se deja en localStorage (llave "cg.token", la misma que usa frontend/src/api/client.ts) antes de
// que cargue la app. El formulario se prueba aparte en acceso.feature.

export const LLAVE_TOKEN = 'cg.token';

/**
 * Deja el token antes de la primera carga. Se marca en sessionStorage para no volver a ponerlo
 * en recargas: así "Cerrar sesión" sigue funcionando dentro del mismo escenario.
 */
export async function sembrarSesion(page: Page, token: string): Promise<void> {
  await page.addInitScript(
    ({ llave, valor }) => {
      if (sessionStorage.getItem('e2e.sesion')) return;
      localStorage.setItem(llave, valor);
      sessionStorage.setItem('e2e.sesion', '1');
    },
    { llave: LLAVE_TOKEN, valor: token },
  );
}

export async function leerToken(page: Page): Promise<string | null> {
  return page.evaluate((llave) => localStorage.getItem(llave), LLAVE_TOKEN);
}

/**
 * Fija la fecha y hora del navegador (mediodía de ese día, para no depender de la zona horaria).
 * La app calcula "hoy", "ayer" y la quincena actual con el reloj del navegador.
 */
export async function fijarHoy(page: Page, fechaIso: string): Promise<void> {
  await page.clock.setFixedTime(new Date(`${fechaIso}T12:00:00-06:00`));
}
