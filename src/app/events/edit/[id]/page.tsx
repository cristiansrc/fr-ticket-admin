"use client";

import { useForm } from "@refinedev/react-hook-form";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { EditView, EditViewHeader } from "@/components/refine-ui/views/edit-view";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type EventEditFormValues = {
  name?: string;
  venue_name?: string;
  status?: "DRAFT" | "PUBLISHED" | "CANCELLED";
  date?: string;
  short_description?: string;
  long_description?: string;
  main_image_file?: FileList;
  gallery_image_files?: FileList;
};

type EventRecord = EventEditFormValues & {
  main_image?: { url?: string };
  images?: Array<{ id?: string; url?: string }>;
  gallery_images?: Array<{ id?: string; url?: string }>;
};

export default function EventEdit() {
  const router = useRouter();

  const {
    refineCore: { onFinish, query },
    ...form
  } = useForm<EventEditFormValues>({
    refineCoreProps: {},
  });

  const isLoadingRecord = query?.isLoading ?? false;
  const isSubmitting = form.formState.isSubmitting;
  const eventData = query?.data?.data as EventRecord | undefined;
  const mainImageFileList = form.watch("main_image_file");
  const galleryImageFileList = form.watch("gallery_image_files");
  const [mainImagePreviewUrl, setMainImagePreviewUrl] = useState<string>();
  const [galleryPreviewUrls, setGalleryPreviewUrls] = useState<string[]>([]);
  const [mainInputKey, setMainInputKey] = useState(0);
  const [galleryInputKey, setGalleryInputKey] = useState(0);

  const clearMainImageSelection = () => {
    form.setValue("main_image_file", undefined, { shouldDirty: true });
    setMainInputKey((prev) => prev + 1);
  };

  const removeGalleryImageSelection = (indexToRemove: number) => {
    const files: File[] = galleryImageFileList
      ? Array.from(galleryImageFileList as FileList)
      : [];

    const nextFiles = files.filter((_, index) => index !== indexToRemove);

    if (typeof DataTransfer !== "undefined") {
      const dataTransfer = new DataTransfer();
      nextFiles.forEach((file) => dataTransfer.items.add(file));
      form.setValue("gallery_image_files", dataTransfer.files, { shouldDirty: true });
    } else {
      form.setValue("gallery_image_files", undefined, { shouldDirty: true });
      setGalleryInputKey((prev) => prev + 1);
    }
  };

  const currentGalleryImages = useMemo(() => {
    if (Array.isArray(eventData?.gallery_images)) {
      return eventData.gallery_images.filter((image) => Boolean(image?.url));
    }
    if (Array.isArray(eventData?.images)) {
      return eventData.images.filter((image) => Boolean(image?.url));
    }
    return [] as Array<{ id?: string; url?: string }>;
  }, [eventData?.gallery_images, eventData?.images]);

  useEffect(() => {
    const mainImageFile = mainImageFileList?.item(0);
    if (!mainImageFile) {
      setMainImagePreviewUrl(undefined);
      return;
    }

    const previewUrl = URL.createObjectURL(mainImageFile);
    setMainImagePreviewUrl(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [mainImageFileList]);

  useEffect(() => {
    const files: File[] = galleryImageFileList
      ? Array.from(galleryImageFileList as FileList)
      : [];
    if (files.length === 0) {
      setGalleryPreviewUrls([]);
      return;
    }

    const previewUrls = files.map((file) => URL.createObjectURL(file));
    setGalleryPreviewUrls(previewUrls);

    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [galleryImageFileList]);

  const formatDateTimeLocal = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toISOString().slice(0, 16);
    } catch {
      return "";
    }
  };

  function onSubmit(values: EventEditFormValues) {
    const { main_image_file, gallery_image_files, ...rest } = values;
    const selectedMainImageFile = main_image_file?.item(0) ?? undefined;
    const selectedGalleryFiles = gallery_image_files
      ? Array.from(gallery_image_files)
      : [];

    const payload = {
      ...rest,
      date: values.date ? new Date(values.date).toISOString() : undefined,
      main_image_file: selectedMainImageFile,
      gallery_image_files: selectedGalleryFiles,
    };
    onFinish(payload as never);
  }

  if (isLoadingRecord) {
    return (
      <EditView>
        <EditViewHeader title="Editar Evento" />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </EditView>
    );
  }

  return (
    <EditView>
      <EditViewHeader title="Editar Evento" />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
          <FormField
            control={form.control}
            name="name"
            rules={{ required: "El nombre es obligatorio" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre del evento</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? eventData?.name ?? ""}
                    placeholder="Ej: Concierto Paul McCartney"
                    disabled={isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="venue_name"
            rules={{ required: "El lugar es obligatorio" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Lugar / Venue</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? eventData?.venue_name ?? ""}
                    placeholder="Ej: Estadio El Campín"
                    disabled={isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Estado</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value ?? eventData?.status ?? ""}
                  disabled={isSubmitting}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un estado" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="DRAFT">Borrador</SelectItem>
                    <SelectItem value="PUBLISHED">Publicado</SelectItem>
                    <SelectItem value="CANCELLED">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fecha y hora</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value ?? formatDateTimeLocal(eventData?.date)}
                    type="datetime-local"
                    disabled={isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="short_description"
            rules={{ maxLength: { value: 500, message: "Máximo 500 caracteres" } }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción corta</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    value={field.value ?? eventData?.short_description ?? ""}
                    placeholder="Descripción breve del evento"
                    rows={3}
                    disabled={isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="long_description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción completa</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    value={field.value ?? eventData?.long_description ?? ""}
                    placeholder="Descripción detallada del evento"
                    rows={6}
                    disabled={isSubmitting}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="main_image_file"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Reemplazar imagen principal</FormLabel>
                <FormControl>
                  <Input
                    key={`main-image-input-${mainInputKey}`}
                    type="file"
                    accept="image/*"
                    disabled={isSubmitting}
                    onChange={(event) => field.onChange(event.target.files ?? undefined)}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                </FormControl>
                <p className="text-xs text-muted-foreground">
                  Si no seleccionas archivo, se conserva la imagen actual.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />

          {eventData?.main_image?.url && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Imagen principal actual</p>
              <img
                src={eventData.main_image.url}
                alt="Imagen principal actual"
                className="rounded-lg border w-full max-w-sm h-48 object-cover"
              />
            </div>
          )}

          {mainImagePreviewUrl && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-muted-foreground">Nueva imagen principal (vista previa)</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={clearMainImageSelection}
                  disabled={isSubmitting}
                >
                  Quitar
                </Button>
              </div>
              <img
                src={mainImagePreviewUrl}
                alt="Vista previa nueva imagen principal"
                className="rounded-lg border w-full max-w-sm h-48 object-cover"
              />
            </div>
          )}

          <FormField
            control={form.control}
            name="gallery_image_files"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Agregar imagenes a galeria</FormLabel>
                <FormControl>
                  <Input
                    key={`gallery-image-input-${galleryInputKey}`}
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={isSubmitting}
                    onChange={(event) => field.onChange(event.target.files ?? undefined)}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                </FormControl>
                <p className="text-xs text-muted-foreground">
                  Las imagenes seleccionadas se agregan a la galeria existente.
                </p>
                <FormMessage />
              </FormItem>
            )}
          />

          {currentGalleryImages.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Galeria actual</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {currentGalleryImages.map((image, index) => (
                  <img
                    key={image.id ?? `${image.url}-${index}`}
                    src={image.url}
                    alt={`Imagen de galeria actual ${index + 1}`}
                    className="rounded-md border w-full h-24 object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          {galleryPreviewUrls.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Nuevas imagenes para galeria (vista previa)</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {galleryPreviewUrls.map((previewUrl, index) => (
                  <div key={`${previewUrl}-${index}`} className="space-y-1">
                    <img
                      src={previewUrl}
                      alt={`Vista previa nueva galeria ${index + 1}`}
                      className="rounded-md border w-full h-24 object-cover"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-full text-destructive hover:text-destructive"
                      onClick={() => removeGalleryImageSelection(index)}
                      disabled={isSubmitting}
                    >
                      Quitar
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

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
    </EditView>
  );
}
