/**
 * Mirrors the OpenAPI ApiErrorDetail schema from ms-ticket-management.
 * All fields are optional per the OpenAPI contract.
 */
export interface ApiErrorDetail {
  field?: string;
  code?: string;
  message?: string;
  rejected_value?: string;
}

/**
 * Mirrors the OpenAPI ApiErrorResponse schema from ms-ticket-management.
 * All fields are required per the OpenAPI contract.
 */
export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  code: string;
  message: string;
  path: string;
  trace_id: string;
  details: ApiErrorDetail[];
}

/**
 * Parsed/denormalised shape returned by parseApiError.
 * `status`, `code`, `message`, `details` and `isApiError` are always present.
 * `trace_id`, `path` and `error` are optional because the legacy backend
 * (ms-ticket-user) does not provide them.
 */
export interface ParsedApiError {
  status: number;
  code: string;
  message: string;
  trace_id?: string;
  details: ApiErrorDetail[];
  isApiError: boolean;
  path?: string;
  error?: string;
}

/**
 * Intersection type used as the error thrown by handleResponse in data providers.
 * Compatible with Refine's onError which reads error.message for notifications.
 * Includes the original Response object for callers that need it.
 */
export type DataProviderError = Error & ParsedApiError & { response: Response };
