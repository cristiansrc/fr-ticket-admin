"use client";

import { useForm } from "@refinedev/react-hook-form";
import { FieldValues, useFieldArray } from "react-hook-form";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { CreateView, CreateViewHeader } from "@/components/refine-ui/views/create-view";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { RichTextEditor } from "@/components/ui/rich-text-editor";

type LocationFormValue = {
  name: string;
  price: string;
  stock: string;
};

type EventCreateFormValues = {
  name: string;
  venue_name: string;
  date: string;
  short_description: string;
  long_description: string;
  main_image_file?: FileList;
  gallery_image_files?: FileList;
  locations: LocationFormValue[];
};

export default function EventCreate() {
  const router = useRouter();
  const MAX_TOTAL_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    const kb = bytes / 1024;
    if (kb < 1024) {
      return `${kb.toFixed(1)} KB`;
    }

    const mb = kb / 1024;
    return `${mb.toFixed(2)} MB`;
  };

  const {
    refineCore: { onFinish },
    ...form
  } = useForm<EventCreateFormValues>({
    refineCoreProps: {},
    defaultValues: {
      name: "",
      venue_name: "",
      date: "",
      short_description: "",
      long_description: "",
      locations: [{ name: "", price: "", stock: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "locations",
    rules: { minLength: { value: 1, message: "Agrega al menos una localidad" } },
  });

  const mainImageFileList = form.watch("main_image_file");
  const galleryImageFileList = form.watch("gallery_image_files");
  const mainImageCount = mainImageFileList?.length ?? 0;
  const galleryImageCount = galleryImageFileList?.length ?? 0;
  const mainImageSizeBytes = mainImageFileList?.item(0)?.size ?? 0;
  const galleryFiles: File[] = galleryImageFileList
    ? Array.from(galleryImageFileList as FileList)
    : [];
  const galleryImageSizeBytes = galleryImageFileList
    ? galleryFiles.reduce((total, file) => total + file.size, 0)
    : 0;
  const totalImageSizeBytes = mainImageSizeBytes + galleryImageSizeBytes;
  const totalImageSizeLabel = formatFileSize(totalImageSizeBytes);
  const isImageSizeOverLimit = totalImageSizeBytes > MAX_TOTAL_IMAGE_SIZE_BYTES;
  const [mainImagePreviewUrl, setMainImagePreviewUrl] = useState<string>();
  const [galleryPreviewUrls, setGalleryPreviewUrls] = useState<string[]>([]);
  const [selectedPreviewImageUrl, setSelectedPreviewImageUrl] = useState<string | null>(null);
  const [selectedPreviewImageAlt, setSelectedPreviewImageAlt] = useState("");
  const [mainInputKey, setMainInputKey] = useState(0);
  const [galleryInputKey, setGalleryInputKey] = useState(0);

  const clearMainImageSelection = () => {
    form.resetField("main_image_file", { defaultValue: undefined });
    setMainImagePreviewUrl(undefined);
    if (selectedPreviewImageAlt === "Imagen principal") {
      closeImagePreviewDialog();
    }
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

      if (nextFiles.length === 0) {
        setGalleryInputKey((prev) => prev + 1);
      }
    } else {
      form.setValue("gallery_image_files", undefined, { shouldDirty: true });
      setGalleryInputKey((prev) => prev + 1);
    }

    if (selectedPreviewImageAlt === `Imagen de galeria ${indexToRemove + 1}`) {
      closeImagePreviewDialog();
    }
  };

  const openImagePreviewDialog = (url: string, alt: string) => {
    setSelectedPreviewImageUrl(url);
    setSelectedPreviewImageAlt(alt);
  };

  const closeImagePreviewDialog = () => {
    setSelectedPreviewImageUrl(null);
    setSelectedPreviewImageAlt("");
  };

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

  function onSubmit(values: FieldValues) {
    const parsedValues = values as EventCreateFormValues;
    const rawLocations = parsedValues.locations;
    const locations = rawLocations.map((loc) => ({
      name: loc.name,
      price: Number(loc.price),
      stock: Number(loc.stock),
    }));

    const currentMainImageFileList = form.getValues("main_image_file");
    const currentGalleryImageFileList = form.getValues("gallery_image_files");

    const mainImageFile = currentMainImageFileList?.item(0) ?? undefined;
    const galleryImageFiles = currentGalleryImageFileList
      ? Array.from(currentGalleryImageFileList)
      : [];

    const payload = {
      name: parsedValues.name,
      venue_name: parsedValues.venue_name,
      short_description: parsedValues.short_description,
      long_description: parsedValues.long_description,
      date: parsedValues.date ? new Date(parsedValues.date).toISOString() : undefined,
      locations,
      main_image_file: mainImageFile,
      gallery_image_files: galleryImageFiles,
    };
    onFinish(payload as never);
  }

  const isSubmitting = form.formState.isSubmitting;

  return (
    <CreateView className="w-full">
      <CreateViewHeader title="Crear Evento" />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 w-full max-w-none">

          <FormField
            control={form.control}
            name="name"
            rules={{ required: "El nombre es obligatorio" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nombre del evento</FormLabel>
                <FormControl>
                  <Input {...field} value={field.value || ""} placeholder="Ej: Concierto Paul McCartney" disabled={isSubmitting} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="venue_name"
              rules={{ required: "El lugar es obligatorio" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lugar / Venue</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} placeholder="Ej: Estadio El Campín" disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              rules={{ required: "La fecha es obligatoria" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha y hora</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ""} type="datetime-local" disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="short_description"
            rules={{
              required: "La descripción corta es obligatoria",
              maxLength: { value: 500, message: "Máximo 500 caracteres" },
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción corta</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    value={field.value || ""}
                    placeholder="Descripción breve del evento (máx. 500 caracteres)"
                    rows={5}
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
            rules={{ required: "La descripción larga es obligatoria" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descripción completa</FormLabel>
                <FormControl>
                  <RichTextEditor
                    value={field.value || ""}
                    onChange={field.onChange}
                    placeholder="Descripción detallada del evento"
                    disabled={isSubmitting}
                    minHeight={240}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Separator />

          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold">Imagenes del evento</h3>
              <p className="text-xs text-muted-foreground">
                Sube una imagen principal y varias imagenes para galeria.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-3">
                <FormField
                  control={form.control}
                  name="main_image_file"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Imagen principal (archivo)</FormLabel>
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
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {mainImagePreviewUrl && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-muted-foreground">Vista previa de imagen principal</p>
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
                      alt="Vista previa imagen principal"
                      className="rounded-lg border w-full h-56 object-cover cursor-zoom-in"
                      onClick={() =>
                        openImagePreviewDialog(mainImagePreviewUrl, "Imagen principal")
                      }
                    />
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <FormField
                  control={form.control}
                  name="gallery_image_files"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Galeria (archivos)</FormLabel>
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
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {galleryPreviewUrls.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">Vista previa de galeria</p>
                    <div className="grid grid-cols-2 xl:grid-cols-3 gap-2">
                      {galleryPreviewUrls.map((previewUrl, index) => (
                        <div key={`${previewUrl}-${index}`} className="space-y-1">
                          <img
                            src={previewUrl}
                            alt={`Vista previa galeria ${index + 1}`}
                            className="rounded-md border w-full h-24 object-cover cursor-zoom-in"
                            onClick={() =>
                              openImagePreviewDialog(
                                previewUrl,
                                `Imagen de galeria ${index + 1}`,
                              )
                            }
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
              </div>
            </div>

            <div className="rounded-md border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
              {mainImageCount + galleryImageCount > 0 ? (
                <div className="space-y-1">
                  <p>
                    Se subirá {mainImageCount} imagen principal y {galleryImageCount} imagenes de galeria.
                  </p>
                  <p>Peso total estimado: {totalImageSizeLabel}</p>
                  {isImageSizeOverLimit && (
                    <p className="text-destructive font-medium">
                      El peso total supera el limite recomendado de 10 MB.
                    </p>
                  )}
                </div>
              ) : (
                <p>No hay imagenes seleccionadas para subir.</p>
              )}
            </div>
          </div>

          <Dialog
            open={Boolean(selectedPreviewImageUrl)}
            onOpenChange={(open) => {
              if (!open) {
                closeImagePreviewDialog();
              }
            }}
          >
            <DialogContent className="max-w-[95vw] sm:max-w-5xl p-2 sm:p-4">
              <DialogTitle className="sr-only">
                {selectedPreviewImageAlt || "Vista previa de imagen"}
              </DialogTitle>
              {selectedPreviewImageUrl && (
                <img
                  src={selectedPreviewImageUrl}
                  alt={selectedPreviewImageAlt || "Vista previa de imagen"}
                  className="w-full max-h-[85vh] object-contain rounded-md"
                />
              )}
            </DialogContent>
          </Dialog>

          <Separator />

          {/* Localidades */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Localidades</h3>
                <p className="text-xs text-muted-foreground">Define las zonas del evento, su precio y stock de boletas.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ name: "", price: "", stock: "" })}
                disabled={isSubmitting}
              >
                <Plus className="h-4 w-4 mr-1" />
                Agregar
              </Button>
            </div>

            {/* Cabecera de columnas */}
            <div className="hidden lg:grid grid-cols-[minmax(0,1fr)_140px_120px_36px] gap-2 px-1">
              <span className="text-xs font-medium text-muted-foreground">Nombre</span>
              <span className="text-xs font-medium text-muted-foreground">Precio</span>
              <span className="text-xs font-medium text-muted-foreground">Stock</span>
              <span />
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_140px_120px_36px] gap-2 items-start">
                <FormField
                  control={form.control}
                  name={`locations.${index}.name`}
                  rules={{ required: "Requerido" }}
                  render={({ field: f }) => (
                    <FormItem>
                      <FormLabel className="lg:hidden">Nombre</FormLabel>
                      <FormControl>
                        <Input {...f} value={f.value || ""} placeholder="Ej: VIP, General" disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`locations.${index}.price`}
                  rules={{
                    required: "Requerido",
                    min: { value: 0, message: "≥ 0" },
                  }}
                  render={({ field: f }) => (
                    <FormItem>
                      <FormLabel className="lg:hidden">Precio</FormLabel>
                      <FormControl>
                        <Input {...f} value={f.value || ""} type="number" min={0} placeholder="0" disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`locations.${index}.stock`}
                  rules={{
                    required: "Requerido",
                    min: { value: 1, message: "≥ 1" },
                  }}
                  render={({ field: f }) => (
                    <FormItem>
                      <FormLabel className="lg:hidden">Stock</FormLabel>
                      <FormControl>
                        <Input {...f} value={f.value || ""} type="number" min={1} placeholder="100" disabled={isSubmitting} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive mt-0.5 h-9 w-full lg:h-8 lg:w-8"
                  onClick={() => fields.length > 1 && remove(index)}
                  disabled={isSubmitting || fields.length === 1}
                  title={fields.length === 1 ? "Debe haber al menos una localidad" : "Eliminar localidad"}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="ml-1 text-xs lg:hidden">Eliminar</span>
                </Button>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-2">
            <Button
              type="submit"
              {...form.saveButtonProps}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creando...
                </>
              ) : (
                "Crear evento"
              )}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
              Cancelar
            </Button>
          </div>
        </form>
      </Form>
    </CreateView>
  );
}
