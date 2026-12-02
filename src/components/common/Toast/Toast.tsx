import "./Toast.scss";

import React from "react";
import { Toast, ToastContainer } from "react-bootstrap";

import { images } from "@/utils/constants";
import { setCart, setShowToast, setToast } from "@/utils/constants/redux/sets";
import { useAppSelector } from "@/app/providers/redux";

// Un borrado sin querer necesita más de tres segundos para notarse y volver a
// buscar el aviso con el cursor.
const DELAY = 3000;
const DELAY_WITH_UNDO = 7000;

export const ToastFmc: React.FC = () => {
  // Suscrito, no una foto del momento: con `store.getState()` el aviso
  // dependía de que otro componente repintara la app.
  const { show, message, undoCart } = useAppSelector(
    (state) => state.main.session.toast,
  );

  const undo = () => {
    if (!undoCart) return;
    setCart(undoCart);
    setToast({ message: "Lo devolvimos al carrito" });
  };

  return (
    <ToastContainer className="fmc-cart-toast p-3">
      <Toast
        onClose={() => setShowToast(false)}
        show={show}
        delay={undoCart ? DELAY_WITH_UNDO : DELAY}
        autohide
      >
        <Toast.Header>
          <img
            src={images.LogoLoading1}
            className="rounded me-2"
            width="64px"
            alt=""
          />
          <strong className="me-auto">{message}</strong>
        </Toast.Header>

        {undoCart && (
          <Toast.Body className="fmc-cart-toast__undo">
            <button type="button" onClick={undo}>
              Deshacer
            </button>
          </Toast.Body>
        )}
      </Toast>
    </ToastContainer>
  );
};
