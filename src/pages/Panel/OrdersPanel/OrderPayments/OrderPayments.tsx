import React, { useState } from "react";
import { Button } from "react-bootstrap";

import {
  IAdminOrderDetail,
  IAdminPayment,
  IAdminRefundHistoryEntry,
  IAdminRefundMovement,
} from "@/types/admin";

import { PanelBadge } from "../../PanelBadge/PanelBadge";
import { cop, formatDateTime } from "../../panelFormat";
import {
  ACTOR_LABELS,
  MOVEMENT_LABELS,
  paymentInfo,
  paymentMethodName,
  REFUND_CASE_INFO,
  REFUND_REASONS,
  refundHint,
  wasCharged,
} from "../../paymentFormat";
import { RefundMovementForm } from "./RefundMovementForm";

const netOf = (
  movement: IAdminRefundMovement,
  movements: IAdminRefundMovement[],
) =>
  movements
    .filter((other) => other.corrects_id === movement.id)
    .reduce((sum, other) => sum + other.amount, movement.amount);

const signed = (value: number) =>
  `${value < 0 ? "−" : "+"}${cop(Math.abs(value))}`;

const RefundTimeline: React.FC<{
  movements: IAdminRefundMovement[];
  history: IAdminRefundHistoryEntry[];
  onCorrect?: (movement: IAdminRefundMovement) => void;
}> = ({ movements, history, onCorrect }) => {
  const confirmed = history
    .map((entry) => ({
      ...entry,
      change: (entry.refunded_to ?? 0) - (entry.refunded_from ?? 0),
    }))
    .filter((entry) => entry.change !== 0);

  const rows = [
    ...confirmed.map((entry) => ({
      key: `mp-${entry.id}`,
      at: entry.changed_at,
      content: (
        <>
          Mercado Pago confirmó {signed(entry.change)} devueltos (en total,{" "}
          {cop(entry.refunded_to ?? 0)})
        </>
      ),
    })),
    ...movements.map((movement) => {
      const original = movements.find(
        (other) => other.id === movement.corrects_id,
      );
      const correctable =
        movement.corrects_id === null && movement.kind !== "intento_fallido";
      return {
        key: `mov-${movement.id}`,
        at: movement.created_at,
        content: (
          <>
            {original ? (
              <>
                Corrección de «{MOVEMENT_LABELS[original.kind]}» del{" "}
                {formatDateTime(original.created_at)}:{" "}
                <strong>{signed(movement.amount)}</strong>
              </>
            ) : (
              <>
                {MOVEMENT_LABELS[movement.kind]}
                {movement.kind !== "intento_fallido" && (
                  <>
                    : <strong>{cop(movement.amount)}</strong>
                  </>
                )}
              </>
            )}{" "}
            · {ACTOR_LABELS[movement.actor] ?? movement.actor}
            {movement.note && (
              <>
                <br />«{movement.note}»
              </>
            )}
            {correctable && onCorrect && (
              <>
                {" "}
                <Button
                  variant="link"
                  size="sm"
                  className="fmc-panel__inline-action"
                  onClick={() => onCorrect(movement)}
                >
                  Corregir
                </Button>
              </>
            )}
          </>
        ),
      };
    }),
  ].sort((a, b) => a.at.localeCompare(b.at));

  if (rows.length === 0) return null;

  return (
    <ul className="fmc-panel__history">
      {rows.map((row) => (
        <li key={row.key}>
          {formatDateTime(row.at)}: {row.content}
        </li>
      ))}
    </ul>
  );
};

// La cuenta completa solo cuando hay algo que devolver: en un pago normal serían cinco ceros.
const RefundFigures: React.FC<{ payment: IAdminPayment }> = ({ payment }) => {
  const rows = [
    ["Por devolver", payment.refund_owed],
    ["Devuelto, según Mercado Pago", payment.refunded_amount],
    ["Devuelto por otro medio", payment.refund_external],
    ["Se acordó no devolver", payment.refund_condoned],
    ["Declarado, sin confirmar", payment.refund_declared_pending],
  ] as const;

  return (
    <dl className="fmc-panel__figures">
      {rows
        .filter(([, value], index) => value !== 0 || index < 2)
        .map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{cop(value)}</dd>
          </div>
        ))}
      <div className="fmc-panel__figures-total">
        <dt>{payment.refund_balance < 0 ? "Devuelto de más" : "Saldo"}</dt>
        <dd>{cop(Math.abs(payment.refund_balance))}</dd>
      </div>
    </dl>
  );
};

type Editing = { paymentId: string; movement?: IAdminRefundMovement } | null;

interface OrderPaymentsProps {
  detail: IAdminOrderDetail;
  refreshing: boolean;
  onRefresh: () => void;
  /** Se registró un movimiento: cambia también la lista de pedidos. */
  onChanged: () => void;
  onUnauthorized: () => void;
}

/** Los pagos de Mercado Pago de un pedido y sus devoluciones (FMC-0049). */
export const OrderPayments: React.FC<OrderPaymentsProps> = ({
  detail,
  refreshing,
  onRefresh,
  onChanged,
  onUnauthorized,
}) => {
  const [editing, setEditing] = useState<Editing>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const {
    order,
    payments = [],
    refundMovements = [],
    refundHistory = [],
  } = detail;
  const version = order.mp_state_stamp;

  const start = (next: Editing) => {
    setNotice(null);
    setEditing(next);
  };

  return (
    <div className="fmc-panel__detail-section">
      <h3 className="fmc-panel__section-title">
        Pagos en Mercado Pago{" "}
        <Button
          variant="link"
          size="sm"
          className="fmc-panel__inline-action"
          disabled={refreshing}
          onClick={onRefresh}
        >
          {refreshing ? "Actualizando…" : "Actualizar"}
        </Button>
      </h3>

      {notice && (
        <div className="fmc-panel__callout" role="status">
          <p className="fmc-panel__callout-body">{notice}</p>
        </div>
      )}

      {payments.length === 0 && (
        <p className="fmc-panel__muted">
          {order.status === "nuevo"
            ? "El cliente todavía no ha intentado pagar."
            : "No quedó registrado ningún pago."}
        </p>
      )}

      {payments.map((payment) => {
        const info = paymentInfo(payment);
        const hint = refundHint(payment);
        const movements = refundMovements.filter(
          (movement) => movement.payment_id === payment.id,
        );
        const isEditing = editing?.paymentId === payment.id;
        const canRegister = Boolean(version) && wasCharged(payment);

        return (
          <div key={payment.id} className="fmc-panel__account mb-3">
            <p className="mb-2">
              <strong>{cop(payment.amount)}</strong> con{" "}
              {paymentMethodName(payment)}{" "}
              <PanelBadge variant={info.variant}>{info.label}</PanelBadge>
              {payment.applied === 1 && (
                <>
                  {" "}
                  <PanelBadge variant="plum">Pagó el pedido</PanelBadge>
                </>
              )}
              <br />
              <span className="fmc-panel__muted">
                Operación {payment.id} · {formatDateTime(payment.first_seen_at)}
              </span>
            </p>

            {payment.refund_case && (
              <>
                <p className="mb-2">
                  <strong>Devolución:</strong>{" "}
                  <PanelBadge
                    variant={REFUND_CASE_INFO[payment.refund_case].variant}
                  >
                    {REFUND_CASE_INFO[payment.refund_case].label}
                  </PanelBadge>{" "}
                  {payment.refund_reason &&
                    REFUND_REASONS[payment.refund_reason]}
                </p>
                <RefundFigures payment={payment} />
              </>
            )}

            {hint && (
              <div className="fmc-panel__callout fmc-panel__callout--warn">
                <p className="fmc-panel__callout-label">Qué sigue</p>
                <p className="fmc-panel__callout-body">{hint}</p>
              </div>
            )}

            <RefundTimeline
              movements={movements}
              history={refundHistory.filter(
                (entry) => entry.payment_id === payment.id,
              )}
              onCorrect={
                canRegister
                  ? (movement) => start({ paymentId: payment.id, movement })
                  : undefined
              }
            />

            {isEditing && version ? (
              <RefundMovementForm
                key={editing.movement?.id ?? "nuevo"}
                orderId={order.id}
                payment={payment}
                version={version}
                correction={
                  editing.movement && {
                    movement: editing.movement,
                    net: netOf(editing.movement, movements),
                  }
                }
                onDone={(text) => {
                  setEditing(null);
                  setNotice(text);
                  onChanged();
                }}
                onStale={onRefresh}
                onCancel={() => setEditing(null)}
                onUnauthorized={onUnauthorized}
              />
            ) : (
              canRegister && (
                <Button
                  size="sm"
                  variant="outline-secondary"
                  className="fmc-panel__status-button mt-2"
                  onClick={() => start({ paymentId: payment.id })}
                >
                  Registrar un movimiento de devolución
                </Button>
              )
            )}
          </div>
        );
      })}
    </div>
  );
};
