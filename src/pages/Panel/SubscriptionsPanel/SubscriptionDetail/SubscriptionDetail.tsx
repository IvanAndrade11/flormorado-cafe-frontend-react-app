import React, { useCallback, useEffect, useState } from "react";
import { Button, Modal, Spinner, Table } from "react-bootstrap";

import { CoffeeForm } from "@/pages/Account/Subscriptions/CoffeeForm";
import { DeliveryForm } from "@/pages/Account/Subscriptions/DeliveryForm";
import { useOtherCoffees } from "@/pages/Account/Subscriptions/useOtherCoffees";
import {
  AdminUnauthorizedError,
  changeSubscription,
  fetchSubscriptionDetail,
} from "@/services/admin";
import { cityLabel } from "@/services/orders";
import { IAdminSubscriptionDetail } from "@/types/admin";
import {
  ISubscriptionUpdate,
  SubscriptionAction,
  SubscriptionChange,
} from "@/types/subscriptions";
import {
  bagsLabel,
  chargeInfo,
  ORDER_STATUS_LABELS,
  SUBSCRIPTION_ACTIONS,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_VARIANTS,
} from "@/utils/constants";

import { PanelBadge } from "../../PanelBadge/PanelBadge";
import { cop, formatDate, formatDateTime } from "../../panelFormat";
import { ACTOR_LABELS } from "../../paymentFormat";
import {
  ACTION_TEXT,
  changeErrorText,
  eventText,
  issueLabel,
  isStaleChange,
  subscriptionHint,
} from "../subscriptionText";

interface SubscriptionDetailProps {
  subscriptionId: string;
  onClose: () => void;
  onChanged: () => void;
  onUnauthorized: () => void;
}

export const SubscriptionDetail: React.FC<SubscriptionDetailProps> = ({
  subscriptionId,
  onClose,
  onChanged,
  onUnauthorized,
}) => {
  const [detail, setDetail] = useState<IAdminSubscriptionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [editing, setEditing] = useState<"coffee" | "delivery" | null>(null);
  const [confirming, setConfirming] = useState<SubscriptionAction | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setDetail(await fetchSubscriptionDetail(subscriptionId));
    } catch (error) {
      if (error instanceof AdminUnauthorizedError) {
        onUnauthorized();
        return;
      }
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [subscriptionId, onUnauthorized]);

  // Diferido a un microtask: `load` fija estado apenas se invoca, y
  // react-hooks/set-state-in-effect no lo permite en el cuerpo del efecto.
  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const closeForms = () => {
    setEditing(null);
    setConfirming(null);
  };

  const change = async (request: SubscriptionChange, done: string) => {
    setSaving(true);
    setActionError(null);
    setNotice(null);
    try {
      setDetail(await changeSubscription(subscriptionId, request));
      closeForms();
      setNotice(done);
      onChanged();
    } catch (error) {
      if (error instanceof AdminUnauthorizedError) {
        onUnauthorized();
        return;
      }
      setActionError(changeErrorText(error));
      if (isStaleChange(error)) {
        closeForms();
        onChanged();
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const save = (update: ISubscriptionUpdate) =>
    void change(
      { accion: "actualizar", ...update },
      "Cambio guardado. Aplica desde la próxima entrega: los pedidos que ya existen no cambian.",
    );

  const subscription = detail?.suscripcion;
  const others = useOtherCoffees(subscription);
  const suppressed = Boolean(subscription?.suppressed_at);
  const editable =
    !suppressed &&
    (subscription?.status === "activa" || subscription?.status === "pausada");
  const actions = subscription ? SUBSCRIPTION_ACTIONS[subscription.status] : [];

  return (
    <Modal show onHide={onClose} size="lg" centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title>Suscripción {subscriptionId}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading && !detail && (
          <div className="fmc-panel__loading">
            <Spinner animation="border" size="sm" className="me-2" />
            Cargando…
          </div>
        )}

        {!loading && loadError && (
          <div className="fmc-panel__error" role="alert">
            No se pudo cargar el detalle de la suscripción.
          </div>
        )}

        {subscription && detail && (
          <>
            {subscription.agotado && subscription.status === "activa" && (
              <div className="fmc-panel__callout fmc-panel__callout--block">
                <p className="fmc-panel__callout-label">Producto agotado</p>
                <p className="fmc-panel__callout-body">
                  Este café está agotado en la tienda y el próximo cobro se hace
                  igual. Habla con el cliente antes de esa fecha o pausa la
                  suscripción mientras vuelve a haber.
                </p>
              </div>
            )}

            {notice && (
              <div className="fmc-panel__callout" role="status">
                <p className="fmc-panel__callout-body">{notice}</p>
              </div>
            )}

            {actionError && (
              <div className="fmc-panel__error mb-3" role="alert">
                {actionError}
              </div>
            )}

            <div className="fmc-panel__detail-section">
              <h3 className="fmc-panel__section-title">
                Estado:{" "}
                <PanelBadge
                  variant={SUBSCRIPTION_STATUS_VARIANTS[subscription.status]}
                >
                  {SUBSCRIPTION_STATUS_LABELS[subscription.status]}
                </PanelBadge>
              </h3>

              <div className="fmc-panel__callout">
                <p className="fmc-panel__callout-label">Qué sigue</p>
                <p className="fmc-panel__callout-body">
                  {subscriptionHint(subscription)}
                </p>
              </div>

              {confirming && actions.includes(confirming) ? (
                <>
                  <div className="fmc-panel__callout fmc-panel__callout--warn">
                    <p className="fmc-panel__callout-label">
                      {ACTION_TEXT[confirming].label}
                    </p>
                    <p className="fmc-panel__callout-body">
                      {ACTION_TEXT[confirming].warning}
                    </p>
                  </div>
                  <div className="fmc-panel__status-actions">
                    <Button
                      size="sm"
                      variant={
                        confirming === "cancelar"
                          ? "outline-danger"
                          : "outline-primary"
                      }
                      className="fmc-panel__status-button"
                      disabled={saving}
                      onClick={() =>
                        void change(
                          { accion: confirming },
                          ACTION_TEXT[confirming].done,
                        )
                      }
                    >
                      {saving ? "Un momento…" : ACTION_TEXT[confirming].confirm}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      className="fmc-panel__status-button"
                      disabled={saving}
                      onClick={() => setConfirming(null)}
                    >
                      No, volver
                    </Button>
                  </div>
                </>
              ) : (
                actions.length > 0 && (
                  <div className="fmc-panel__status-actions">
                    {actions.map((action) => (
                      <Button
                        key={action}
                        size="sm"
                        variant={
                          action === "cancelar"
                            ? "outline-danger"
                            : "outline-primary"
                        }
                        className="fmc-panel__status-button"
                        disabled={saving}
                        onClick={() => {
                          setEditing(null);
                          setConfirming(action);
                        }}
                      >
                        {ACTION_TEXT[action].label}
                      </Button>
                    ))}
                  </div>
                )
              )}
            </div>

            <div className="fmc-panel__detail-section">
              <dl className="fmc-panel__detail-grid">
                <div>
                  <dt>Cliente</dt>
                  <dd>
                    {suppressed ? (
                      <span className="fmc-panel__muted">Datos suprimidos</span>
                    ) : (
                      <>
                        {subscription.customer_name}{" "}
                        {subscription.customer_surname}
                        <br />
                        {subscription.document_type}{" "}
                        {subscription.document_number}
                        <br />
                        {subscription.email}
                        <br />
                        {subscription.phone}
                      </>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Entrega</dt>
                  <dd>
                    {suppressed ? (
                      <span className="fmc-panel__muted">Datos suprimidos</span>
                    ) : (
                      <>
                        {subscription.address}, {subscription.neighborhood}
                        <br />
                        {cityLabel(subscription.city)}
                        {subscription.additional_info && (
                          <>
                            <br />
                            {subscription.additional_info}
                          </>
                        )}
                      </>
                    )}
                    {editable && (
                      <>
                        <br />
                        <Button
                          variant="link"
                          className="fmc-panel__inline-action"
                          onClick={() => {
                            setConfirming(null);
                            setEditing("delivery");
                          }}
                        >
                          Cambiar la dirección o el celular
                        </Button>
                      </>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Café</dt>
                  <dd>
                    {bagsLabel(subscription.bags)} de{" "}
                    {subscription.product_name}
                    <br />
                    Molienda: {subscription.grinding}
                    {editable && (
                      <>
                        <br />
                        <Button
                          variant="link"
                          className="fmc-panel__inline-action"
                          onClick={() => {
                            setConfirming(null);
                            setEditing("coffee");
                          }}
                        >
                          {others.length > 0
                            ? "Cambiar el café o la molienda"
                            : "Cambiar la molienda"}
                        </Button>
                      </>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Cobro mensual</dt>
                  <dd>
                    Subtotal: {cop(subscription.subtotal)} (con el{" "}
                    {subscription.discount_percent} % menos)
                    <br />
                    Envío: {cop(subscription.shipping)}
                    <br />
                    <strong>Total: {cop(subscription.amount)}</strong>
                    {!suppressed && (
                      <>
                        <br />
                        Correo en Mercado Pago: {subscription.payer_email}
                      </>
                    )}
                    {subscription.mp_preapproval_id && (
                      <>
                        <br />
                        <span className="fmc-panel__muted">
                          Suscripción en Mercado Pago:{" "}
                          {subscription.mp_preapproval_id}
                        </span>
                      </>
                    )}
                  </dd>
                </div>
              </dl>
            </div>

            {editing && (
              <div className="fmc-panel__movement-form">
                {editing === "coffee" ? (
                  <CoffeeForm
                    subscription={subscription}
                    saving={saving}
                    onSave={save}
                    onCancel={() => setEditing(null)}
                  />
                ) : (
                  <DeliveryForm
                    delivery={subscription}
                    saving={saving}
                    onSave={save}
                    onCancel={() => setEditing(null)}
                  />
                )}
              </div>
            )}

            <div className="fmc-panel__detail-section">
              <h3 className="fmc-panel__section-title">Cobros</h3>
              {detail.cobros.length === 0 ? (
                <p className="fmc-panel__muted">
                  Mercado Pago todavía no ha informado ningún cobro.
                </p>
              ) : (
                <div className="fmc-panel__table-wrap">
                  <Table responsive size="sm" className="fmc-panel__table">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Monto</th>
                        <th>Estado</th>
                        <th>Pago en Mercado Pago</th>
                        <th>Pedido</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.cobros.map((charge) => {
                        const { label, variant } = chargeInfo(
                          charge,
                          subscription.status,
                        );
                        return (
                          <tr key={charge.id}>
                            <td>
                              {charge.debit_date
                                ? formatDate(charge.debit_date)
                                : "—"}
                            </td>
                            <td>{cop(charge.amount)}</td>
                            <td>
                              <PanelBadge variant={variant}>{label}</PanelBadge>
                              {charge.issue && (
                                <>
                                  {" "}
                                  <PanelBadge variant="block">
                                    {issueLabel(charge.issue)}
                                  </PanelBadge>
                                </>
                              )}
                            </td>
                            <td>{charge.payment_id ?? "—"}</td>
                            <td>
                              {charge.order_id ?? "—"}
                              {charge.order_status && (
                                <>
                                  <br />
                                  <span className="fmc-panel__muted">
                                    {ORDER_STATUS_LABELS[charge.order_status] ??
                                      charge.order_status}
                                  </span>
                                </>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
              )}
            </div>

            <div className="fmc-panel__detail-section">
              <h3 className="fmc-panel__section-title">Historial</h3>
              <ul className="fmc-panel__history">
                <li>
                  {formatDateTime(subscription.created_at)}: la creó el cliente.
                  Aceptó términos {subscription.terms_version} y política{" "}
                  {subscription.privacy_policy_version}
                </li>
                {detail.eventos.map((event) => (
                  <li key={event.id}>
                    {formatDateTime(event.created_at)}: {eventText(event)} ·{" "}
                    {ACTOR_LABELS[event.actor] ?? event.actor}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};
