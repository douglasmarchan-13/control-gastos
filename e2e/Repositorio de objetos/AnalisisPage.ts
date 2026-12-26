import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// Análisis de la quincena (/analisis): frontend/src/pages/AnalysisPage.tsx
export class AnalisisPage extends BasePage {
  protected readonly ruta = '/analisis';

  get titulo(): Locator {
    return this.page.getByRole('heading', { level: 1, name: 'Análisis' });
  }

  /** "2da quincena de julio 2026", bajo el título (la gráfica de historial repite estas etiquetas) */
  get etiquetaPeriodo(): Locator {
    return this.page.locator('header').getByText(/^(1ra|2da) quincena de \p{L}+ \d{4}$/u);
  }

  get gastaste(): Locator {
    return this.page.getByTestId('analisis-gastaste');
  }

  /** "+50% vs anterior" / "sin datos previos" */
  get variacion(): Locator {
    return this.page.getByTestId('analisis-variacion');
  }

  get ahorro(): Locator {
    return this.page.getByTestId('analisis-ahorro');
  }

  get mayoresGastos(): Locator {
    return this.page.getByTestId('analisis-top-gastos').getByRole('listitem');
  }

  get seccionMejoras(): Locator {
    return this.page.getByRole('heading', { name: 'Dónde puedes mejorar' });
  }

  /** Tarjeta de una recomendación por su id del backend (insights.ts), p. ej. "no-income" */
  recomendacion(id: string): Locator {
    return this.page.getByTestId(`recomendacion-${id}`);
  }

  get sinGastos(): Locator {
    return this.page.getByText('Sin gastos en esta quincena');
  }

  get gastosHormiga(): Locator {
    return this.page.locator('section').filter({ has: this.page.getByRole('heading', { name: /Gastos hormiga/ }) });
  }

  async esperarQueCargue(): Promise<void> {
    await expect(this.titulo).toBeVisible();
    await expect(this.gastaste).toBeVisible();
  }
}
