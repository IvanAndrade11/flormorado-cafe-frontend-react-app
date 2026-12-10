import { Provider } from "react-redux";
import { Routes, Route } from "react-router-dom";
import store from "@/app/providers/redux/store";
import { BlogPost } from "@/pages/Blog/BlogPost";
import { StaticRouter } from "./StaticRouter";

// BlogPost no tiene nada interactivo propio (solo useParams + useAppSelector
// para resolver el post): se queda estática, sin client:* en el .astro. El
// Routes/Route es lo que le da el :slug que de otro modo solo pondría un
// <Route> real — pathname ya trae la ruta completa (/blog/<slug>).
export const BlogPostIsland = ({ pathname }: { pathname: string }) => (
  <StaticRouter pathname={pathname}>
    <Provider store={store}>
      <Routes>
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
    </Provider>
  </StaticRouter>
);
