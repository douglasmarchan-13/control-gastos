import path from 'node:path';
import dotenv from 'dotenv';

// Configuración de cada ambiente. Aquí solo van datos que no son secretos (URLs, puertos);
// lo demás se lee de Ambientes/.env.<ambiente>, que está fuera del repositorio.
//
// El único usuario fijo es el super administrador: con él, cada escenario crea por API su propia empresa
// y su gerente desechables (correo e2e.<id>@pruebas.test), así ningún escenario ve los datos de otro.

export type NombreAmbiente = 'local' | 'qa' | 'produccion';

export interface Ambiente {
  nombre: NombreAmbiente;
  baseUrl: string;
  apiUrl: string;
  /**
   * Levantar con Playwright una API y un frontend propios de las pruebas (solo en local):
   * API en :3334 con límites de peticiones altos y BD aparte, y Vite en :5181 apuntando a ella.
   */
  levantarServicios: boolean;
  /** En producción solo corre lo marcado @solo-lectura: nada que cree cuentas o datos */
  soloLectura: boolean;
  /** Crea las empresas y usuarios de prueba. En qa se da con SUPER_ADMIN_EMAIL / SUPER_ADMIN_PASSWORD */
  superAdmin: { email: string; password: string };
}

const BASE: Record<NombreAmbiente, Omit<Ambiente, 'nombre'>> = {
  local: {
    baseUrl: 'http://localhost:5181',
    apiUrl: 'http://localhost:3334/api',
    levantarServicios: true,
    soloLectura: false,
    // Solo existe en la BD desechable de las pruebas (playwright.config.ts se la pasa a la API)
    superAdmin: { email: 'super.e2e@pruebas.test', password: 'Super-E2E-local' },
  },
  // QA y producción no tienen URL fija en el repositorio: se dan con BASE_URL / API_URL en su .env
  qa: { baseUrl: '', apiUrl: '', levantarServicios: false, soloLectura: false, superAdmin: { email: '', password: '' } },
  produccion: { baseUrl: '', apiUrl: '', levantarServicios: false, soloLectura: true, superAdmin: { email: '', password: '' } },
};

function leerNombre(): NombreAmbiente {
  const valor = (process.env.AMBIENTE ?? 'local').toLowerCase();
  if (valor in BASE) return valor as NombreAmbiente;
  throw new Error(`AMBIENTE desconocido: "${valor}". Usa uno de: ${Object.keys(BASE).join(', ')}`);
}

let cache: Ambiente | undefined;

/** Ambiente activo (variable AMBIENTE, por omisión "local"), con su .env ya cargado */
export function obtenerAmbiente(): Ambiente {
  if (cache) return cache;
  const nombre = leerNombre();
  // quiet: dotenv no imprime nada; el archivo es opcional (en CI las variables vienen del sistema)
  dotenv.config({ path: path.resolve(__dirname, `.env.${nombre}`), quiet: true });

  const base = BASE[nombre];
  const baseUrl = process.env.BASE_URL || base.baseUrl;
  const apiUrl = process.env.API_URL || base.apiUrl;
  if (!baseUrl || !apiUrl) {
    throw new Error(`Faltan BASE_URL y API_URL para el ambiente "${nombre}" (Ambientes/.env.${nombre})`);
  }
  const superAdmin = {
    email: process.env.SUPER_ADMIN_EMAIL || base.superAdmin.email,
    password: process.env.SUPER_ADMIN_PASSWORD || base.superAdmin.password,
  };
  cache = { ...base, nombre, baseUrl, apiUrl, superAdmin };
  return cache;
}
