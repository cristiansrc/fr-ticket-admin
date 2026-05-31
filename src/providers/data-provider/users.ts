"use client";

import type { DataProvider } from "@refinedev/core";
import Cookies from "js-cookie";
import { parseApiError } from "@/lib/api-error";
import { resolveErrorMessage } from "@/lib/error-messages";
import type { DataProviderError } from "@/types/api-error";

const BASE_URL = process.env.NEXT_PUBLIC_USERS_API ?? "http://localhost:8180/v1/ms-ticket-user";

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

export const usersDataProvider: DataProvider = {
  getApiUrl: () => BASE_URL,

  getList: async ({ filters }) => {
    const params = new URLSearchParams();
    if (filters) {
      for (const filter of filters) {
        if ("field" in filter && filter.operator === "eq" && filter.value != null) {
          params.set(filter.field, String(filter.value));
        }
      }
    }
    const query = params.toString();
    const url = `${BASE_URL}/admin/users${query ? `?${query}` : ""}`;
    const response = await fetch(url, { headers: getAuthHeaders() });
    const data = await handleResponse(response);
    const list = Array.isArray(data) ? data : [];
    return { data: list, total: list.length };
  },

  create: async ({ variables }) => {
    const response = await fetch(`${BASE_URL}/admin/users`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(variables),
    });
    const data = await handleResponse(response);
    return { data: data ?? variables };
  },

  update: async ({ id, variables }) => {
    const response = await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(variables),
    });
    const data = await handleResponse(response);
    return { data: data ?? { id, ...variables } };
  },

  deleteOne: async ({ id }) => {
    const response = await fetch(`${BASE_URL}/admin/users/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });
    if (response.status !== 204 && !response.ok) {
      await handleResponse(response);
    }
    return { data: { id } as never };
  },

  getOne: async ({ id }) => {
    const response = await fetch(`${BASE_URL}/admin/users/${id}`, {
      headers: getAuthHeaders(),
    });
    const data = await handleResponse(response);
    return { data };
  },

  getMany: async ({ ids }) => {
    const results = await Promise.all(
      ids.map((id) =>
        fetch(`${BASE_URL}/admin/users/${id}`, { headers: getAuthHeaders() }).then((r) =>
          handleResponse(r)
        )
      )
    );
    return { data: results };
  },
};
