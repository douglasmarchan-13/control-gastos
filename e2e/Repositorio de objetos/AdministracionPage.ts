import { expect, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

// Panel del super administrador (/admin): CompaniesPage, CompanyPage, CompanySheet y UserSheet
export class AdministracionPage extends BasePage {
  protected readonly ruta = '/admin';

  get titulo(): Locator {
    return this.page.getByRole('heading', { level: 1, name: 'Empresas' });
  }

  empresa(nombre: string): Locator {
    return this.page.getByRole('link').filter({ hasText: nombre });
  }

  usuario(nombre: string): Locator {
    return this.page.locator('main ul').getByRole('button').filter({ hasText: nombre });
  }

  get hoja(): Locator {
    return this.page.getByRole('dialog');
  }

  get error(): Locator {
    return this.hoja.getByRole('alert');
  }

  get etiquetaSuspendida(): Locator {
    return this.page.locator('main').getByText('Suspendida', { exact: true });
  }

  async esperarQueCargue(): Promise<void> {
    await expect(this.titulo).toBeVisible();
  }

  async crearEmpresa(nombre: string, moneda: string): Promise<void> {
    await this.boton('Nueva empresa').click();
    await this.hoja.getByLabel('Nombre de la empresa').fill(nombre);
    await this.hoja.getByLabel('Moneda').selectOption(moneda);
    await this.guardar();
  }

  async abrirEmpresa(nombre: string): Promise<void> {
    await this.empresa(nombre).click();
    await expect(this.page.getByRole('heading', { level: 1, name: nombre })).toBeVisible();
  }

  async suspenderEmpresa(): Promise<void> {
    await this.boton('Editar empresa').click();
    await this.hoja.getByRole('button', { name: 'Suspender' }).click();
    await this.hoja.getByRole('button', { name: '¿Seguro?' }).click();
  }

  async crearUsuario(datos: { nombre: string; email: string; password: string; rol: string }): Promise<void> {
    await this.boton('Nuevo usuario').click();
    await this.hoja.getByLabel('Nombre').fill(datos.nombre);
    await this.hoja.getByLabel('Correo').fill(datos.email);
    await this.hoja.getByRole('button', { name: datos.rol, exact: true }).click();
    await this.hoja.getByLabel('Contraseña inicial').fill(datos.password);
    await this.guardar();
  }

  private async guardar(): Promise<void> {
    await this.hoja.getByRole('button', { name: 'Guardar' }).click();
  }
}
