import { cop } from "@/pages/Checkout/checkoutFormat";
import { ISubscriptionDetail, SubscriptionAction } from "@/types/subscriptions";
import { SUBSCRIPTION_MAX_PAUSE_DAYS } from "@/utils/constants";

export interface ActionText {
  label: string;
  question: string;
  warning: string;
  confirm: string;
}

export const actionText = (
  action: SubscriptionAction,
  { status, amount }: ISubscriptionDetail,
): ActionText => {
  if (action === "pausar") {
    return {
      label: "Pausar",
      question: "¿Pausar tu suscripción?",
      warning: `No te cobramos ni te enviamos café hasta que la reanudes. Si pasa ${SUBSCRIPTION_MAX_PAUSE_DAYS} días en pausa, se cancela sola. Un pedido que ya pagaste te llega igual.`,
      confirm: "Sí, pausar",
    };
  }
  if (action === "reanudar") {
    return {
      label: "Reanudar",
      question: "¿Reanudar tu suscripción?",
      warning: `Volvemos a cobrarte ${cop(amount)} cada mes y a enviarte tu café.`,
      confirm: "Sí, reanudar",
    };
  }
  return status === "pendiente"
    ? {
        label: "Descartar esta suscripción",
        question: "¿Descartar esta suscripción?",
        warning:
          "Cerramos esta suscripción y borramos los datos que escribiste. No se te ha cobrado nada, y puedes suscribirte otra vez cuando quieras.",
        confirm: "Sí, descartar la suscripción",
      }
    : {
        label: "Cancelar la suscripción",
        question: "¿Cancelar tu suscripción?",
        warning:
          "No te volvemos a cobrar, y no se puede deshacer: para volver tendrías que suscribirte otra vez, con el precio de ese día. Un pedido que ya pagaste te llega igual.",
        confirm: "Sí, cancelar",
      };
};

export interface ChangeDone {
  title: string;
  text: string;
  /** Dónde le queda por escrito. */
  receipt: string;
}

// Sin decir cuándo: si hay varios cambios seguidos, el backend los junta en un correo que sale después.
const RECEIPT = "La constancia te llega al correo.";

export const CHANGE_DONE: Record<
  SubscriptionAction | "actualizar",
  ChangeDone
> = {
  actualizar: {
    title: "Guardamos tu cambio",
    text: "Aplica desde tu próxima entrega.",
    receipt: "También lo vas a ver en el correo de esa entrega.",
  },
  pausar: {
    title: "Tu suscripción quedó en pausa",
    text: "No te cobramos ni te enviamos café hasta que la reanudes.",
    receipt: RECEIPT,
  },
  reanudar: {
    title: "Tu suscripción está activa otra vez",
    text: "Vuelves a recibir tu café con cada pago aprobado.",
    receipt: RECEIPT,
  },
  cancelar: {
    title: "Tu suscripción quedó cancelada",
    text: "No te vamos a cobrar más.",
    receipt: RECEIPT,
  },
};
