import React, { useEffect, useState } from "react";
import { Alert, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";

import { cop } from "@/pages/Checkout/checkoutFormat";
import { fetchSubscriptions } from "@/services/account";
import { ISubscription } from "@/types/subscriptions";
import {
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_VARIANTS,
  URLS,
  bagsLabel,
  formatOrderDate,
  neverStarted,
  subscriptionPageUrl,
} from "@/utils/constants";

import { AccountBadge } from "../AccountBadge/AccountBadge";
import { useCatalogImage } from "../useCatalogImage";
import { useAccountCall } from "../useAccountCall";

const nextStep = (subscription: ISubscription): string => {
  switch (subscription.status) {
    case "pendiente":
      return "Ábrela para autorizar el cobro o ver cómo va";
    case "activa":
      return subscription.next_payment_date
        ? `Próximo cobro: ${formatOrderDate(subscription.next_payment_date)}`
        : "Mercado Pago está programando el cobro";
    case "pausada":
      return "Sin cobros ni entregas hasta que la reanudes";
    case "cancelada":
      // De las que nunca empezaron, el backend solo lista las de tarjeta rechazada.
      if (neverStarted(subscription)) {
        return "Tu tarjeta fue rechazada y no se te cobró nada";
      }
      return subscription.cancelled_at
        ? `Cancelada el ${formatOrderDate(subscription.cancelled_at)}`
        : "No se cobra más";
  }
};

interface SubscriptionListProps {
  call: ReturnType<typeof useAccountCall>["call"];
}

export const SubscriptionList: React.FC<SubscriptionListProps> = ({ call }) => {
  const [subscriptions, setSubscriptions] = useState<ISubscription[] | null>(
    null,
  );
  const [failed, setFailed] = useState(false);
  const resolveImage = useCatalogImage();

  useEffect(() => {
    void call(fetchSubscriptions)
      .then((result) => {
        if (result) setSubscriptions(result.suscripciones);
      })
      .catch(() => setFailed(true));
  }, [call]);

  if (failed) {
    return (
      <Alert variant="danger" role="alert">
        No pudimos cargar tus suscripciones. Inténtalo de nuevo en un momento.
      </Alert>
    );
  }

  if (!subscriptions) {
    return (
      <div className="d-flex justify-content-center py-4">
        <Spinner animation="border" />
      </div>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <Alert variant="light" className="border">
        No tienes suscripciones. Para recibir tu café cada mes, elige uno en{" "}
        <Link to={URLS.store}>la tienda</Link> y activa la opción de
        suscribirte.
      </Alert>
    );
  }

  return (
    <ul className="fmc-subscriptions">
      {subscriptions.map((subscription) => (
        <li key={subscription.id} className="fmc-subscriptions__item">
          <img
            className="fmc-account-auth__product-image"
            src={resolveImage(subscription.product_id)}
            alt=""
          />
          <div className="fmc-account-auth__product-info">
            <Link
              className="fmc-subscriptions__link"
              to={subscriptionPageUrl(subscription.id)}
            >
              {subscription.product_name}
            </Link>
            <p className="fmc-account-auth__product-meta">
              {bagsLabel(subscription.bags)} · Molienda: {subscription.grinding}
            </p>
            <p className="fmc-account-auth__product-meta">
              {nextStep(subscription)}
            </p>
          </div>
          <div className="fmc-subscriptions__side">
            <AccountBadge
              variant={SUBSCRIPTION_STATUS_VARIANTS[subscription.status]}
            >
              {SUBSCRIPTION_STATUS_LABELS[subscription.status]}
            </AccountBadge>
            <strong>{cop(subscription.amount)} al mes</strong>
          </div>
        </li>
      ))}
    </ul>
  );
};
