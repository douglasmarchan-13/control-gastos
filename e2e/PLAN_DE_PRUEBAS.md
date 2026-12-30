# Plan de pruebas automatizadas — Mis Gastos

## 1. Alcance

Solo dos tipos de prueba, ambos desde fuera de la app:

| Tipo | Qué revisa | Dónde |
| --- | --- | --- |
| **E2E de pantalla** | La persona usa la app en Chrome de escritorio y en un celular (Pixel 7) | `Features/ui/` |
| **Backend por API** | Código HTTP y JSON de `/api`, sin navegador | `Features/api/` |

Fuera de alcance: pruebas de base de datos (SQL, revisar tablas) y nuevas pruebas unitarias. Las unitarias que ya existen en `backend/` (Jest: quincenas y reporte) se mantienen y corren con `npm test` desde la raíz.

## 2. Ambientes

| Ambiente | Frontend | API | Qué corre |
| --- | --- | --- | --- |
| `local` (por omisión) | :5181, lo levanta Playwright | :3334, lo levanta Playwright (BD `control_gastos_e2e`) | Todo |
| `qa` | `BASE_URL` | `API_URL` | Todo (crea cuentas desechables) |
| `produccion` | `BASE_URL` | `API_URL` | Solo `@solo-lectura` |

## 3. Cobertura

### Backend por API (149 casos)

| Característica | Reglas que cubre |
| --- | --- |
| `salud` | `/health` público y con la BD arriba |
| `sesion` | 401 sin token o con token alterado; sin registro público (404); rol, empresa y moneda en la sesión; correo en mayúsculas o con espacios; contraseña incorrecta; moneda ISO 4217; `PATCH /me` conserva el perfil |
| `categorias` | 14 por defecto ordenadas; crear y recortar el nombre; tipo esencial por defecto; nombre único sin importar mayúsculas; renombrar conserva el resto; eliminar sin gastos; no eliminar con gastos; validaciones |
| `gastos` | Crear con categoría anidada; filtro por rango (inclusive) y por categoría; orden por fecha; editar y cambiar de categoría; eliminar; validaciones del monto, la fecha y la categoría; categoría inexistente (404); id no UUID (400) |
| `ingresos` | Crear; filtro por rango; editar y eliminar; validaciones |
| `empresas` | Solo el super administrador gestiona empresas y usuarios; nombre y correo únicos; validaciones; suspender, desactivar y cambiar de rol con efecto inmediato |
| `roles` | El registrador solo ve y edita sus gastos, sin ingresos, reportes ni administración (403); el gerente ve todo y quién registró; el super administrador no ve movimientos |
| `aislamiento` | Otra empresa no ve, no edita ni elimina mis gastos, ingresos y categorías (404); no usa mi categoría; su reporte no incluye mis datos; mis datos quedan intactos |
| `reportes` | Totales, balance, tasa de ahorro y 50/30/20; límites de quincena (meses de 30 y 31 días, febrero normal y bisiesto, cambio de año); top 5; variación total y por categoría; proyección con gastos puntuales; recomendaciones `empty`, `no-income` y `deficit`; gastos hormiga; historial de 6 quincenas; rango de `count` (2 a 24); reporte por mes y por rango, periodos inválidos e historial por meses |
| `plan-gastos` | Máximo por % del ingreso y por monto fijo; orden y totales; umbrales (80 % y 100 %); quincena, mes y rango; % sin ingresos; reemplazar y quitar; eliminar la categoría; validaciones; otra empresa (404); registrador (403) |

### Pantalla (64 escenarios × escritorio y celular)

| Característica | Qué hace la persona |
| --- | --- |
| `acceso` | Sin sesión va al login; iniciar sesión; contraseña incorrecta; sin registro público; cerrar sesión; token inválido |
| `administracion` | Crear una empresa y su gerente, que entra; suspender; correo repetido; el super administrador no entra a movimientos |
| `registrador` | Registra un gasto y solo ve los suyos; no abre Inicio, Análisis ni el panel; Ajustes sin moneda ni categorías; el gerente ve quién registró |
| `registrar-movimiento` | Gasto desde el +; ingreso desde el Inicio; gasto sin descripción y de ayer; otra fecha; montos inválidos; sin categoría; cambiar de tipo; editar; eliminar con confirmación; cerrar sin guardar |
| `inicio` | Quincena vacía; disponible, % gastado, días restantes y gasto por día; disponible negativo y alerta al Análisis; quincena anterior y volver; barra de navegación |
| `movimientos` | Agrupado por día y en orden; filtro por categoría; pestaña de ingresos; quincena sin ingresos; quincena anterior |
| `periodo` | Ver por mes y volver; no avanzar más allá del actual; periodo desde - hasta; fechas al revés; el filtro se conserva en Análisis e Inicio; gráfica agrupada en periodos largos |
| `analisis` | Quincena vacía; top 5 y variación; sin ingresos; déficit con ahorro posible; gastos hormiga |
| `plan-gastos` | Poner un máximo por % y por monto; pasarse y verlo en el Inicio; vista por mes; cambiar y quitar; valores inválidos |
| `ajustes` | Perfil y moneda; cambiar la moneda; crear una categoría y usarla; nombre repetido; no eliminar con gastos; eliminar sin gastos |

## 4. Hallazgos de la primera corrida (2026-12-25)

| Hallazgo | Estado |
| --- | --- |
| **Ajustes se quedaba en blanco al cambiar la moneda.** `PATCH /me` respondía el usuario sin `name`: el DTO trae `name: undefined` (con `target: ES2022` los campos de clase existen aunque no se manden) y `Object.assign` lo copiaba. La pantalla hacía `user.name.charAt(0)` y se caía | Corregido en `backend/src/users/users.service.ts`; lo cubren `sesion.feature` y `ajustes.feature` |
| La API limitaba todas las rutas a 120 peticiones por minuto y `/auth` a 10, sin forma de cambiarlo | Ahora se leen de `THROTTLE_LIMIT` y `THROTTLE_AUTH_LIMIT` (por defecto siguen en 120 y 10) |
| **Una recarga o un corte de red borraba la sesión.** Si `/me` fallaba por cualquier motivo, la app eliminaba el token guardado (2026-12-26) | Corregido en `frontend/src/context/AuthContext.tsx`: solo un 401 la borra; lo detectó `registrador.feature` |

## 5. Estado

Estado al 2026-12-30: **277 casos en verde** (149 de API + 64 × 2 de pantalla), en unos 5 minutos.
