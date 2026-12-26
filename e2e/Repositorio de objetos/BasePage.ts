import { expect, type Locator, type Page } from '@playwright/test';

// Base de todos los Page Objects: guarda la página y da las acciones comunes.
// Regla del repositorio: los localizadores viven en los Page Objects (nunca en los steps) y se
// buscan por rol accesible, etiqueta o texto; data-testid solo cuando no hay otra forma
// (los montos del Inicio, Movimientos y Análisis).
export abstract class BasePage {
  /** Ruta relativa a baseURL con la que se abre la pantalla */
  protected abstract readonly ruta: string;

  constructor(protected readonly page: Page) {}

  async abrir(): Promise<void> {
    await this.page.goto(this.ruta);
    await this.esperarQueCargue();
  }

  /** Cada pantalla define qué elemento confirma que ya se pintó */
  abstract esperarQueCargue(): Promise<void>;

  protected async escribir(campo: Locator, valor: string): Promise<void> {
    await campo.fill('');
    await campo.fill(valor);
  }

  /** Aviso flotante (toast) que muestra la app después de guardar o eliminar */
  async debeMostrarAviso(texto: string): Promise<void> {
    await expect(this.page.getByRole('status').getByText(texto, { exact: true })).toBeVisible();
  }

  /** Botón de la pantalla por su nombre accesible */
  boton(nombre: string): Locator {
    return this.page.getByRole('button', { name: nombre, exact: true });
  }

  async debeMostrarTexto(texto: string | RegExp): Promise<void> {
    await expect(this.page.getByText(texto).first()).toBeVisible();
  }

  /**
   * Monto con el mismo formato que la app (frontend/src/lib/format.ts: Intl 'es' con 2 decimales).
   * Se calcula dentro del navegador para usar exactamente el mismo Intl que la pantalla.
   */
  async dinero(valor: number, moneda = 'USD'): Promise<string> {
    return this.page.evaluate(
      ({ valor, moneda }) =>
        new Intl.NumberFormat('es', {
          style: 'currency',
          currency: moneda,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(valor),
      { valor, moneda },
    );
  }
}
