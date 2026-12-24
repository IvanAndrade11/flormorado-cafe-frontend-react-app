import { IAdminOrderDetail } from "@/types/admin";

import { cop } from "../../panelFormat";
import { allRefunded } from "../../paymentFormat";

/** Qué pasa con la plata si se cancela: es lo que cambia de un pedido a otro. */
const moneyWarning = ({ order, payments }: IAdminOrderDetail): string => {
  if (order.payment_method === "mercado_pago") {
    if (order.paid_at) {
      return allRefunded(payments ?? [])
        ? "Su pago ya se devolvió completo en Mercado Pago, así que no queda nada por devolver."
        : `El cliente ya pagó ${cop(order.total)}: el pago queda por devolver y la devolución se hace a mano en Mercado Pago.`;
    }
    return order.mp_in_progress_since
      ? "Tiene un pago en proceso: si Mercado Pago lo aprueba después, hay que devolverlo."
      : "El cliente no ha pagado, y ya no va a poder hacerlo.";
  }
  if (order.payment_method === "bre_b") {
    return order.status === "nuevo"
      ? "Revisa antes si ya llegó su transferencia por BRE-B: si llegó, hay que devolverla."
      : `El cliente ya pagó ${cop(order.total)} por BRE-B: devuélvelo por transferencia, porque el panel no lleva esa cuenta.`;
  }
  return order.status === "entregado"
    ? `Ya se entregó y se pagó al recibir: si le devuelves los ${cop(order.total)}, hazlo por fuera, porque el panel no lleva esa cuenta.`
    : "Se paga al recibir, así que no hay nada por devolver.";
};

export const cancelWarnings = (detail: IAdminOrderDetail): string[] => [
  "No se puede deshacer.",
  moneyWarning(detail),
  ...(detail.order.subscription_id
    ? [
        "Esto no cancela su suscripción: eso se hace en la pestaña Suscripciones.",
      ]
    : []),
  "Al cliente no le llega ningún correo: avísale tú.",
];
