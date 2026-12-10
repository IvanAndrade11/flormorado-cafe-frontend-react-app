import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { Footer } from "@/components/layout";
import { ToastFmc } from "@/components/common";
import { WhatsAppButton, ShoppingCart } from "@/components/ui";
import { StaticRouter } from "./StaticRouter";

// FMC-0046: client:only en el .astro que la usa, misma razón que NavbarIsland.
export const ChromeFooterIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Footer />
      <ToastFmc />
      <WhatsAppButton />
      <ShoppingCart />
    </Provider>
  </StaticRouter>
);
