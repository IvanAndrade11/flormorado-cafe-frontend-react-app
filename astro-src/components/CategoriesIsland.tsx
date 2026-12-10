import { Provider } from "react-redux";
import store from "@/app/providers/redux/store";
import { Categories } from "@/pages/Store/Categories";
import { StaticRouter } from "./StaticRouter";

// client:load: CategoryCard navega con useNavigate() + un despacho a Redux,
// no con un <a href> — sin hidratar, el botón no hace nada.
export const CategoriesIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Categories />
    </Provider>
  </StaticRouter>
);
