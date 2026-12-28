import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';
import { llavesDe } from '../../Funciones Personalizadas/api';
import { passwordAleatoria } from '../../Funciones Personalizadas/cuentas';
import { PerfilApi } from '../../Servicios API/PerfilApi';
import { describir, respuestaActual } from './comunes-api.steps';
import { miCuenta } from '../comunes.steps';

// Inicio de sesión por API (POST /auth/login)

When('inicio sesión por API con mi correo en mayúsculas y con espacios', async ({ api, contexto }) => {
  const { email, password } = miCuenta(contexto);
  contexto.respuesta = await new PerfilApi(api.anonimo).iniciarSesion(`  ${email.toUpperCase()}  `, password);
});

When('inicio sesión por API con mi correo y mi contraseña', async ({ api, contexto }) => {
  const { email, password } = miCuenta(contexto);
  contexto.respuesta = await new PerfilApi(api.anonimo).iniciarSesion(email, password);
});

When('inicio sesión por API con mi correo y otra contraseña', async ({ api, contexto }) => {
  contexto.respuesta = await new PerfilApi(api.anonimo).iniciarSesion(miCuenta(contexto).email, passwordAleatoria());
});

Then('la respuesta no trae ningún dato de la contraseña', async ({ contexto }) => {
  const llaves = [...llavesDe(respuestaActual(contexto).body)].map((k) => k.toLowerCase());
  expect(llaves.filter((k) => k.includes('password') || k.includes('hash'))).toEqual([]);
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
