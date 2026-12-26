import { expect, type Locator, type Page } from '@playwright/test';

// Hoja inferior para crear, editar o eliminar un gasto o ingreso: frontend/src/components/TransactionSheet.tsx
export class HojaMovimiento {
  constructor(private readonly page: Page) {}

  get hoja(): Locator {
    return this.page.getByRole('dialog');
  }

  get titulo(): Locator {
    return this.hoja.getByRole('heading', { level: 2 });
  }

  pestanaTipo(tipo: 'Gasto' | 'Ingreso'): Locator {
    return this.hoja.getByRole('tab', { name: tipo });
  }

  get monto(): Locator {
    return this.hoja.getByLabel('Monto', { exact: true });
  }

  /** Bloque "Categoría" (fieldset con legend): solo aparece en los gastos */
  get seccionCategoria(): Locator {
    return this.hoja.getByRole('group', { name: 'Categoría' });
  }

  /** Botón de una categoría (su nombre accesible no incluye el emoji, que es aria-hidden) */
  categoria(nombre: string): Locator {
    return this.hoja.getByRole('button', { name: nombre, exact: true });
  }

  get descripcion(): Locator {
    return this.hoja.getByLabel(/^Descripción/);
  }

  get nota(): Locator {
    return this.hoja.getByLabel(/^Nota/);
  }

  get fechaHoy(): Locator {
    return this.hoja.getByRole('button', { name: 'Hoy', exact: true });
  }

  get fechaAyer(): Locator {
    return this.hoja.getByRole('button', { name: 'Ayer', exact: true });
  }

  get otraFecha(): Locator {
    return this.hoja.getByLabel('Elegir otra fecha');
  }

  get botonGuardar(): Locator {
    return this.hoja.getByRole('button', { name: 'Guardar' });
  }

  get botonEliminar(): Locator {
    return this.hoja.getByRole('button', { name: 'Eliminar' });
  }

  get botonConfirmarEliminar(): Locator {
    return this.hoja.getByRole('button', { name: '¿Seguro?' });
  }

  get botonCerrar(): Locator {
    return this.hoja.getByRole('button', { name: 'Cerrar' });
  }

  get error(): Locator {
    return this.hoja.getByRole('alert');
  }

  async debeEstarAbierta(titulo: string): Promise<void> {
    await expect(this.hoja).toBeVisible();
    await expect(this.titulo).toHaveText(titulo);
  }

  async debeEstarCerrada(): Promise<void> {
    await expect(this.hoja).toBeHidden();
  }

  async llenar(datos: { monto?: string; categoria?: string; descripcion?: string; nota?: string; fecha?: string }) {
    if (datos.monto !== undefined) await this.monto.fill(datos.monto);
    if (datos.categoria) await this.categoria(datos.categoria).click();
    if (datos.descripcion !== undefined) await this.descripcion.fill(datos.descripcion);
    if (datos.nota !== undefined) await this.nota.fill(datos.nota);
    if (datos.fecha === 'Hoy') await this.fechaHoy.click();
    else if (datos.fecha === 'Ayer') await this.fechaAyer.click();
    else if (datos.fecha) await this.otraFecha.fill(datos.fecha);
  }

  async guardar(): Promise<void> {
    await this.botonGuardar.click();
  }

  /** Eliminar pide confirmación: el primer toque cambia el botón a "¿Seguro?" */
  async eliminar(): Promise<void> {
    await this.botonEliminar.click();
    await this.botonConfirmarEliminar.click();
  }
}
