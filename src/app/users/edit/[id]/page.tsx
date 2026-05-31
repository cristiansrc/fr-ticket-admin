"use client";

import { useForm } from "@refinedev/react-hook-form";
import { useGetIdentity, useLogout } from "@refinedev/core";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { EditView, EditViewHeader } from "@/components/refine-ui/views/edit-view";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { InputPassword } from "@/components/refine-ui/form/input-password";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const AVAILABLE_ROLES = ["ROLE_ADMIN", "ROLE_CUSTOMER"];

type Identity = { id: string };

export default function UserEdit() {
  const router = useRouter();
  const { data: identity } = useGetIdentity<Identity>();
  const { mutate: logout } = useLogout();
  const [selfWarning, setSelfWarning] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState<Record<string, unknown> | null>(null);
  const [warningMessage, setWarningMessage] = useState("");

  const {
    refineCore: { onFinish, query, id: recordId },
    ...form
  } = useForm({
    refineCoreProps: { meta: { dataProviderName: "users" } },
  });

  const isLoadingRecord = query?.isLoading ?? false;
  const isSubmitting = form.formState.isSubmitting;
  const userData = query?.data?.data;

  const isSelf = identity?.id != null && String(identity.id) === String(recordId);

  function buildWarningMessage(
    removingAdmin: boolean,
    changingStatus: boolean,
    changingPassword: boolean
  ): string {
    const reasons: string[] = [];
    if (removingAdmin) reasons.push("quitarte el rol ROLE_ADMIN (perderás acceso al panel)");
    if (changingStatus) reasons.push("cambiar el estado de tu usuario");
    if (changingPassword) reasons.push("cambiar tu contraseña");
    return `Estás a punto de ${reasons.join(" y ")}. Serás desconectado inmediatamente.`;
  }

  function onSubmit(values: Record<string, unknown>) {
    const { first_name, last_name, status, roles, new_password } = values as {
      first_name?: string;
      last_name?: string;
      status?: string;
      roles?: string[];
      new_password?: string;
    };
    const payload = { first_name, last_name, status, roles, new_password: new_password || undefined };

    const removingAdmin =
      isSelf &&
      (userData?.roles as string[] | undefined)?.includes("ROLE_ADMIN") === true &&
      !roles?.includes("ROLE_ADMIN");

    const changingStatus =
      isSelf && status != null && status !== userData?.status;

    const changingPassword = isSelf && !!new_password;

    if (removingAdmin || changingStatus || changingPassword) {
      setWarningMessage(buildWarningMessage(removingAdmin, changingStatus, changingPassword));
      setPendingSubmit(payload);
      setSelfWarning(true);
      return;
    }

    onFinish(payload);
  }

  async function handleContinue() {
    setSelfWarning(false);
    if (pendingSubmit) {
      await onFinish(pendingSubmit);
      logout();
    }
  }

  function handleCancelWarning() {
    setSelfWarning(false);
    setPendingSubmit(null);
  }

  if (isLoadingRecord) {
    return (
      <EditView>
        <EditViewHeader title="Editar Usuario" />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </EditView>
    );
  }

  return (
    <EditView>
      <EditViewHeader title="Editar Usuario" />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="first_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value ?? userData?.first_name ?? ""}
                      placeholder="Juan"
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="last_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Apellido</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      value={field.value ?? userData?.last_name ?? ""}
                      placeholder="Pérez"
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-1">
            <Label className="text-sm font-medium">Email</Label>
            <Input
              value={userData?.email ?? ""}
              disabled
              className="bg-muted text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground">El email no puede modificarse.</p>
          </div>

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? userData?.status ?? ""}
                  disabled={isSubmitting}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona estado" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Activo</SelectItem>
                    <SelectItem value="INACTIVE">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="roles"
            render={({ field }) => {
              const current: string[] = field.value ?? userData?.roles ?? [];
              const toggle = (role: string) => {
                const next = current.includes(role)
                  ? current.filter((r: string) => r !== role)
                  : [...current, role];
                field.onChange(next);
              };
              return (
                <FormItem>
                  <FormLabel>Roles</FormLabel>
                  <div className="flex flex-col gap-2 mt-1">
                    {AVAILABLE_ROLES.map((role) => (
                      <div key={role} className="flex items-center gap-2">
                        <Checkbox
                          id={`edit-role-${role}`}
                          checked={current.includes(role)}
                          onCheckedChange={() => toggle(role)}
                          disabled={isSubmitting}
                        />
                        <Label htmlFor={`edit-role-${role}`} className="font-normal">
                          {role}
                        </Label>
                      </div>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              );
            }}
          />

          <FormField
            control={form.control}
            name="new_password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nueva contraseña</FormLabel>
                <FormControl>
                  <InputPassword
                    {...field}
                    value={field.value ?? ""}
                    placeholder="Dejar en blanco para no cambiar"
                    disabled={isSubmitting}
                  />
                </FormControl>
                <p className="text-xs text-muted-foreground">Mínimo 8 caracteres. Dejar en blanco para no modificar.</p>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-2 pt-2">
            <Button
              type="submit"
              {...form.saveButtonProps}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar cambios"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </Form>

      <AlertDialog open={selfWarning} onOpenChange={setSelfWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>⚠️ Atención</AlertDialogTitle>
            <AlertDialogDescription>{warningMessage}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="outline" onClick={handleCancelWarning}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleContinue}>
              Continuar
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </EditView>
  );
}
