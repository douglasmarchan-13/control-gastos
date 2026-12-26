import { randomBytes } from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';
import type { Ambiente } from '../Ambientes/ambientes';

// Cuentas desechables: cada escenario registra la suya por API. Así los totales, las listas y las
// recomendaciones de un escenario nunca se mezclan con los de otro, aunque corran en paralelo.

export interface Cuenta {
  id: string;
  nombre: string;
  email: string;
  password: string;
  token: string;
  moneda: string;
}

/** Identificador corto y único para correos y nombres de prueba */
export function idUnico(): string {
  return `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
}

export function correoUnico(): string {
  return `e2e.${idUnico()}@pruebas.test`;
}

export function passwordAleatoria(): string {
  return `Clave-${randomBytes(6).toString('hex')}`;
}

/** Registra una cuenta nueva por API (POST /auth/register) y devuelve su sesión */
export async function crearCuenta(request: APIRequestContext, ambiente: Ambiente, nombre = 'Prueba E2E'): Promise<Cuenta> {
  const email = correoUnico();
  const password = passwordAleatoria();
  const r = await request.post(`${ambiente.apiUrl}/auth/register`, {
    data: { name: nombre, email, password },
    failOnStatusCode: false,
  });
  if (r.status() !== 201) {
    const pista = r.status() === 429 ? ' (límite de peticiones: la API de pruebas debe correr con THROTTLE_AUTH_LIMIT alto)' : '';
    throw new Error(`No se pudo registrar la cuenta de prueba: ${r.status()} ${await r.text()}${pista}`);
  }
  const { accessToken, user } = (await r.json()) as { accessToken: string; user: { id: string; currency: string } };
  return { id: user.id, nombre, email, password, token: accessToken, moneda: user.currency };
}
