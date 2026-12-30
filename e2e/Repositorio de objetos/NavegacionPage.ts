import { expect, type Locator, type Page } from '@playwright/test';

// Partes compartidas por las pantallas con sesión: barra inferior (BottomNav.tsx) y
// filtro de fechas por quincena, mes o periodo (PeriodSwitcher.tsx).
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

  /** Opciones del filtro: "Quincena", "Mes" o "Periodo" */
  tipoDePeriodo(tipo: string): Locator {
    return this.page.getByRole('group', { name: 'Filtrar por fecha' }).getByRole('button', { name: tipo, exact: true });
  }

  /** "Julio 2026" + "Mes actual" / "Toca para volver a hoy" */
  get etiquetaMes(): Locator {
    return this.page.getByTitle('Volver al mes actual');
  }

  get fechaDesde(): Locator {
    return this.page.getByLabel('Desde', { exact: true });
  }

  get fechaHasta(): Locator {
    return this.page.getByLabel('Hasta', { exact: true });
  }

  get avisoPeriodo(): Locator {
    return this.page.getByRole('main').getByRole('alert');
  }

  async irA(nombre: string): Promise<void> {
    await this.enlace(nombre).click();
  }

  async debeEstarActivo(nombre: string): Promise<void> {
    await expect(this.enlace(nombre)).toHaveClass(/nav__item--active/);
  }
}
