import { Provider } from "react-redux";
import { Routes, Route } from "react-router-dom";
import store from "@/app/providers/redux/store";
import { ProductDetail } from "@/pages/Store/ProductDetail";
import { StaticRouter } from "./StaticRouter";

// client:load: ProductConfigurator (molienda, cantidad, agregar al carrito)
// es interactivo de verdad. El Routes/Route resuelve :productId, igual que
// BlogPostIsland resuelve :slug.
export const ProductDetailIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Routes>
        <Route path="/tienda/:productId" element={<ProductDetail />} />
      </Routes>
    </Provider>
  </StaticRouter>
);
