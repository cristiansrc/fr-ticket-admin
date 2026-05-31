"use client";

import { useForm } from "@refinedev/react-hook-form";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { FieldValues } from "react-hook-form";

import { CreateView, CreateViewHeader } from "@/components/refine-ui/views/create-view";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const AVAILABLE_ROLES = ["ROLE_ADMIN", "ROLE_CUSTOMER"];
const DOCUMENT_TYPES = ["CC", "CE", "PASSPORT", "NIT"];

type UserCreateFormValues = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  document_type: string;
  document_number: string;
  status: string;
  roles: string[];
};

export default function UserCreate() {
  const router = useRouter();

  const {
    refineCore: { onFinish },
    ...form
  } = useForm<UserCreateFormValues>({
    refineCoreProps: { meta: { dataProviderName: "users" } },
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      document_type: "",
      document_number: "",
      status: "ACTIVE",
      roles: ["ROLE_CUSTOMER"],
    },
  });

  function onSubmit(values: FieldValues) {
    onFinish(values as never);
  }

  return (
    <CreateView>
      <CreateViewHeader title="Crear Usuario" />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="first_name"
              rules={{ required: "El nombre es obligatorio" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} placeholder="Juan" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="last_name"
              rules={{ required: "El apellido es obligatorio" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Apellido</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} placeholder="Pérez" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="email"
            rules={{
              required: "El email es obligatorio",
              pattern: { value: /^\S+@\S+\.\S+$/, message: "Email inválido" },
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value || ""}
                    type="email"
                    placeholder="usuario@ejemplo.com"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            rules={{
              required: "La contraseña es obligatoria",
              minLength: { value: 8, message: "Mínimo 8 caracteres" },
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contraseña</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value || ""}
                    type="password"
                    placeholder="Mínimo 8 caracteres"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="document_type"
              rules={{ required: "Selecciona el tipo de documento" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de documento</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {DOCUMENT_TYPES.map((dt) => (
                        <SelectItem key={dt} value={dt}>
                          {dt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="document_number"
              rules={{ required: "El número de documento es obligatorio" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número de documento</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} placeholder="12345678" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || "ACTIVE"}>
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
              const current: string[] = field.value ?? [];
              const toggle = (role: string) => {
                const next = current.includes(role)
                  ? current.filter((r) => r !== role)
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
                          id={`role-${role}`}
                          checked={current.includes(role)}
                          onCheckedChange={() => toggle(role)}
                        />
                        <Label htmlFor={`role-${role}`} className="font-normal">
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

          <div className="flex gap-2 pt-2">
            <Button
              type="submit"
              {...form.saveButtonProps}
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creando...
                </>
              ) : (
                "Crear usuario"
              )}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancelar
            </Button>
          </div>
        </form>
      </Form>
    </CreateView>
  );
}
