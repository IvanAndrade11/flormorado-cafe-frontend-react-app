import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { Store } from "@/pages/Store";
import { StaticRouter } from "./StaticRouter";

// client:only, no client:load: NavbarStore abre el panel de filtros con un
// Offcanvas de react-bootstrap, que renderiza un portal a document.body
// aunque esté cerrado — "Portals are not currently supported by the server
// renderer" revienta el build igual que le pasaría a NavbarIsland si no fuera
// client:only. La ficha de cada producto (ProductDetailIsland) no tiene este
// problema y sí lleva su metadata y contenido reales en el HTML.
export const StoreIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Store />
    </Provider>
  </StaticRouter>
);
