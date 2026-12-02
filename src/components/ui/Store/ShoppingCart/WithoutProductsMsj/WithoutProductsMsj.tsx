import { Button } from "react-bootstrap";
import { NavigateFunction } from "react-router-dom";

import { URLS, icons } from "@/utils/constants";
import { setShowCart } from "@/utils/constants/redux/sets";

export const WithoutProductsMsj = ({
  navigate,
}: {
  navigate: NavigateFunction;
}) => {
  return (
    <div className="fmc-cart-empty">
      {/* Una frase y el camino a seguir. Antes eran dos titulares —«¡Oh no!» y
          «Carrito sin productos»—, los dos `h1`, para decir que no hay nada. */}
      <p>Todavía no has agregado ningún café.</p>

      <Button
        onClick={() => {
          navigate(URLS.store);
          setShowCart(false);
        }}
        className="fmc-button"
      >
        Ir a la tienda
        <span>
          <img
            src={icons.Basket2}
            alt=""
            width="20"
            className="d-inline-block align-top ms-1"
          />
        </span>
      </Button>
    </div>
  );
};
