import React, { useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";

import { IAdminAlert } from "@/types/admin";

import { PanelBadge } from "../../PanelBadge/PanelBadge";
import { formatDateTime } from "../../panelFormat";
import { alertText } from "../alertText";

const NOTE_MIN = 5;
const NOTE_MAX = 300;

interface AlertDetailProps {
  alert: IAdminAlert;
  updating: boolean;
  error: string | null;
  onAcknowledge: () => void;
  onResolve: (note: string) => void;
  onOpenOrder: (orderId: string) => void;
  onOpenSubscription: (subscriptionId: string) => void;
  onClose: () => void;
}

export const AlertDetail: React.FC<AlertDetailProps> = ({
  alert,
  updating,
  error,
  onAcknowledge,
  onResolve,
  onOpenOrder,
  onOpenSubscription,
  onClose,
}) => {
  const [note, setNote] = useState("");
  const text = alertText(alert);
  const orderId = alert.order_id;
  const subscriptionId = alert.detail.suscripcion;
  const open = !alert.resolved_at;

  return (
    <Modal show onHide={onClose} size="lg" centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title>{text.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>{text.what}</p>

        {open && (
          <div className="fmc-panel__callout fmc-panel__callout--warn">
            <p className="fmc-panel__callout-label">Qué sigue</p>
            <p className="fmc-panel__callout-body">{text.next}</p>
          </div>
        )}

        <div className="fmc-panel__detail-section">
          <dl className="fmc-panel__detail-grid">
            <div>
              <dt>Desde</dt>
              <dd>{formatDateTime(alert.first_detected_at)}</dd>
            </div>
            <div>
              <dt>Última vez</dt>
              <dd>{formatDateTime(alert.last_detected_at)}</dd>
            </div>
            <div>
              <dt>Gravedad</dt>
              <dd>
                {alert.severity === "critica" ? (
                  <PanelBadge variant="block">Crítica</PanelBadge>
                ) : (
                  <PanelBadge variant="wait">Aviso</PanelBadge>
                )}
              </dd>
            </div>
            <div>
              <dt>{open ? "Cómo se cierra" : "Cerrada"}</dt>
              <dd>
                {alert.resolved_at
                  ? `${formatDateTime(alert.resolved_at)}, por ${alert.resolved_by === "negocio" ? "el negocio" : "el sistema"}`
                  : alert.class === "condicion"
                    ? "Sola, cuando el problema desaparezca"
                    : "Tú, con una nota"}
              </dd>
            </div>
          </dl>
        </div>

        {alert.resolution_note && (
          <div className="fmc-panel__detail-section">
            <h3 className="fmc-panel__section-title">Nota de cierre</h3>
            <p className="fmc-panel__message-box">{alert.resolution_note}</p>
          </div>
        )}

        {error && (
          <div className="fmc-panel__error mt-3" role="alert">
            {error}
          </div>
        )}

        {open && alert.class === "evento" && (
          <Form
            className="fmc-panel__detail-section"
            onSubmit={(event) => {
              event.preventDefault();
              onResolve(note.trim());
            }}
          >
            <Form.Group className="mb-3" controlId="alerta-nota">
              <Form.Label>Qué encontraste y qué hiciste</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                required
                maxLength={NOTE_MAX}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Form.Text>
                Queda guardada con la alerta. No escribas números completos de
                cuenta.
              </Form.Text>
            </Form.Group>
            <Button
              type="submit"
              size="sm"
              variant="outline-primary"
              className="fmc-panel__status-button"
              disabled={updating || note.trim().length < NOTE_MIN}
            >
              {updating ? "Guardando…" : "Cerrar la alerta"}
            </Button>
          </Form>
        )}

        <div className="fmc-panel__status-actions mt-4">
          {orderId && (
            <Button
              size="sm"
              variant="outline-primary"
              className="fmc-panel__status-button"
              onClick={() => onOpenOrder(orderId)}
            >
              Abrir el pedido {orderId}
            </Button>
          )}
          {subscriptionId && (
            <Button
              size="sm"
              variant="outline-primary"
              className="fmc-panel__status-button"
              onClick={() => onOpenSubscription(subscriptionId)}
            >
              Abrir la suscripción {subscriptionId}
            </Button>
          )}
          {open && !alert.acknowledged_at && (
            <Button
              size="sm"
              variant="outline-secondary"
              className="fmc-panel__status-button"
              disabled={updating}
              onClick={onAcknowledge}
            >
              Marcar como vista
            </Button>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
};
