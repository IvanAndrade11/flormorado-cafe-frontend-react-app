import React, { useState } from "react";
import { Button } from "react-bootstrap";

import { cop } from "@/pages/Checkout/checkoutFormat";
import { ISubscriptionDetail, SubscriptionAction } from "@/types/subscriptions";
import {
  SUBSCRIPTION_ACTIONS,
  SUBSCRIPTION_MAX_PAUSE_DAYS,
} from "@/utils/constants";

interface ActionText {
  label: string;
  warning: string;
  confirm: string;
}

const actionText = (
  action: SubscriptionAction,
  { status, amount }: ISubscriptionDetail,
): ActionText => {
  if (action === "pausar") {
    return {
      label: "Pausar",
      warning: `No te cobramos ni te enviamos café hasta que la reanudes. Si pasa ${SUBSCRIPTION_MAX_PAUSE_DAYS} días en pausa, se cancela sola. Un pedido que ya pagaste te llega igual.`,
      confirm: "Sí, pausar",
    };
  }
  if (action === "reanudar") {
    return {
      label: "Reanudar",
      warning: `Volvemos a cobrarte ${cop(amount)} cada mes y a enviarte tu café.`,
      confirm: "Sí, reanudar",
    };
  }
  return status === "pendiente"
    ? {
        label: "Descartar",
        warning:
          "La cerramos y borramos los datos que escribiste. No se hizo ningún cobro.",
        confirm: "Sí, descartar",
      }
    : {
        label: "Cancelar la suscripción",
        warning:
          "No te volvemos a cobrar, y no se puede deshacer: para volver tendrías que suscribirte otra vez, con el precio de ese día. Un pedido que ya pagaste te llega igual.",
        confirm: "Sí, cancelar",
      };
};

interface SubscriptionActionsProps {
  subscription: ISubscriptionDetail;
  saving: boolean;
  onAction: (action: SubscriptionAction) => Promise<void>;
}

export const SubscriptionActions: React.FC<SubscriptionActionsProps> = ({
  subscription,
  saving,
  onAction,
}) => {
  const [confirming, setConfirming] = useState<SubscriptionAction | null>(null);
  const actions = SUBSCRIPTION_ACTIONS[subscription.status];

  if (actions.length === 0) return null;

  // La que se estaba confirmando deja de valer si la suscripción cambió de estado.
  if (confirming && actions.includes(confirming)) {
    const { warning, confirm } = actionText(confirming, subscription);
    return (
      <div className="fmc-account-auth__detail-section" role="alert">
        <p>{warning}</p>
        <div className="d-flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={confirming === "cancelar" ? "danger" : "primary"}
            className={confirming === "cancelar" ? undefined : "fmc-button"}
            disabled={saving}
            onClick={() =>
              void onAction(confirming).then(() => setConfirming(null))
            }
          >
            {saving ? "Un momento…" : confirm}
          </Button>
          <Button
            size="sm"
            variant="outline-secondary"
            disabled={saving}
            onClick={() => setConfirming(null)}
          >
            No, volver
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-wrap gap-2">
      {actions.map((action) => (
        <Button
          key={action}
          size="sm"
          variant={
            action === "cancelar" ? "outline-danger" : "outline-secondary"
          }
          disabled={saving}
          onClick={() => setConfirming(action)}
        >
          {actionText(action, subscription).label}
        </Button>
      ))}
    </div>
  );
};
