import { expect } from '@playwright/test';
import { Given, When, Then } from '../../Funciones Personalizadas/fixtures';
import { correoUnico, empresaUnica, passwordAleatoria, sesionSuperAdmin } from '../../Funciones Personalizadas/cuentas';
import { sembrarSesion } from '../../Funciones Personalizadas/sesion';
import { miCuenta } from '../comunes.steps';

// Panel del super administrador (/admin)

Given('que entré a la app como super administrador', async ({ page, request, ambiente, administracionPage }) => {
  await sembrarSesion(page, await sesionSuperAdmin(request, ambiente));
  await administracionPage.abrir();
});

When('creo una empresa nueva con moneda {string}', async ({ administracionPage, contexto }, moneda: string) => {
  contexto.datos.empresaNueva = empresaUnica();
  await administracionPage.crearEmpresa(contexto.datos.empresaNueva, moneda);
});

When('abro la empresa nueva', async ({ administracionPage, contexto }) => {
  await administracionPage.abrirEmpresa(contexto.datos.empresaNueva);
});

When('creo el usuario {string} con el rol {string}', async ({ administracionPage, contexto }, nombre: string, rol: string) => {
  contexto.datos.usuarioNuevo = { nombre, rol, email: correoUnico(), password: passwordAleatoria() };
  await administracionPage.crearUsuario(contexto.datos.usuarioNuevo);
});

When('creo un usuario con el correo de mi cuenta', async ({ administracionPage, contexto }) => {
  const { email } = miCuenta(contexto);
  await administracionPage.crearUsuario({ nombre: 'Duplicado', email, password: passwordAleatoria(), rol: 'Registrador' });
});

When('suspendo la empresa y confirmo', async ({ administracionPage }) => {
  await administracionPage.suspenderEmpresa();
});

When('cierro la sesión del panel', async ({ administracionPage }) => {
  await administracionPage.boton('Cerrar sesión').click();
});

When('entro con el usuario que creé', async ({ accesoPage, contexto }) => {
  await accesoPage.esperarQueCargue();
  await accesoPage.iniciarSesion(contexto.datos.usuarioNuevo.email, contexto.datos.usuarioNuevo.password);
});

Then('la empresa lista a {string} como {string}', async ({ administracionPage }, nombre: string, rol: string) => {
  await expect(administracionPage.usuario(nombre)).toContainText(rol);
});

Then('la empresa aparece como "Suspendida"', async ({ administracionPage }) => {
  await expect(administracionPage.etiquetaSuspendida).toBeVisible();
});

Then('el formulario del panel muestra el error {string}', async ({ administracionPage }, mensaje: string) => {
  await expect(administracionPage.error).toHaveText(mensaje);
});

Then('veo la lista de empresas', async ({ page, administracionPage }) => {
  await expect(page).toHaveURL(/\/admin$/);
  await administracionPage.esperarQueCargue();
});
