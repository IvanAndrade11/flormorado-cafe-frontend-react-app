import React from "react";
import { Alert, Button, Modal } from "react-bootstrap";

import { useBackToClose } from "@/hooks/useBackToClose";
import {
  ISubscriptionDetail,
  ISubscriptionUpdate,
  SubscriptionAction,
} from "@/types/subscriptions";

import { CoffeeForm } from "./CoffeeForm";
import { DeliveryForm } from "./DeliveryForm";
import { actionText, CHANGE_DONE } from "./subscriptionTexts";

const TITLE_ID = "fmc-subscription-modal-title";

export type SubscriptionDialog =
  | { step: "coffee"; title: string }
  | { step: "delivery"; title: string }
  | { step: "confirm"; action: SubscriptionAction }
  | { step: "done"; change: SubscriptionAction | "actualizar" };

interface SubscriptionModalProps {
  show: boolean;
  /** Sigue puesto mientras el modal se cierra: sin él se vería vacío. */
  dialog: SubscriptionDialog | null;
  subscription: ISubscriptionDetail;
  saving: boolean;
  error: string | null;
  onSave: (update: ISubscriptionUpdate) => void;
  onAction: (action: SubscriptionAction) => void;
  onClose: () => void;
}

/**
 * Editar, confirmar y el resultado, en un solo modal que cambia de contenido: con dos,
 * el «atrás» que gasta el primero al cerrarse cerraría también el segundo (`useBackToClose`).
 */
export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  show,
  dialog,
  subscription,
  saving,
  error,
  onSave,
  onAction,
  onClose,
}) => {
  useBackToClose(show, onClose);

  const alert = error && (
    <Alert variant="danger" role="alert" className="mt-3 mb-0">
      {error}
    </Alert>
  );

  const content = () => {
    if (!dialog) return null;

    if (dialog.step === "done") {
      const { title, text, receipt } = CHANGE_DONE[dialog.change];
      return (
        <Modal.Body className="fmc-subscription-modal__done">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="32" />
            <path d="M20 33.5l8.5 8.5L45 25" />
          </svg>
          <Modal.Title id={TITLE_ID} as="h2">
            {title}
          </Modal.Title>
          <p>{text}</p>
          <p className="fmc-subscription-modal__receipt">{receipt}</p>
          <Button className="fmc-button" autoFocus onClick={onClose}>
            Entendido
          </Button>
        </Modal.Body>
      );
    }

    const confirming =
      dialog.step === "confirm"
        ? actionText(dialog.action, subscription)
        : null;
    return (
      <>
        <Modal.Header closeButton closeLabel="Cerrar">
          <Modal.Title id={TITLE_ID} as="h2">
            {dialog.step === "confirm" ? confirming?.question : dialog.title}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {dialog.step === "coffee" && (
            <CoffeeForm
              subscription={subscription}
              saving={saving}
              onSave={onSave}
              onCancel={onClose}
            />
          )}
          {dialog.step === "delivery" && (
            <DeliveryForm
              delivery={subscription}
              saving={saving}
              onSave={onSave}
              onCancel={onClose}
            />
          )}
          {dialog.step === "confirm" && (
            <>
              <p>{confirming?.warning}</p>
              <div className="d-flex flex-wrap gap-2">
                <Button
                  variant={dialog.action === "cancelar" ? "danger" : "primary"}
                  className={
                    dialog.action === "cancelar" ? undefined : "fmc-button"
                  }
                  disabled={saving}
                  onClick={() => onAction(dialog.action)}
                >
                  {saving ? "Un momento…" : confirming?.confirm}
                </Button>
                <Button
                  variant="outline-secondary"
                  disabled={saving}
                  onClick={onClose}
                >
                  No, volver
                </Button>
              </div>
            </>
          )}
          {alert}
        </Modal.Body>
      </>
    );
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      aria-labelledby={TITLE_ID}
      className={`fmc-subscription-modal${dialog?.step === "delivery" ? " fmc-subscription-modal--wide" : ""}`}
    >
      {content()}
    </Modal>
  );
};
