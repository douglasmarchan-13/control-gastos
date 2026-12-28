# Pruebas E2E — Playwright + BDD

Pruebas automáticas de Mis Gastos con **Playwright**, **TypeScript**, escenarios en **Gherkin (español)** vía [playwright-bdd](https://vitalets.github.io/playwright-bdd/) y el modelo **Page Object Model (POM)**. Hay dos tipos y nada más (ver `PLAN_DE_PRUEBAS.md`):

- **Frontend (`Features/ui/`)**: la persona usa la app en el navegador, en escritorio y en celular.
- **Backend por API (`Features/api/`)**: peticiones HTTP a `/api` y se revisa el código y el JSON. Nunca se lee ni se toca la base de datos: los datos se preparan por API.

Es un proyecto aparte (no es un workspace de la raíz): tiene su propio `package.json` y `node_modules`. Corre los comandos **dentro de `e2e/`** (o `npm run test:e2e` desde la raíz).

## Estructura

```
e2e/
├── Features/                  Escenarios en Gherkin (# language: es), uno por funcionalidad
│   ├── ui/                    Pantalla (proyectos escritorio y celular)
│   └── api/                   Backend por API (proyecto api, sin navegador)
├── Steps Definitions/         Pasos: solo orquestan page objects y servicios del API; nada de localizadores aquí
│   ├── comunes.steps.ts       Cuenta del escenario, "hoy" y datos preparados por API (gastos, ingresos, categorías)
│   ├── ui/ · api/             Pasos de cada tipo (api/comunes-api.steps.ts: peticiones, códigos, errores, JSON)
│   └── hooks.steps.ts         Hooks: Allure, revisar que el API responda, evidencia por paso
├── Repositorio de objetos/    Page Objects: localizadores y acciones de cada pantalla (heredan de BasePage)
├── Servicios API/             Rutas del API por módulo (CategoriasApi, MovimientosApi, ReportesApi, PerfilApi)
├── Ambientes/                 ambientes.ts (local · qa · produccion) + .env.<ambiente> (no se sube)
├── Funciones Personalizadas/  fixtures, api.ts (cliente HTTP), cuentas.ts (cuentas desechables), sesion.ts
│                              (token en localStorage y reloj del navegador), fechas, evidencias, Allure
├── scripts/api-de-pruebas.mjs Levanta la API de pruebas (BD aparte y límites de peticiones altos)
├── playwright.config.ts       Config de Playwright + bddgen + reporter de Allure + servidores de prueba
└── allurerc.mjs               Config del reporte Allure 3
```

## Primera vez

```bash
cd e2e
npm install
npx playwright install chromium
```

Requisitos: PostgreSQL arriba (`npm run db:up` desde la raíz) y `backend/.env` creado. Nada más: no hay usuarios que configurar.

## Correr

| Comando | Qué hace |
| --- | --- |
| `npm test` | Todo: proyectos `api`, `escritorio` y `celular` (~2 min) |
| `npm run test:rapido` | `api` + `escritorio` (sin celular): la corrida del día a día |
| `npm run test:api` · `test:ui` | Solo el backend por API · solo la pantalla (escritorio y celular) |
| `npm run test:smoke` | Solo `@smoke` |
| `npm run test:allure` | Corre y genera el reporte Allure con **evidencia completa**. Acepta filtros: `npm run test:allure -- --grep @smoke` |
| `npm run allure:abrir` | Abre el último reporte Allure |
| `npm run test:modo-ui` / `test:headed` | Modo UI de Playwright / navegador visible |
| `npm run test:qa` · `test:produccion` | Otro ambiente (`AMBIENTE=...`). En producción solo corre `@solo-lectura` |
| `npm run typecheck` | Revisa los tipos |

Filtrar por etiqueta: `npx playwright test --grep @gastos`; un solo proyecto: `--project=escritorio`. Después de editar un `.feature`, `npm test` ya corre `bddgen`; con `npx playwright test` a secas, corre antes `npx bddgen`.

## Cómo se aíslan los datos

- **Cada escenario usa su propia empresa y su gerente**, que crea por API el super administrador de pruebas (`e2e.<id>@pruebas.test`; en qa se da con `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD`). Los totales, listas y recomendaciones de un escenario nunca se mezclan con los de otro, aunque corran en paralelo, y no hay limpieza que hacer.
- **En local, Playwright levanta su propia API y su propio frontend** (`webServer` en `playwright.config.ts`):
  - API en `http://localhost:3334/api` (`scripts/api-de-pruebas.mjs`): compila el backend en `backend/dist-e2e/`, usa la base **`control_gastos_e2e`** (la crea si no existe; las migraciones corren solas) y sube `THROTTLE_LIMIT` / `THROTTLE_AUTH_LIMIT`. Con los límites de producción (120 por minuto, 10 en `/auth`) la suite recibiría 429.
  - Vite en `http://localhost:5181` con `VITE_API_URL` apuntando a esa API (`--bypass-lock` para convivir con tu `npm run dev` en :5180).
  - Tus datos de `control_gastos` y tus servidores de desarrollo (:3333 y :5180) no se tocan. Si los de prueba ya están arriba, se reutilizan.
- **La pantalla entra con la sesión ya puesta**: el token de la cuenta se deja en `localStorage` (`cg.token`) antes de cargar, sin llenar el login en cada escenario. El formulario se prueba aparte en `acceso.feature`.
- **"Hoy" es fijo por escenario**: `Dado que hoy es "2026-07-20"` fija el reloj del navegador (`page.clock`), así "Hoy", "Ayer", los días restantes y la quincena actual son siempre los mismos. En las tablas se puede escribir `hoy`, `ayer` u `hoy-3`.

## Selectores

Los localizadores viven solo en los Page Objects y se buscan por **rol accesible, etiqueta o texto** (la app está solo en español). `data-testid` únicamente donde no hay otra forma: los montos del Inicio (`inicio-disponible`, `inicio-ingresos`, `inicio-gastos`), Movimientos (`movimientos-cantidad`, `movimientos-monto`), Análisis (`analisis-gastaste`, `analisis-variacion`, `analisis-ahorro`, `analisis-top-gastos`) y cada recomendación (`recomendacion-<id>`, con el id de `backend/src/reports/insights.ts`).

Los montos esperados se formatean **dentro del navegador** con el mismo `Intl` que usa la app (`BasePage.dinero`), así que `12.5` se compara como `12,50 US$`.

## Reporte Allure y evidencias

- **Día a día** (`npm test`, `npx playwright test`): traza, video y captura **solo de lo que falla**, sin captura por paso. Es lo más rápido.
- **`npm run test:allure`** (pone `EVIDENCIA=1`): traza, video y captura de **toda** prueba y una captura al terminar cada paso Dado / Cuando / Entonces. En el API, cada paso adjunta la petición, el código y el JSON de la respuesta.
- `allure-results/` se borra al inicio de cada corrida (`Funciones Personalizadas/limpieza.ts`) y `test:allure` borra también `allure-report/` y `test-results/`. El historial de tendencias vive en `allure-history.jsonl`. Nada de eso se sube.
- No uses `allure run -- playwright test`: en Windows lanza la suite dos veces en paralelo. Por eso existe `ejecutar-con-allure.mjs`.

## Etiquetas

| Etiqueta | Para qué |
| --- | --- |
| `@api` | Escenario del backend por API (proyecto `api`, sin navegador). Los demás son de pantalla |
| `@smoke` | Lo crítico: corre en `test:smoke` y sale como severidad `critical` en Allure |
| `@solo-lectura` | No crea cuentas ni datos: es lo único que corre en `AMBIENTE=produccion` |
| `@acceso`, `@gastos`, `@reportes`… | Una por característica, para filtrar con `--grep` |

## Reglas para agregar pruebas

1. El escenario cita la regla de negocio (README o código) en la descripción de la `Característica`.
2. Si una prueba falla por un bug de la app, **se arregla la app, no la prueba**.
3. Los datos se preparan por API en pasos `Dado` (nunca con SQL) y cada escenario usa su propia cuenta.
4. Localizadores solo en `Repositorio de objetos/`; rutas del API solo en `Servicios API/` o en el `.feature`.
5. En componentes nuevos, prefiere roles y etiquetas accesibles; agrega `data-testid` solo si no hay otra forma.
