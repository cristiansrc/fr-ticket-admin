# Increment Spec: 001-api-error-response-alignment

**Lifecycle Status:** `validated-not-executed`
**Created:** 2026-05-31
**Increment Name:** `api-error-response-alignment`
**Project:** `fr-ticket-admin` (Next.js 15 + Refine + shadcn/ui)
**Workspace:** `ticket-worskpace`

---

## 1. Contexto y Razonamiento

### 1.1 Situacion Actual

El microservicio `ms-ticket-management` (puerto 8280, accesible via gateway en `http://localhost:8180/v1/ms-ticket-management`) ha cambiado su contrato de respuestas de error para adoptar un formato estandarizado `ApiErrorResponse` con 8 campos requeridos:

| Campo | Tipo | Descripcion |
|-------|------|-------------|
| `timestamp` | string (ISO-8601) | Instante UTC del error |
| `status` | integer | Codigo HTTP numerico |
| `error` | string | Nombre del status HTTP (`BAD_REQUEST`, `NOT_FOUND`, etc.) |
| `code` | string | Codigo estable de negocio (`VALIDATION_ERROR`, `ENTITY_NOT_FOUND`, etc.) |
| `message` | string | Mensaje legible para el cliente |
| `path` | string | Path de la request que genero el error |
| `trace_id` | string | ID de correlacion para rastreo en logs |
| `details` | array\<ApiErrorDetail\> | Lista de errores campo por campo |

Donde `ApiErrorDetail` tiene: `field`, `code`, `message`, `rejected_value`.

### 1.2 Problema

El frontend `fr-ticket-admin` actualmente en sus data-providers (`events.ts`, `users.ts`) y auth-provider (`auth-provider.client.ts`) solo extrae el campo `message` del JSON de error:

```typescript
const errorData = await response.json().catch(() => ({}));
const err = new Error(errorData.message ?? `HTTP ${response.status}`);
```

Esto significa que:
- El campo `code` (estable, apto para i18n) se ignora completamente.
- El campo `trace_id` (util para soporte/debug) se pierde.
- El campo `details` (validacion campo por campo) no se usa para mostrar errores en formularios.
- El campo `error` (nombre HTTP estandarizado) se ignora.
- Los mensajes de notificacion usan `statusCode` generico en lugar del `code` de negocio.

### 1.3 Alcance

Este incremento **solo afecta al frontend `fr-ticket-admin`**. El backend ya tiene el cambio implementado. `ms-ticket-user` aun no ha migrado su contrato de errores, por lo que el frontend debe ser **retrocompatible** con ambos formatos.

### 1.4 Impacto en la Arquitectura

- **No hay cambios en backend**, migraciones, ni OpenAPI.
- **No hay cambios en otros frontends** (`fr-ticket` tiene su propio manejo de errores).
- El cambio es puramente en la capa de servicios del admin panel.

---

## 2. Contratos y Modelos

### 2.1 TypeScript Interfaces del Error Contract

Se definiran las siguientes interfaces TypeScript que reflejan el contrato OpenAPI del backend:

**`ParsedApiError`** — Tipo de retorno de `parseApiError`. Incluye los campos esenciales del `ApiErrorResponse` mas el flag `isApiError`. Los campos `trace_id`, `path` y `error` son opcionales porque el backend antiguo (`ms-ticket-user`) no los proporciona.

```typescript
interface ApiErrorDetail {
  field?: string;
  code?: string;
  message?: string;
  rejected_value?: string;
}

interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  code: string;
  message: string;
  path: string;
  trace_id: string;
  details: ApiErrorDetail[];
}

interface ParsedApiError {
  status: number;
  code: string;
  message: string;
  trace_id?: string;
  details: ApiErrorDetail[];
  isApiError: boolean;
  path?: string;
  error?: string;
}
```

**`DataProviderError`** — Tipo del error lanzado por `handleResponse` en data providers. Es una interseccion de `Error` y `ParsedApiError` que permite a Refine consumir `error.message` (notificaciones) y `error.status`/`error.code` (onError).

```typescript
type DataProviderError = Error & ParsedApiError;
```

### 2.2 Funcion de Parseo de Errores

Se creara una funcion utilitaria `parseApiError` que:
1. Intenta parsear el body de la response como `ApiErrorResponse`.
2. Si el parseo falla o los campos requeridos no existen, retorna un error generico con fallback.
3. Es retrocompatible con respuestas que no sigan el nuevo formato (como las de `ms-ticket-user` actual).

### 2.3 Funcion de Traduccion de Errores

Se creara una funcion utilitaria `resolveErrorMessage(parsed: ParsedApiError): string` en `src/lib/error-messages.ts` que traduce el `code` del backend a un mensaje en espanol usando un mapa de traducciones. Si el `code` no tiene traduccion, usa el fallback con el codigo visible. Esta funcion es utilizada por `handleResponse` en los data providers para asignar `error.message` antes de lanzar la excepcion, permitiendo que Refine muestre el mensaje traducido sin necesidad de modificar el notification provider.

### 2.4 Tabla de Mapeo de Codigos a i18n

| `code` del backend | Clave i18n | Mensaje fallback (ES) |
|---|---|---|
| `VALIDATION_ERROR` | `errors.validation_error` | "La solicitud contiene campos invalidos." |
| `AUTHENTICATION_REQUIRED` | `errors.authentication_required` | "Autenticacion requerida." |
| `TOKEN_EXPIRED` | `errors.token_expired` | "Tu sesion ha expirado. Inicia sesion nuevamente." |
| `TOKEN_INVALID` | `errors.token_invalid` | "Token de autenticacion invalido." |
| `ACCESS_DENIED` | `errors.access_denied` | "No tienes permisos para esta accion." |
| `ENTITY_NOT_FOUND` | `errors.entity_not_found` | "El recurso solicitado no existe." |
| `INSUFFICIENT_STOCK` | `errors.insufficient_stock` | "No hay stock disponible en la ubicacion seleccionada." |
| `INTERNAL_ERROR` | `errors.internal_error` | "Ocurrio un error inesperado. Intente mas tarde." |
| Cualquier otro | `errors.unknown` | "Ocurrio un error (codigo: {{code}})." |

---

## 3. Requisitos Funcionales

### RF-01: Tipo TypeScript para ApiErrorResponse

**Descripcion:** Definir interfaces TypeScript tipadas para `ApiErrorResponse` y `ApiErrorDetail` en un archivo compartido.

**Acceptance Criteria:**
- [ ] Archivo `src/types/api-error.ts` existe con las interfaces `ApiErrorResponse` y `ApiErrorDetail`.
- [ ] Los campos coinciden exactamente con el contrato OpenAPI de `ms-ticket-management`.
- [ ] `details` es tipado como `ApiErrorDetail[]` (no `null`, no `undefined`).
- [ ] Todos los campos de `ApiErrorDetail` son opcionales (`field`, `code`, `message`, `rejected_value`), alineado con el contrato OpenAPI que no declara campos requeridos.

### RF-02: Funcion parseApiError

**Descripcion:** Crear funcion utilitaria que parsea una `Response` HTTP y retorna un objeto estructurado con toda la informacion del error.

**Acceptance Criteria:**
- [ ] Archivo `src/lib/api-error.ts` existe con la funcion `parseApiError(response: Response): Promise<ParsedApiError>`.
- [ ] Si el body es JSON valido y tiene al menos `status`, `code` y `message`, retorna un objeto `ParsedApiError` con todos los campos.
- [ ] Si el body no es JSON o no tiene los campos minimos, retorna un `ParsedApiError` con `code: "UNKNOWN_ERROR"`, `message: "HTTP {status}"` y `isApiError: false`.
- [ ] `ParsedApiError` incluye un flag `isApiError: boolean` para distinguir entre error estructurado y generico.
- [ ] La funcion nunca lanza excepciones; siempre retorna un objeto.

### RF-03: Data Provider de Events usa nuevo formato de error

**Descripcion:** La funcion `handleResponse` en `events.ts` debe usar `parseApiError` y propagar la informacion completa del error.

**Acceptance Criteria:**
- [ ] `handleResponse` en `events.ts` importa y usa `parseApiError`.
- [ ] El error lanzado es de tipo `DataProviderError = Error & ParsedApiError`.
- [ ] El error lanzado incluye `status`, `code`, `message`, `trace_id`, `details` y `isApiError` como propiedades.
- [ ] El `error.message` del error lanzado contiene el mensaje traducido via `resolveErrorMessage`.
- [ ] Si la response no tiene body JSON, el error usa fallback `HTTP {status}`.
- [ ] Refine puede leer `error.message` para notificaciones (retrocompatibilidad).

### RF-04: Data Provider de Users usa nuevo formato de error

**Descripcion:** La funcion `handleResponse` en `users.ts` debe usar `parseApiError` de forma identica a RF-03.

**Acceptance Criteria:**
- [ ] `handleResponse` en `users.ts` importa y usa `parseApiError`.
- [ ] Mismo comportamiento que RF-03 (tipo `DataProviderError`, traduccion via `resolveErrorMessage`).
- [ ] Retrocompatible con el formato actual de `ms-ticket-user` (que solo tiene `message`).

### RF-05: Auth Provider usa nuevo formato de error

**Descripcion:** El `authProviderClient.login` debe usar `parseApiError` para extraer mensajes de error de login, manteniendo el patron de retorno `{ success, error }` sin lanzar excepciones.

**Acceptance Criteria:**
- [ ] Cuando login falla, se usa `parseApiError` para extraer `code` y `message`.
- [ ] Se retorna `{ success: false, error: { name: parsed.code, message: resolveErrorMessage(parsed) } }`.
- [ ] Se mantiene el patron de retorno `{ success, error }` compatible con Refine AuthProvider (sin throw).
- [ ] Si el error tiene `code: "AUTHENTICATION_REQUIRED"` o `TOKEN_EXPIRED`, el mensaje sugiere reintentar login.

### RF-06: Traduccion de mensajes de error

**Descripcion:** Los mensajes de error deben traducirse del `code` del backend a espanol usando la funcion `resolveErrorMessage` en `handleResponse`, antes de lanzar el error. Esto permite que Refine reciba `error.message` ya traducido y lo muestre en notificaciones sin modificar el notification provider.

**Acceptance Criteria:**
- [ ] Archivo `src/lib/error-messages.ts` existe con la funcion `resolveErrorMessage(parsed: ParsedApiError): string`.
- [ ] `resolveErrorMessage` contiene un mapa de traducciones con todos los `code` de la tabla 2.4.
- [ ] `resolveErrorMessage` usa el fallback `"Ocurrió un error (código: {{code}})"` para codigos no reconocidos.
- [ ] `handleResponse` en `events.ts` y `users.ts` invoca `resolveErrorMessage` para asignar `error.message`.
- [ ] `authProviderClient.login` invoca `resolveErrorMessage` para asignar `error.message` en el retorno.
- [ ] Cuando un error tiene `isApiError: true`, `error.message` contiene la traduccion del `code`.
- [ ] Cuando un error tiene `isApiError: false`, `error.message` contiene el mensaje generico con status code.
- [ ] Las notificaciones de `createError`, `editError`, `deleteError` muestran mensajes en espanol contextualizados.

### RF-07: Errores de validacion de formulario exponen detalles campo por campo

**Descripcion:** Cuando el backend retorna `details` con errores de validacion campo por campo, estos deben ser accesibles en el objeto de error propagado por `handleResponse` para consumo futuro en formularios. El mapeo de `details` a `react-hook-form setError` queda fuera del alcance de este incremento.

**Acceptance Criteria:**
- [ ] El error lanzado por `handleResponse` incluye el array `details` completo como propiedad.
- [ ] Cuando `isApiError: true` y el backend envio `details`, el array contiene los `ApiErrorDetail`.
- [ ] Cuando `isApiError: false` (backend antiguo), `details` es un array vacio `[]`.
- [ ] El mapeo de `details` a `react-hook-form setError` queda documentado como funcionalidad pendiente para un incremento futuro.

---

## 4. Requisitos No Funcionales

### RNF-01: Retrocompatibilidad

El frontend debe funcionar correctamente tanto con respuestas del nuevo formato (`ms-ticket-management`) como con el formato antiguo (`ms-ticket-user` actual). La funcion `parseApiError` detecta automaticamente el formato.

### RNF-02: No exponer datos sensibles

El `trace_id` se incluye en el objeto de error para logging/debug pero **no se muestra al usuario final** en notificaciones. Solo se registra en consola via `console.warn` dentro de `parseApiError` cuando `process.env.NODE_ENV === 'development'`, junto con `code`, `status` y `message` para contexto inmediato.

### RNF-03: Sin cambios en UI existente

Este incremento no modifica componentes visuales, layouts ni paginas. Solo cambia la capa de manejo de errores en servicios y providers.

---

## 5. Integraciones

### 5.1 Gateway Routing

Todas las peticiones van via gateway (`http://localhost:8180`):
- `fr-ticket-admin` → Gateway → `ms-ticket-management` (para eventos)
- `fr-ticket-admin` → Gateway → `ms-ticket-user` (para usuarios y auth)

El gateway no modifica el body de las respuestas de error; lo propaga tal cual del microservicio.

### 5.2 Formato de Error por Servicio

| Servicio | Formato de Error | Estado |
|----------|-----------------|--------|
| `ms-ticket-management` | `ApiErrorResponse` (8 campos) | ✅ Implementado |
| `ms-ticket-user` | `{ message?: string }` (formato libre) | ⚠️ Sin cambiar |

---

## 6. Estrategia de Test

### 6.1 Tests Unitarios

| Test | Descripcion |
|------|-------------|
| `parseApiError con ApiErrorResponse valido` | Retorna `ParsedApiError` con todos los campos y `isApiError: true`. |
| `parseApiError con body solo message` | Retorna `ParsedApiError` con `isApiError: false` y `code: "UNKNOWN_ERROR"`. |
| `parseApiError con body vacio` | Retorna `ParsedApiError` con fallback `HTTP {status}`. |
| `parseApiError con HTML como body` | Retorna `ParsedApiError` con fallback, sin crash. |
| `parseApiError con details vacio` | Retorna `details: []` correctamente. |
| `parseApiError con details con items` | Retorna `details` con todos los `ApiErrorDetail`. |

### 6.2 Herramientas

**El proyecto NO tiene framework de tests configurado.** El `package.json` no incluye Vitest, Jest ni dependencias de testing (`@testing-library`, etc.).

**Decision:** La verificacion de `parseApiError` se realizara de forma manual en modo desarrollo:
1. Ejecutar `npm run dev`.
2. Provocar errores intencionales (ej. crear evento con campos invalidos, navegar a recurso inexistente).
3. Verificar en consola del navegador que el objeto de error incluye `code`, `trace_id`, `details`, `isApiError`.
4. Verificar que las notificaciones de Refine muestran mensajes en espanol contextualizados.

**Nota:** La configuracion de un framework de tests (Vitest recomendado) se deja como deuda tecnica pendiente para un incremento futuro.

---

## 7. Archivos Modificados

| Archivo | Accion | Descripcion |
|---------|--------|-------------|
| `src/types/api-error.ts` | **Crear** | Interfaces `ApiErrorResponse`, `ApiErrorDetail`, `ParsedApiError`. |
| `src/lib/api-error.ts` | **Crear** | Funcion `parseApiError(response: Response)` con logging de `trace_id` en desarrollo. |
| `src/lib/error-messages.ts` | **Crear** | Funcion `resolveErrorMessage(parsed: ParsedApiError)` con mapa de traducciones de codigos de error. |
| `src/providers/data-provider/events.ts` | **Modificar** | Reemplazar logica de error en `handleResponse` con `parseApiError`. |
| `src/providers/data-provider/users.ts` | **Modificar** | Reemplazar logica de error en `handleResponse` con `parseApiError`. |
| `src/providers/auth-provider/auth-provider.client.ts` | **Modificar** | Usar `parseApiError` en el manejo de error de `login`. |
| `src/providers/i18n/es.ts` | **Modificar** | Agregar claves `errors.*` para cada `code` del backend. |

---

## 8. Criterios de Aceptacion del Incremento

- [ ] `src/types/api-error.ts` existe con interfaces correctas.
- [ ] `src/lib/api-error.ts` existe con `parseApiError` funcionando.
- [ ] `events.ts` usa `parseApiError` y propaga error estructurado.
- [ ] `users.ts` usa `parseApiError` y es retrocompatible.
- [ ] `auth-provider.client.ts` usa `parseApiError` en login.
- [ ] `es.ts` tiene claves i18n para todos los codigos de error del backend.
- [ ] El frontend no rompe funcionalidad existente (crear, editar, eliminar eventos y usuarios).
- [ ] Las notificaciones de error muestran mensajes en espanol contextualizados.
- [ ] No hay cambios en componentes UI, layouts ni paginas.

---

## 9. Stale Terms Guard

Los siguientes terminos NO deben usarse en tareas de implementacion:
- `error handler` (demasiado generico; usar `parseApiError`)
- `error response` (ambiguo; usar `ApiErrorResponse`)
- `backend error format` (usar `ApiErrorResponse contract`)
- `improve error handling` (vago; usar los RF especificos)

---

## 10. Decisiones Tecnicas

| Decision | Razon | Alternativa rechazada |
|----------|-------|----------------------|
| Funcion `parseApiError` como utilitaria pura | Simple, testeable, sin dependencias de framework | Clase o hook de React (overkill) |
| Interfaces en `src/types/` | Convencion del proyecto para tipos compartidos | Inline en cada archivo (duplicacion) |
| Flag `isApiError` en `ParsedApiError` | Permite distinguir formato nuevo vs viejo sin try/catch anidados | Verificar campo por campo en cada caller |
| No modificar componentes UI | El incremento es solo de capa de servicios | Agregar toast con trace_id (fuera de alcance) |
| `ParsedApiError` con `details` requerido | `parseApiError` siempre retorna `details: []` incluso en fallback, evitando null-checks | `details?` opcional (consumidores necesitarian null-check) |
| `DataProviderError` como interseccion `Error & ParsedApiError` | Type-safe, compatible con patron `throw` existente y `onError` de Refine | Clase custom `ApiRequestError` (mas complejo, sin beneficio adicional) |
| Traduccion en `handleResponse` via `resolveErrorMessage` | `notificationProvider` de Refine solo recibe `message` (no el objeto error completo) | Traducir en `notificationProvider` (imposible tecnico) |
| Mapeo `details → setError` fuera de alcance | No hay formularios con react-hook-form definidos en el scope actual | Implementar mapeo especulativo (sobreingenieria) |
| Logging de `trace_id` en `parseApiError` con `console.warn` | Punto unico por donde pasan todos los errores, sin duplicacion | Loguear en cada caller (duplicacion) |

---

## 11. Open questions (resueltas)

1. **¿El proyecto tiene framework de tests configurado?** → **NO.** `package.json` no incluye Vitest, Jest ni `@testing-library`. La verificacion se hara manualmente en modo desarrollo (ver seccion 6.2).
2. **¿Se requiere que `fr-ticket` (portal publico) tambien se adapte a este contrato?** → **NO.** `fr-ticket` ya fue adaptado previamente. Fuera de alcance de este incremento.
