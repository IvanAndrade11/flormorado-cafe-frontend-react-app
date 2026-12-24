import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { Subscriptions } from "@/pages/Account";
import { StaticRouter } from "./StaticRouter";

export const CuentaSuscripcionesIsland = ({
  pathname,
}: {
  pathname: string;
}) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Subscriptions />
    </Provider>
  </StaticRouter>
);
