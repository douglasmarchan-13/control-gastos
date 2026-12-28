import { randomBytes } from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';
import type { Ambiente } from '../Ambientes/ambientes';
import { ClienteApi } from './api';

// Cuentas desechables: por cada cuenta nueva el super administrador crea por API una empresa y su
// gerente. Así los totales, las listas y las recomendaciones de un escenario nunca se mezclan con los
// de otro, aunque corran en paralelo.

export type Rol = 'manager' | 'employee';

export interface Cuenta {
  id: string;
  nombre: string;
  email: string;
  password: string;
  token: string;
  moneda: string;
  empresa: { id: string; nombre: string };
}

/** Identificador corto y único para correos y nombres de prueba */
export function idUnico(): string {
  return `${Date.now().toString(36)}${randomBytes(3).toString('hex')}`;
}

export function correoUnico(): string {
  return `e2e.${idUnico()}@pruebas.test`;
}

export function empresaUnica(): string {
  return `Empresa E2E ${idUnico()}`;
}

export function passwordAleatoria(): string {
  return `Clave-${randomBytes(6).toString('hex')}`;
}

let tokenSuperAdmin: string | undefined;

/** Token del super administrador del ambiente (un inicio de sesión por worker) */
export async function sesionSuperAdmin(request: APIRequestContext, ambiente: Ambiente): Promise<string> {
  if (!tokenSuperAdmin) {
    const { email, password } = ambiente.superAdmin;
    if (!email || !password) {
      throw new Error(`Faltan SUPER_ADMIN_EMAIL y SUPER_ADMIN_PASSWORD en Ambientes/.env.${ambiente.nombre}`);
    }
    const sesion = await new ClienteApi(request, ambiente).preparar('POST', '/auth/login', { email, password });
    tokenSuperAdmin = sesion.accessToken as string;
  }
  return tokenSuperAdmin;
}

/** Crea un usuario (por omisión, el gerente de una empresa nueva) e inicia su sesión */
export async function crearCuenta(
  request: APIRequestContext,
  ambiente: Ambiente,
  nombre = 'Prueba E2E',
  opciones: { empresa?: Cuenta['empresa']; rol?: Rol } = {},
): Promise<Cuenta> {
  const admin = new ClienteApi(request, ambiente, await sesionSuperAdmin(request, ambiente));
  let { empresa } = opciones;
  if (!empresa) {
    const creada = await admin.preparar('POST', '/admin/companies', { name: empresaUnica() });
    empresa = { id: creada.id, nombre: creada.name };
  }
  const email = correoUnico();
  const password = passwordAleatoria();
  await admin.preparar('POST', `/admin/companies/${empresa.id}/users`, {
    name: nombre,
    email,
    password,
    role: opciones.rol ?? 'manager',
  });
  const { accessToken, user } = await admin.conToken().preparar('POST', '/auth/login', { email, password });
  return { id: user.id, nombre, email, password, token: accessToken, moneda: user.currency, empresa };
}
