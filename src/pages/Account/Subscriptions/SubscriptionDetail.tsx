import React, { useCallback, useEffect, useState } from "react";
import { Alert, Button, Spinner } from "react-bootstrap";

import { cop } from "@/pages/Checkout/checkoutFormat";
import {
  changeSubscription,
  fetchSubscription,
  type SubscriptionView,
} from "@/services/account";
import { cityLabel } from "@/services/orders";
import { SubscriptionChange } from "@/types/subscriptions";
import {
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_VARIANTS,
  URLS,
  bagsLabel,
  chargeInfo,
  customerStatusLabel,
  formatOrderDate,
  neverStarted,
} from "@/utils/constants";

import { AccountBadge } from "../AccountBadge/AccountBadge";
import { useAccountCall } from "../useAccountCall";
import { useCatalogImage } from "../useCatalogImage";
import { SubscriptionActions } from "./SubscriptionActions";
import { SubscriptionCallout } from "./SubscriptionCallout";
import { changeErrorMessage, errorCode, isStale } from "./subscriptionErrors";
import { SubscriptionHistory } from "./SubscriptionHistory";
import {
  SubscriptionModal,
  type SubscriptionDialog,
} from "./SubscriptionModal";
import { SubscriptionTotals } from "./SubscriptionTotals";
import { useOtherCoffees } from "./useOtherCoffees";

// Pocas y espaciadas: la cuenta admite 10 consultas por minuto, y cada una de estas pregunta a Mercado Pago.
const FOLLOW_UP_MS = [4000, 8000, 15000, 30000];
const RECHECK_WAIT_S = 10;

interface SubscriptionDetailProps {
  id: string;
  call: ReturnType<typeof useAccountCall>["call"];
}

export const SubscriptionDetail: React.FC<SubscriptionDetailProps> = ({
  id,
  call,
}) => {
  const [view, setView] = useState<Omit<SubscriptionView, "token"> | null>(
    null,
  );
  const [authorizeUrl, setAuthorizeUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<"missing" | "unavailable" | null>(
    null,
  );
  const [checks, setChecks] = useState(0);
  const [checking, setChecking] = useState(false);
  const [wait, setWait] = useState(0);
  const [dialog, setDialog] = useState<SubscriptionDialog | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resolveImage = useCatalogImage();
  const others = useOtherCoffees(view?.suscripcion);

  const load = useCallback(async () => {
    setChecking(true);
    try {
      const result = await call((token) => fetchSubscription(token, id));
      if (!result) return;
      setView({
        suscripcion: result.suscripcion,
        cobros: result.cobros,
        historial: result.historial,
      });
      setAuthorizeUrl(result.autorizarUrl);
      setLoadError(null);
    } catch (requestError) {
      setLoadError(
        errorCode(requestError) === "suscripcion_no_encontrada"
          ? "missing"
          : "unavailable",
      );
    } finally {
      setChecks((count) => count + 1);
      setWait(RECHECK_WAIT_S);
      setChecking(false);
    }
  }, [call, id]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  // Con «atrás» desde Mercado Pago el navegador muestra la página congelada, con un estado viejo.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) void load();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [load]);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const pending = view?.suscripcion.status === "pendiente";
  useEffect(() => {
    const delay = FOLLOW_UP_MS[checks - 1];
    if (!pending || checking || showDialog || delay === undefined) return;
    const timer = setTimeout(() => void load(), delay);
    return () => clearTimeout(timer);
  }, [pending, checking, showDialog, checks, load]);

  const recheck = (
    <Button
      variant="outline-light"
      className="fmc-subscription__recheck"
      disabled={checking || wait > 0}
      onClick={() => void load()}
    >
      {checking
        ? "Consultando…"
        : wait > 0
          ? `Vuelve a consultar en ${wait} s`
          : "Volver a consultar"}
    </Button>
  );

  if (!view) {
    if (loadError === "missing") {
      return (
        <Alert variant="light" className="border mb-0">
          No encontramos esa suscripción en tu cuenta. Revisa que hayas entrado
          con el mismo correo con que la creaste.
        </Alert>
      );
    }
    if (loadError) {
      return (
        <Alert variant="danger" role="alert" className="mb-0">
          <p>No pudimos consultar tu suscripción.</p>
          <Button
            size="sm"
            variant="outline-danger"
            disabled={checking || wait > 0}
            onClick={() => void load()}
          >
            {wait > 0 ? `Vuelve a intentarlo en ${wait} s` : "Reintentar"}
          </Button>
        </Alert>
      );
    }
    return (
      <div className="d-flex justify-content-center py-4">
        <Spinner animation="border" />
      </div>
    );
  }

  const { suscripcion: subscription, cobros: charges } = view;
  const editable =
    subscription.status === "activa" || subscription.status === "pausada";

  const change = async (request: SubscriptionChange) => {
    setSaving(true);
    setError(null);
    try {
      const result = await call((token) =>
        changeSubscription(token, id, request),
      );
      if (!result) return;
      if (pending) {
        // Descartada: sus datos ya se borraron y no queda nada que mostrar.
        window.location.replace(URLS.accountSubscriptions);
        return;
      }
      setView({
        suscripcion: result.suscripcion,
        cobros: result.cobros,
        historial: result.historial,
      });
      setDialog({ step: "done", change: request.accion });
    } catch (requestError) {
      setError(changeErrorMessage(requestError));
      if (isStale(requestError)) {
        // Hay que ver cómo quedó: el error pasa a la página, que se lee desde arriba.
        setShowDialog(false);
        window.scrollTo({ top: 0 });
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const open = (next: SubscriptionDialog) => {
    setError(null);
    setDialog(next);
    setShowDialog(true);
  };

  const close = () => {
    // A medio guardar no se cierra: el resultado se lee en el mismo modal.
    if (saving) return;
    setError(null);
    setShowDialog(false);
  };

  const started = !neverStarted(subscription);
  const coffeeLabel =
    others.length > 0 ? "Cambiar el café o la molienda" : "Cambiar la molienda";
  const deliveryLabel = "Cambiar la dirección o el celular";

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
        <div>
          <h1 className="fmc-account-auth__title fmc-account-auth__title--inline">
            Tu suscripción
          </h1>
          <p className="fmc-account-auth__meta">
            {subscription.id} · Desde el{" "}
            {formatOrderDate(subscription.created_at)}
          </p>
        </div>
        <AccountBadge
          variant={SUBSCRIPTION_STATUS_VARIANTS[subscription.status]}
        >
          {SUBSCRIPTION_STATUS_LABELS[subscription.status]}
        </AccountBadge>
      </div>

      {error && !showDialog && (
        <Alert variant="danger" role="alert">
          {error}
        </Alert>
      )}

      <SubscriptionCallout
        subscription={subscription}
        charges={charges}
        authorizeUrl={authorizeUrl}
        recheck={recheck}
      />

      <div className="fmc-account-auth__detail-section">
        <h2 className="fmc-account-auth__detail-label">
          {started ? "Lo que recibes cada mes" : "Lo que ibas a recibir"}
        </h2>
        <div className="fmc-subscription__coffee">
          <img
            className="fmc-account-auth__product-image"
            src={resolveImage(subscription.product_id)}
            alt=""
          />
          <div className="fmc-account-auth__product-info">
            <p className="fmc-subscription__coffee-name">
              {subscription.product_name}
            </p>
            <p className="fmc-subscription__coffee-meta">
              {bagsLabel(subscription.bags)} al mes · Molienda:{" "}
              {subscription.grinding}
            </p>
            {editable && (
              <button
                type="button"
                className="fmc-account-auth__link-button"
                onClick={() => open({ step: "coffee", title: coffeeLabel })}
              >
                {coffeeLabel}
              </button>
            )}
          </div>
        </div>
      </div>

      {started && (
        <div className="fmc-account-auth__detail-columns">
          <div className="fmc-account-auth__detail-section">
            <h2 className="fmc-account-auth__detail-label">Tu pago mensual</h2>
            <SubscriptionTotals
              bags={subscription.bags}
              listPrice={subscription.list_price}
              discountPercent={subscription.discount_percent}
              subtotal={subscription.subtotal}
              shipping={subscription.shipping}
              amount={subscription.amount}
            />
          </div>

          <div className="fmc-account-auth__detail-section">
            <h2 className="fmc-account-auth__detail-label">
              Dónde lo entregamos
            </h2>
            <p className="fmc-account-auth__address">
              <strong>{subscription.address}</strong>
              <br />
              {subscription.neighborhood}, {cityLabel(subscription.city)}
              {subscription.additional_info && (
                <>
                  <br />
                  {subscription.additional_info}
                </>
              )}
              <br />
              Celular: {subscription.phone}
            </p>
            {editable && (
              <button
                type="button"
                className="fmc-account-auth__link-button mt-2"
                onClick={() => open({ step: "delivery", title: deliveryLabel })}
              >
                {deliveryLabel}
              </button>
            )}
          </div>
        </div>
      )}

      {started && charges.length > 0 && (
        <div className="fmc-account-auth__detail-section">
          <h2 className="fmc-account-auth__detail-label">Cobros y entregas</h2>
          <ul className="fmc-subscription__charges">
            {charges.map((charge) => {
              const { label, variant } = chargeInfo(
                charge,
                subscription.status,
              );
              return (
                <li key={charge.id}>
                  <div>
                    <p className="fmc-subscription__charge-main">
                      {charge.debit_date
                        ? formatOrderDate(charge.debit_date)
                        : "Sin fecha"}
                    </p>
                    {charge.order_id && (
                      <p className="fmc-account-auth__product-meta">
                        Pedido {charge.order_id} ·{" "}
                        {customerStatusLabel(charge.order_status ?? "")}
                      </p>
                    )}
                  </div>
                  <div className="fmc-subscription__charge-side">
                    <p className="fmc-subscription__charge-main">
                      {cop(charge.amount)}
                    </p>
                    <AccountBadge variant={variant}>{label}</AccountBadge>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <SubscriptionHistory entries={view.historial ?? []} />

      <SubscriptionActions
        subscription={subscription}
        onChoose={(action) => open({ step: "confirm", action })}
      />

      <SubscriptionModal
        show={showDialog}
        dialog={dialog}
        subscription={subscription}
        saving={saving}
        error={error}
        onSave={(update) => void change({ accion: "actualizar", ...update })}
        onAction={(action) => void change({ accion: action })}
        onClose={close}
      />
    </>
  );
};
