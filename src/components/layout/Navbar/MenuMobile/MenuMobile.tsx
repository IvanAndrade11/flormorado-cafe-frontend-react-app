import "./MenuMobile.scss";

import React from "react";
import { DATA_CONTROLLER, MOBILE_MENU_LINKS, URLS } from "@/utils/constants";

/** `page` es la página exacta; `true`, una pantalla dentro de esa sección. */
const currentFor = (pathname: string, url: string) => {
  const path = pathname.replace(/\/$/, "");
  if (path === url) return "page" as const;
  return path.startsWith(`${url}/`) ? true : undefined;
};

/**
 * Contenido del menú por debajo de `lg`: la tienda primero, las páginas en una
 * lista plana y la cuenta y WhatsApp al pie.
 */
export const MenuMobile: React.FC<{
  pathname: string;
  accountUrl: string;
  handleClose: () => void;
}> = ({ pathname, accountUrl, handleClose }) => (
  <nav className="fmc-mobile-menu" aria-label="Menú principal">
    <a
      href={URLS.store}
      className="fmc-mobile-menu__shop"
      aria-current={currentFor(pathname, URLS.store)}
      onClick={handleClose}
    >
      <span
        className="fmc-mobile-menu__icon fmc-mobile-menu__icon--store"
        aria-hidden="true"
      />
      Ir a la tienda
      <span className="fmc-mobile-menu__shop-arrow" aria-hidden="true" />
    </a>

    <ul className="fmc-mobile-menu__links">
      {MOBILE_MENU_LINKS.map(({ id, title, url }) => (
        <li key={id}>
          <a
            href={url}
            className="fmc-mobile-menu__link"
            aria-current={currentFor(pathname, url)}
            // Una ancla de la misma página no recarga: hay que cerrar a mano.
            onClick={handleClose}
          >
            {title}
          </a>
        </li>
      ))}
    </ul>

    <ul className="fmc-mobile-menu__foot">
      <li>
        <a
          href={accountUrl}
          className="fmc-mobile-menu__foot-link"
          aria-current={currentFor(pathname, "/cuenta")}
          onClick={handleClose}
        >
          <span
            className="fmc-mobile-menu__icon fmc-mobile-menu__icon--account"
            aria-hidden="true"
          />
          Mi cuenta
        </a>
      </li>
      <li>
        <a
          href={DATA_CONTROLLER.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="fmc-mobile-menu__foot-link"
          onClick={handleClose}
        >
          <span
            className="fmc-mobile-menu__icon fmc-mobile-menu__icon--whatsapp"
            aria-hidden="true"
          />
          Escríbenos por WhatsApp
        </a>
      </li>
    </ul>
  </nav>
);
