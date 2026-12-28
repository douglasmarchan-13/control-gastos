import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// Inicio de sesión (/login): frontend/src/pages/AuthPage.tsx
export class AccesoPage extends BasePage {
  protected readonly ruta = '/login';

  get tituloLogin(): Locator {
    return this.page.getByRole('heading', { name: 'Inicia sesión' });
  }

  get campoCorreo(): Locator {
    return this.page.getByLabel('Correo');
  }

  get campoPassword(): Locator {
    return this.page.getByLabel('Contraseña');
  }

  get botonEntrar(): Locator {
    return this.page.getByRole('button', { name: 'Entrar' });
  }

  get error(): Locator {
    return this.page.getByRole('alert');
  }

  async esperarQueCargue(): Promise<void> {
    await expect(this.tituloLogin).toBeVisible();
  }

  async iniciarSesion(email: string, password: string): Promise<void> {
    await this.escribir(this.campoCorreo, email);
    await this.escribir(this.campoPassword, password);
    await this.botonEntrar.click();
  }

  async debeMostrarError(mensaje: string): Promise<void> {
    await expect(this.error).toHaveText(mensaje);
    await expect(this.page).toHaveURL(/\/login$/);
  }
}
