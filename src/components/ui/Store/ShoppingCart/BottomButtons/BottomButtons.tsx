import "./BottomButtons.scss";

import { Button } from "react-bootstrap";
import { URLS } from "@/utils/constants";
import { setShowCart } from "@/utils/constants/redux/sets";
import { NavigateFunction } from "react-router-dom";

export const BottomButtons = ({ navigate }: { navigate: NavigateFunction }) => {
  return (
    <div className="fmc-store-cart-buttons">
      <Button
        onClick={() => {
          navigate(URLS.store);
          setShowCart(false);
        }}
        variant="secondary"
      >
        Seguir comprando
      </Button>
      <Button
        onClick={() => {
          setShowCart(false);
          navigate(URLS.checkout);
        }}
        className="fmc-button"
      >
        Finalizar compra
      </Button>
    </div>
  );
};
