"use client";

import { Refine } from "@refinedev/core";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import { CalendarDays, Users } from "lucide-react";
import React from "react";

import routerProvider from "@refinedev/nextjs-router";
import es from "@/providers/i18n/es";

import "@/app/globals.css";
import { Toaster } from "@/components/refine-ui/notification/toaster";
import { useNotificationProvider } from "@/components/refine-ui/notification/use-notification-provider";
import { ThemeProvider } from "@/components/refine-ui/theme/theme-provider";
import { authProviderClient } from "@providers/auth-provider/auth-provider.client";
import { eventsDataProvider } from "@providers/data-provider/events";
import { usersDataProvider } from "@providers/data-provider/users";

type RefineContextProps = {
  children: React.ReactNode;
};

export const RefineContext = ({ children }: RefineContextProps) => {
  const notificationProvider = useNotificationProvider();

  return (
    <RefineKbarProvider>
      <ThemeProvider>
        <Refine
          i18nProvider={{
            translate: (key: string, options?: Record<string, unknown>) => {
              const keys = key.split(".");
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              let value: any = es;
              for (const k of keys) {
                value = value?.[k];
                if (value === undefined) return key;
              }
              if (typeof value !== "string") return key;
              if (options) {
                return value.replace(/\{\{(\w+)\}\}/g, (_, k) =>
                  options[k] !== undefined ? String(options[k]) : `{{${k}}}`
                );
              }
              return value;
            },
            changeLocale: async () => {},
            getLocale: () => "es",
          }}
          dataProvider={{
            default: eventsDataProvider,
            users: usersDataProvider,
          }}
          notificationProvider={notificationProvider}
          authProvider={authProviderClient}
          routerProvider={routerProvider}
          resources={[
            {
              name: "events",
              list: "/events",
              create: "/events/create",
              edit: "/events/edit/:id",
              show: "/events/show/:id",
              meta: {
                label: "Eventos",
                icon: <CalendarDays size={16} />,
                canDelete: true,
              },
            },
            {
              name: "users",
              list: "/users",
              create: "/users/create",
              edit: "/users/edit/:id",
              show: "/users/show/:id",
              meta: {
                label: "Usuarios",
                icon: <Users size={16} />,
                canDelete: true,
                dataProviderName: "users",
              },
            },
          ]}
          options={{
            syncWithLocation: true,
            warnWhenUnsavedChanges: true,
            title: { text: "CriptoPass" },
          }}
        >
          {children}
          <Toaster />
          <RefineKbar />
        </Refine>
      </ThemeProvider>
    </RefineKbarProvider>
  );
};
