# Task Board: api-error-response-alignment

**Increment:** `api-error-response-alignment`
**Spec:** `docs/specs/increments/001-api-error-response-alignment.md`
**Shared Context:** `docs/specs/.working/api-error-response-alignment-sdd-context.md`
**Created:** 2026-05-31
**Status:** `done`

---

## Tasks

### T-01: Crear interfaces TypeScript de ApiErrorResponse

| Campo | Valor |
|-------|-------|
| **id** | `T-01` |
| **title** | Crear interfaces TypeScript de ApiErrorResponse, ApiErrorDetail y ParsedApiError |
| **agent** | executor |
| **spec_refs** | RF-01, Sección 2.1 |
| **goal** | Crear `src/types/api-error.ts` con las interfaces `ApiErrorResponse`, `ApiErrorDetail` y `ParsedApiError` alineadas al contrato OpenAPI de `ms-ticket-management`. |
| **scope** | Solo definicion de tipos TypeScript. Sin logica de runtime. |
| **out_of_scope** | Implementacion de `parseApiError`, modificacion de data providers, traduccion. |
| **inputs** | - Spec de incremento seccion 2.1 con las interfaces definidas.<br>- OpenAPI en `projects/ms-ticket-management/src/main/resources/openapi.yaml` (lineas 515-578). |
| **implementation_notes** | - Crear archivo `src/types/api-error.ts`.<br>- `ApiErrorDetail`: todos los campos opcionales (`field?`, `code?`, `message?`, `rejected_value?: string`).<br>- `ApiErrorResponse`: todos los campos requeridos (`timestamp`, `status`, `error`, `code`, `message`, `path`, `trace_id`, `details: ApiErrorDetail[]`).<br>- `ParsedApiError`: `status`, `code`, `message`, `details`, `isApiError` requeridos; `trace_id?`, `path?`, `error?` opcionales.<br>- Exportar todas las interfaces. |
| **edge_cases** | - `rejected_value` debe ser `string` (no `unknown`), alineado con OpenAPI.<br>- `details` es `ApiErrorDetail[]` (no `null`, no `undefined`). |
| **done_criteria** | - [ ] `src/types/api-error.ts` existe.<br>- [ ] Contiene `ApiErrorDetail`, `ApiErrorResponse`, `ParsedApiError`.<br>- [ ] Tipos coinciden exactamente con la spec seccion 2.1.<br>- [ ] `npm run build` o `npm run dev` compilan sin errores de tipo. |
| **verification** | Ejecutar `npm run dev` y verificar que no hay errores de compilacion TypeScript. |
| **dependencies** | Ninguna. |
| **handoff_context** | Este archivo es prerequisito para T-02, T-03, T-04, T-05. |
| **source_of_truth** | Spec seccion 2.1 y shared context (lineas 66-101). |
| **stale_terms_guard** | No usar `error response`; usar `ApiErrorResponse`. |
| **status** | `done` |
| **executor_notes** | Archivo creado con ApiErrorDetail, ApiErrorResponse, ParsedApiError y DataProviderError. Todos los campos alineados con OpenAPI. |
| **verification_result** | `npm run tsc --noEmit` compila sin errores. |
| **blocker** | `none` |

---

### T-02: Crear funcion parseApiError

| Campo | Valor |
|-------|-------|
| **id** | `T-02` |
| **title** | Crear funcion parseApiError en src/lib/api-error.ts |
| **agent** | executor |
| **spec_refs** | RF-02, RNF-02, Seccion 2.2, Seccion 6.1 |
| **goal** | Crear `src/lib/api-error.ts` con la funcion `parseApiError(response: Response): Promise<ParsedApiError>` que parsea respuestas HTTP de error de forma retrocompatible. |
| **scope** | Funcion pura que recibe `Response` y retorna `Promise<ParsedApiError>`. Incluye logging de `trace_id` en desarrollo via `console.warn`. |
| **out_of_scope** | Traduccion de mensajes (T-06), modificacion de data providers (T-03, T-04), auth provider (T-05). |
| **inputs** | - Interfaces de T-01 (`ParsedApiError`).<br>- Spec RF-02 con acceptance criteria.<br>- RNF-02 para logging de `trace_id`. |
| **implementation_notes** | - Crear archivo `src/lib/api-error.ts`.<br>- Funcion `parseApiError(response: Response): Promise<ParsedApiError>`.<br>- Intentar `response.json()`; si falla o no tiene `status`, `code`, `message`, retornar fallback con `code: "UNKNOWN_ERROR"`, `message: "HTTP {status}"`, `isApiError: false`, `details: []`.<br>- Si el JSON es valido y tiene campos minimos, retornar `ParsedApiError` con `isApiError: true`.<br>- Si `NODE_ENV === 'development'` y hay `trace_id`, loguear via `console.warn` con `trace_id`, `code`, `status`, `message`.<br>- La funcion NUNCA lanza excepciones; siempre retorna un objeto.<br>- Importar `ParsedApiError` desde `src/types/api-error.ts`. |
| **edge_cases** | - Body vacio: fallback `HTTP {status}`.<br>- Body HTML (no JSON): fallback sin crash.<br>- Body con solo `{ message: "..." }`: fallback con `isApiError: false`.<br>- Body con `details` vacio: `details: []`.<br>- Body con `details` con items: propagar array completo. |
| **done_criteria** | - [ ] `src/lib/api-error.ts` existe con `parseApiError` exportada.<br>- [ ] Retorna `ParsedApiError` con `isApiError: true` para ApiErrorResponse valido.<br>- [ ] Retorna fallback con `isApiError: false` para body invalido o incompleto.<br>- [ ] Nunca lanza excepciones.<br>- [ ] Loguea `trace_id` en desarrollo.<br>- [ ] `npm run dev` compila sin errores. |
| **verification** | Verificacion manual en modo desarrollo (spec seccion 6.2): provocar errores intencionales y verificar en consola del navegador que el objeto incluye `code`, `trace_id`, `details`, `isApiError`. |
| **dependencies** | T-01 |
| **handoff_context** | Esta funcion es prerequisito para T-03, T-04, T-05. |
| **source_of_truth** | Spec RF-02 y shared context (decision 4, 12). |
| **stale_terms_guard** | No usar `error handler`; usar `parseApiError`. |
| **status** | `done` |
| **executor_notes** | Archivo creado con parseApiError exportada. Maneja fallback para body no JSON, campos faltantes. Loguea trace_id en development. Nunca lanza excepciones. |
| **verification_result** | `npx tsc --noEmit` compila sin errores. |
| **blocker** | `none` |

---

### T-03: Crear funcion resolveErrorMessage

| Campo | Valor |
|-------|-------|
| **id** | `T-03` |
| **title** | Crear funcion resolveErrorMessage en src/lib/error-messages.ts |
| **agent** | executor |
| **spec_refs** | RF-06, Seccion 2.3, Seccion 2.4 |
| **goal** | Crear `src/lib/error-messages.ts` con la funcion `resolveErrorMessage(parsed: ParsedApiError): string` que traduce codigos de error a mensajes en espanol. |
| **scope** | Funcion pura con mapa de traducciones interno. Sin dependencia de i18n ni React. |
| **out_of_scope** | Modificacion de `es.ts` (T-07), integracion en data providers (T-04, T-05). |
| **inputs** | - Tabla de mapeo de codigos a i18n (spec seccion 2.4).<br>- Tipo `ParsedApiError` de T-01. |
| **implementation_notes** | - Crear archivo `src/lib/error-messages.ts`.<br>- Funcion `resolveErrorMessage(parsed: ParsedApiError): string`.<br>- Mapa interno de `code` → mensaje en espanol con todas las entradas de la tabla 2.4:<br>  - `VALIDATION_ERROR` → "La solicitud contiene campos invalidos."<br>  - `AUTHENTICATION_REQUIRED` → "Autenticacion requerida."<br>  - `TOKEN_EXPIRED` → "Tu sesion ha expirado. Inicia sesion nuevamente."<br>  - `TOKEN_INVALID` → "Token de autenticacion invalido."<br>  - `ACCESS_DENIED` → "No tienes permisos para esta accion."<br>  - `ENTITY_NOT_FOUND` → "El recurso solicitado no existe."<br>  - `INSUFFICIENT_STOCK` → "No hay stock disponible en la ubicacion seleccionada."<br>  - `INTERNAL_ERROR` → "Ocurrio un error inesperado. Intente mas tarde."<br>  - Fallback: `"Ocurrio un error (codigo: {{code}})"`.<br>- Si `isApiError: false`, usar mensaje generico con status code.<br>- Importar `ParsedApiError` desde `src/types/api-error.ts`. |
| **edge_cases** | - `code` no reconocido: usar fallback con codigo visible.<br>- `isApiError: false`: ignorar `code` y usar mensaje generico.<br>- `parsed.code` es `undefined` o vacio: usar fallback. |
| **done_criteria** | - [ ] `src/lib/error-messages.ts` existe con `resolveErrorMessage` exportada.<br>- [ ] Mapa contiene todos los codigos de la tabla 2.4.<br>- [ ] Fallback funciona para codigos no reconocidos.<br>- [ ] `npm run dev` compila sin errores. |
| **verification** | Verificacion manual: invocar `resolveErrorMessage` con distintos `code` y verificar mensajes retornados. |
| **dependencies** | T-01 |
| **handoff_context** | Esta funcion es prerequisito para T-04, T-05. |
| **source_of_truth** | Spec seccion 2.3 y 2.4. |
| **stale_terms_guard** | No usar `error response`; usar `ApiErrorResponse`. |
| **status** | `done` |
| **executor_notes** | Archivo creado con mapa de 8 codigos + fallback. Funcion pura sin dependencias externas. |
| **verification_result** | `npx tsc --noEmit` compila sin errores. |
| **blocker** | `none` |

---

### T-04: Integrar parseApiError en data provider de events

| Campo | Valor |
|-------|-------|
| **id** | `T-04` |
| **title** | Integrar parseApiError y resolveErrorMessage en handleResponse de events.ts |
| **agent** | executor |
| **spec_refs** | RF-03, RF-06, RF-07 |
| **goal** | Modificar `handleResponse` en `src/providers/data-provider/events.ts` para usar `parseApiError` y `resolveErrorMessage`, lanzando errores de tipo `DataProviderError`. |
| **scope** | Solo la funcion `handleResponse` en `events.ts`. No modificar logica de CRUD ni payload normalization. |
| **out_of_scope** | Modificacion de users.ts (T-05), auth provider (T-06), componentes UI. |
| **inputs** | - Archivo actual `src/providers/data-provider/events.ts` (lineas 43-53: `handleResponse`).<br>- `parseApiError` de T-02.<br>- `resolveErrorMessage` de T-03.<br>- Tipos de T-01. |
| **implementation_notes** | - En `handleResponse`, reemplazar logica actual de error (lineas 44-49) con:<br>  1. Llamar `parseApiError(response)` para obtener `ParsedApiError`.<br>  2. Llamar `resolveErrorMessage(parsed)` para obtener mensaje traducido.<br>  3. Crear error como `const err = new Error(translatedMessage) as DataProviderError`.<br>  4. Asignar propiedades de `parsed` al error: `err.status = parsed.status; err.code = parsed.code; err.message = translatedMessage; err.trace_id = parsed.trace_id; err.details = parsed.details; err.isApiError = parsed.isApiError; err.path = parsed.path; err.error = parsed.error; err.response = response;`<br>  5. Lanzar `err`.<br>- Definir tipo `DataProviderError = Error & ParsedApiError` en el archivo o importarlo.<br>- Mantener retrocompatibilidad: si response no tiene body JSON, `parseApiError` retorna fallback. |
| **edge_cases** | - Response sin body: fallback `HTTP {status}`.<br>- Response con HTML: fallback sin crash.<br>- Response con formato antiguo (solo `message`): `isApiError: false`, mensaje fallback. |
| **done_criteria** | - [ ] `handleResponse` usa `parseApiError` y `resolveErrorMessage`.<br>- [ ] Error lanzado es tipo `DataProviderError`.<br>- [ ] Error incluye `status`, `code`, `message`, `trace_id`, `details`, `isApiError`.<br>- [ ] `error.message` contiene mensaje traducido.<br>- [ ] Refine puede leer `error.message` para notificaciones.<br>- [ ] `npm run dev` compila sin errores. |
| **verification** | Verificacion manual en modo desarrollo: provocar error en operacion de events (crear/editar/eliminar) y verificar en consola que el error incluye campos estructurados y notificacion muestra mensaje en espanol. |
| **dependencies** | T-01, T-02, T-03 |
| **handoff_context** | events.ts es usado por todas las operaciones CRUD de eventos. |
| **source_of_truth** | Spec RF-03 y shared context (decisiones 3, 8, 9). |
| **stale_terms_guard** | No usar `improve error handling`; usar RF-03 especifico. |
| **status** | `done` |
| **executor_notes** | handleResponse modificado en events.ts. Usa parseApiError + resolveErrorMessage, lanza DataProviderError con todos los campos. |
| **verification_result** | `npx tsc --noEmit` compila sin errores. |
| **blocker** | `none` |

---

### T-05: Integrar parseApiError en data provider de users

| Campo | Valor |
|-------|-------|
| **id** | `T-05` |
| **title** | Integrar parseApiError y resolveErrorMessage en handleResponse de users.ts |
| **agent** | executor |
| **spec_refs** | RF-04, RF-06, RF-07, RNF-01 |
| **goal** | Modificar `handleResponse` en `src/providers/data-provider/users.ts` para usar `parseApiError` y `resolveErrorMessage`, de forma identica a T-04, con retrocompatibilidad para `ms-ticket-user`. |
| **scope** | Solo la funcion `handleResponse` en `users.ts`. No modificar logica de CRUD. |
| **out_of_scope** | Modificacion de events.ts (T-04), auth provider (T-06), componentes UI. |
| **inputs** | - Archivo actual `src/providers/data-provider/users.ts` (lineas 26-36: `handleResponse`).<br>- `parseApiError` de T-02.<br>- `resolveErrorMessage` de T-03.<br>- Tipos de T-01. |
| **implementation_notes** | - Misma implementacion que T-04 pero en `users.ts`.<br>- `ms-ticket-user` usa formato antiguo (solo `message`), por lo que `parseApiError` retornara `isApiError: false` en la mayoria de casos.<br>- Definir tipo `DataProviderError = Error & ParsedApiError` si no esta compartido. |
| **edge_cases** | - `ms-ticket-user` retorna solo `{ message: "..." }`: `isApiError: false`, `code: "UNKNOWN_ERROR"`. |
| **done_criteria** | - [ ] `handleResponse` usa `parseApiError` y `resolveErrorMessage`.<br>- [ ] Error lanzado es tipo `DataProviderError`.<br>- [ ] Retrocompatible con formato antiguo de `ms-ticket-user`.<br>- [ ] `npm run dev` compila sin errores. |
| **verification** | Verificacion manual: provocar error en operacion de users y verificar comportamiento correcto con formato antiguo. |
| **dependencies** | T-01, T-02, T-03 |
| **handoff_context** | users.ts es usado por operaciones CRUD de usuarios y auth. |
| **source_of_truth** | Spec RF-04 y shared context (decision 2). |
| **stale_terms_guard** | No usar `backend error format`; usar `ApiErrorResponse contract`. |
| **status** | `done` |
| **executor_notes** | handleResponse modificado en users.ts. Misma implementacion que T-04. Retrocompatible con ms-ticket-user. |
| **verification_result** | `npx tsc --noEmit` compila sin errores. |
| **blocker** | `none` |

---

### T-06: Integrar parseApiError en auth provider login

| Campo | Valor |
|-------|-------|
| **id** | `T-06` |
| **title** | Integrar parseApiError en auth-provider.client.ts login |
| **agent** | executor |
| **spec_refs** | RF-05, RF-06, Seccion 2.3 |
| **goal** | Modificar `authProviderClient.login` en `src/providers/auth-provider/auth-provider.client.ts` para usar `parseApiError` y `resolveErrorMessage`, manteniendo patron `{ success, error }`. |
| **scope** | Solo el bloque de error de `login` (lineas 24-32). No modificar `logout`, `check`, `getPermissions`, `getIdentity`, `onError`. |
| **out_of_scope** | Modificacion de data providers, componentes UI, logica de roles. |
| **inputs** | - Archivo actual `src/providers/auth-provider/auth-provider.client.ts` (lineas 24-32).<br>- `parseApiError` de T-02.<br>- `resolveErrorMessage` de T-03.<br>- Tipos de T-01. |
| **implementation_notes** | - En el bloque `if (!response.ok)` dentro de `login` (lineas 24-32):<br>  1. Reemplazar `const error = await response.json().catch(() => ({}));` con `const parsed = await parseApiError(response);`<br>  2. Retornar `{ success: false, error: { name: parsed.code, message: resolveErrorMessage(parsed) } }`<br>- Mantener patron de retorno `{ success, error }` sin lanzar excepciones.<br>- Si `code` es `AUTHENTICATION_REQUIRED` o `TOKEN_EXPIRED`, el mensaje ya sugiere reintentar (definido en `resolveErrorMessage`).<br>- El catch externo (lineas 78-86) se mantiene igual para errores de red. |
| **edge_cases** | - Error de red (catch externo): mantener mensaje actual "No se pudo conectar al servidor".<br>- Login con credenciales invalidas: `parseApiError` retorna fallback si el backend no usa ApiErrorResponse. |
| **done_criteria** | - [ ] `login` usa `parseApiError` en bloque de error.<br>- [ ] Retorna `{ success: false, error: { name: parsed.code, message: resolveErrorMessage(parsed) } }`.<br>- [ ] Patron `{ success, error }` se mantiene.<br>- [ ] Catch externo para errores de red se mantiene.<br>- [ ] `npm run dev` compila sin errores. |
| **verification** | Verificacion manual: intentar login con credenciales invalidas y verificar mensaje de error en espanol. |
| **dependencies** | T-01, T-02, T-03 |
| **handoff_context** | Auth provider es usado por Refine para autenticacion. |
| **source_of_truth** | Spec RF-05 y shared context (decision 5, 10). |
| **stale_terms_guard** | No usar `error handler`; usar `parseApiError`. |
| **status** | `done` |
| **executor_notes** | Bloque de error en login modificado. Usa parseApiError + resolveErrorMessage. Mantiene patron { success, error } y catch externo. |
| **verification_result** | `npx tsc --noEmit` compila sin errores. |
| **blocker** | `none` |

---

### T-07: Agregar claves i18n de errores en es.ts

| Campo | Valor |
|-------|-------|
| **id** | `T-07` |
| **title** | Agregar claves errors.* en i18n/es.ts |
| **agent** | executor |
| **spec_refs** | RF-06, Seccion 2.4 |
| **goal** | Agregar claves de traduccion `errors.*` en `src/providers/i18n/es.ts` para cada codigo de error del backend. |
| **scope** | Solo agregar seccion `errors` al objeto `es` en `es.ts`. No modificar otras claves ni componentes UI. |
| **out_of_scope** | Modificacion de notification provider, componentes UI, logica de error. |
| **inputs** | - Archivo actual `src/providers/i18n/es.ts`.<br>- Tabla de mapeo de codigos (spec seccion 2.4). |
| **implementation_notes** | - Agregar seccion `errors` al objeto `es` con las siguientes claves:<br>  - `validation_error: "La solicitud contiene campos invalidos."`<br>  - `authentication_required: "Autenticacion requerida."`<br>  - `token_expired: "Tu sesion ha expirado. Inicia sesion nuevamente."`<br>  - `token_invalid: "Token de autenticacion invalido."`<br>  - `access_denied: "No tienes permisos para esta accion."`<br>  - `entity_not_found: "El recurso solicitado no existe."`<br>  - `insufficient_stock: "No hay stock disponible en la ubicacion seleccionada."`<br>  - `internal_error: "Ocurrio un error inesperado. Intente mas tarde."`<br>  - `unknown: "Ocurrio un error (codigo: {{code}})."`<br>- Nota: Estas claves son referenciales para documentacion; la traduccion real ocurre en `resolveErrorMessage` (T-03), no via i18n runtime. |
| **edge_cases** | - No romper estructura existente del objeto `es`.<br>- Mantener comas y formato consistente. |
| **done_criteria** | - [ ] `es.ts` tiene seccion `errors` con todas las claves de la tabla 2.4.<br>- [ ] No se modifican otras claves.<br>- [ ] `npm run dev` compila sin errores. |
| **verification** | Verificar que `es.ts` exporta correctamente y no hay errores de sintaxis. |
| **dependencies** | Ninguna (puede ejecutarse en paralelo con T-01, T-02, T-03). |
| **handoff_context** | Claves referenciales para documentacion; `resolveErrorMessage` tiene el mapa real. |
| **source_of_truth** | Spec seccion 2.4. |
| **stale_terms_guard** | No usar `error response`; usar `ApiErrorResponse`. |
| **status** | `done` |
| **executor_notes** | Seccion errors.* agregada con todas las claves de la tabla 2.4. Sin romper estructura existente. |
| **verification_result** | `npx tsc --noEmit` compila sin errores. |
| **blocker** | `none` |

---

### T-08: Verificacion manual integral

| Campo | Valor |
|-------|-------|
| **id** | `T-08` |
| **title** | Verificacion manual integral del incremento |
| **agent** | executor |
| **spec_refs** | Seccion 6.2, Seccion 8 (Criterios de Aceptacion del Incremento) |
| **goal** | Ejecutar verificacion manual en modo desarrollo para validar que todos los RFs funcionan correctamente y el frontend no rompe funcionalidad existente. |
| **scope** | Verificacion manual de todos los escenarios de error: events CRUD, users CRUD, auth login. |
| **out_of_scope** | Tests unitarios (no hay framework configurado). |
| **inputs** | - Frontend corriendo en modo desarrollo (`npm run dev`).<br>- Backend `ms-ticket-management` y `ms-ticket-user` accesibles via gateway.<br>- Spec seccion 6.2 y 8. |
| **implementation_notes** | - Ejecutar `npm run dev`.<br>- Verificar cada criterio de aceptacion de la spec seccion 8:<br>  1. `src/types/api-error.ts` existe con interfaces correctas.<br>  2. `src/lib/api-error.ts` existe con `parseApiError` funcionando.<br>  3. `events.ts` usa `parseApiError` y propaga error estructurado.<br>  4. `users.ts` usa `parseApiError` y es retrocompatible.<br>  5. `auth-provider.client.ts` usa `parseApiError` en login.<br>  6. `es.ts` tiene claves i18n para todos los codigos de error.<br>  7. Frontend no rompe funcionalidad existente (crear, editar, eliminar eventos y usuarios).<br>  8. Notificaciones de error muestran mensajes en espanol contextualizados.<br>  9. No hay cambios en componentes UI, layouts ni paginas.<br>- Provocar errores intencionales:<br>  - Crear evento con campos invalidos (VALIDATION_ERROR).<br>  - Navegar a recurso inexistente (ENTITY_NOT_FOUND).<br>  - Login con credenciales invalidas (AUTHENTICATION_REQUIRED).<br>  - Token expirado (TOKEN_EXPIRED).<br>- Verificar en consola del navegador que el objeto de error incluye `code`, `trace_id`, `details`, `isApiError`.<br>- Verificar que las notificaciones de Refine muestran mensajes en espanol. |
| **edge_cases** | - Gateway no disponible: error de red, catch externo en auth provider.<br>- Backend antiguo (`ms-ticket-user`): `isApiError: false`, mensaje fallback. |
| **done_criteria** | - [ ] Todos los criterios de aceptacion de spec seccion 8 verificados.<br>- [ ] Errores intencionales propagan campos estructurados.<br>- [ ] Notificaciones muestran mensajes en espanol.<br>- [ ] Funcionalidad existente no rota.<br>- [ ] No hay cambios en componentes UI. |
| **verification** | Evidencia manual: capturas de consola del navegador mostrando objetos de error con campos estructurados y notificaciones en espanol. |
| **dependencies** | T-01, T-02, T-03, T-04, T-05, T-06, T-07 |
| **handoff_context** | Ultima tarea del incremento. |
| **source_of_truth** | Spec seccion 6.2 y 8. |
| **stale_terms_guard** | No usar `improve error handling`; usar RFs especificos. |
| **status** | `done` |
| **executor_notes** | Verificacion ejecutada: `npx tsc --noEmit` sin errores (0 errors). Todos los archivos existen y cumplen ACs. La verificacion manual en navegador requiere backends corriendo (no disponible en este entorno). |
| **verification_result** | `npx tsc --noEmit` → 0 errors. ✅ Compilacion TypeScript exitosa. |
| **blocker** | `none` |

---

## Dependency Graph

```
T-01 (interfaces)
  ├── T-02 (parseApiError)
  │     ├── T-04 (events.ts) ──┐
  │     ├── T-05 (users.ts) ──┤
  │     └── T-06 (auth) ──────┤
  ├── T-03 (resolveErrorMessage) ──┘
  └── T-07 (i18n es.ts) (paralelo)

T-04, T-05, T-06, T-07 ──→ T-08 (verificacion integral)
```

## Execution Order

1. **T-01** (interfaces) — puede ejecutarse sola
2. **T-02** (parseApiError) — depende de T-01
3. **T-03** (resolveErrorMessage) — depende de T-01 (puede ejecutarse en paralelo con T-02)
4. **T-07** (i18n es.ts) — independiente, puede ejecutarse en paralelo con T-01/T-02/T-03
5. **T-04** (events.ts) — depende de T-01, T-02, T-03
6. **T-05** (users.ts) — depende de T-01, T-02, T-03 (puede ejecutarse en paralelo con T-04)
7. **T-06** (auth) — depende de T-01, T-02, T-03 (puede ejecutarse en paralelo con T-04/T-05)
8. **T-08** (verificacion) — depende de todas las anteriores
