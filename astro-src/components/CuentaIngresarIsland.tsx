import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { AccountAuth } from "@/pages/Account";
import { StaticRouter } from "./StaticRouter";

// client:only en el .astro: sesión de cliente, sin valor de SEO — se monta
// igual que Checkout, con Provider (lee/escribe la sesión en Redux) y
// StaticRouter (useNavigate hacia /cuenta/pedidos).
export const CuentaIngresarIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <AccountAuth />
    </Provider>
  </StaticRouter>
);
