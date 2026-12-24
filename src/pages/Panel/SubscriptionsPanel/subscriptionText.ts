import { AdminRequestError } from "@/services/admin";
import { IAdminSubscription, IAdminSubscriptionEvent } from "@/types/admin";
import {
  SubscriptionAction,
  SubscriptionCanceller,
} from "@/types/subscriptions";
import {
  SUBSCRIPTION_MAX_PAUSE_DAYS,
  SUBSCRIPTION_PENDING_HOURS,
  neverStarted,
} from "@/utils/constants";

import { cop, formatDate } from "../panelFormat";

const CANCELLED_BY: Record<SubscriptionCanceller, string> = {
  cliente: "La canceló el cliente.",
  negocio: "La canceló el negocio.",
  pasarela:
    "La canceló Mercado Pago, casi siempre porque el cobro falló varias veces o porque pasó mucho tiempo en pausa.",
  sin_completar: `No llegó a empezar: su tarjeta fue rechazada en el primer cobro o no lo autorizó en ${SUBSCRIPTION_PENDING_HOURS} horas.`,
};

/** El «Qué sigue» de una suscripción, para quien atiende la tienda. */
export const subscriptionHint = (subscription: IAdminSubscription): string => {
  switch (subscription.status) {
    case "pendiente":
      return `El cliente todavía no ha autorizado el cobro en Mercado Pago. No hay nada que preparar: si no lo hace en ${SUBSCRIPTION_PENDING_HOURS} horas, se cierra sola.`;
    case "activa":
      return `Mercado Pago cobra ${cop(subscription.amount)} cada mes${subscription.next_payment_date ? ` (el próximo, el ${formatDate(subscription.next_payment_date)})` : ""}. Con cada cobro aprobado aparece un pedido en la pestaña Pedidos: prepáralo como cualquier otro.`;
    case "pausada":
      return `No hay cobros ni pedidos hasta que se reanude. A los ${SUBSCRIPTION_MAX_PAUSE_DAYS} días en pausa se cancela sola.`;
    case "cancelada":
      return `${subscription.cancelled_by ? `${CANCELLED_BY[subscription.cancelled_by]} ` : ""}${neverStarted(subscription) ? "No se cobró nada y no hay nada que entregar." : "No se cobra más. Los pedidos que ya se pagaron hay que entregarlos."}`;
  }
};

export const ACTION_TEXT: Record<
  SubscriptionAction,
  { label: string; warning: string; confirm: string; done: string }
> = {
  pausar: {
    label: "Pausar",
    warning:
      "Se detienen los cobros y los pedidos hasta que alguien la reanude. Al cliente le llega un correo con el cambio.",
    confirm: "Sí, pausar",
    done: "La suscripción quedó en pausa.",
  },
  reanudar: {
    label: "Reanudar",
    warning:
      "Mercado Pago vuelve a cobrarle al cliente cada mes. Hazlo solo si te lo pidió: le llega un correo con el cambio.",
    confirm: "Sí, reanudar",
    done: "La suscripción está activa otra vez.",
  },
  cancelar: {
    label: "Cancelar la suscripción",
    warning:
      "Se detienen los cobros y no se puede deshacer: el cliente tendría que suscribirse otra vez. No devuelve los cobros ya hechos ni cancela sus pedidos.",
    confirm: "Sí, cancelar",
    done: "La suscripción quedó cancelada.",
  },
};

const ISSUES: Record<string, string> = {
  monto_no_coincide: "Otro monto: no creó pedido",
  suscripcion_suprimida: "Sin datos del cliente: no creó pedido",
  suscripcion_cancelada: "Se cobró después de cancelar",
};

export const issueLabel = (issue: string): string => ISSUES[issue] ?? issue;

const EVENT_LABELS: Record<IAdminSubscriptionEvent["kind"], string> = {
  activada: "Se activó",
  pausada: "Se puso en pausa",
  reanudada: "Se reanudó",
  cancelada: "Se canceló",
  actualizada: "Se cambió",
};

export const eventText = ({
  kind,
  detail,
}: IAdminSubscriptionEvent): string => {
  if (kind !== "actualizada" || !detail) return EVENT_LABELS[kind] ?? kind;

  const changes = [
    detail.cafe && `el café, de ${detail.cafe.de} a ${detail.cafe.a}`,
    detail.molienda &&
      `la molienda, de ${detail.molienda.de} a ${detail.molienda.a}`,
    detail.celular && "el celular",
    detail.direccion && "la dirección",
  ].filter(Boolean);
  return `${EVENT_LABELS.actualizada} ${changes.join("; ")}`;
};

const STALE =
  "La suscripción cambió mientras la mirabas. Ya está al día: revísala e intenta de nuevo.";

const CHANGE_ERRORS: Record<string, string> = {
  datos_invalidos: "Algún dato no pasó la validación. Revísalos.",
  producto_inexistente: "Ese café ya no está en el catálogo.",
  producto_agotado: "Ese café está agotado.",
  producto_sin_suscripcion: "Ese café no se vende por suscripción.",
  monto_no_coincide:
    "Ese café ya no cuesta lo mismo que la suscripción, así que no se puede cambiar por él.",
  accion_invalida: STALE,
  suscripcion_cambio: STALE,
  pasarela_no_disponible:
    "Mercado Pago no confirmó el cambio. Espera unos minutos y vuelve a abrir la suscripción para ver cómo quedó.",
  catalogo_no_disponible:
    "No se pudo consultar el catálogo y no se cambió nada. Intenta de nuevo.",
};

export const isStaleChange = (error: unknown): boolean =>
  error instanceof AdminRequestError &&
  CHANGE_ERRORS[error.code ?? ""] === STALE;

export const changeErrorText = (error: unknown): string =>
  (error instanceof AdminRequestError && CHANGE_ERRORS[error.code ?? ""]) ||
  "No se pudo guardar el cambio. Vuelve a abrir la suscripción para ver cómo quedó antes de intentarlo otra vez.";
