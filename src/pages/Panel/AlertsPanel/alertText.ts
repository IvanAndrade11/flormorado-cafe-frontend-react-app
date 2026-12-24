import { IAdminAlert } from "@/types/admin";

import { cop, formatDateTime } from "../panelFormat";

export interface AlertText {
  title: string;
  /** Qué pasó. */
  what: string;
  /** Qué hacer. */
  next: string;
}

// Las incidencias que el backend anota en `mp_anomaly`, dichas para quien atiende la tienda.
const ANOMALIES: Record<string, string> = {
  monto_invalido:
    "Mercado Pago informó un monto con centavos o que no se pudo leer.",
  monto_no_coincide: "El pago aprobado no es por el total del pedido.",
  respuesta_cambiante:
    "Mercado Pago respondió datos distintos cada vez que se le preguntó.",
  reembolso_retrocede: "Mercado Pago informa menos dinero devuelto que antes.",
  pago_aplicado_cambio:
    "El pago que confirmó el pedido ya no aparece como aprobado. Puede ser un contracargo o un reclamo.",
};

const CRON_NEXT =
  "No tienes que hacer nada con los pedidos: los pagos también se confirman con el aviso de Mercado Pago y cuando el cliente vuelve a la tienda. Si la alerta sigue abierta mañana, hay que revisar el servicio en Cloudflare.";

/** Un cobro mensual que la tienda no puede resolver sola. */
const subscriptionCharge = (
  reason: string | undefined,
  subscription: string,
  order: string,
  forAmount: string,
): AlertText => {
  switch (reason) {
    case "suscripcion_cancelada":
      return {
        title: "Se cobró una suscripción ya cancelada",
        what: `Mercado Pago hizo un cobro${forAmount} de la suscripción ${subscription} después de su cancelación. La tienda creó el pedido ${order}, porque el dinero entró.`,
        next: "No lo despaches todavía. Habla con el cliente: si no lo quiere, cancela el pedido y devuélvele el pago en Mercado Pago. Después cierra esta alerta con una nota.",
      };
    case "suscripcion_suprimida":
      return {
        title: "Se cobró una suscripción sin datos del cliente",
        what: `Mercado Pago hizo un cobro${forAmount} de la suscripción ${subscription}, pero los datos del cliente ya se suprimieron y no hay a quién entregarle.`,
        next: "Devuelve el pago en Mercado Pago y cierra esta alerta con una nota.",
      };
    default:
      return {
        title: "Se cobró una suscripción por otro monto",
        what: `Mercado Pago aprobó un cobro${forAmount} de la suscripción ${subscription}, y no es el valor que el cliente aceptó. La tienda no creó el pedido.`,
        next: "Compara el cobro en Mercado Pago con la suscripción. Según el caso, despacha el café a mano o devuelve el pago, y cierra esta alerta con una nota.",
      };
  }
};

/** Los mismos hechos que el correo de alerta crítica (`criticalAlert.ts` del backend), más los avisos. */
export const alertText = (alert: IAdminAlert): AlertText => {
  const { kind, ref, detail } = alert;
  const order = detail.pedido ?? alert.order_id ?? "sin identificar";
  const subscription = detail.suscripcion ?? "sin identificar";
  const amount = typeof detail.monto === "number" ? cop(detail.monto) : null;
  const forAmount = amount ? ` por ${amount}` : "";
  const since = detail.desde ? formatDateTime(detail.desde) : null;
  const anomaly =
    ANOMALIES[detail.dato ?? ""] ??
    "Mercado Pago respondió algo que no cuadra con el pedido.";

  switch (kind) {
    case "pago_sin_reflejar":
      return {
        title: "Pago aprobado que no llegó al pedido",
        what: `Mercado Pago aprobó el pago ${ref}${forAmount} del pedido ${order}, pero el pedido sigue sin marcarse como pagado.`,
        next: "Lo más probable es que el monto no coincida con el total. Compara el pago en Mercado Pago con el pedido antes de despacharlo o de cancelarlo.",
      };
    case "pago_sin_orden":
      return {
        title: "Pago para un pedido que no tenía enlace",
        what: `Mercado Pago aprobó el pago ${ref}${forAmount} para el pedido ${order}, que no tiene un cobro abierto. La tienda no lo aplicó.`,
        next: "Revísalo en Mercado Pago y, si no corresponde, devuélvelo. Después cierra esta alerta con una nota.",
      };
    case "cambio_en_pedido_cerrado":
      return {
        title: "Cambió el pago de un pedido ya cerrado",
        what: `Pedido ${order}. ${anomaly}`,
        next: "Si el pedido no ha salido, detenlo: su estado no cambia solo. Revisa el pago en Mercado Pago y cierra esta alerta con una nota.",
      };
    case "incidencia_mp":
      return {
        title: "Un pago no cuadra con su pedido",
        what: `Pedido ${order}, que sigue sin pagar. ${anomaly}`,
        next: "No lo prepares todavía. Compara el pago en Mercado Pago con el total del pedido.",
      };
    case "pedido_sin_conciliar":
      return detail.dato === "sin_proxima_revision"
        ? {
            title: "Un pedido se había quedado sin revisar",
            what: `El pedido ${order} no tenía programada su próxima consulta a Mercado Pago. Ya se volvió a programar.`,
            next: "No hay que hacer nada: la alerta se cierra sola.",
          }
        : {
            title: "Un pedido sin confirmar hace horas",
            what: `No se ha podido consultar en Mercado Pago el pedido ${order}${since ? ` desde el ${since}` : ""}.`,
            next: "Antes de cancelarlo, busca en Mercado Pago si el cliente ya lo pagó.",
          };
    case "reembolso_excedido":
      return {
        title: "Se devolvió más de lo registrado",
        what: `El pago ${ref} del pedido ${order} tiene ${amount ?? "dinero"} devuelto de más frente a lo que había registrado por devolver.`,
        next: "Abre el pedido. Si la devolución estaba bien, regístrala como dinero que había que devolver; si el error está en un movimiento, corrígelo.",
      };
    case "reembolso_sin_confirmar":
      return {
        title: "Una devolución que Mercado Pago no confirma",
        what: `Hace más de un día se registraron como devueltos ${amount ?? "unos pesos"} del pago ${ref}, del pedido ${order}, y Mercado Pago todavía no los muestra.`,
        next: "Mira en Mercado Pago si la devolución sí se hizo. Si no, hazla o corrige el movimiento en el pedido.",
      };
    case "cobro_suscripcion":
      return subscriptionCharge(detail.dato, subscription, order, forAmount);
    case "cobro_sin_pedido":
      return {
        title: "Se cobró una suscripción y no se creó su pedido",
        what: `Mercado Pago aprobó un cobro mensual${forAmount} de la suscripción ${subscription}, pero la tienda no ha podido crear el pedido.`,
        next: "Se sigue intentando cada 15 minutos. Si la alerta sigue abierta en unas horas, hay que revisar el servicio en Cloudflare: el cliente ya pagó su café.",
      };
    case "suscripcion_sin_conciliar":
      return {
        title: "Una suscripción sin revisar hace días",
        what: `No se ha podido consultar en Mercado Pago la suscripción ${subscription}${since ? ` desde el ${since}` : ""}.`,
        next: "Mira en Mercado Pago si sigue activa y si tiene cobros que no estén en el panel. La alerta se cierra sola cuando la consulta vuelva a funcionar.",
      };
    case "cron_detenido":
      return {
        title: "La revisión automática de pagos está detenida",
        what: `Los pagos se revisan cada 15 minutos${since ? `, y la última revisión fue el ${since}` : ""}. Mientras tanto, los pedidos sin pagar no se cancelan solos.`,
        next: "Hay que revisar el servicio en Cloudflare. Los pagos se siguen confirmando con el aviso de Mercado Pago o cuando el cliente vuelve a la tienda.",
      };
    case "cron_acumulacion":
      return {
        title: "Se están acumulando revisiones de pagos",
        what: `Hay ${detail.pendientes ?? "varios"} pedidos esperando su revisión automática.`,
        next: CRON_NEXT,
      };
    case "cron_atraso_creciente":
      return {
        title: "La revisión de pagos se está atrasando",
        what: `La revisión más atrasada lleva ${detail.atraso_min ?? "varios"} minutos de espera, y sigue creciendo.`,
        next: CRON_NEXT,
      };
    case "cron_errores_mp":
      return {
        title: "Mercado Pago está fallando",
        what: "Las últimas revisiones automáticas recibieron errores de Mercado Pago.",
        next: "Los pagos pueden tardar más en confirmarse. No canceles un pedido sin buscar antes su pago en Mercado Pago.",
      };
    case "cron_sobre_umbral":
      return {
        title: "La revisión de pagos está cerca de su límite",
        what: "Una revisión usó más consultas de las previstas para el plan gratuito de Cloudflare.",
        next: CRON_NEXT,
      };
    default:
      return {
        title: kind,
        what: order === "sin identificar" ? ref : `Pedido ${order}.`,
        next: "Revisa el pedido y su pago en Mercado Pago.",
      };
  }
};
