import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { Landing } from "@/pages/Landing";
import { StaticRouter } from "./StaticRouter";

// Hero (video según orientación/prefers-reduced-motion) y los carruseles de
// producto necesitan JS desde el primer pintado, y los carruseles de producto
// leen el catálogo de Redux — client:load en el .astro, con su propio
// Provider: el store es el mismo singleton que usan NavbarIsland/ChromeFooterIsland.
export const LandingIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Landing />
    </Provider>
  </StaticRouter>
);
