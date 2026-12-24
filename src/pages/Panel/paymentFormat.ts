import {
  AdminActor,
  IAdminPayment,
  RefundCase,
  RefundMovementKind,
} from "@/types/admin";

import type { PanelBadgeVariant } from "./PanelBadge/PanelBadge";
import { cop } from "./panelFormat";

interface BadgeInfo {
  label: string;
  variant: PanelBadgeVariant;
}

export const ACTOR_LABELS: Record<AdminActor, string> = {
  negocio: "el negocio",
  pasarela: "Mercado Pago",
  cron: "la revisión automática",
  cliente: "el cliente",
};

// Los estados que Mercado Pago le pone a un pago; los mismos grupos que el
// backend (src/utils/constants/mercadoPago.ts).
const PAID = ["processed", "approved"];
const REFUNDED = ["refunded"];
const IN_PROGRESS = [
  "action_required",
  "processing",
  "pending",
  "in_process",
  "authorized",
];
const CANCELED = ["canceled", "cancelled", "expired"];

const isPaid = (payment: IAdminPayment) =>
  PAID.includes(payment.status) || payment.status_detail === "accredited";

export const paymentInfo = (payment: IAdminPayment): BadgeInfo => {
  if (REFUNDED.includes(payment.status)) {
    return { label: "Devuelto", variant: "muted" };
  }
  if (isPaid(payment)) {
    return payment.refunded_amount > 0
      ? { label: "Aprobado, devuelto en parte", variant: "done" }
      : { label: "Aprobado", variant: "done" };
  }
  if (IN_PROGRESS.includes(payment.status)) {
    return { label: "En proceso", variant: "wait" };
  }
  if (payment.status === "charged_back") {
    return { label: "Contracargo", variant: "block" };
  }
  return CANCELED.includes(payment.status)
    ? { label: "Cancelado", variant: "muted" }
    : { label: "Rechazado", variant: "muted" };
};

/** Un pago que nunca se cobró no tiene nada que devolver: el backend rechaza sus movimientos. */
export const wasCharged = (payment: IAdminPayment) =>
  isPaid(payment) ||
  REFUNDED.includes(payment.status) ||
  payment.applied === 1 ||
  payment.refunded_amount > 0 ||
  payment.refund_case !== null;

/** Con todo ya devuelto, cancelar el pedido no deja nada pendiente. */
export const allRefunded = (payments: IAdminPayment[]) => {
  const charged = payments.filter(wasCharged);
  return (
    charged.length > 0 &&
    charged.every(({ status }) => REFUNDED.includes(status))
  );
};

export const paymentMethodName = ({
  method_type: type,
  method_id: id,
}: Pick<IAdminPayment, "method_type" | "method_id">): string => {
  if (id === "pse") return "PSE";
  if (type === "bank_transfer") {
    return `Transferencia bancaria (${id ?? "sin id"})`;
  }
  if (type === "credit_card") return "Tarjeta de crédito";
  if (type === "debit_card") return "Tarjeta débito";
  if (type === "prepaid_card") return "Tarjeta prepago";
  return type ?? "Medio sin identificar";
};

export const REFUND_CASE_INFO: Record<RefundCase, BadgeInfo> = {
  abierto: { label: "Por devolver", variant: "block" },
  por_verificar: { label: "Falta que lo confirme", variant: "wait" },
  resuelto: { label: "Cerrado", variant: "done" },
  excedido: { label: "Se devolvió de más", variant: "block" },
};

export const REFUND_REASONS: Record<
  NonNullable<IAdminPayment["refund_reason"]>,
  string
> = {
  pedido_cancelado: "El pedido se canceló.",
  pago_duplicado: "El pedido se cobró dos veces.",
  solicitud_cliente: "Lo pidió el cliente.",
};

/** Qué tiene que hacer el negocio con este reembolso. */
export const refundHint = (payment: IAdminPayment): string | null => {
  const { refund_balance: balance, refund_declared_pending: declared } =
    payment;

  switch (payment.refund_case) {
    case "abierto":
      return `Faltan ${cop(balance)} por devolver. Hazlo en Mercado Pago, buscando la operación ${payment.id}, y regístralo aquí como «Ya lo devolví en Mercado Pago». Se puede hasta 180 días después del pago.`;
    case "por_verificar": {
      const rest = balance - declared;
      return `Registraste ${cop(declared)} como devueltos y Mercado Pago todavía no los confirma. Se vuelve a consultar solo: no los devuelvas otra vez.${rest > 0 ? ` Aparte de eso, faltan ${cop(rest)} por devolver.` : ""}`;
    }
    case "excedido":
      return `Se devolvieron ${cop(-balance)} más de lo que había registrado por devolver. Si la devolución estaba bien, regístrala como «Hay que devolverle dinero al cliente» por ese valor y la cuenta queda en cero. Si el error está en un movimiento de abajo, corrígelo.`;
    default:
      return null;
  }
};

export const MOVEMENT_LABELS: Record<RefundMovementKind, string> = {
  adeudado: "Por devolver",
  declarado_mp: "Devuelto en Mercado Pago, según el negocio",
  devuelto_fuera: "Devuelto por otro medio",
  condonado: "Se acordó no devolver",
  intento_fallido: "Intento de devolución fallido",
};
