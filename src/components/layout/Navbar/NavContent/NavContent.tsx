import "./NavContent.scss";

import React from "react";
import { Nav } from "react-bootstrap";
import { icons, scrollToSection } from "@/utils/constants";
import { PopDropdown } from "../PopDropdown/PopDropdown";
import { useNavigate, useLocation } from "react-router-dom";
import { URLS } from "@/utils/constants";
import { Button } from "react-bootstrap";
import { NavbarMenuItem } from "@/types/components";

/** La barra en línea de escritorio; por debajo de `lg` va `MenuMobile`. */
export const NavContent: React.FC<{
  items: NavbarMenuItem[];
  handleClose: () => void;
}> = ({ items, handleClose }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const redirect = (url: string) => {
    handleClose();
    if (url.startsWith("/")) {
      navigate(url);
    } else {
      scrollToSection(url);
    }
  };

  return (
    <>
      <Nav className="justify-content-end flex-grow-1 pe-3">
        {items.map((item) =>
          item.dropdown ? (
            <PopDropdown key={item.id} item={item} redirect={redirect} />
          ) : item.id === "account" ? (
            // Con el texto, "Mi cuenta" es el único ítem que se parte en dos
            // líneas entre ~990 y 1200px: eso estira el link y descuadra el
            // botón de "Ir a la tienda" al lado. Un ícono no tiene ese
            // problema, y es como otros sitios marcan la cuenta del cliente.
            <Nav.Link
              key={item.id}
              onClick={() => redirect(item.url)}
              className="fmc-navbar-link fmc-navbar-link--icon nav-link mx-2"
              aria-label={item.title}
              title={item.title}
            >
              <span
                className="fmc-navbar-link__account-icon"
                aria-hidden="true"
              />
            </Nav.Link>
          ) : (
            <Nav.Link
              key={item.id}
              onClick={() => redirect(item.url)}
              className="fmc-navbar-link nav-link mx-2"
            >
              {item.title}
            </Nav.Link>
          ),
        )}
      </Nav>

      {!pathname.includes(URLS.store) && (
        <Button
          onClick={() => redirect(URLS.categories)}
          className="fmc-navbar-button"
        >
          <>
            Ir a la tienda
            <span>
              <img
                src={icons.Basket2}
                alt="Tienda - Flormorado Café"
                width="20"
                className="d-inline-block align-top ms-1"
              />
            </span>
          </>
        </Button>
      )}
    </>
  );
};
