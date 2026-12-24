import {
  INewSubscription,
  ISubscription,
  ISubscriptionCharge,
  ISubscriptionDetail,
  ISubscriptionHistoryEntry,
  SubscriptionChange,
  SubscriptionStatus,
} from "@/types/subscriptions";
import { request } from "./account";

export interface SubscriptionView {
  token: string;
  suscripcion: ISubscriptionDetail;
  cobros: ISubscriptionCharge[];
  /** Opcional: el backend publicado puede ser anterior a este campo. */
  historial?: ISubscriptionHistoryEntry[];
}

const path = (id: string) => `/account/subscriptions/${encodeURIComponent(id)}`;

// Aquí el backend espera a Mercado Pago, que puede tardar hasta 8 segundos por consulta.
const GATEWAY_TIMEOUT_MS = 30000;

/** Con la misma llave se puede repetir: devuelve la que ya creó. */
export const createSubscription = (
  token: string,
  subscription: INewSubscription,
) =>
  request<{
    token: string;
    suscripcion: { id: string; status: SubscriptionStatus; amount: number };
    autorizarUrl: string | null;
  }>("/account/subscriptions", {
    method: "POST",
    body: subscription,
    token,
    timeoutMs: GATEWAY_TIMEOUT_MS,
  });

export const fetchSubscriptions = (token: string) =>
  request<{ token: string; suscripciones: ISubscription[] }>(
    "/account/subscriptions",
    { token },
  );

/** Mientras falte autorizarla, el backend le pregunta a Mercado Pago en cada consulta. */
export const fetchSubscription = (token: string, id: string) =>
  request<SubscriptionView & { autorizarUrl: string | null }>(path(id), {
    token,
    timeoutMs: GATEWAY_TIMEOUT_MS,
  });

export const changeSubscription = (
  token: string,
  id: string,
  change: SubscriptionChange,
) =>
  request<SubscriptionView>(path(id), {
    method: "PATCH",
    body: change,
    token,
    timeoutMs: GATEWAY_TIMEOUT_MS,
  });
