import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { Blog } from "@/pages/Blog";
import { StaticRouter } from "./StaticRouter";

// client:load en el .astro: las tarjetas navegan con onClick, no solo con el
// <Link> "Leer más" — sin hidratar, el clic en la tarjeta no haría nada.
export const BlogIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Blog />
    </Provider>
  </StaticRouter>
);
