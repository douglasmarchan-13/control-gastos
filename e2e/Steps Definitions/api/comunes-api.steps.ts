import { expect } from '@playwright/test';
import { Given, When, Then } from '../../Funciones Personalizadas/fixtures';
import type { ContextoEscenario } from '../../Funciones Personalizadas/fixtures';
import { mensajesDeError, valorEn, type RespuestaApi } from '../../Funciones Personalizadas/api';
import { miCuenta, miRegistrador, usarCuentaNueva } from '../comunes.steps';

// Pasos genéricos del API. Las rutas y cuerpos pueden usar {{dato}}: se reemplaza por lo que dejó un
// paso "Dado" en contexto.datos (ids reales de la cuenta del escenario), así el .feature no lleva ids fijos.

/** Reemplaza {{nombre}} (y {{objeto.campo}}) por los datos del escenario */
export function resolver(texto: string, contexto: ContextoEscenario): string {
  return texto.replace(/\{\{([\w.]+)\}\}/g, (_, nombre: string) => {
    const valor = valorEn(contexto.datos, nombre);
    if (valor === undefined) throw new Error(`El escenario no preparó el dato {{${nombre}}}`);
    return String(valor);
  });
}

export function respuestaActual(contexto: ContextoEscenario): RespuestaApi {
  if (!contexto.respuesta) throw new Error('El escenario todavía no hizo ninguna petición al API');
  return contexto.respuesta;
}

export function describir(r: RespuestaApi): string {
  return `${r.metodo} ${r.ruta} → ${r.status} ${JSON.stringify(r.body)?.slice(0, 400) ?? ''}`;
}

export function cliente(contexto: ContextoEscenario) {
  if (!contexto.cliente) throw new Error('Falta el paso "Dado que uso el API ..."');
  return contexto.cliente;
}

/** Valor del JSON como texto, para comparar con la tabla del .feature (null → "null") */
function comoTexto(valor: unknown): string {
  if (valor === null) return 'null';
  if (typeof valor === 'object') return JSON.stringify(valor);
  return String(valor);
}

// --- Sesión ---

Given('que uso el API sin sesión', async ({ api, contexto }) => {
  contexto.cliente = api.anonimo;
});

Given('que uso el API con una cuenta nueva', async ({ api, contexto }) => {
  await usarCuentaNueva(api, contexto);
});

Given('que uso el API con la cuenta de la otra persona', async ({ api, contexto }) => {
  if (!contexto.otraCuenta) throw new Error('Falta el paso "Dado que otra persona tiene su propia cuenta"');
  contexto.cliente = api.de(contexto.otraCuenta);
});

When('uso el API con mi cuenta', async ({ api, contexto }) => {
  contexto.cliente = api.de(miCuenta(contexto));
});

Given('que uso el API con un token con la firma alterada', async ({ api, contexto }) => {
  // Un JWT con cabecera y datos válidos, pero firmado con otra clave
  const cuenta = await api.cuentaNueva();
  const [cabecera, datos] = cuenta.token.split('.');
  contexto.cliente = api.anonimo.conToken(`${cabecera}.${datos}.firmaFalsaQueNoCoincide`);
});

Given('que uso el API como super administrador', async ({ api, contexto }) => {
  contexto.cliente = await api.superAdmin();
});

When('uso el API con la cuenta del registrador', async ({ api, contexto }) => {
  contexto.cliente = api.de(miRegistrador(contexto));
});

// --- Peticiones ---

When('consulto {string}', async ({ contexto }, ruta: string) => {
  contexto.respuesta = await cliente(contexto).get(resolver(ruta, contexto));
});

When('envío un POST a {string} con:', async ({ contexto }, ruta: string, cuerpo: string) => {
  contexto.respuesta = await cliente(contexto).post(resolver(ruta, contexto), JSON.parse(resolver(cuerpo, contexto)));
});

When('envío un PATCH a {string} con:', async ({ contexto }, ruta: string, cuerpo: string) => {
  contexto.respuesta = await cliente(contexto).patch(resolver(ruta, contexto), JSON.parse(resolver(cuerpo, contexto)));
});

When('envío un DELETE a {string}', async ({ contexto }, ruta: string) => {
  contexto.respuesta = await cliente(contexto).delete(resolver(ruta, contexto));
});

/**
 * Método variable (en un Esquema): GET, PATCH o DELETE. El PATCH va con un cuerpo vacío, que es
 * válido para gastos, ingresos y categorías: así lo que se prueba es el acceso, no la validación.
 */
When('hago {word} a {string}', async ({ contexto }, metodo: string, ruta: string) => {
  const c = cliente(contexto);
  const url = resolver(ruta, contexto);
  if (metodo === 'GET') contexto.respuesta = await c.get(url);
  else if (metodo === 'DELETE') contexto.respuesta = await c.delete(url);
  else if (metodo === 'PATCH') contexto.respuesta = await c.patch(url, {});
  else throw new Error(`Método no soportado en el paso: ${metodo}`);
});

// --- Respuesta ---

Then('el API responde {int}', async ({ contexto }, codigo: number) => {
  const r = respuestaActual(contexto);
  expect(r.status, describir(r)).toBe(codigo);
});

/** El mensaje de error (o alguno, si son varios de validación) contiene el texto */
Then('el error dice {string}', async ({ contexto }, texto: string) => {
  const r = respuestaActual(contexto);
  const mensajes = mensajesDeError(r);
  expect(mensajes.some((m) => m.includes(texto)), `Se esperaba "${texto}" en ${JSON.stringify(mensajes)}`).toBe(true);
});

Then('la respuesta contiene:', async ({ contexto }, tabla) => {
  const r = respuestaActual(contexto);
  for (const { campo, valor } of tabla.hashes() as { campo: string; valor: string }[]) {
    expect(comoTexto(valorEn(r.body, campo)), `Campo "${campo}" en ${describir(r)}`).toBe(resolver(valor, contexto));
  }
});

Then('la lista tiene {int} elementos', async ({ contexto }, cantidad: number) => {
  const r = respuestaActual(contexto);
  expect(Array.isArray(r.body), describir(r)).toBe(true);
  expect(r.body).toHaveLength(cantidad);
});

Then('la lista está ordenada por {string}', async ({ contexto }, campo: string) => {
  const valores = (respuestaActual(contexto).body as any[]).map((x) => String(x[campo]));
  // Mismo orden que PostgreSQL con la intercalación por defecto: se compara contra la lista ordenada
  const ordenados = [...valores].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }));
  expect(valores).toEqual(ordenados);
});

Then('las descripciones de la lista son, en orden:', async ({ contexto }, tabla) => {
  const r = respuestaActual(contexto);
  const esperadas = (tabla.raw() as string[][]).map(([d]) => d);
  expect((r.body as any[]).map((x) => x.description), describir(r)).toEqual(esperadas);
});
