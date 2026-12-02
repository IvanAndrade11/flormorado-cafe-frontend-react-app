import "./TotalView.scss";

import { useMemo } from "react";

import {
  FREE_SHIPPING_FROM,
  computeCartTotals,
  formatPrice,
} from "@/utils/constants";
import { ICoffeeProduct } from "@/types/configCat";

export const TotalView = ({
  cart,
  showSub,
}: {
  cart: ICoffeeProduct[];
  showSub: boolean;
}) => {
  const { subtotal, shipping, total } = useMemo(
    () => computeCartTotals(cart),
    [cart],
  );

  const missing = FREE_SHIPPING_FROM - subtotal;
  const progress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_FROM) * 100),
  );

  return (
    <div className="fmc-cart-total">
      {showSub && (
        <p className="fmc-cart-total__row">
          <span>Subtotal</span>
          <span>${formatPrice(subtotal)}</span>
        </p>
      )}

      <p className="fmc-cart-total__row">
        <span>Envío</span>
        {shipping === 0 ? (
          <span className="is-free">¡Gratis!</span>
        ) : (
          <span>${formatPrice(shipping)}</span>
        )}
      </p>

      {/* A la vista y no en un tooltip: es una condición de la compra, y en el
          celular —donde no hay cursor— no se veía nunca. */}
      <p className="fmc-cart-total__coverage">
        Enviamos únicamente a Bogotá y municipios aledaños.
      </p>

      {missing > 0 && (
        <div className="fmc-cart-total__progress">
          <p>
            Te faltan <strong>${formatPrice(missing)}</strong> para el envío
            gratis
          </p>
          {/* El dato lo da la frase de arriba; la barra solo lo dibuja. */}
          <span className="fmc-cart-total__bar" aria-hidden="true">
            <span style={{ width: `${progress}%` }} />
          </span>
        </div>
      )}

      <p className="fmc-cart-total__row is-total">
        <span>Total</span>
        <span>${formatPrice(total)}</span>
      </p>
    </div>
  );
};
