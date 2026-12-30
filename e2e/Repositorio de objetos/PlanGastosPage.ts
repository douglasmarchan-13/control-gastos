import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// Plan de gastos (/analisis/plan): frontend/src/pages/BudgetPage.tsx y components/BudgetSheet.tsx
export class PlanGastosPage extends BasePage {
  protected readonly ruta = '/analisis/plan';

  get titulo(): Locator {
    return this.page.getByRole('heading', { level: 1, name: 'Plan de gastos' });
  }

  /** Pestañas "Resumen" / "Plan de gastos" */
  seccion(nombre: string): Locator {
    return this.page.getByRole('navigation', { name: 'Secciones del análisis' }).getByRole('link', { name: nombre });
  }

  /** Barra de una categoría con límite */
  medidor(categoria: string): Locator {
    return this.page.getByTestId(`plan-${categoria}`);
  }

  categoriaSinLimite(categoria: string): Locator {
    return this.page.getByRole('button', { name: new RegExp(`${categoria}.*poner límite`) });
  }

  get gastado(): Locator {
    return this.page.getByTestId('plan-gastado');
  }

  get maximo(): Locator {
    return this.page.getByTestId('plan-maximo');
  }

  /** Tarjeta "Plan de gastos" del Inicio */
  get resumenInicio(): Locator {
    return this.page.getByTestId('inicio-plan');
  }

  get hoja(): Locator {
    return this.page.getByRole('dialog');
  }

  get errorHoja(): Locator {
    return this.hoja.getByRole('alert');
  }

  get botonQuitar(): Locator {
    return this.hoja.getByRole('button', { name: 'Quitar' });
  }

  async ponerLimite(categoria: string, valor: string, tipo: string): Promise<void> {
    await this.categoriaSinLimite(categoria).click();
    await this.hoja.getByRole('button', { name: tipo, exact: true }).click();
    await this.guardarLimite(valor);
  }

  async guardarLimite(valor: string): Promise<void> {
    await this.hoja.getByRole('textbox').fill(valor);
    await this.hoja.getByRole('button', { name: 'Guardar' }).click();
  }

  async esperarQueCargue(): Promise<void> {
    await expect(this.titulo).toBeVisible();
    await expect(this.page.getByRole('heading', { name: 'Sin límite' })).toBeVisible();
  }
}
