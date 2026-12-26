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

### Backend por API (90 casos)

| Característica | Reglas que cubre |
| --- | --- |
| `salud` | `/health` público y con la BD arriba |
| `sesion` | 401 sin token o con token alterado; registro con 13 categorías; correo duplicado (409); correo en mayúsculas o con espacios; contraseña incorrecta; validaciones del registro; moneda ISO 4217; `PATCH /me` conserva el perfil |
| `categorias` | 13 por defecto ordenadas; crear y recortar el nombre; tipo esencial por defecto; nombre único sin importar mayúsculas; renombrar conserva el resto; eliminar sin gastos; no eliminar con gastos; validaciones |
| `gastos` | Crear con categoría anidada; filtro por rango (inclusive) y por categoría; orden por fecha; editar y cambiar de categoría; eliminar; validaciones del monto, la fecha y la categoría; categoría inexistente (404); id no UUID (400) |
| `ingresos` | Crear; filtro por rango; editar y eliminar; validaciones |
| `aislamiento` | Otra cuenta no ve, no edita ni elimina mis gastos, ingresos y categorías (404); no usa mi categoría; su reporte no incluye mis datos; mis datos quedan intactos |
| `reportes` | Totales, balance, tasa de ahorro y 50/30/20; límites de quincena (meses de 30 y 31 días, febrero normal y bisiesto, cambio de año); top 5; variación total y por categoría; proyección con gastos puntuales; recomendaciones `empty`, `no-income` y `deficit`; gastos hormiga; historial de 6 quincenas; rango de `count` (2 a 24) |

### Pantalla (44 escenarios × escritorio y celular)

| Característica | Qué hace la persona |
| --- | --- |
| `acceso` | Sin sesión va al login; registrarse; iniciar sesión; contraseña incorrecta; correo ya registrado; pasar de login a registro; cerrar sesión; token inválido |
| `registrar-movimiento` | Gasto desde el +; ingreso desde el Inicio; gasto sin descripción y de ayer; otra fecha; montos inválidos; sin categoría; cambiar de tipo; editar; eliminar con confirmación; cerrar sin guardar |
| `inicio` | Quincena vacía; disponible, % gastado, días restantes y gasto por día; disponible negativo y alerta al Análisis; quincena anterior y volver; barra de navegación |
| `movimientos` | Agrupado por día y en orden; filtro por categoría; pestaña de ingresos; quincena sin ingresos; quincena anterior |
| `analisis` | Quincena vacía; top 5 y variación; sin ingresos; déficit con ahorro posible; gastos hormiga |
| `ajustes` | Perfil y moneda; cambiar la moneda; crear una categoría y usarla; nombre repetido; no eliminar con gastos; eliminar sin gastos |

## 4. Hallazgos de la primera corrida (2026-12-25)

| Hallazgo | Estado |
| --- | --- |
| **Ajustes se quedaba en blanco al cambiar la moneda.** `PATCH /me` respondía el usuario sin `name`: el DTO trae `name: undefined` (con `target: ES2022` los campos de clase existen aunque no se manden) y `Object.assign` lo copiaba. La pantalla hacía `user.name.charAt(0)` y se caía | Corregido en `backend/src/users/users.service.ts`; lo cubren `sesion.feature` y `ajustes.feature` |
| La API limitaba todas las rutas a 120 peticiones por minuto y `/auth` a 10, sin forma de cambiarlo | Ahora se leen de `THROTTLE_LIMIT` y `THROTTLE_AUTH_LIMIT` (por defecto siguen en 120 y 10) |

## 5. Estado

Última corrida completa: **178 de 178 en verde** (90 de API + 44 × 2 de pantalla) en unos 2 minutos.
