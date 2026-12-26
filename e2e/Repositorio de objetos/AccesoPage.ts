import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// Inicio de sesión (/login) y registro (/registro): frontend/src/pages/AuthPage.tsx
export class AccesoPage extends BasePage {
  protected readonly ruta = '/login';

  get tituloLogin(): Locator {
    return this.page.getByRole('heading', { name: 'Inicia sesión' });
  }

  get tituloRegistro(): Locator {
    return this.page.getByRole('heading', { name: 'Crea tu cuenta' });
  }

  get campoNombre(): Locator {
    return this.page.getByLabel('Nombre');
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

  get botonCrearCuenta(): Locator {
    return this.page.getByRole('button', { name: 'Crear cuenta' });
  }

  get enlaceRegistro(): Locator {
    return this.page.getByRole('link', { name: 'Regístrate' });
  }

  get enlaceLogin(): Locator {
    return this.page.getByRole('link', { name: 'Inicia sesión' });
  }

  enlace(nombre: string): Locator {
    return this.page.getByRole('link', { name: nombre });
  }

  get error(): Locator {
    return this.page.getByRole('alert');
  }

  async esperarQueCargue(): Promise<void> {
    await expect(this.tituloLogin).toBeVisible();
  }

  async abrirRegistro(): Promise<void> {
    await this.page.goto('/registro');
    await expect(this.tituloRegistro).toBeVisible();
  }

  async iniciarSesion(email: string, password: string): Promise<void> {
    await this.escribir(this.campoCorreo, email);
    await this.escribir(this.campoPassword, password);
    await this.botonEntrar.click();
  }

  async registrarse(nombre: string, email: string, password: string): Promise<void> {
    await this.escribir(this.campoNombre, nombre);
    await this.escribir(this.campoCorreo, email);
    await this.escribir(this.campoPassword, password);
    await this.botonCrearCuenta.click();
  }

  async debeMostrarError(mensaje: string): Promise<void> {
    await expect(this.error).toHaveText(mensaje);
    await expect(this.page).toHaveURL(/\/(login|registro)$/);
  }
}
