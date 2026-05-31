"use client";

import React, { useState } from "react";
import { useTable } from "@refinedev/react-table";
import { createColumnHelper } from "@tanstack/react-table";
import { useGetIdentity, useLogout, useDelete } from "@refinedev/core";

import { DeleteButton } from "@/components/refine-ui/buttons/delete";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ListView, ListViewHeader } from "@/components/refine-ui/views/list-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type User = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  document_type: string;
  document_number: string;
  status: "ACTIVE" | "INACTIVE";
  roles: string[];
};

type Identity = { id: string };

function SelfDeleteButton({ recordId }: { recordId: string }) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { mutate: deleteUser } = useDelete();
  const { mutate: logout } = useLogout();

  function handleConfirm() {
    setIsDeleting(true);
    deleteUser(
      { resource: "users", id: recordId, meta: { dataProviderName: "users" } },
      {
        onSuccess: () => logout(),
        onError: () => setIsDeleting(false),
      }
    );
    setOpen(false);
  }

  return (
    <>
      <Button
        variant="destructive"
        size="sm"
        onClick={() => setOpen(true)}
        disabled={isDeleting}
      >
        <Trash className="h-4 w-4" />
      </Button>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>⚠️ Estás eliminando tu propio usuario</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará tu cuenta de forma permanente y no puede deshacerse.
              Serás desconectado inmediatamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleConfirm} disabled={isDeleting}>
              Eliminar mi cuenta
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default function UserList() {
  const { data: identity } = useGetIdentity<Identity>();

  const columns = React.useMemo(() => {
    const col = createColumnHelper<User>();

    return [
      col.accessor("email", {
        id: "email",
        header: "Email",
        enableSorting: false,
      }),
      col.accessor("roles", {
        id: "roles",
        header: "Roles",
        enableSorting: false,
        cell: ({ getValue }) => {
          const roles = getValue() as string[];
          if (!roles || roles.length === 0) return "-";
          return (
            <div className="flex flex-wrap gap-1">
              {roles.map((role) => (
                <Badge key={role} variant="secondary" className="text-xs">
                  {role.replace("ROLE_", "")}
                </Badge>
              ))}
            </div>
          );
        },
      }),
      col.accessor("status", {
        id: "status",
        header: "Estado",
        enableSorting: false,
        cell: ({ getValue }) => {
          const status = getValue();
          return (
            <Badge variant={status === "ACTIVE" ? "default" : "destructive"}>
              {status === "ACTIVE" ? "Activo" : "Inactivo"}
            </Badge>
          );
        },
      }),
      col.display({
        id: "actions",
        header: "Acciones",
        enableSorting: false,
        size: 150,
        cell: ({ row }) => {
          const isSelf = identity?.id != null && String(identity.id) === String(row.original.id);
          return (
            <div className="flex gap-2">
              <EditButton recordItemId={row.original.id} size="sm"><Pencil className="h-4 w-4" /></EditButton>
              <ShowButton recordItemId={row.original.id} size="sm"><Eye className="h-4 w-4" /></ShowButton>
              {isSelf ? (
                <SelfDeleteButton recordId={row.original.id} />
              ) : (
                <DeleteButton recordItemId={row.original.id} size="sm"><Trash className="h-4 w-4" /></DeleteButton>
              )}
            </div>
          );
        },
      }),
    ];
  }, [identity]);

  const table = useTable({
    columns,
    refineCoreProps: {
      syncWithLocation: true,
      meta: { dataProviderName: "users" },
    },
  });

  return (
    <ListView>
      <ListViewHeader />
      <DataTable table={table} />
    </ListView>
  );
}
