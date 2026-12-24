import { URLS } from "@/utils/constants";

// Lista cerrada: con cualquier otra ruta, un enlace ajeno podría usar el ingreso para llevar a donde quiera.
const ALLOWED = [
  URLS.accountOrders,
  URLS.accountSubscriptions,
  URLS.accountNewSubscription,
];

/** El ingreso, con la página a la que hay que volver después. */
export const loginUrl = (next: string): string =>
  `${URLS.accountAuth}?${new URLSearchParams({ siguiente: next })}`;

/** A dónde ir después de ingresar: `siguiente` si es de la cuenta, o «Mis pedidos». */
export const readNextUrl = (search: string): string => {
  const next = new URLSearchParams(search).get("siguiente");
  if (!next) return URLS.accountOrders;

  try {
    const {
      origin,
      pathname,
      search: query,
    } = new URL(next, window.location.origin);
    return origin === window.location.origin && ALLOWED.includes(pathname)
      ? `${pathname}${query}`
      : URLS.accountOrders;
  } catch {
    return URLS.accountOrders;
  }
};

export const isSubscribing = (nextUrl: string): boolean =>
  nextUrl.startsWith(URLS.accountNewSubscription);
