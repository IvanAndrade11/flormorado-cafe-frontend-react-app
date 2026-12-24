import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { NewSubscription } from "@/pages/Account";
import { StaticRouter } from "./StaticRouter";

export const CuentaNuevaSuscripcionIsland = ({
  pathname,
}: {
  pathname: string;
}) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <NewSubscription />
    </Provider>
  </StaticRouter>
);
