import { Given } from '../Funciones Personalizadas/fixtures';
import type { Api, ContextoEscenario } from '../Funciones Personalizadas/fixtures';
import { resolverFecha } from '../Funciones Personalizadas/fechas';
import type { Cuenta } from '../Funciones Personalizadas/cuentas';
import { ClienteApi } from '../Funciones Personalizadas/api';
import { CategoriasApi } from '../Servicios API/CategoriasApi';
import { PlanGastosApi, type Limite } from '../Servicios API/PlanGastosApi';
import { MovimientosApi } from '../Servicios API/MovimientosApi';

// Pasos compartidos por la pantalla y el API: la cuenta del escenario, su fecha de "hoy" y los datos
// que se preparan por API antes de abrir una pantalla o de hacer la petición que se prueba.

export function miCuenta(contexto: ContextoEscenario): Cuenta {
  if (!contexto.cuenta) throw new Error('Falta el paso "Dado que tengo una cuenta nueva"');
  return contexto.cuenta;
}

export function miRegistrador(contexto: ContextoEscenario): Cuenta {
  if (!contexto.registrador) throw new Error('Falta el paso "Y que mi empresa tiene un registrador"');
  return contexto.registrador;
}

/** Gerente de una empresa nueva, y sus datos disponibles como {{empresa.id}} y {{cuenta.id}} */
export async function usarCuentaNueva(api: Api, contexto: ContextoEscenario): Promise<void> {
  contexto.cuenta = await api.cuentaNueva();
  contexto.cliente = api.de(contexto.cuenta);
  contexto.datos.cuenta = contexto.cuenta;
  contexto.datos.empresa = contexto.cuenta.empresa;
}

/** Cliente con MI cuenta (aunque el escenario esté usando la de otra persona) para preparar datos */
function preparador(contexto: ContextoEscenario, api: { de(c: Cuenta): ClienteApi }) {
  const cliente = api.de(miCuenta(contexto));
  return { categorias: new CategoriasApi(cliente), movimientos: new MovimientosApi(cliente) };
}

/** Id de una categoría por nombre, con caché por escenario */
async function idDeCategoria(contexto: ContextoEscenario, categorias: CategoriasApi, nombre: string) {
  contexto.datos.categorias ??= {};
  contexto.datos.categorias[nombre] ??= await categorias.idPorNombre(nombre);
  return contexto.datos.categorias[nombre] as string;
}

// --- Fecha y cuentas ---

Given('que hoy es {string}', async ({ contexto }, fecha: string) => {
  contexto.hoy = resolverFecha(fecha, contexto.hoy);
});

Given('que tengo una cuenta nueva', async ({ api, contexto }) => {
  await usarCuentaNueva(api, contexto);
});

Given('que otra persona tiene su propia cuenta', async ({ api, contexto }) => {
  contexto.otraCuenta = await api.cuentaNueva('Otra Persona');
  contexto.datos.otra = contexto.otraCuenta;
});

Given('que mi empresa tiene un registrador', async ({ api, contexto }) => {
  contexto.registrador = await api.registradorDe(miCuenta(contexto), 'Rita Registradora');
  contexto.datos.registrador = contexto.registrador;
});

// --- Datos preparados por API ---

Given(
  'que el registrador registró un gasto de {float} en {string} el {string} con la descripción {string}',
  async ({ api, contexto }, monto: number, categoria: string, fecha: string, descripcion: string) => {
    const { categorias } = preparador(contexto, api);
    contexto.datos.gastoRegistrador = await new MovimientosApi(api.de(miRegistrador(contexto))).crearGasto({
      amount: monto,
      description: descripcion,
      date: resolverFecha(fecha, contexto.hoy),
      categoryId: await idDeCategoria(contexto, categorias, categoria),
    });
  },
);

Given('que conozco las categorías de mi cuenta', async ({ api, contexto }) => {
  const { categorias } = preparador(contexto, api);
  contexto.datos.categorias = Object.fromEntries((await categorias.listar()).map((c) => [c.name, c.id]));
});

Given('que creé la categoría {string}', async ({ api, contexto }, nombre: string) => {
  const { categorias } = preparador(contexto, api);
  contexto.datos.categoria = await categorias.crear({ name: nombre });
});

Given(
  'que registré un gasto de {float} en {string} el {string} con la descripción {string}',
  async ({ api, contexto }, monto: number, categoria: string, fecha: string, descripcion: string) => {
    const { categorias, movimientos } = preparador(contexto, api);
    contexto.datos.gasto = await movimientos.crearGasto({
      amount: monto,
      description: descripcion,
      date: resolverFecha(fecha, contexto.hoy),
      categoryId: await idDeCategoria(contexto, categorias, categoria),
    });
  },
);

Given('que puse los límites:', async ({ api, contexto }, tabla) => {
  const { categorias } = preparador(contexto, api);
  const plan = new PlanGastosApi(api.de(miCuenta(contexto)));
  for (const fila of tabla.hashes() as Record<string, string>[]) {
    await plan.ponerLimite(await idDeCategoria(contexto, categorias, fila.categoria), {
      type: fila.tipo as Limite['type'],
      value: Number(fila.valor),
    });
  }
});

Given('que registré los gastos:', async ({ api, contexto }, tabla) => {
  const { categorias, movimientos } = preparador(contexto, api);
  contexto.datos.gastos = [];
  // En serie: el orden de creación decide el orden de los que caen el mismo día
  for (const fila of tabla.hashes() as Record<string, string>[]) {
    contexto.datos.gastos.push(
      await movimientos.crearGasto({
        amount: Number(fila.monto),
        description: fila.descripcion,
        date: resolverFecha(fila.fecha, contexto.hoy),
        categoryId: await idDeCategoria(contexto, categorias, fila.categoria),
      }),
    );
  }
});

Given(
  'que registré un ingreso de {float} el {string} con la descripción {string}',
  async ({ api, contexto }, monto: number, fecha: string, descripcion: string) => {
    const { movimientos } = preparador(contexto, api);
    contexto.datos.ingreso = await movimientos.crearIngreso({
      amount: monto,
      description: descripcion,
      date: resolverFecha(fecha, contexto.hoy),
    });
  },
);
