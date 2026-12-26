import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// Ajustes (/ajustes): frontend/src/pages/SettingsPage.tsx
export class AjustesPage extends BasePage {
  protected readonly ruta = '/ajustes';

  get titulo(): Locator {
    return this.page.getByRole('heading', { level: 1, name: 'Ajustes' });
  }

  get moneda(): Locator {
    return this.page.getByLabel('Moneda');
  }

  get botonNuevaCategoria(): Locator {
    return this.page.getByRole('button', { name: 'Nueva' });
  }

  get listaCategorias(): Locator {
    return this.page.locator('main ul').filter({ has: this.page.getByRole('button') });
  }

  /** Fila de una categoría (nombre + "Esencial" / "No esencial"); abre su edición */
  categoria(nombre: string): Locator {
    return this.listaCategorias.getByRole('button').filter({ hasText: nombre });
  }

  get botonCerrarSesion(): Locator {
    return this.page.getByRole('button', { name: 'Cerrar sesión' });
  }

  async esperarQueCargue(): Promise<void> {
    await expect(this.titulo).toBeVisible();
    await expect(this.moneda).toBeVisible();
  }

  async cambiarMoneda(codigo: string): Promise<void> {
    await this.moneda.selectOption(codigo);
  }
}
