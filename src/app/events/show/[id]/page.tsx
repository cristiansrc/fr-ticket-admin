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

type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";
type Location = { id: string; name: string; price: number; stock: number };
type EventImage = { id?: string; url: string };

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

export default function EventShow() {
  const { result: record, query } = useShow({});
  const { isLoading } = query;
  const gallerySource = Array.isArray(record?.gallery_images)
    ? record.gallery_images
    : record?.images;
  const galleryImages: EventImage[] = Array.isArray(gallerySource)
    ? gallerySource.filter((image: EventImage) => Boolean(image?.url))
    : [];

  if (isLoading) {
    return (
      <ShowView>
        <ShowViewHeader title="Detalle del Evento" />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </ShowView>
    );
  }

  const status = record?.status as EventStatus;

  return (
    <ShowView>
      <ShowViewHeader title="Detalle del Evento" />
      <div className="space-y-6 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{record?.name}</CardTitle>
            <CardDescription>
              <div className="flex items-center gap-4 flex-wrap">
                <Badge variant={STATUS_VARIANT[status] ?? "secondary"}>
                  {STATUS_LABEL[status] ?? status}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  ID: {record?.id}
                </span>
              </div>
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-1">Lugar</h4>
                <p className="text-sm text-muted-foreground">
                  {record?.venue_name ?? "-"}
                </p>
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Fecha</h4>
                <p className="text-sm text-muted-foreground">
                  {record?.date
                    ? new Date(record.date).toLocaleString("es-CO")
                    : "-"}
                </p>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="text-sm font-medium mb-1">Descripción corta</h4>
              <p className="text-sm text-muted-foreground">
                {record?.short_description ?? "-"}
              </p>
            </div>

            <Separator />

            <div>
              <h4 className="text-sm font-medium mb-1">Descripción completa</h4>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {record?.long_description ?? "-"}
              </p>
            </div>

            {record?.locations && record.locations.length > 0 && (
              <>
                <Separator />
                <div>
                  <h4 className="text-sm font-medium mb-3">Ubicaciones / Localidades</h4>
                  <div className="grid gap-3">
                    {record.locations.map((loc: Location) => (
                      <div
                        key={loc.id}
                        className="flex items-center justify-between rounded-lg border p-3"
                      >
                        <span className="font-medium text-sm">{loc.name}</span>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <span>
                            Precio:{" "}
                            <strong className="text-foreground">
                              ${loc.price?.toLocaleString("es-CO")}
                            </strong>
                          </span>
                          <span>
                            Stock:{" "}
                            <strong className="text-foreground">{loc.stock}</strong>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {record?.main_image?.url && (
              <>
                <Separator />
                <div>
                  <h4 className="text-sm font-medium mb-2">Imagen principal</h4>
                  <img
                    src={record.main_image.url}
                    alt={record.name}
                    className="rounded-lg max-w-sm object-cover"
                  />
                </div>
              </>
            )}

            {galleryImages.length > 0 && (
              <>
                <Separator />
                <div>
                  <h4 className="text-sm font-medium mb-2">Galeria de imagenes</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {galleryImages.map((image, index) => (
                      <img
                        key={image.id ?? `${image.url}-${index}`}
                        src={image.url}
                        alt={`${record?.name ?? "Evento"} ${index + 1}`}
                        className="rounded-lg w-full h-48 object-cover border"
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </ShowView>
  );
}
