import { Provider } from "react-redux";
import { Container } from "react-bootstrap";
import store from "@/app/providers/redux/store";
import { PaymentResult } from "@/pages/Checkout/PaymentResult";
import { StaticRouter } from "./StaticRouter";

// client:only en el .astro: el pedido sale de la URL o de sessionStorage, que
// no existen durante el build.
export const PaymentResultIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Container>
        <PaymentResult />
      </Container>
    </Provider>
  </StaticRouter>
);
