// Contrato de las suscripciones del backend de pedidos (flormorado-cafe-backend-orders,
// src/routes/accountSubscriptions.ts y adminSubscriptions.ts).

export type SubscriptionStatus =
  "pendiente" | "activa" | "pausada" | "cancelada";

export type SubscriptionCanceller =
  "cliente" | "negocio" | "pasarela" | "sin_completar";

/** Lo que traen las listas, la de la cuenta y la del panel. */
export interface ISubscription {
  id: string;
  status: SubscriptionStatus;
  cancelled_by: SubscriptionCanceller | null;
  created_at: string;
  activated_at: string | null;
  cancelled_at: string | null;
  product_id: string;
  product_name: string;
  product_size: string | null;
  grinding: string;
  bags: number;
  /** El precio del catálogo el día que se suscribió, sin el descuento. */
  list_price: number;
  discount_percent: number;
  unit_price: number;
  subtotal: number;
  shipping: number;
  /** Lo que se cobra cada mes. */
  amount: number;
  next_payment_date: string | null;
}

export interface ISubscriptionDelivery {
  phone: string;
  city: string;
  neighborhood: string;
  address: string;
  additional_info: string | null;
}

export interface ISubscriptionDetail
  extends ISubscription, ISubscriptionDelivery {
  payer_email: string;
}

export interface ISubscriptionCharge {
  id: string;
  status: string;
  amount: number;
  debit_date: string | null;
  payment_status: string | null;
  /** El pedido que creó el cobro, y cómo va. */
  order_id: string | null;
  order_status: string | null;
}

/** Una vez que cambió de estado. Los cambios de la entrega no vienen aquí. */
export interface ISubscriptionHistoryEntry {
  id: string;
  kind: "activada" | "pausada" | "reanudada" | "cancelada";
  /** `cron` es la revisión automática de la tienda. */
  actor: "cliente" | "negocio" | "pasarela" | "cron";
  created_at: string;
}

export interface IDeliveryInput {
  city: string;
  neighborhood: string;
  address: string;
  additionalInfo?: string;
}

export interface INewSubscription {
  idempotencyKey: string;
  productId: string;
  grinding: string;
  bags: number;
  /** El cobro mensual que el cliente vio: si ya no es ese, el backend no la crea. */
  declaredAmount: number;
  contact: { name: string; surname: string; phone: string };
  documentType: string;
  documentNumber: string;
  delivery: IDeliveryInput;
  payerEmail: string;
  termsVersion: string;
  privacyPolicyVersion: string;
}

export type SubscriptionAction = "pausar" | "reanudar" | "cancelar";

export interface ISubscriptionUpdate {
  grinding?: string;
  productId?: string;
  phone?: string;
  delivery?: IDeliveryInput;
}

export type SubscriptionChange =
  | { accion: SubscriptionAction }
  | ({ accion: "actualizar" } & ISubscriptionUpdate);
