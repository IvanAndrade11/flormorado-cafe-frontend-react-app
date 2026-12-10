import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { OrderHistory } from "@/pages/Account";
import { StaticRouter } from "./StaticRouter";

export const CuentaPedidosIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <OrderHistory />
    </Provider>
  </StaticRouter>
);
