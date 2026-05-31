"use client";

import type { AuthProvider } from "@refinedev/core";
import Cookies from "js-cookie";
import { parseApiError } from "@/lib/api-error";
import { resolveErrorMessage } from "@/lib/error-messages";

const USERS_API = process.env.NEXT_PUBLIC_USERS_API ?? "http://localhost:8180/v1/ms-ticket-user";

function hasAdminRole(roles: string[] | undefined | null): boolean {
  return Array.isArray(roles) && (roles.includes("ADMINISTRADOR") || roles.includes("ROLE_ADMINISTRADOR"));
}

export const authProviderClient: AuthProvider = {
  login: async ({ email, username, password }) => {
    try {
      const response = await fetch(`${USERS_API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username ?? email,
          password,
        }),
      });

      if (!response.ok) {
        const parsed = await parseApiError(response);
        return {
          success: false,
          error: {
            name: parsed.code,
            message: resolveErrorMessage(parsed),
          },
        };
      }

      const tokenData = await response.json();

      // Fetch user profile to validate ROLE_ADMIN
      let userProfile = null;
      try {
        const meResponse = await fetch(`${USERS_API}/me`, {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        if (meResponse.ok) {
          userProfile = await meResponse.json();
        }
      } catch {
        // If /me fails we can't verify role — reject for security
        return {
          success: false,
          error: {
            name: "AuthError",
            message: "No se pudo verificar los permisos del usuario",
          },
        };
      }

      // Only admins can access this panel
      if (!hasAdminRole(userProfile?.roles)) {
        return {
          success: false,
          error: {
            name: "ForbiddenError",
            message: "Acceso denegado: se requiere el rol ROLE_ADMIN",
          },
        };
      }

      Cookies.set(
        "auth",
        JSON.stringify({ ...tokenData, user: userProfile }),
        {
          expires: tokenData.expires_in ? tokenData.expires_in / 86400 : 1,
          path: "/",
        }
      );

      return { success: true, redirectTo: "/" };
    } catch {
      return {
        success: false,
        error: {
          name: "NetworkError",
          message: "No se pudo conectar al servidor",
        },
      };
    }
  },

  logout: async () => {
    Cookies.remove("auth", { path: "/" });
    return { success: true, redirectTo: "/login" };
  },

  check: async () => {
    const auth = Cookies.get("auth");
    if (!auth) {
      return { authenticated: false, logout: true, redirectTo: "/login" };
    }

    try {
      const parsed = JSON.parse(auth);

      // Verify the stored session belongs to an admin
      if (!hasAdminRole(parsed.user?.roles)) {
        Cookies.remove("auth", { path: "/" });
        return { authenticated: false, logout: true, redirectTo: "/login" };
      }

      return { authenticated: true };
    } catch {
      Cookies.remove("auth", { path: "/" });
      return { authenticated: false, logout: true, redirectTo: "/login" };
    }
  },

  getPermissions: async () => {
    const auth = Cookies.get("auth");
    if (auth) {
      try {
        const parsed = JSON.parse(auth);
        return parsed.user?.roles ?? null;
      } catch {
        return null;
      }
    }
    return null;
  },

  getIdentity: async () => {
    const auth = Cookies.get("auth");
    if (auth) {
      try {
        const parsed = JSON.parse(auth);
        if (parsed.user) {
          const fullName =
            `${parsed.user.first_name ?? ""} ${parsed.user.last_name ?? ""}`.trim() ||
            parsed.user.email;
          return {
            id: parsed.user.id,
            name: fullName,
            email: parsed.user.email,
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=random&color=fff`,
            roles: parsed.user.roles ?? [],
          };
        }
      } catch {
        return null;
      }
    }
    return null;
  },

  onError: async (error) => {
    if (error?.response?.status === 401 || error?.status === 401) {
      Cookies.remove("auth", { path: "/" });
      return { logout: true, redirectTo: "/login" };
    }
    return { error };
  },
};
