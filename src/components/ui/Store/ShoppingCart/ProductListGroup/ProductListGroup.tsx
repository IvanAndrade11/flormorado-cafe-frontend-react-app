import "./ProductListGroup.scss";

import { ICoffeeProduct } from "@/types/configCat";
import { getGrindingLabel, getProductPrice } from "@/utils/constants";
import { setCart, setToast } from "@/utils/constants/redux/sets";
import { QuantitySelector } from "../../Product/QuantitySelector/QuantitySelector";

/**
 * Las líneas del carrito, en dos filas: arriba qué es y cuánto vale cada uno,
 * abajo cuántos y cuánto suman.
 *
 * Antes iban los siete elementos en una sola fila con `justify-content-between`,
 * así que en el celular el nombre se partía en cuatro líneas y el botón de
 * borrar quedaba pegado al de sumar. Ese botón ya no está: quitar un producto
 * es bajar la cantidad hasta cero, que es el mismo gesto y un control menos.
 */
export const ProductListGroup = ({ cart }: { cart: ICoffeeProduct[] }) => {
  const deleteItem = (item: ICoffeeProduct) => {
    setCart(cart.filter((cartItem) => cartItem.id !== item.id));
    // El carrito de antes viaja con el aviso: borrar sin querer se arregla
    // desde ahí mismo y no volviendo a buscar el café en la tienda.
    setToast({ message: `Quitamos ${item.name}`, undoCart: cart });
  };

  return (
    <ul className="fmc-cart-lines">
      {cart.map((item: ICoffeeProduct) => (
        <li key={item.id} className="fmc-cart-line">
          <img
            className="fmc-cart-line__photo"
            src={item.imageUrl}
            alt=""
            loading="lazy"
          />

          <div className="fmc-cart-line__info">
            <p className="fmc-cart-line__name">{item.name}</p>
            <p className="fmc-cart-line__meta">
              Molienda {getGrindingLabel(item.grinding).toLowerCase()} · $
              {item.price} c/u
            </p>
          </div>

          <div className="fmc-cart-line__qty">
            <QuantitySelector
              label={item.name}
              quantity={item.quantity}
              setQuantity={(quantity) => {
                if (quantity === 0) {
                  deleteItem(item);
                  return;
                }
                setCart(
                  cart.map((cartItem) =>
                    cartItem.id === item.id
                      ? { ...cartItem, quantity }
                      : cartItem,
                  ),
                );
              }}
              isCart={true}
            />
          </div>

          <p className="fmc-cart-line__total">${getProductPrice(item)}</p>
        </li>
      ))}
    </ul>
  );
};
