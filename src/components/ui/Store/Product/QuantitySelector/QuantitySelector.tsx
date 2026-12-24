import "./QuantitySelector.scss";

import { Button, Form } from "react-bootstrap";

export const QuantitySelector = ({
  quantity,
  setQuantity,
  isCart = false,
  label,
}: {
  quantity: number | undefined;
  setQuantity: (quantity: number) => void;
  isCart?: boolean;
  /** Nombre del producto, para que los botones digan de qué hablan. */
  label?: string;
}) => {
  const safeQuantity = quantity || 1;

  // En el carrito bajar de uno quita el producto; en la ficha, uno es el suelo.
  const removes = isCart && safeQuantity === 1;
  const about = label ? ` ${label}` : "";

  const updateQuantity = (increase: boolean) => {
    if (increase) {
      setQuantity(safeQuantity + 1);
      return;
    }

    setQuantity(isCart ? safeQuantity - 1 : Math.max(1, safeQuantity - 1));
  };

  const content = (
    <div className={`quantity-wrapper ${isCart ? "is-cart" : ""}`}>
      <Button
        className="qty-btn"
        onClick={() => updateQuantity(false)}
        aria-label={
          removes ? `Quitar${about} del carrito` : `Quitar uno${about}`
        }
      >
        −
      </Button>

      <span className="qty-value">{safeQuantity}</span>

      <Button
        className="qty-btn"
        onClick={() => updateQuantity(true)}
        aria-label={`Agregar uno${about}`}
      >
        +
      </Button>
    </div>
  );

  if (isCart) {
    return content;
  }

  return (
    <Form.Group className="fmc-quantity">
      <Form.Label>Cantidad</Form.Label>
      {content}
    </Form.Group>
  );
};
