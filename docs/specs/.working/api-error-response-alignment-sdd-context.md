# Shared Context: api-error-response-alignment

**Increment:** `api-error-response-alignment`
**Spec:** `docs/specs/increments/001-api-error-response-alignment.md`
**Current Status:** `executed`

---

## Current status

El incremento ha sido validado por Spec Validator con veredicto `ready`. La spec esta en estado `validated-not-executed` y lista para descomposicion de tareas por Task Decomposer.

---

## Canonical artifacts

| Artefacto | Ruta Absoluta | Estado |
|-----------|---------------|--------|
| Increment Spec | `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/docs/specs/increments/001-api-error-response-alignment.md` | ✅ Creado (draft) |
| OpenAPI ms-ticket-management | `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/ms-ticket-management/src/main/resources/openapi.yaml` | ✅ Leido (lineas 418-578, schemas ApiErrorResponse y ApiErrorDetail) |
| Data Provider Events | `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/src/providers/data-provider/events.ts` | ✅ Leido (handleResponse en linea 43) |
| Data Provider Users | `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/src/providers/data-provider/users.ts` | ✅ Leido (handleResponse en linea 26) |
| Auth Provider Client | `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/src/providers/auth-provider/auth-provider.client.ts` | ✅ Leido (login error en linea 24) |
| i18n ES | `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/src/providers/i18n/es.ts` | ✅ Leido |
| Integration Map | `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/docs/architecture/integration-map.md` | ✅ Leido |
| Context Map | `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/docs/architecture/context-map.md` | ✅ Leido |

---

## Artifact evidence

### OpenAPI - ApiErrorResponse (ms-ticket-management)

- **Ruta:** `projects/ms-ticket-management/src/main/resources/openapi.yaml`
- **Lineas 515-578:** Schema `ApiErrorResponse` con campos requeridos: `timestamp`, `status`, `error`, `code`, `message`, `path`, `trace_id`, `details`.
- **Lineas 563-578:** Schema `ApiErrorDetail` con campos: `field`, `code`, `message`, `rejected_value`.
- **Lineas 418-511:** Respuestas reutilizables `BadRequest`, `Unauthorized`, `Forbidden`, `NotFound`, `Conflict`, `InternalServerError` referencian `#/components/schemas/ApiErrorResponse`.
- **Resultado:** `pass` - El contrato esta completo y consistente.

### Data Provider Events - handleResponse

- **Ruta:** `projects/fr-ticket-admin/src/providers/data-provider/events.ts`
- **Linea 43-53:** Funcion `handleResponse` extrae solo `errorData.message`.
- **Resultado:** `pass` - Confirmado que solo usa `message`, ignora `code`, `trace_id`, `details`.

### Data Provider Users - handleResponse

- **Ruta:** `projects/fr-ticket-admin/src/providers/data-provider/users.ts`
- **Linea 26-36:** Misma logica que events.ts, solo extrae `errorData.message`.
- **Resultado:** `pass` - Confirmado mismo patron.

### Auth Provider Client - login

- **Ruta:** `projects/fr-ticket-admin/src/providers/auth-provider/auth-provider.client.ts`
- **Linea 24-32:** En login, extrae `error.message` del JSON de respuesta.
- **Resultado:** `pass` - Confirmado que solo usa `message`.

### i18n ES

- **Ruta:** `projects/fr-ticket-admin/src/providers/i18n/es.ts`
- **Linea 22:** `error: "Error (codigo: {{statusCode}})"` - usa statusCode generico.
- **Resultado:** `pass` - Confirmado que no tiene claves para codigos de error de negocio.

---

## Spec Validator Approval

- **verdict:** `ready`
- **reviewed_at:** 2026-05-31
- **validator_agent:** spec-validator
- **artifact_set_reviewed:**
  - `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/docs/specs/increments/001-api-error-response-alignment.md`
  - `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/docs/specs/.working/api-error-response-alignment-sdd-context.md`
  - `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/ms-ticket-management/src/main/resources/openapi.yaml`
  - `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/src/providers/data-provider/events.ts`
  - `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/src/providers/data-provider/users.ts`
  - `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/src/providers/auth-provider/auth-provider.client.ts`
  - `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/src/providers/i18n/es.ts`
  - `/home/cristiansrc/Documentos/Proyectos/ticket-worskpace/projects/fr-ticket-admin/package.json`
- **summary:** All 11 original findings resolved. 4 low-severity findings noted (N1-N4). TypeScript interfaces align with OpenAPI contract. Retrocompatibility designed for both `ms-ticket-management` (new format) and `ms-ticket-user` (legacy). All RFs have clear ACs. Decision table covers all design choices. No blockers.
- **invalidated_by_changes_since:** none

---

## Decisions locked

1. **Solo frontend:** No se modifican archivos del backend, migraciones ni OpenAPI.
2. **Retrocompatibilidad:** El frontend debe funcionar con ambos formatos de error (nuevo de management, viejo de user).
3. **Sin cambios UI:** No se modifican componentes visuales, layouts ni paginas.
4. **parseApiError como funcion pura:** Sin dependencia de i18n ni React.
5. **trace_id no visible al usuario:** Se loguea en consola dev via `console.warn`, no en notificaciones.
6. **Gateway como intermediario:** Todas las peticiones van via gateway; el gateway no modifica el body de errores.
7. **ParsedApiError:** 8 campos — `status`, `code`, `message`, `details`, `isApiError` requeridos; `trace_id`, `path`, `error` opcionales.
8. **DataProviderError:** Tipo interseccion `Error & ParsedApiError`, usado como tipo del error lanzado por `handleResponse`.
9. **Traduccion:** Ocurre en `handleResponse` via `resolveErrorMessage`, no en `parseApiError` ni en `notificationProvider`.
10. **Auth provider login:** Mantiene patron de retorno `{ success, error }`; usa `parseApiError` para extraer `code` → `error.name` y `resolveErrorMessage` → `error.message`.
11. **details → setError:** Fuera de alcance; se documenta como funcionalidad pendiente.
12. **Logging trace_id:** En `parseApiError` via `console.warn` solo cuando `NODE_ENV === 'development'`.

---

## Validator findings

| # | Tipo | Severidad | Archivo | Descripción | Estado |
|---|------|-----------|---------|-------------|--------|
| 1 | contract-drift | high | spec - línea 69 | `rejected_value?: unknown` vs OpenAPI `type: string` | ✅ Corregido |
| 2 | design-decision | high | spec - líneas 124-128, 245 | `ParsedApiError` no definido formalmente | ✅ Resuelto por Planner |
| 3 | design-decision | high | spec - líneas 136-137 | Tipo del error lanzado por `handleResponse` no definido | ✅ Resuelto por Planner |
| 4 | design-decision | high | spec - líneas 158-166 | Mecanismo de traducción i18n no especificado | ✅ Resuelto por Planner |
| 5 | design-decision | high | spec - líneas 149-156 | Integración de `parseApiError` en auth provider ambigua | ✅ Resuelto por Planner |
| 6 | design-decision | medium | spec - líneas 168-176 | Mapeo `details` a formularios no especificado | ✅ Resuelto por Planner |
| 7 | design-decision | medium | spec - línea 187 | Logging de `trace_id` no especificado | ✅ Resuelto por Planner |
| 8 | mechanical | low | spec - líneas 66-70 | `code`/`message` requeridos vs OpenAPI opcionales | ✅ Corregido |
| 9 | mechanical | low | spec - línea 164 | `errors.unknown` no listado en AC de RF-06 | ✅ Corregido |
| 10 | mechanical | medium | spec - secciones 2.1 vs 7 | `ParsedApiError` listado en sección 7 pero no en 2.1 | ✅ Corregido |
| 11 | mechanical | low | spec - línea 121 | AC de RF-01 desactualizado tras corrección de Finding 8 | ✅ Corregido |

---

## Resolved findings

| # | Tipo | Descripción | Corrección aplicada |
|---|------|-------------|---------------------|
| 1 | contract-drift | `rejected_value?: unknown` → `rejected_value?: string` | Alineado con OpenAPI canónico |
| 8 | mechanical | `code` y `message` como opcionales en `ApiErrorDetail` | Cambiados a `code?: string; message?: string` |
| 9 | mechanical | `errors.unknown` no listado en AC de RF-06 | Agregado AC explícito para clave de fallback |
| 10 | mechanical | `ParsedApiError` no definido en sección 2.1 | Agregado placeholder con nota de Planner pendiente |
| 11 | mechanical | AC RF-01 desactualizado tras opcionalidad de `code`/`message` | Actualizado AC para listar todos los campos como opcionales |

---

## Open questions

1. **¿El proyecto tiene framework de tests configurado (Vitest/Jest)?** → **RESUELTA: NO.** `package.json` no incluye Vitest, Jest ni `@testing-library`. Verificacion manual en modo desarrollo (ver spec seccion 6.2).
2. **¿Se requiere que `fr-ticket` (portal publico) tambien se adapte a este contrato?** → **RESUELTA: NO.** `fr-ticket` ya fue adaptado previamente. Fuera de alcance.

---

## Stale terms guard

Terminos prohibidos en tareas de implementacion:
- `error handler` → usar `parseApiError`
- `error response` → usar `ApiErrorResponse`
- `backend error format` → usar `ApiErrorResponse contract`
- `improve error handling` → usar los RF especificos de la spec

---

## Next action

**Task Decomposer** — La spec esta en estado `validated-not-executed` con veredicto `ready`. Proceder a la descomposicion de tareas en `docs/specs/tasks/api-error-response-alignment-task-board.md`.
