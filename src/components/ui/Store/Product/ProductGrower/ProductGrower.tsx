import "./ProductGrower.scss";

import React, { useState } from "react";
import { CloseButton, Modal } from "react-bootstrap";

import { GrowerPortrait } from "../../../GrowerPortrait/GrowerPortrait";
import { GrowerProfile } from "../../../GrowerProfile/GrowerProfile";
import { useBackToClose } from "@/hooks/useBackToClose";
import { ICoffeeGrower } from "@/types/configCat";

/** El retrato de quien cultiva el café; al tocarlo abre su ficha de `/origenes`. */
export const ProductGrower: React.FC<{ grower: ICoffeeGrower }> = ({
  grower,
}) => {
  const [open, setOpen] = useState(false);
  const [button, setButton] = useState<HTMLButtonElement | null>(null);

  const close = () => setOpen(false);
  useBackToClose(open, close);

  return (
    <>
      <button
        ref={setButton}
        type="button"
        className="fmc-product-grower"
        aria-haspopup="dialog"
        aria-label={`Conoce a ${grower.name}, quien cultiva este café`}
        onClick={() => setOpen(true)}
      >
        <GrowerPortrait grower={grower} />
      </button>

      {/* Solo en el navegador, como `GrindingModal`: el servidor no admite
          portales. `button` existe a partir de ahí. */}
      {button && (
        <Modal
          show={open}
          onHide={close}
          centered
          scrollable
          fullscreen="md-down"
          aria-label={`Ficha de ${grower.name}`}
          className="fmc-grower-modal"
        >
          <CloseButton
            aria-label="Cerrar"
            className="fmc-grower-modal__close"
            onClick={close}
          />
          <Modal.Body>
            <GrowerProfile grower={grower} showCoffeeLink={false} />
          </Modal.Body>
        </Modal>
      )}
    </>
  );
};
