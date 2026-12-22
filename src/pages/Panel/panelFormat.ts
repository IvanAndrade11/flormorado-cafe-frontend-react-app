import { formatPrice } from "@/utils/constants";

import type { PanelBadgeVariant } from "./PanelBadge/PanelBadge";

export const cop = (value: number) => `$ ${formatPrice(value)}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("es-CO", {
    year: "numeric",
    day: "numeric",
    month: "numeric",
  });

/** Con la hora: en un pago o un reembolso el día no alcanza para saber qué pasó primero. */
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export interface NotificationInfo {
  label: string;
  variant: PanelBadgeVariant;
}

/**
 * `email_status` del backend trae texto interno para
 * depurar ("fallo: internal error; reference = ..."), no para mostrárselo al
 * negocio. Esto lo traduce a algo legible.
 */
export const notificationInfo = (status: string): NotificationInfo => {
  if (status.startsWith("fallo"))
    return { label: "No llegó", variant: "block" };
  if (status === "enviado") return { label: "Enviado", variant: "done" };
  if (status === "pendiente") return { label: "Pendiente", variant: "wait" };
  if (status === "espera_pago")
    return { label: "Sale cuando se apruebe el pago", variant: "muted" };
  if (status.startsWith("reintentando"))
    return { label: "Reintentando", variant: "wait" };
  if (status === "no_aplica") return { label: "No aplica", variant: "muted" };
  return { label: status, variant: "muted" };
};

/** ¿Alguna de las notificaciones falló? Sirve para marcar la fila en la lista. */
export const hasNotificationFailure = (
  ...statuses: (string | undefined)[]
): boolean => statuses.some((status) => status?.startsWith("fallo"));

/** "12 pedido(s)", o "Mostrando 50 de 120 pedido(s)" mientras quedan páginas por cargar. */
export const countLabel = (shown: number, total: number, noun: string) =>
  shown < total ? `Mostrando ${shown} de ${total} ${noun}` : `${total} ${noun}`;
