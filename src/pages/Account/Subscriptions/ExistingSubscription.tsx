import React from "react";
import { Link } from "react-router-dom";

import { ISubscription, SubscriptionStatus } from "@/types/subscriptions";
import { subscriptionPageUrl } from "@/utils/constants";

interface Notice {
  title: string;
  body: string;
  action: string;
}

const NOTICES: Partial<Record<SubscriptionStatus, Notice>> = {
  pendiente: {
    title: "Ya empezaste tu suscripción a este café",
    body: "Solo te falta autorizar el pago en Mercado Pago, no tienes que llenar los datos otra vez. Si creas otra y autorizas las dos, te cobran las dos.",
    action: "Continuar con la que empecé",
  },
  activa: {
    title: "Ya tienes una suscripción activa a este café",
    body: "Si solo quieres cambiar la molienda o la dirección, hazlo en la que ya tienes. Si creas otra, te cobramos y te enviamos las dos cada mes.",
    action: "Ver mi suscripción",
  },
  pausada: {
    title: "Tu suscripción a este café está en pausa",
    body: "Puedes reanudarla cuando quieras, sin crear otra. Si creas otra y después reanudas esta, te cobramos y te enviamos las dos cada mes.",
    action: "Ver mi suscripción",
  },
};

/** El cliente ya tiene una de este café: antes del formulario, porque otra es otro cobro. */
export const ExistingSubscription: React.FC<{
  subscription: ISubscription;
}> = ({ subscription }) => {
  const notice = NOTICES[subscription.status];
  if (!notice) return null;

  return (
    <div
      className="fmc-account-auth__callout fmc-account-auth__callout--wait fmc-subscription-new__existing"
      role="status"
    >
      <div>
        <p className="fmc-subscription-new__existing-title">{notice.title}</p>
        <p className="fmc-account-auth__callout-body">{notice.body}</p>
      </div>
      <Link
        className="btn btn-primary fmc-button"
        to={subscriptionPageUrl(subscription.id)}
      >
        {notice.action}
      </Link>
    </div>
  );
};
