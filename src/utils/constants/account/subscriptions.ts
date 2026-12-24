import {
  ISubscriptionCharge,
  SubscriptionAction,
  SubscriptionCanceller,
  SubscriptionStatus,
} from "@/types/subscriptions";
import { OrderStatusVariant } from "../admin/orders";
import { URLS } from "../common/data";

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  pendiente: "Falta autorizar el cobro",
  activa: "Activa",
  pausada: "En pausa",
  cancelada: "Cancelada",
};

export const SUBSCRIPTION_STATUS_VARIANTS: Record<
  SubscriptionStatus,
  OrderStatusVariant
> = {
  pendiente: "wait",
  activa: "done",
  pausada: "plum",
  cancelada: "block",
};

/** Lo que el backend acepta en cada estado, desde la cuenta y desde el panel. */
export const SUBSCRIPTION_ACTIONS: Record<
  SubscriptionStatus,
  SubscriptionAction[]
> = {
  pendiente: ["cancelar"],
  activa: ["pausar", "cancelar"],
  pausada: ["reanudar", "cancelar"],
  cancelada: [],
};

export const CANCELLED_BY_LABELS: Record<SubscriptionCanceller, string> = {
  cliente: "La cancelaste tú.",
  negocio: "La cancelamos nosotros. Si no lo hablamos contigo, escríbenos.",
  pasarela:
    "La canceló Mercado Pago. Suele pasar cuando el cobro no se pudo hacer varias veces o cuando pasó mucho tiempo en pausa.",
  sin_completar: "Se cerró sola porque nadie autorizó el cobro a tiempo.",
};

const PAID = ["approved", "processed"];
const RETURNED = ["refunded", "charged_back"];

interface ChargeInfo {
  label: string;
  variant: OrderStatusVariant;
}

/** Los estados de un cobro mensual de Mercado Pago, en palabras. */
export const chargeInfo = ({
  status,
  payment_status: payment,
}: Pick<ISubscriptionCharge, "status" | "payment_status">): ChargeInfo => {
  if (payment && PAID.includes(payment)) {
    return { label: "Cobrado", variant: "done" };
  }
  if (payment && RETURNED.includes(payment)) {
    return { label: "Devuelto", variant: "plum" };
  }
  if (status === "recycling") {
    return { label: "Rechazado, se reintenta", variant: "wait" };
  }
  if (payment === "rejected") return { label: "Rechazado", variant: "block" };
  if (status === "cancelled" || status === "canceled") {
    return { label: "No se cobró", variant: "block" };
  }
  if (status === "scheduled") return { label: "Programado", variant: "plum" };
  return { label: "En proceso", variant: "wait" };
};

/** La página de una suscripción: la misma a la que vuelve Mercado Pago y que enlazan los correos. */
export const subscriptionPageUrl = (id: string): string =>
  `${URLS.accountSubscriptions}?${new URLSearchParams({ suscripcion: id })}`;

export interface INewSubscriptionChoice {
  coffee: string;
  size: string;
  grinding: string;
  bags: number;
}

/** De la ficha al formulario: solo qué café, nunca datos de la persona. */
export const newSubscriptionUrl = ({
  coffee,
  size,
  grinding,
  bags,
}: INewSubscriptionChoice): string =>
  `${URLS.accountNewSubscription}?${new URLSearchParams({
    cafe: coffee,
    tamano: size,
    molienda: grinding,
    bolsas: String(bags),
  })}`;

export const readNewSubscriptionChoice = (
  search: string,
): INewSubscriptionChoice => {
  const params = new URLSearchParams(search);
  return {
    coffee: params.get("cafe") ?? "",
    size: params.get("tamano") ?? "",
    grinding: params.get("molienda") ?? "",
    bags: Number(params.get("bolsas")),
  };
};
