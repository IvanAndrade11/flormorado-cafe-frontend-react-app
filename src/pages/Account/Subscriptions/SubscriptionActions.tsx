import React from "react";
import { Button } from "react-bootstrap";

import { ISubscriptionDetail, SubscriptionAction } from "@/types/subscriptions";
import { SUBSCRIPTION_ACTIONS } from "@/utils/constants";

import { actionText } from "./subscriptionTexts";

interface SubscriptionActionsProps {
  subscription: ISubscriptionDetail;
  onChoose: (action: SubscriptionAction) => void;
}

export const SubscriptionActions: React.FC<SubscriptionActionsProps> = ({
  subscription,
  onChoose,
}) => {
  const actions = SUBSCRIPTION_ACTIONS[subscription.status];

  if (actions.length === 0) return null;

  return (
    <div className="fmc-subscription__actions">
      {subscription.status !== "pendiente" && (
        <p>Sin tiempo mínimo: tú decides hasta cuándo.</p>
      )}
      <div className="d-flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button
            key={action}
            variant={
              action === "cancelar" ? "outline-danger" : "outline-secondary"
            }
            onClick={() => onChoose(action)}
          >
            {actionText(action, subscription).label}
          </Button>
        ))}
      </div>
    </div>
  );
};
