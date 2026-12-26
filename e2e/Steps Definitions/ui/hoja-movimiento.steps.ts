import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';

// Hoja de gasto / ingreso (TransactionSheet): registrar, validar, editar y eliminar.

Then('se abre la hoja {string}', async ({ hojaMovimiento }, titulo: string) => {
  await hojaMovimiento.debeEstarAbierta(titulo);
});

Then('la hoja se cierra', async ({ hojaMovimiento }) => {
  await hojaMovimiento.debeEstarCerrada();
});

Then('la hoja sigue abierta', async ({ hojaMovimiento }) => {
  await expect(hojaMovimiento.hoja).toBeVisible();
});

When('toco el botón {string} del Inicio', async ({ inicioPage }, boton: string) => {
  if (boton === 'Gasto') await inicioPage.botonGasto.click();
  else if (boton === 'Ingreso') await inicioPage.botonIngreso.click();
  else throw new Error(`El Inicio no tiene el botón rápido "${boton}"`);
});

When(
  'registro un gasto de {string} en {string} con la descripción {string}',
  async ({ hojaMovimiento }, monto: string, categoria: string, descripcion: string) => {
    await hojaMovimiento.llenar({ monto, categoria, descripcion });
    await hojaMovimiento.guardar();
  },
);

When(
  'registro un gasto de {string} en {string} sin descripción con la fecha {string}',
  async ({ hojaMovimiento }, monto: string, categoria: string, fecha: string) => {
    await hojaMovimiento.llenar({ monto, categoria, fecha });
    await hojaMovimiento.guardar();
  },
);

When(
  'registro un gasto de {string} en {string} con la descripción {string} y la fecha {string}',
  async ({ hojaMovimiento }, monto: string, categoria: string, descripcion: string, fecha: string) => {
    await hojaMovimiento.llenar({ monto, categoria, descripcion, fecha });
    await hojaMovimiento.guardar();
  },
);

When('registro un ingreso de {string} con la descripción {string}', async ({ hojaMovimiento }, monto: string, descripcion: string) => {
  await hojaMovimiento.llenar({ monto, descripcion });
  await hojaMovimiento.guardar();
});

When('escribo el monto {string}, elijo {string} y guardo', async ({ hojaMovimiento }, monto: string, categoria: string) => {
  await hojaMovimiento.llenar({ monto, categoria });
  await hojaMovimiento.guardar();
});

When('escribo el monto {string} y guardo sin elegir categoría', async ({ hojaMovimiento }, monto: string) => {
  await hojaMovimiento.llenar({ monto });
  await hojaMovimiento.guardar();
});

When('escribo el monto {string} sin guardar y cierro la hoja', async ({ hojaMovimiento }, monto: string) => {
  await hojaMovimiento.llenar({ monto });
  await hojaMovimiento.botonCerrar.click();
  await hojaMovimiento.debeEstarCerrada();
});

Then('la hoja muestra el error {string}', async ({ hojaMovimiento }, mensaje: string) => {
  await expect(hojaMovimiento.error).toHaveText(mensaje);
});

When('elijo el tipo {string} en la hoja', async ({ hojaMovimiento }, tipo: string) => {
  await hojaMovimiento.pestanaTipo(tipo as 'Gasto' | 'Ingreso').click();
});

Then('la hoja no pide categoría', async ({ hojaMovimiento }) => {
  await expect(hojaMovimiento.seccionCategoria).toBeHidden();
});

Then('la hoja ofrece la categoría {string}', async ({ hojaMovimiento }, categoria: string) => {
  await expect(hojaMovimiento.categoria(categoria)).toBeVisible();
});

When('abro el movimiento {string}', async ({ movimientosPage }, titulo: string) => {
  await movimientosPage.movimiento(titulo).click();
});

When('cambio el monto a {string} y guardo', async ({ hojaMovimiento }, monto: string) => {
  await hojaMovimiento.llenar({ monto });
  await hojaMovimiento.guardar();
});

When('toco "Eliminar" una vez', async ({ hojaMovimiento }) => {
  await hojaMovimiento.botonEliminar.click();
});

Then('el botón pide confirmación con "¿Seguro?"', async ({ hojaMovimiento }) => {
  await expect(hojaMovimiento.botonConfirmarEliminar).toBeVisible();
  await expect(hojaMovimiento.hoja).toBeVisible();
});

When('confirmo la eliminación', async ({ hojaMovimiento }) => {
  await hojaMovimiento.botonConfirmarEliminar.click();
});
