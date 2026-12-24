import "./BuyBar.scss";

import React, { useEffect } from "react";

// La lee `styles.scss` para hacerle sitio en el pie y en los botones flotantes,
// que viven en otra isla.
const OPEN_CLASS = "fmc-has-buy-bar";

/**
 * La compra siempre a mano: lo elegido, lo que cuesta y los botones, pegados
 * abajo durante toda la página. Son los únicos botones de compra de la ficha.
 */
export const BuyBar: React.FC<{
  name: string;
  /** Tamaño y molienda. */
  choice: string;
  amount: string;
  price: string;
  shipping: string;
  children: React.ReactNode;
}> = ({ name, choice, amount, price, shipping, children }) => {
  useEffect(() => {
    document.documentElement.classList.add(OPEN_CLASS);

    return () => document.documentElement.classList.remove(OPEN_CLASS);
  }, []);

  return (
    <section className="fmc-buy-bar" aria-label={`Comprar ${name}`}>
      <div className="fmc-buy-bar__inner">
        <div className="fmc-buy-bar__summary">
          {/* Lo elegido y no el nombre: el título ya está en la página. */}
          <p className="fmc-buy-bar__choice">{choice}</p>
          <p className="fmc-buy-bar__detail">{amount}</p>
        </div>

        <p className="fmc-buy-bar__price">
          {price}
          <small>{shipping}</small>
        </p>

        <div className="fmc-buy-bar__actions">{children}</div>
      </div>
    </section>
  );
};
