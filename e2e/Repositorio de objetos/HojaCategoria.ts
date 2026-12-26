import { expect, type Locator, type Page } from '@playwright/test';

// Hoja para crear, editar o eliminar una categoría: frontend/src/components/CategorySheet.tsx
export class HojaCategoria {
  constructor(private readonly page: Page) {}

  get hoja(): Locator {
    return this.page.getByRole('dialog');
  }

  get nombre(): Locator {
    return this.hoja.getByLabel('Nombre');
  }

  tipo(tipo: 'Esencial' | 'No esencial'): Locator {
    return this.hoja.getByRole('button', { name: tipo, exact: true });
  }

  icono(emoji: string): Locator {
    return this.hoja.getByRole('button', { name: emoji, exact: true });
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

  get error(): Locator {
    return this.hoja.getByRole('alert');
  }

  async debeEstarAbierta(titulo: string): Promise<void> {
    await expect(this.hoja.getByRole('heading', { name: titulo })).toBeVisible();
  }

  async crear(nombre: string, tipo: 'Esencial' | 'No esencial', icono?: string): Promise<void> {
    await this.nombre.fill(nombre);
    await this.tipo(tipo).click();
    if (icono) await this.icono(icono).click();
    await this.botonGuardar.click();
  }

  async eliminar(): Promise<void> {
    await this.botonEliminar.click();
    await this.botonConfirmarEliminar.click();
  }
}
