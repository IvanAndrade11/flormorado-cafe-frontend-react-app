import {
  ISubscription,
  ISubscriptionCharge,
  ISubscriptionDetail,
} from "@/types/subscriptions";

// Contrato de /admin/* del backend de pedidos (flormorado-cafe-backend-orders,
// src/routes/admin*.ts). Cada llamada necesita `Authorization: Bearer <clave>`.

/** Quién hizo un cambio (FMC-0049). `cron` es la revisión automática. */
export type AdminActor = "negocio" | "pasarela" | "cron" | "cliente";

export interface IAdminOrderListItem {
  id: string;
  created_at: string;
  customer_name: string;
  customer_surname: string;
  city: string;
  total: number;
  payment_method: string;
  status: string;
  // Opcionales: el backend en producción puede ser anterior a FMC-0021 y no
  // mandarlos todavía.
  email_status?: string;
  // Lo mismo con estos dos, de FMC-0049: reembolsos sin cerrar y alertas abiertas.
  refunds_pending?: number;
  alerts_open?: number;
  /** La suscripción cuyo cobro mensual creó el pedido. */
  subscription_id?: string | null;
}

export interface IAdminOrderItem {
  id: number;
  order_id: string;
  product_id: string;
  name: string;
  brand: string | null;
  grinding: string | null;
  size: string | null;
  unit_price: number;
  quantity: number;
}

export interface IAdminOrderStatusHistoryEntry {
  id: number;
  order_id: string;
  from_status: string;
  to_status: string;
  changed_at: string;
  actor?: AdminActor;
}

export interface IAdminOrder {
  id: string;
  created_at: string;
  status: string;
  customer_name: string;
  customer_surname: string;
  email: string;
  phone: string;
  whatsapp_opt_in: number;
  city: string;
  neighborhood: string;
  address: string;
  additional_info: string | null;
  document_type: string;
  document_number: string;
  payment_method: string;
  subtotal: number;
  shipping: number;
  total: number;
  email_status: string;
  prices_verified: number;
  // Mercado Pago (FMC-0049): vacíos en los demás métodos y ausentes con un backend anterior.
  paid_at?: string | null;
  mp_expires_at?: string | null;
  mp_in_progress_since?: string | null;
  /** Versión del dinero del pedido: se devuelve al registrar un movimiento. */
  mp_state_stamp?: string | null;
  /** La suscripción cuyo cobro mensual creó el pedido, y qué entrega es: 1 es la primera. */
  subscription_id?: string | null;
  subscription_delivery?: number | null;
}

export type RefundCase = "abierto" | "por_verificar" | "resuelto" | "excedido";

export interface IAdminPayment {
  id: string;
  status: string;
  status_detail: string | null;
  amount: number;
  refunded_amount: number;
  method_type: string | null;
  method_id: string | null;
  /** 1 en el pago que confirmó el pedido. */
  applied: number;
  refund_reason:
    "pedido_cancelado" | "pago_duplicado" | "solicitud_cliente" | null;
  refund_case: RefundCase | null;
  refund_owed: number;
  refund_external: number;
  refund_condoned: number;
  refund_declared_pending: number;
  refund_balance: number;
  first_seen_at: string;
}

export type RefundMovementKind =
  | "adeudado"
  | "devuelto_fuera"
  | "condonado"
  | "declarado_mp"
  | "intento_fallido";

export interface IAdminRefundMovement {
  id: number;
  payment_id: string;
  kind: RefundMovementKind;
  /** Con signo en una corrección. */
  amount: number;
  corrects_id: number | null;
  note: string | null;
  actor: AdminActor;
  created_at: string;
}

export interface IAdminRefundHistoryEntry {
  id: number;
  payment_id: string;
  refunded_from: number | null;
  refunded_to: number | null;
  changed_at: string;
}

/** La cuenta de un reembolso antes o después de un movimiento. */
export interface IRefundFigures {
  adeudado: number;
  reembolsadoMp: number;
  declaradoSinConfirmar: number;
  devueltoFuera: number;
  condonado: number;
  saldoProyectado: number;
}

export type RefundMovementInput = { version: string; confirmar?: boolean } & (
  | { tipo: "adeudado" | "declarado_mp"; monto: number; nota?: string }
  | { tipo: "devuelto_fuera" | "condonado"; monto: number; nota: string }
  | { tipo: "intento_fallido"; nota: string }
  | { corrige: number; monto: number; nota: string }
);

export interface IAdminAlert {
  id: number;
  kind: string;
  /** El pago, el pedido o la categoría del cron, según `kind`. */
  ref: string;
  severity: "aviso" | "critica";
  /** Las de condición las cierra el sistema; las de evento, una persona con una nota. */
  class: "condicion" | "evento";
  detail: {
    pedido?: string | null;
    suscripcion?: string;
    desde?: string | null;
    monto?: number | null;
    dato?: string;
    pendientes?: number;
    atraso_min?: number;
  };
  first_detected_at: string;
  last_detected_at: string;
  acknowledged_at: string | null;
  resolved_at: string | null;
  resolved_by: "sistema" | "negocio" | null;
  resolution_note: string | null;
  order_id: string | null;
}

export interface IAdminOrderDetail {
  order: IAdminOrder;
  items: IAdminOrderItem[];
  history: IAdminOrderStatusHistoryEntry[];
  // Opcionales: un backend anterior a FMC-0049 no los manda.
  payments?: IAdminPayment[];
  refundMovements?: IAdminRefundMovement[];
  refundHistory?: IAdminRefundHistoryEntry[];
  alerts?: IAdminAlert[];
}

export interface IAdminSubscriptionItem extends ISubscription {
  customer_name: string;
  customer_surname: string;
  email: string;
  phone: string;
  city: string;
  /** Pedidos que ha creado, sin los cancelados. */
  deliveries: number;
  /** null si el backend no pudo leer el catálogo. */
  agotado: boolean | null;
}

export interface IAdminSubscription extends ISubscriptionDetail {
  customer_name: string;
  customer_surname: string;
  email: string;
  document_type: string;
  document_number: string;
  terms_version: string;
  privacy_policy_version: string;
  mp_preapproval_id: string | null;
  last_successful_check_at: string | null;
  suppressed_at: string | null;
  agotado: boolean | null;
}

export interface IAdminSubscriptionCharge extends ISubscriptionCharge {
  retry_attempt: number;
  payment_id: string | null;
  payment_status_detail: string | null;
  /** Por qué un cobro necesita a una persona. */
  issue: string | null;
}

export type SubscriptionEventKind =
  "activada" | "pausada" | "reanudada" | "cancelada" | "actualizada";

export interface IAdminSubscriptionEvent {
  id: string;
  kind: SubscriptionEventKind;
  actor: AdminActor;
  detail: {
    cafe?: { de: string; a: string };
    molienda?: { de: string; a: string };
    celular?: boolean;
    direccion?: boolean;
  } | null;
  created_at: string;
}

export interface IAdminSubscriptionDetail {
  suscripcion: IAdminSubscription;
  cobros: IAdminSubscriptionCharge[];
  eventos: IAdminSubscriptionEvent[];
}

export interface IAdminCustomer {
  id: number;
  phone: string;
  name: string;
  surname: string;
  email: string;
  document_type: string;
  document_number: string;
  city: string;
  whatsapp_marketing: number;
  marketing_updated_at: string;
  created_at: string;
  updated_at: string;
  /** Fecha en que se atendió una solicitud de supresión. null = ficha vigente. */
  suppressed_at: string | null;
  pedidos: number;
  total_comprado: number;
}

/** Un pedido del historial del cliente, con lo que respondió en la casilla de novedades. */
export interface IAdminCustomerOrder {
  id: string;
  created_at: string;
  status: string;
  payment_method: string;
  total: number;
  whatsapp_opt_in: number;
  marketing_consent_version: string | null;
  privacy_policy_version: string | null;
  terms_version: string | null;
}

/** Un celular o un correo que la ficha usó en sus pedidos. */
export interface IAdminUsedContact {
  valor: string;
  pedidos: number;
  primera_vez: string;
  ultima_vez: string;
}

export interface IAdminAccountEmail {
  email: string;
  verified_at: string;
  replaced_at: string | null;
}

/** Una cuenta (correo verificado) que hizo pedidos de la ficha. */
export interface IAdminLinkedAccount {
  id: number;
  email: string;
  created_at: string;
  suppressed_at: string | null;
  pedidos: number;
  correos_anteriores: IAdminAccountEmail[];
}

export interface IAdminCustomerDetail {
  cliente: IAdminCustomer;
  historial: IAdminCustomerOrder[];
  // Opcionales: un backend anterior a FMC-0053 no los manda.
  celulares?: IAdminUsedContact[];
  correos?: IAdminUsedContact[];
  cuentas?: IAdminLinkedAccount[];
}

export type ContactMessageStatus = "nuevo" | "atendido";

export interface IAdminContactMessage {
  id: number;
  created_at: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  email_status: string;
  status: ContactMessageStatus;
}
