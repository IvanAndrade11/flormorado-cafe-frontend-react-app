import "./GrindingModal.scss";

import React from "react";
import { Modal } from "react-bootstrap";

import { GrindingIcon } from "../ProductConfigurator/GrindingIcon";
import { useBackToClose } from "@/hooks/useBackToClose";
import { GRINDING_OPTIONS } from "@/utils/constants";

const TITLE_ID = "fmc-grinding-modal-title";

/**
 * Pregunta la molienda cuando se toca comprar sin haberla elegido, y nada más:
 * lo demás ya está a la vista en la ficha.
 *
 * Son botones y no radios porque elegir es también continuar. En el celular
 * sube desde abajo.
 */
export const GrindingModal: React.FC<{
  show: boolean;
  /** Qué pasa al elegir, para que nadie toque sin saberlo. */
  next: string;
  onChoose: (grinding: string) => void;
  onClose: () => void;
}> = ({ show, next, onChoose, onClose }) => {
  useBackToClose(show, onClose);

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      aria-labelledby={TITLE_ID}
      className="fmc-grinding-modal"
    >
      <Modal.Header closeButton closeLabel="Cerrar">
        <Modal.Title id={TITLE_ID} as="h2">
          ¿Cómo quieres la molienda?
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p className="fmc-grinding-modal__next">{next}</p>

        <ul className="fmc-grinding-modal__list">
          {GRINDING_OPTIONS.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                className="fmc-grinding-modal__option"
                onClick={() => onChoose(option.id)}
              >
                <GrindingIcon id={option.id} />
                <span>
                  <strong>{option.value}</strong>
                  <small>Para {option.hint}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Modal.Body>
    </Modal>
  );
};
