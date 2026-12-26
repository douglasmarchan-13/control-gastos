import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// Movimientos (/movimientos): frontend/src/pages/MovementsPage.tsx
export class MovimientosPage extends BasePage {
  protected readonly ruta = '/movimientos';

  get titulo(): Locator {
    return this.page.getByRole('heading', { level: 1, name: 'Movimientos' });
  }

  pestana(nombre: 'Gastos' | 'Ingresos'): Locator {
    return this.page.getByRole('tab', { name: nombre });
  }

  get filtroCategorias(): Locator {
    return this.page.getByRole('group', { name: 'Filtrar por categoría' });
  }

  /** Chip del filtro: "Todas" o "<icono> <categoría>" */
  chipFiltro(nombre: string): Locator {
    return this.filtroCategorias.getByRole('button').filter({ hasText: nombre });
  }

  /** "3 movimientos" */
  get cantidad(): Locator {
    return this.page.getByTestId('movimientos-cantidad');
  }

  get montoTotal(): Locator {
    return this.page.getByTestId('movimientos-monto');
  }

  /** Grupo de un día: encabezado "Hoy" / "Ayer" / "lun 13 jul" con su total */
  grupoDelDia(etiqueta: string): Locator {
    return this.page
      .locator('section')
      .filter({ has: this.page.getByRole('heading', { level: 2 }).filter({ hasText: etiqueta }) });
  }

  /** Solo la etiqueta de cada día ("Hoy", "Ayer", "lun 13 jul"), sin su total */
  get etiquetasDeDia(): Locator {
    return this.page.locator('main section h2 > span:first-child');
  }

  movimiento(titulo: string): Locator {
    return this.page.locator('main').getByRole('button').filter({ hasText: titulo });
  }

  get filas(): Locator {
    return this.page.locator('main ul li');
  }

  sinMovimientos(tipo: 'gastos' | 'ingresos'): Locator {
    return this.page.getByText(`Sin ${tipo} en esta quincena`);
  }

  async esperarQueCargue(): Promise<void> {
    await expect(this.titulo).toBeVisible();
    await expect(this.cantidad).toBeVisible();
  }
}
