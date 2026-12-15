import "./NavBar.scss";

import React, { useEffect, useMemo, useState } from "react";
import NavbarBs from "react-bootstrap/Navbar";
import { Container, Offcanvas } from "react-bootstrap";
import { useLocation } from "react-router-dom";
import { CarouselMessage, Isotype, Wordmark } from "@/components/ui";
import {
  getBlogSubItems,
  NAVBAR_MENU_ITEMS,
  OVERLAY_NAVBAR_URLS,
  URLS,
} from "@/utils/constants";
import { IBlog, IBlogFlormorado } from "@/types/configCat";
import { setLoader } from "@/utils/constants/redux/sets";
import { useHideOnScroll } from "@/hooks/useHideOnScroll";
import { NavContent } from "./NavContent/NavContent";
import { useAppSelector } from "@/app/providers/redux";

export const Navbar: React.FC = () => {
  const { pathname } = useLocation();

  const overlay = OVERLAY_NAVBAR_URLS.includes(pathname);

  const [show, setShow] = useState(false);

  const { hidden, scrolled } = useHideOnScroll(pathname);

  const handleClose = () => setShow(false);
  const toggleShow = () => setShow((s) => !s);

  const { blog } = useAppSelector((state) => state.main.flags);
  const accountSession = useAppSelector((state) => state.main.session.account);

  useEffect(() => {
    setLoader(true);
  }, []);

  // Antes esto escribía `NAVBAR_MENU_ITEMS[4].subItems` directamente sobre la
  // constante del módulo: agregar o reordenar una entrada del menú metía las
  // del blog en el desplegable equivocado, sin que nada avisara.
  const menuItems = useMemo(() => {
    let items = NAVBAR_MENU_ITEMS;

    if (blog) {
      const { blogFlormorado }: IBlogFlormorado = JSON.parse(blog) as {
        blogFlormorado: IBlog;
      };
      const subItems = getBlogSubItems(blogFlormorado);
      items = items.map((item) =>
        item.id === "blog" ? { ...item, subItems } : item,
      );
    }

    // Con sesión ya iniciada, el ícono va directo al historial de pedidos:
    // mandarlo siempre a `/cuenta/ingresar` hacía que esa pantalla se viera
    // un instante antes de la redirección automática a `/cuenta/pedidos`,
    // que al ser una página Astro aparte implica una segunda carga completa.
    if (accountSession) {
      items = items.map((item) =>
        item.id === "account" ? { ...item, url: URLS.accountOrders } : item,
      );
    }

    return items;
  }, [blog, accountSession]);

  useEffect(() => {
    if (blog) setLoader(false);
  }, [blog]);

  return (
    <div
      className={`flormorado-navbar${overlay ? " flormorado-navbar--overlay" : ""}`}
      // Con el menú abierto la barra no puede irse: el panel quedaría colgando
      // de algo que ya no está.
      data-hidden={hidden && !show ? "true" : "false"}
      data-scrolled={scrolled ? "true" : "false"}
    >
      <CarouselMessage />
      {pathname !== URLS.checkout && (
        <div className="container">
          <NavbarBs expand="lg">
            <Container fluid>
              <NavbarBs.Brand href="/" style={{ marginRight: "0" }}>
                {/* Sobre el video el símbolo se lee mejor que la palabra, que
                    además repetiría el logotipo del propio hero. */}
                {overlay ? (
                  <Isotype className="flormorado-navbar__brand flormorado-navbar__isotype" />
                ) : (
                  <Wordmark className="flormorado-navbar__brand" />
                )}
              </NavbarBs.Brand>
              <NavbarBs.Toggle
                aria-controls={`fmc-principal-navbar`}
                onClick={toggleShow}
              />
              <NavbarBs.Offcanvas
                id={`fmc-principal-navbar`}
                aria-labelledby={`fmc-principal-navbar-label`}
                placement="end"
                show={show}
                className="fmc-offcanvas"
                onHide={handleClose}
              >
                <Offcanvas.Header closeButton>
                  <Offcanvas.Title id={`fmc-principal-navbar-label`}>
                    <Wordmark className="fmc-offcanvas-title" />
                  </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                  <NavContent items={menuItems} handleClose={handleClose} />
                </Offcanvas.Body>
              </NavbarBs.Offcanvas>
            </Container>
          </NavbarBs>
        </div>
      )}
    </div>
  );
};
