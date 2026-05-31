"use client";

import { useShow } from "@refinedev/core";
import { Loader2 } from "lucide-react";

import { ShowView, ShowViewHeader } from "@/components/refine-ui/views/show-view";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function UserShow() {
  const { result: record, query } = useShow({
    meta: { dataProviderName: "users" },
  });
  const { isLoading } = query;

  if (isLoading) {
    return (
      <ShowView>
        <ShowViewHeader title="Detalle del Usuario" />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </ShowView>
    );
  }

  const roles: string[] = record?.roles ?? [];

  return (
    <ShowView>
      <ShowViewHeader title="Detalle del Usuario" />
      <div className="space-y-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>
              {`${record?.first_name ?? ""} ${record?.last_name ?? ""}`.trim() ||
                record?.email}
            </CardTitle>
            <CardDescription>
              <div className="flex items-center gap-3 flex-wrap">
                <Badge
                  variant={record?.status === "ACTIVE" ? "default" : "destructive"}
                >
                  {record?.status === "ACTIVE" ? "Activo" : "Inactivo"}
                </Badge>
                <span className="text-sm text-muted-foreground">ID: {record?.id}</span>
              </div>
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Email</h4>
                <p className="text-sm text-muted-foreground">{record?.email ?? "-"}</p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Documento</h4>
                <p className="text-sm text-muted-foreground">
                  {record?.document_type} - {record?.document_number ?? "-"}
                </p>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="text-sm font-medium mb-2">Roles</h4>
              {roles.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {roles.map((role) => (
                    <Badge key={role} variant="secondary">
                      {role}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Sin roles asignados</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </ShowView>
  );
}
