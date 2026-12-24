import React from "react";
import { Button } from "react-bootstrap";
import { Link } from "react-router-dom";

import {
  ISubscriptionCharge,
  ISubscriptionDetail,
} from "@/types/subscriptions";
import {
  CANCELLED_BY_LABELS,
  DELIVERY_WINDOW,
  SUBSCRIPTION_MAX_PAUSE_DAYS,
  SUBSCRIPTION_PENDING_HOURS,
  URLS,
  formatOrderDate,
} from "@/utils/constants";

interface SubscriptionCalloutProps {
  subscription: ISubscriptionDetail;
  charges: ISubscriptionCharge[];
  authorizeUrl: string | null;
  /** «Volver a consultar», mientras falte autorizarla. */
  recheck: React.ReactNode;
}

const Body: React.FC<SubscriptionCalloutProps> = ({
  subscription,
  charges,
  authorizeUrl,
}) => {
  switch (subscription.status) {
    case "pendiente":
      return authorizeUrl ? (
        <>
          Falta que autorices el cobro en la página de Mercado Pago. Si acabas
          de hacerlo, espera un momento y no lo autorices otra vez: esta página
          se actualiza sola. Tienes {SUBSCRIPTION_PENDING_HOURS} horas desde que
          la creaste; después se cierra sin cobrarte nada.
        </>
      ) : (
        <>
          Mercado Pago no nos dio el enlace para autorizar el cobro. Vuelve a
          consultar en un momento; si sigue igual,{" "}
          <Link className="fmc-account-auth__link-button" to={URLS.contact}>
            escríbenos
          </Link>
          .
        </>
      );
    case "activa":
      return charges.length === 0 ? (
        <>
          Mercado Pago hace el primer cobro en poco tiempo. Cuando se apruebe
          preparamos tu café y te escribimos al correo con el número del pedido.
        </>
      ) : (
        <>
          {subscription.next_payment_date && (
            <>
              Tu próximo cobro es el{" "}
              <strong>{formatOrderDate(subscription.next_payment_date)}</strong>
              .{" "}
            </>
          )}
          Con cada pago aprobado preparamos tu café y te lo entregamos en{" "}
          {DELIVERY_WINDOW}.
        </>
      );
    case "pausada":
      return (
        <>
          No te cobramos ni te enviamos café hasta que la reanudes. Si pasa{" "}
          {SUBSCRIPTION_MAX_PAUSE_DAYS} días en pausa, Mercado Pago la cancela.
        </>
      );
    case "cancelada":
      return (
        <>
          {subscription.cancelled_by &&
            `${CANCELLED_BY_LABELS[subscription.cancelled_by]} `}
          No te vamos a cobrar más. Si tienes un pedido ya pagado que no te ha
          llegado, te lo entregamos igual.
        </>
      );
  }
};

const LABELS: Record<ISubscriptionDetail["status"], string> = {
  pendiente: "Qué sigue",
  activa: "Tu suscripción está activa",
  pausada: "Está en pausa",
  cancelada: "Qué pasó",
};

const MODIFIERS: Partial<Record<ISubscriptionDetail["status"], string>> = {
  activa: " fmc-account-auth__callout--done",
  cancelada: " fmc-account-auth__callout--block",
};

export const SubscriptionCallout: React.FC<SubscriptionCalloutProps> = (
  props,
) => {
  const { subscription, authorizeUrl, recheck } = props;
  const pending = subscription.status === "pendiente";

  return (
    <div
      className={`fmc-account-auth__callout${MODIFIERS[subscription.status] ?? ""}`}
      role="status"
    >
      <p className="fmc-account-auth__callout-label">
        {LABELS[subscription.status]}
      </p>
      <p className="fmc-account-auth__callout-body">
        <Body {...props} />
      </p>
      {pending && (
        <div className="d-flex flex-wrap gap-2">
          {authorizeUrl && (
            <Button
              className="fmc-button fmc-account-auth__callout-action"
              href={authorizeUrl}
            >
              Autorizar en Mercado Pago
            </Button>
          )}
          {recheck}
        </div>
      )}
    </div>
  );
};
