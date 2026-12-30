import { test as base, createBdd } from 'playwright-bdd';
import { obtenerAmbiente, type Ambiente } from '../Ambientes/ambientes';
import { ClienteApi, type RespuestaApi } from './api';
import { crearCuenta, sesionSuperAdmin, type Cuenta } from './cuentas';
import { hoyIso } from './fechas';
import { AccesoPage } from '../Repositorio de objetos/AccesoPage';
import { NavegacionPage } from '../Repositorio de objetos/NavegacionPage';
import { InicioPage } from '../Repositorio de objetos/InicioPage';
import { HojaMovimiento } from '../Repositorio de objetos/HojaMovimiento';
import { MovimientosPage } from '../Repositorio de objetos/MovimientosPage';
import { AnalisisPage } from '../Repositorio de objetos/AnalisisPage';
import { PlanGastosPage } from '../Repositorio de objetos/PlanGastosPage';
import { AjustesPage } from '../Repositorio de objetos/AjustesPage';
import { AdministracionPage } from '../Repositorio de objetos/AdministracionPage';
import { HojaCategoria } from '../Repositorio de objetos/HojaCategoria';

// Fixtures: cada prueba recibe sus page objects y clientes del API ya construidos (sin "new" en los
// steps) y un estado propio por escenario (`contexto`) para pasar datos entre pasos.

export interface ContextoEscenario {
  /** Fecha "de hoy" del escenario (YYYY-MM-DD). Un paso puede fijarla; la pantalla la usa con page.clock */
  hoy: string;
  /** Cuenta desechable del escenario (la "mía") */
  cuenta?: Cuenta;
  /** Cuenta de otra empresa, para comprobar que una persona no ve los datos de otra */
  otraCuenta?: Cuenta;
  /** Registrador de MI empresa: solo registra gastos */
  registrador?: Cuenta;
  /** Datos preparados por los pasos "Dado"; las rutas y cuerpos del API los usan como {{nombre}} */
  datos: Record<string, any>;
  /** Cliente del API con la sesión activa del escenario */
  cliente?: ClienteApi;
  /** Última respuesta del API */
  respuesta?: RespuestaApi;
}

/** Acceso al API: anónimo, con una cuenta dada o con una cuenta nueva */
export interface Api {
  anonimo: ClienteApi;
  de(cuenta: Cuenta): ClienteApi;
  /** Gerente de una empresa nueva */
  cuentaNueva(nombre?: string): Promise<Cuenta>;
  /** Registrador de la empresa de esa cuenta */
  registradorDe(cuenta: Cuenta, nombre: string): Promise<Cuenta>;
  superAdmin(): Promise<ClienteApi>;
}

interface Fixtures {
  ambiente: Ambiente;
  contexto: ContextoEscenario;
  api: Api;
  accesoPage: AccesoPage;
  navegacion: NavegacionPage;
  inicioPage: InicioPage;
  hojaMovimiento: HojaMovimiento;
  movimientosPage: MovimientosPage;
  analisisPage: AnalisisPage;
  planGastosPage: PlanGastosPage;
  ajustesPage: AjustesPage;
  hojaCategoria: HojaCategoria;
  administracionPage: AdministracionPage;
}

export const test = base.extend<Fixtures>({
  ambiente: async ({}, use) => use(obtenerAmbiente()),
  contexto: async ({}, use) => use({ hoy: hoyIso(), datos: {} }),
  api: async ({ request, ambiente }, use) => {
    await use({
      anonimo: new ClienteApi(request, ambiente),
      de: (cuenta) => new ClienteApi(request, ambiente, cuenta.token),
      cuentaNueva: (nombre) => crearCuenta(request, ambiente, nombre),
      registradorDe: ({ empresa }, nombre) => crearCuenta(request, ambiente, nombre, { empresa, rol: 'employee' }),
      superAdmin: async () => new ClienteApi(request, ambiente, await sesionSuperAdmin(request, ambiente)),
    });
  },
  accesoPage: async ({ page }, use) => use(new AccesoPage(page)),
  navegacion: async ({ page }, use) => use(new NavegacionPage(page)),
  inicioPage: async ({ page }, use) => use(new InicioPage(page)),
  hojaMovimiento: async ({ page }, use) => use(new HojaMovimiento(page)),
  movimientosPage: async ({ page }, use) => use(new MovimientosPage(page)),
  analisisPage: async ({ page }, use) => use(new AnalisisPage(page)),
  planGastosPage: async ({ page }, use) => use(new PlanGastosPage(page)),
  ajustesPage: async ({ page }, use) => use(new AjustesPage(page)),
  administracionPage: async ({ page }, use) => use(new AdministracionPage(page)),
  hojaCategoria: async ({ page }, use) => use(new HojaCategoria(page)),
});

export const { Given, When, Then, Before, After, AfterStep } = createBdd(test);
