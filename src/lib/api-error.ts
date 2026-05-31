/**
 * parseApiError
 *
 * Parses an HTTP Response body into a structured ParsedApiError object.
 * - If the body is valid JSON and contains at least `status`, `code` and `message`,
 *   it returns a ParsedApiError with `isApiError: true`.
 * - Otherwise it falls back to a generic error with `isApiError: false`.
 * - Never throws — always returns a ParsedApiError.
 * - In development mode (NODE_ENV === 'development'), logs `trace_id` via console.warn
 *   for debugging purposes.
 */

import type { ParsedApiError, ApiErrorDetail } from "@/types/api-error";

/**
 * Attempts to parse the JSON body of an HTTP error response into a ParsedApiError.
 *
 * @param response - The HTTP Response object (typically with !ok)
 * @returns A ParsedApiError with all relevant fields
 */
export async function parseApiError(response: Response): Promise<ParsedApiError> {
  const status = response.status;

  let body: Record<string, unknown>;
  try {
    body = await response.json();
  } catch {
    return createFallback(status);
  }

  if (
    !body ||
    typeof body !== "object" ||
    typeof body.status === "undefined" ||
    typeof body.code === "undefined" ||
    typeof body.message === "undefined"
  ) {
    return createFallback(status, extractMessage(body));
  }

  const traceId = typeof body.trace_id === "string" ? body.trace_id : undefined;

  // Log trace_id in development for debugging
  if (process.env.NODE_ENV === "development" && traceId) {
    console.warn(
      `[parseApiError] trace_id=${traceId} code=${body.code} status=${body.status} message=${body.message}`,
    );
  }

  const rawDetails = body.details;
  const details: ApiErrorDetail[] = Array.isArray(rawDetails)
    ? rawDetails.filter(
        (d): d is ApiErrorDetail =>
          typeof d === "object" && d !== null && !Array.isArray(d),
      )
    : [];

  return {
    status: Number(body.status),
    code: String(body.code),
    message: String(body.message),
    trace_id: traceId,
    details,
    isApiError: true,
    path: typeof body.path === "string" ? body.path : undefined,
    error: typeof body.error === "string" ? body.error : undefined,
  };
}

function createFallback(status: number, message?: string): ParsedApiError {
  return {
    status,
    code: "UNKNOWN_ERROR",
    message: message ?? `HTTP ${status}`,
    details: [],
    isApiError: false,
  };
}

function extractMessage(body: unknown): string | undefined {
  if (body && typeof body === "object" && !Array.isArray(body)) {
    const msg = (body as Record<string, unknown>).message;
    return typeof msg === "string" ? msg : undefined;
  }
  return undefined;
}
