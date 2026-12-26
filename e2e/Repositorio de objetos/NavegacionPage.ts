import { expect, type Locator, type Page } from '@playwright/test';

// Partes compartidas por las pantallas con sesión: barra inferior (BottomNav.tsx) y
// selector de quincena (PeriodSwitcher.tsx).
export class NavegacionPage {
  constructor(private readonly page: Page) {}

  get barra(): Locator {
    return this.page.getByRole('navigation', { name: 'Navegación principal' });
  }

  enlace(nombre: string): Locator {
    return this.barra.getByRole('link', { name: nombre });
  }

  /** Botón + central: abre el formulario de gasto desde cualquier pantalla */
  get botonAgregar(): Locator {
    return this.barra.getByRole('button', { name: 'Agregar gasto' });
  }

  get quincenaAnterior(): Locator {
    return this.page.getByRole('button', { name: 'Quincena anterior' });
  }

  get quincenaSiguiente(): Locator {
    return this.page.getByRole('button', { name: 'Quincena siguiente' });
  }

  /** Etiqueta central del selector: "16 jul – 31 jul" + "Quincena actual" / "Toca para volver a hoy" */
  get etiquetaQuincena(): Locator {
    return this.page.getByTitle('Volver a la quincena actual');
  }

  async irA(nombre: string): Promise<void> {
    await this.enlace(nombre).click();
  }

  async debeEstarActivo(nombre: string): Promise<void> {
    await expect(this.enlace(nombre)).toHaveClass(/nav__item--active/);
  }
}
