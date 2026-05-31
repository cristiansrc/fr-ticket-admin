"use client";

import type { DataProvider } from "@refinedev/core";
import Cookies from "js-cookie";
import { parseApiError } from "@/lib/api-error";
import { resolveErrorMessage } from "@/lib/error-messages";
import type { DataProviderError } from "@/types/api-error";

const BASE_URL = process.env.NEXT_PUBLIC_EVENTS_API ?? "http://localhost:8180/v1/ms-ticket-management";

function getAuthHeaders(): HeadersInit {
  const auth = Cookies.get("auth");
  if (auth) {
    try {
      const parsed = JSON.parse(auth);
      if (parsed.access_token) {
        return {
          "Content-Type": "application/json",
          Authorization: `Bearer ${parsed.access_token}`,
        };
      }
    } catch {
      // ignore
    }
  }
  return { "Content-Type": "application/json" };
}

function getAuthHeaderWithoutContentType(): HeadersInit {
  const auth = Cookies.get("auth");
  if (auth) {
    try {
      const parsed = JSON.parse(auth);
      if (parsed.access_token) {
        return {
          Authorization: `Bearer ${parsed.access_token}`,
        };
      }
    } catch {
      // ignore
    }
  }
  return {};
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    const parsed = await parseApiError(response);
    const translatedMessage = resolveErrorMessage(parsed);
    const err = new Error(translatedMessage) as DataProviderError;
    err.status = parsed.status;
    err.code = parsed.code;
    err.message = translatedMessage;
    err.trace_id = parsed.trace_id;
    err.details = parsed.details;
    err.isApiError = parsed.isApiError;
    err.path = parsed.path;
    err.error = parsed.error;
    err.response = response;
    throw err;
  }
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function normalizeEventPayload(rawVariables: unknown) {
  if (!rawVariables || typeof rawVariables !== "object") {
    return rawVariables;
  }

  const variables = { ...(rawVariables as Record<string, unknown>) };

  const mainImageUrl =
    typeof variables.main_image_url === "string" ? variables.main_image_url.trim() : undefined;
  if (mainImageUrl !== undefined) {
    variables.main_image = mainImageUrl ? { url: mainImageUrl } : null;
    delete variables.main_image_url;
  }

  if (typeof variables.image_urls_text === "string") {
    const urlsFromText = variables.image_urls_text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    variables.images = urlsFromText.map((url) => ({ url }));
    delete variables.image_urls_text;
  }

  if (Array.isArray(variables.image_urls)) {
    const urlsFromArray = variables.image_urls
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
    variables.images = urlsFromArray.map((url) => ({ url }));
    delete variables.image_urls;
  }

  if (
    variables.main_image &&
    typeof variables.main_image === "object" &&
    !Array.isArray(variables.main_image)
  ) {
    const url =
      "url" in variables.main_image && typeof variables.main_image.url === "string"
        ? variables.main_image.url.trim()
        : "";
    variables.main_image = url ? { url } : null;
  }

  if (Array.isArray(variables.images)) {
    const normalizedImages = variables.images
      .filter((item): item is { url: string } => !!item && typeof item === "object" && "url" in item)
      .map((item) => ({
        url: typeof item.url === "string" ? item.url.trim() : "",
      }))
      .filter((item) => item.url.length > 0);
    variables.images = normalizedImages;
  }

  return variables;
}

function toFileArray(value: unknown): File[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.filter((item): item is File => typeof File !== "undefined" && item instanceof File);
  }

  if (typeof FileList !== "undefined" && value instanceof FileList) {
    return Array.from(value);
  }

  return typeof File !== "undefined" && value instanceof File ? [value] : [];
}

function extractImageFiles(rawVariables: unknown) {
  if (!rawVariables || typeof rawVariables !== "object") {
    return {
      variables: rawVariables,
      mainImageFile: undefined,
      galleryImageFiles: [] as File[],
    };
  }

  const variables = { ...(rawVariables as Record<string, unknown>) };
  const mainImageFile = toFileArray(variables.main_image_file)[0];
  const galleryImageFiles = toFileArray(variables.gallery_image_files);

  delete variables.main_image_file;
  delete variables.gallery_image_files;

  return {
    variables,
    mainImageFile,
    galleryImageFiles,
  };
}

async function uploadMainImage(eventId: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${BASE_URL}/events/${eventId}/images/main`, {
    method: "PUT",
    headers: getAuthHeaderWithoutContentType(),
    body: formData,
  });

  return handleResponse(response);
}

async function uploadGalleryImages(eventId: string, files: File[]) {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));

  const response = await fetch(`${BASE_URL}/events/${eventId}/images/gallery`, {
    method: "POST",
    headers: getAuthHeaderWithoutContentType(),
    body: formData,
  });

  return handleResponse(response);
}

function resolveCreatedEventId(data: unknown, response: Response): string | undefined {
  if (data && typeof data === "object") {
    const asRecord = data as Record<string, unknown>;
    if (typeof asRecord.id === "string") {
      return asRecord.id;
    }
  }

  const locationHeader = response.headers.get("location") ?? response.headers.get("Location");
  if (!locationHeader) {
    return undefined;
  }

  const parts = locationHeader.split("/").filter(Boolean);
  return parts[parts.length - 1];
}

export const eventsDataProvider: DataProvider = {
  getApiUrl: () => BASE_URL,

  getList: async ({ filters, sorters }) => {
    const params = new URLSearchParams();

    // Handle status filter (array support)
    const statusFilters = filters?.filter(
      (f) => "field" in f && f.field === "status" && f.value != null
    );
    if (statusFilters && statusFilters.length > 0) {
      for (const filter of statusFilters) {
        if ("value" in filter) {
          const val = Array.isArray(filter.value) ? filter.value : [filter.value];
          val.forEach((v: string) => params.append("status", v));
        }
      }
    }

    // Handle sort
    if (sorters && sorters.length > 0) {
      const sort = sorters[0].order === "asc" ? "asc" : "desc";
      params.set("sort", sort);
    }

    const query = params.toString();
    const url = `${BASE_URL}/events${query ? `?${query}` : ""}`;
    const response = await fetch(url, { headers: getAuthHeaders() });
    const data = await handleResponse(response);
    const list = Array.isArray(data) ? data : [];
    return { data: list, total: list.length };
  },

  // Events create endpoint is /events/create (non-standard)
  create: async ({ variables }) => {
    const {
      variables: variablesWithoutFiles,
      mainImageFile,
      galleryImageFiles,
    } = extractImageFiles(variables);
    const payload = normalizeEventPayload(variablesWithoutFiles);

    const response = await fetch(`${BASE_URL}/events/create`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await handleResponse(response);
    const createdEventId = resolveCreatedEventId(data, response);

    if ((mainImageFile || galleryImageFiles.length > 0) && !createdEventId) {
      throw new Error("El evento fue creado pero no se pudo obtener su ID para subir imagenes.");
    }

    if (createdEventId && mainImageFile) {
      await uploadMainImage(createdEventId, mainImageFile);
    }

    if (createdEventId && galleryImageFiles.length > 0) {
      await uploadGalleryImages(createdEventId, galleryImageFiles);
    }

    return { data: data ?? variablesWithoutFiles };
  },

  update: async ({ id, variables }) => {
    const {
      variables: variablesWithoutFiles,
      mainImageFile,
      galleryImageFiles,
    } = extractImageFiles(variables);
    const payload = normalizeEventPayload(variablesWithoutFiles);

    const response = await fetch(`${BASE_URL}/events/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await handleResponse(response);

    if (typeof id === "string" && mainImageFile) {
      await uploadMainImage(id, mainImageFile);
    }

    if (typeof id === "string" && galleryImageFiles.length > 0) {
      await uploadGalleryImages(id, galleryImageFiles);
    }

    const fallbackVariables =
      variablesWithoutFiles && typeof variablesWithoutFiles === "object"
        ? (variablesWithoutFiles as Record<string, unknown>)
        : {};
    return { data: data ?? { id, ...fallbackVariables } };
  },

  deleteOne: async ({ id }) => {
    const response = await fetch(`${BASE_URL}/events/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (response.status !== 204 && !response.ok) {
      await handleResponse(response);
    }
    return { data: { id } as never };
  },

  getOne: async ({ id }) => {
    const response = await fetch(`${BASE_URL}/events/${id}`, {
      headers: getAuthHeaders(),
    });
    const data = await handleResponse(response);
    return { data };
  },

  getMany: async ({ ids }) => {
    const results = await Promise.all(
      ids.map((id) =>
        fetch(`${BASE_URL}/events/${id}`, { headers: getAuthHeaders() }).then((r) =>
          handleResponse(r)
        )
      )
    );
    return { data: results };
  },
};
