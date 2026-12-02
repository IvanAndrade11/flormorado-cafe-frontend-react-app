import "./ProductConfigurator.scss";

import { useState } from "react";
import { Button, Form } from "react-bootstrap";

import { GrindingIcon } from "./GrindingIcon";
import { QuantitySelector } from "../QuantitySelector/QuantitySelector";
import {
  GRINDING_OPTIONS,
  formatSize,
  getShippingLabel,
  pricePerGram,
} from "@/utils/constants";
import {
  setCart,
  setShowCart,
  setShowToast,
  setToastMessage,
} from "@/utils/constants/redux/sets";
import { ICoffeeProduct } from "@/types/configCat";
import { useAppSelector } from "@/app/providers/redux";

/**
 * La caja de compra: precio, molienda, cantidad y el botón.
 *
 * El precio vive aquí y no arriba con el nombre porque es parte de la decisión,
 * no de la presentación: suelto sobre el lienzo competía con el título —dos
 * bloques grandes, en dos colores— y dejaba la columna derecha partida en dos
 * piezas sueltas.
 */
export const ProductConfigurator = ({
  product,
}: {
  product: ICoffeeProduct;
}) => {
  const [quantity, setQuantity] = useState(1);
  const [grinding, setGrinding] = useState(GRINDING_OPTIONS[0].id);

  // Suscrito, no una foto del momento: `store.getState()` no avisa de nada y
  // esto solo funcionaba de rebote, porque `useInit` está suscrito a la
  // sesión entera y repintaba la app.
  const cart = useAppSelector((state) => state.main.session.cart);

  const perGram = pricePerGram(product);
  const chosen = GRINDING_OPTIONS.find((option) => option.id === grinding);

  const handleAddToCart = () => {
    const cartItemId = `${product.id}-${grinding}`;
    const existingItemIndex = cart.findIndex(
      (item: ICoffeeProduct) => item.id === cartItemId,
    );

    const newCart = [...cart];

    if (existingItemIndex >= 0) {
      newCart[existingItemIndex] = {
        ...newCart[existingItemIndex],
        quantity: (newCart[existingItemIndex].quantity || 1) + quantity,
      };
    } else {
      const item = { ...product, id: cartItemId, quantity, grinding };
      newCart.push(item);
    }

    setCart(newCart);
    setShowCart(true);
    setShowToast(true);
    setToastMessage("Producto agregado al carrito");
  };

  return (
    <Form className="configurator-controls">
      <div className="fmc-buy-price">
        <p className="fmc-buy-price__amount">
          ${product.price} <span>COP</span>
        </p>

        <ul className="fmc-buy-price__meta">
          <li>{formatSize(product.size)}</li>
          {perGram !== undefined && (
            <li>${perGram.toLocaleString("es-CO")} por gramo</li>
          )}
          <li className="is-shipping">{getShippingLabel(product)}</li>
        </ul>
      </div>

      {!product.stock && <p className="fmc-buy-sold">Agotado por ahora</p>}

      {/* Botones y no una lista desplegable: elegir costaba dos clics —abrir y
          escoger— y la opción elegida tapaba a las demás, así que no se podían
          comparar. Son radios de verdad, así que las flechas del teclado
          recorren el grupo. */}
      <fieldset className="fmc-grinding">
        <legend>Molienda</legend>

        <div className="fmc-grinding__options">
          {GRINDING_OPTIONS.map((option) => (
            <label
              key={option.id}
              className={`fmc-grinding__option${
                grinding === option.id ? " is-selected" : ""
              }`}
            >
              <input
                type="radio"
                name={`grinding-${product.id}`}
                value={option.id}
                checked={grinding === option.id}
                onChange={() => setGrinding(option.id)}
                aria-label={`${option.value}, para ${option.hint}`}
              />
              <GrindingIcon id={option.id} />
              <span className="fmc-grinding__name">{option.value}</span>
            </label>
          ))}
        </div>

        {/* Una línea para la elegida en vez de cuatro a la vez: el icono ya
            insinúa para qué sirve cada una y el texto lo confirma. */}
        {chosen && <p className="fmc-grinding__for">Para {chosen.hint}</p>}
      </fieldset>

      <QuantitySelector quantity={quantity} setQuantity={setQuantity} />

      <div className="add-to-cart-wrapper">
        <Button
          className="add-to-cart-btn"
          disabled={!product.stock}
          onClick={handleAddToCart}
        >
          {product.stock ? "Añadir al Carrito" : "Producto agotado"}
        </Button>
      </div>
    </Form>
  );
};
