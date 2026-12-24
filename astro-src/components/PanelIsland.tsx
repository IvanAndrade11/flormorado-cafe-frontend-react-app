import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { Panel } from "@/pages/Panel";

// Con el store: cambiar el café de una suscripción lee el catálogo de ahí (FMC-0049).
export const PanelIsland = () => (
  <Provider store={store}>
    <Panel />
  </Provider>
);
