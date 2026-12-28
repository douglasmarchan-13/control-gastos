import { defineConfig, devices } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { obtenerAmbiente } from './Ambientes/ambientes';

const ambiente = obtenerAmbiente();
const enCI = !!process.env.CI;
// EVIDENCIA=1 guarda traza, video y captura de toda prueba, pase o falle (lo activa test:allure).
// Sin ella solo se guardan de las que fallan: la corrida diaria es mucho más rápida y ligera.
const evidenciaCompleta = !!process.env.EVIDENCIA;

// bddgen convierte cada .feature en una prueba de Playwright dentro de .features-gen/
const testDir = defineBddConfig({
  features: 'Features/**/*.feature',
  steps: ['Steps Definitions/**/*.ts', 'Funciones Personalizadas/fixtures.ts'],
  language: 'es',
  // Un paso sin definición falla al generar, no a mitad de la corrida
  missingSteps: 'fail-on-gen',
  // En producción solo corre lo que no crea cuentas ni datos
  tags: ambiente.soloLectura ? '@solo-lectura' : undefined,
});

const puertoWeb = new URL(ambiente.baseUrl).port || '5181';
const puertoApi = new URL(ambiente.apiUrl).port || '3334';

export default defineConfig({
  testDir,
  // Borra los resultados de Allure de corridas anteriores (una vez por corrida)
  globalSetup: './Funciones Personalizadas/limpieza.ts',
  fullyParallel: true,
  forbidOnly: enCI,
  retries: enCI ? 2 : 0,
  workers: enCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [
    ['list'],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        // Pasos de Gherkin, acciones de Playwright y aserciones como pasos del reporte
        detail: true,
        suiteTitle: true,
        environmentInfo: {
          Ambiente: ambiente.nombre,
          'URL del frontend': ambiente.baseUrl,
          'URL del API': ambiente.apiUrl,
          'Sistema operativo': process.platform,
          Node: process.version,
        },
      },
    ],
  ],
  use: {
    baseURL: ambiente.baseUrl,
    locale: 'es-MX',
    // La app calcula "hoy" con la hora local del navegador; se fija la zona para que sea predecible
    timezoneId: 'America/Mexico_City',
    // Evidencia: traza, captura final y video (se adjuntan a Allure). Solo de las que fallan,
    // salvo con EVIDENCIA=1 (test:allure), que la guarda de todas.
    trace: evidenciaCompleta ? 'on' : 'retain-on-failure',
    screenshot: { mode: evidenciaCompleta ? 'on' : 'only-on-failure', fullPage: true },
    video: { mode: evidenciaCompleta ? 'on' : 'retain-on-failure', size: { width: 1280, height: 720 } },
    serviceWorkers: 'block',
  },
  projects: [
    // Backend por API: sin navegador, una sola vez (no depende del tamaño de pantalla)
    { name: 'api', grep: /@api/, use: { trace: 'off', screenshot: 'off', video: 'off' } },
    // Frontend: la app es mobile-first, así que el mismo set de pantalla corre en escritorio y en celular
    { name: 'escritorio', grepInvert: /@api/, use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', grepInvert: /@api/, use: { ...devices['Pixel 7'] } },
  ],
  // En local, Playwright levanta su propia API (BD aparte y límites de peticiones altos) y su propio
  // Vite apuntando a ella. Si ya están arriba en esos puertos, los reutiliza.
  webServer: ambiente.levantarServicios
    ? [
        {
          command: 'node scripts/api-de-pruebas.mjs',
          url: `${ambiente.apiUrl}/health`,
          reuseExistingServer: !enCI,
          timeout: 180_000,
          stdout: 'ignore',
          stderr: 'pipe',
          env: {
            E2E_API_PORT: puertoApi,
            E2E_WEB_ORIGIN: new URL(ambiente.baseUrl).origin,
            // Le ganan a los de backend/.env: la API los usa para crear el super administrador de pruebas
            SUPER_ADMIN_EMAIL: ambiente.superAdmin.email,
            SUPER_ADMIN_PASSWORD: ambiente.superAdmin.password,
          },
        },
        {
          // --bypass-lock: Vite no deja abrir un segundo servidor del proyecto si ya corre `npm run dev` (:5180)
          command: `npm run dev -- --port ${puertoWeb} --strictPort --bypass-lock`,
          cwd: '../frontend',
          url: ambiente.baseUrl,
          reuseExistingServer: !enCI,
          timeout: 120_000,
          // VITE_API_URL del proceso le gana a frontend/.env: el front llama directo a la API de pruebas
          env: { VITE_API_URL: ambiente.apiUrl },
        },
      ]
    : undefined,
});
