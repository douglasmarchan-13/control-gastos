import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';
import { llavesDe } from '../../Funciones Personalizadas/api';
import { correoUnico, passwordAleatoria } from '../../Funciones Personalizadas/cuentas';
import { PerfilApi } from '../../Servicios API/PerfilApi';
import { describir, respuestaActual } from './comunes-api.steps';
import { miCuenta } from '../comunes.steps';

// Registro e inicio de sesión por API (POST /auth/register, POST /auth/login)

When('me registro por API con un correo nuevo', async ({ api, contexto }) => {
  contexto.datos.registro = { name: 'Registro E2E', email: correoUnico(), password: passwordAleatoria() };
  contexto.respuesta = await new PerfilApi(api.anonimo).registrar(contexto.datos.registro);
});

When('me registro por API con el correo de mi cuenta', async ({ api, contexto }) => {
  const { email } = miCuenta(contexto);
  contexto.respuesta = await new PerfilApi(api.anonimo).registrar({ name: 'Duplicado', email, password: passwordAleatoria() });
});

When('inicio sesión por API con mi correo en mayúsculas y con espacios', async ({ api, contexto }) => {
  const { email, password } = miCuenta(contexto);
  contexto.respuesta = await new PerfilApi(api.anonimo).iniciarSesion(`  ${email.toUpperCase()}  `, password);
});

When('inicio sesión por API con mi correo y otra contraseña', async ({ api, contexto }) => {
  contexto.respuesta = await new PerfilApi(api.anonimo).iniciarSesion(miCuenta(contexto).email, passwordAleatoria());
});

Then('la respuesta trae un accessToken y el usuario con moneda {string}', async ({ contexto }, moneda: string) => {
  const r = respuestaActual(contexto);
  expect(r.body?.accessToken, describir(r)).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
  expect(r.body.user).toMatchObject({
    name: contexto.datos.registro.name,
    email: contexto.datos.registro.email,
    currency: moneda,
  });
  expect(r.body.user.id).toBeTruthy();
});

Then('la respuesta no trae ningún dato de la contraseña', async ({ contexto }) => {
  const llaves = [...llavesDe(respuestaActual(contexto).body)].map((k) => k.toLowerCase());
  expect(llaves.filter((k) => k.includes('password') || k.includes('hash'))).toEqual([]);
});

Then('con ese token la cuenta tiene {int} categorías', async ({ api, contexto }, cantidad: number) => {
  const token = respuestaActual(contexto).body.accessToken as string;
  const r = await api.anonimo.conToken(token).get('/categories');
  expect(r.status, describir(r)).toBe(200);
  expect(r.body).toHaveLength(cantidad);
});

Then('la sesión es de mi cuenta', async ({ contexto }) => {
  const r = respuestaActual(contexto);
  expect(r.body?.accessToken, describir(r)).toBeTruthy();
  expect(r.body.user).toMatchObject({ id: miCuenta(contexto).id, email: miCuenta(contexto).email });
});

Then('la respuesta es de mi cuenta', async ({ contexto }) => {
  const r = respuestaActual(contexto);
  const cuenta = miCuenta(contexto);
  expect(r.body, describir(r)).toMatchObject({ id: cuenta.id, email: cuenta.email, name: cuenta.nombre });
});
