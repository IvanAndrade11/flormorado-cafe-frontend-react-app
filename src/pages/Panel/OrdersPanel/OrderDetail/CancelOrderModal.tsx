import React from "react";
import { Button, Modal } from "react-bootstrap";

import { IAdminOrderDetail } from "@/types/admin";

import { cancelWarnings } from "./cancelWarnings";

interface CancelOrderModalProps {
  detail: IAdminOrderDetail;
  saving: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  detail,
  saving,
  onConfirm,
  onClose,
}) => (
  <Modal
    show
    centered
    onHide={saving ? undefined : onClose}
    className="fmc-panel-confirm"
    backdropClassName="fmc-panel-confirm-backdrop"
    aria-labelledby="cancel-order-title"
  >
    <Modal.Header>
      <Modal.Title id="cancel-order-title">
        ¿Cancelar el pedido {detail.order.id}?
      </Modal.Title>
    </Modal.Header>
    <Modal.Body>
      <ul className="fmc-panel-confirm__list">
        {cancelWarnings(detail).map((warning) => (
          <li key={warning}>{warning}</li>
        ))}
      </ul>
      <div className="fmc-panel__status-actions mb-0">
        <Button
          size="sm"
          variant="outline-secondary"
          className="fmc-panel__status-button"
          disabled={saving}
          onClick={onClose}
        >
          No, volver
        </Button>
        <Button
          size="sm"
          variant="danger"
          className="fmc-panel__status-button"
          disabled={saving}
          onClick={onConfirm}
        >
          {saving ? "Un momento…" : "Sí, cancelar el pedido"}
        </Button>
      </div>
    </Modal.Body>
  </Modal>
);
