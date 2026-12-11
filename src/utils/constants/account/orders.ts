import { formatPrice } from "../common/actions";

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: "Contraentrega",
  bre_b: "Transferencia BRE-B",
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
  if (status === "cancelado") {
    return "No vamos a seguir con este pedido. Si tienes dudas, escríbenos.";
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
  return paymentMethod === "cash_on_delivery"
    ? "Ya tenemos tu pedido y lo estamos alistando. Pagas en efectivo cuando te lo entreguemos."
    : "Estamos verificando tu transferencia por BRE-B. En cuanto la confirmemos, empezamos a preparar tu pedido.";
};

// `toLocaleDateString` con `month: "short"` en es-CO da "11 de nov de 2026":
// tres palabras sueltas que en una columna angosta de celular se parten en
// cuatro líneas. Sin los "de" queda "11 nov 2026", compacto en una sola.
export const formatOrderDate = (iso: string): string =>
  new Date(iso)
    .toLocaleDateString("es-CO", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .replace(/ de /g, " ");
