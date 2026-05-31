/**
 * resolveErrorMessage
 *
 * Translates a ParsedApiError's `code` into a human-readable message in Spanish.
 * This function is called by handleResponse in data providers and by the auth
 * provider login before the error reaches Refine's notification layer.
 *
 * It is a pure function — no external dependencies, no i18n runtime, no React.
 */

import type { ParsedApiError } from "@/types/api-error";

const ERROR_MESSAGES: Record<string, string> = {
  VALIDATION_ERROR: "La solicitud contiene campos inválidos.",
  AUTHENTICATION_REQUIRED: "Autenticación requerida.",
  TOKEN_EXPIRED: "Tu sesión ha expirado. Inicia sesión nuevamente.",
  TOKEN_INVALID: "Token de autenticación inválido.",
  ACCESS_DENIED: "No tienes permisos para esta acción.",
  ENTITY_NOT_FOUND: "El recurso solicitado no existe.",
  INSUFFICIENT_STOCK: "No hay stock disponible en la ubicación seleccionada.",
  INTERNAL_ERROR: "Ocurrió un error inesperado. Intente más tarde.",
};

const FALLBACK_TEMPLATE = "Ocurrió un error (código: {{code}}).";
const GENERIC_FALLBACK = "Ocurrió un error inesperado.";

/**
 * Returns a translated error message for the given ParsedApiError.
 *
 * - If `isApiError` is true and the `code` exists in the map, returns the mapped message.
 * - If `isApiError` is true but the `code` is not recognised, returns a fallback with the code.
 * - If `isApiError` is false (generic HTTP error), returns a message with the status code.
 *
 * @param parsed - The parsed API error
 * @returns A human-readable error message in Spanish
 */
export function resolveErrorMessage(parsed: ParsedApiError): string {
  if (!parsed.isApiError) {
    return `HTTP ${parsed.status}`;
  }

  const code = parsed.code;
  if (!code) {
    return GENERIC_FALLBACK;
  }

  return ERROR_MESSAGES[code] ?? FALLBACK_TEMPLATE.replace("{{code}}", code);
}
