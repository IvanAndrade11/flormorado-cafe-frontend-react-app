import { IAccountOrder } from "@/types/account";
import { PaymentState } from "@/types/orders";
import { ORDER_STATUS_LABELS, OrderStatusVariant } from "../admin/orders";
import { formatPrice } from "../common/actions";

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: "Contraentrega",
  bre_b: "Transferencia BRE-B",
  mercado_pago: "Tarjeta, PSE o Bancolombia",
};

// Llaves de Mercado Pago. El id va primero: PSE y Bancolombia comparten el tipo `bank_transfer`.
const PAID_METHOD_LABELS: Record<string, string> = {
  pse: "PSE",
  boton_bancolombia: "Bancolombia",
  credit_card: "Tarjeta de crédito",
  debit_card: "Tarjeta débito",
  prepaid_card: "Tarjeta prepago",
  bank_transfer: "Transferencia bancaria",
  account_money: "Saldo de Mercado Pago",
};

/** El medio con que se pagó; sin pagar, o con uno que no conocemos, los que se ofrecieron. */
export const customerPaymentMethod = ({
  payment_method: method,
  paid_method_type: type,
  paid_method_id: id,
}: Pick<
  IAccountOrder,
  "payment_method" | "paid_method_type" | "paid_method_id"
>): string =>
  PAID_METHOD_LABELS[id ?? ""] ??
  PAID_METHOD_LABELS[type ?? ""] ??
  PAYMENT_METHOD_LABELS[method] ??
  method;

/** «Nuevo» no le dice al cliente que el pedido está esperando su pago. */
export const customerStatusLabel = (
  status: string,
  paymentState?: PaymentState | null,
): string => {
  if (status === "nuevo" && paymentState === "pendiente") {
    return "Pago en proceso";
  }
  if (
    status === "nuevo" &&
    (paymentState === "sin_pago" || paymentState === "rechazado")
  ) {
    return "Falta el pago";
  }
  return ORDER_STATUS_LABELS[status] ?? status;
};

/** No son los colores del panel: aquí lo pagado va en verde y el ámbar solo dice que falta el pago. */
export const customerStatusVariant = (
  status: string,
  paymentState?: PaymentState | null,
): OrderStatusVariant => {
  if (status === "cancelado") return "block";
  if (status === "pago_confirmado" || status === "entregado") return "done";
  if (status === "nuevo" && paymentState && paymentState !== "aprobado") {
    return "wait";
  }
  return "plum";
};

/** Qué sigue en un pedido de Mercado Pago sin pagar. Sin `deadline` ya no se puede pagar. */
export const pendingPaymentHint = (
  state: PaymentState,
  deadline: string | null,
): string => {
  if (state === "pendiente") {
    return "Mercado Pago todavía está procesando tu pago. No pagues otra vez: te escribimos al correo cuando quede aprobado.";
  }
  if (!deadline) {
    return "El plazo para pagar terminó y el pedido se cancela solo. Si todavía quieres tus productos, haz uno nuevo desde la tienda.";
  }
  return state === "rechazado"
    ? `Tu pago no se aprobó. Puedes intentarlo de nuevo, con el mismo medio de pago o con otro, hasta el ${deadline}. Si no lo pagas, el pedido se cancela solo.`
    : `Falta tu pago: preparamos el pedido en cuanto se apruebe. Tienes hasta el ${deadline}; después se cancela solo. Si ya pagaste, puede tardar unos minutos en verse aquí.`;
};

/**
 * El rótulo del bloque no puede repetir la palabra de la insignia de
 * arriba: para "entregado"/"cancelado" la insignia, el rótulo y el cuerpo
 * terminaban diciendo lo mismo tres veces seguidas.
 */
export const customerStatusCalloutLabel = (status: string): string => {
  if (status === "cancelado") return "Qué pasó";
  if (status === "entregado") return "Gracias por tu compra";
  return "Qué sigue";
};

/**
 * Mismo tono que "Qué sigue" en la confirmación del pedido
 * (OrderConfirmation.tsx) y en el correo (orderConfirmation.ts del backend),
 * pero cubre todo el recorrido, no solo el momento de pagar: el cliente
 * puede leer esto en cualquier estado, no solo recién comprado.
 */
export const customerStatusHint = (
  paymentMethod: string,
  status: string,
  total: number,
): string => {
  if (status === "cancelado" && paymentMethod === "mercado_pago") {
    return "No vamos a seguir con este pedido. Si alcanzaste a pagarlo, te devolvemos el dinero.";
  }
  if (status === "cancelado") {
    return "No vamos a seguir con este pedido.";
  }
  if (status === "entregado") {
    return "Tu pedido ya está en tus manos. ¡Que lo disfrutes!";
  }
  if (status === "por_entregar") {
    return paymentMethod === "cash_on_delivery"
      ? `Tu pedido va en camino. Ten listos $ ${formatPrice(total)} en efectivo para el domiciliario.`
      : "Tu pedido va en camino.";
  }
  if (status === "en_preparacion") {
    return "Estamos empacando tu pedido.";
  }
  if (status === "pago_confirmado") {
    return "Confirmamos tu pago. Pronto empezamos a preparar tu pedido.";
  }
  // "nuevo"
  if (paymentMethod === "mercado_pago") {
    return "Falta tu pago: preparamos el pedido en cuanto Mercado Pago lo apruebe. Tienes 24 horas para pagarlo; después se cancela solo. Si ya pagaste, puede tardar unos minutos en verse aquí.";
  }
  return paymentMethod === "cash_on_delivery"
    ? "Ya tenemos tu pedido y lo estamos alistando. Pagas en efectivo cuando te lo entreguemos."
    : "Estamos verificando tu transferencia por BRE-B. En cuanto la confirmemos, empezamos a preparar tu pedido.";
};

// `toLocaleDateString` con `month: "short"` en es-CO da "11 de nov de 2026":
// tres palabras sueltas que en una columna angosta de celular se parten en
// cuatro líneas. Sin los "de" queda "11 nov 2026", compacto en una sola.
export const formatOrderDateTime = (iso: string): string =>
  `${formatOrderDate(iso)}, ${new Date(iso).toLocaleTimeString("es-CO", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })}`;

export const formatOrderDate = (iso: string): string =>
  new Date(iso)
    .toLocaleDateString("es-CO", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .replace(/ de /g, " ");
