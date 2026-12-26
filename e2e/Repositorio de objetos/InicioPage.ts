import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// Inicio (/): frontend/src/pages/HomePage.tsx
export class InicioPage extends BasePage {
  protected readonly ruta = '/';

  get titulo(): Locator {
    return this.page.getByRole('heading', { level: 1, name: 'Tu quincena' });
  }

  get saludo(): Locator {
    return this.page.getByText(/^Hola, /);
  }

  get disponible(): Locator {
    return this.page.getByTestId('inicio-disponible');
  }

  get ingresos(): Locator {
    return this.page.getByTestId('inicio-ingresos');
  }

  get gastos(): Locator {
    return this.page.getByTestId('inicio-gastos');
  }

  /** "Has gastado el 40% de tus ingresos" */
  get porcentajeGastado(): Locator {
    return this.page.getByText(/^Has gastado el \d+% de tus ingresos$/);
  }

  /** "Quedan N días · puedes gastar X por día" o "Último día de la quincena" */
  get piePeriodo(): Locator {
    return this.page.getByText(/^(Quedan \d+ días|Último día de la quincena)/);
  }

  get botonGasto(): Locator {
    return this.page.getByRole('button', { name: 'Gasto', exact: true });
  }

  get botonIngreso(): Locator {
    return this.page.getByRole('button', { name: 'Ingreso', exact: true });
  }

  private tarjeta(titulo: string): Locator {
    return this.page.locator('section').filter({ has: this.page.getByRole('heading', { name: titulo }) });
  }

  get ultimosMovimientos(): Locator {
    return this.tarjeta('Últimos movimientos');
  }

  get mayoresGastos(): Locator {
    return this.tarjeta('Mayores gastos');
  }

  /** Fila de un movimiento en "Últimos movimientos" (botón que abre la edición) */
  movimiento(titulo: string): Locator {
    return this.ultimosMovimientos.getByRole('button').filter({ hasText: titulo });
  }

  get sinMovimientos(): Locator {
    return this.page.getByText('Aún no hay movimientos en esta quincena');
  }

  /** Recomendación principal (enlaza al Análisis) */
  get recomendacionPrincipal(): Locator {
    return this.page.getByRole('link').filter({ has: this.page.locator('article') });
  }

  async esperarQueCargue(): Promise<void> {
    await expect(this.titulo).toBeVisible();
    await expect(this.disponible).toBeVisible();
  }
}
