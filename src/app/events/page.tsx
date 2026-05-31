"use client";

import React from "react";
import { useTable } from "@refinedev/react-table";
import { createColumnHelper } from "@tanstack/react-table";

import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { Badge } from "@/components/ui/badge";

type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

type Event = {
  id: string;
  name: string;
  venue_name: string;
  status: EventStatus;
  short_description: string;
  date: string;
};

const STATUS_VARIANT: Record<EventStatus, "default" | "secondary" | "destructive"> = {
  PUBLISHED: "default",
  DRAFT: "secondary",
  CANCELLED: "destructive",
};

const STATUS_LABEL: Record<EventStatus, string> = {
  PUBLISHED: "Publicado",
  DRAFT: "Borrador",
  CANCELLED: "Cancelado",
};

export default function EventList() {
  const columns = React.useMemo(() => {
    const col = createColumnHelper<Event>();

    return [
      col.accessor("id", {
        id: "id",
        header: "ID",
        enableSorting: false,
        size: 120,
      }),
      col.accessor("name", {
        id: "name",
        header: "Nombre",
        enableSorting: false,
      }),
      col.accessor("venue_name", {
        id: "venue_name",
        header: "Lugar",
        enableSorting: false,
      }),
      col.accessor("status", {
        id: "status",
        header: "Estado",
        enableSorting: false,
        cell: ({ getValue }) => {
          const status = getValue() as EventStatus;
          return (
            <Badge variant={STATUS_VARIANT[status] ?? "secondary"}>
              {STATUS_LABEL[status] ?? status}
            </Badge>
          );
        },
      }),
      col.accessor("date", {
        id: "date",
        header: "Fecha",
        enableSorting: true,
        cell: ({ getValue }) => {
          const date = getValue();
          return date ? new Date(date).toLocaleString("es-CO") : "-";
        },
      }),
      col.accessor("short_description", {
        id: "short_description",
        header: "Descripción",
        enableSorting: false,
        cell: ({ getValue }) => {
          const text = getValue();
          if (!text) return "-";
          return <span className="block max-w-xs truncate">{text}</span>;
        },
      }),
      col.display({
        id: "actions",
        header: "Acciones",
        enableSorting: false,
        size: 150,
        cell: ({ row }) => (
          <div className="flex gap-2">
            <EditButton recordItemId={row.original.id} size="sm" />
            <ShowButton recordItemId={row.original.id} size="sm" />
            <DeleteButton recordItemId={row.original.id} size="sm" />
          </div>
        ),
      }),
    ];
  }, []);

  const table = useTable({
    columns,
    refineCoreProps: { syncWithLocation: true },
  });

  return (
    <ListView>
      <ListViewHeader />
      <DataTable table={table} />
    </ListView>
  );
}
