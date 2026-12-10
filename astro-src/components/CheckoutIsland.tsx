import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { Checkout } from "@/pages/Checkout";
import { StaticRouter } from "./StaticRouter";

// client:only en el .astro: carrito y datos del cliente, sin valor de SEO —
// se monta igual que la app de siempre, sin SSG.
export const CheckoutIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Checkout />
    </Provider>
  </StaticRouter>
);
