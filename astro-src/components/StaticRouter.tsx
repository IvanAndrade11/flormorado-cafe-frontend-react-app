import { Router, type Navigator, type To } from "react-router-dom";
import type { ReactNode } from "react";

const toHref = (to: To): string =>
  typeof to === "string"
    ? to
    : `${to.pathname ?? ""}${to.search ?? ""}${to.hash ?? ""}`;

// FMC-0046 (Fase 8): cada .astro es una página real, no una ruta de un SPA —
// con MemoryRouter, <Link>/navigate() interceptaban el clic (preventDefault
// incondicional dentro de useLinkClickHandler) y navegaban dentro de un
// historial en memoria aislado por isla, sin tocar la URL real: el sitio se
// quedaba sin navegación en cuanto se hidrataba cualquier componente. Este
// navigator hace que push/replace disparen una navegación real del
// navegador, así <Link>/useNavigate/NavLink siguen funcionando exactamente
// igual sin tocar ningún componente de src/.
const browserNavigator: Navigator = {
  createHref: toHref,
  push: (to) => {
    window.location.href = toHref(to);
  },
  replace: (to) => {
    window.location.replace(toHref(to));
  },
  go: (delta) => window.history.go(delta),
};

// En producción cada página es una carpeta y la ruta llega con barra final
// (`/checkout/`), pero `astro dev` la da sin ella y `URLS` también. Se quita aquí
// una vez para todas las islas: comparar con `URLS.checkout` funcionaba en local
// y fallaba publicado.
const withoutTrailingSlash = (pathname: string): string =>
  pathname.replace(/(.)\/+$/, "$1");

export const StaticRouter = ({
  pathname,
  children,
}: {
  pathname: string;
  children: ReactNode;
}) => (
  <Router
    location={withoutTrailingSlash(pathname)}
    navigator={browserNavigator}
  >
    {children}
  </Router>
);
