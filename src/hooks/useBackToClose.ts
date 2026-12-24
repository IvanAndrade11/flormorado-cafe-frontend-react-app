import { useEffect, useRef } from "react";

/**
 * Hace que «Atrás» cierre un modal en vez de sacar al cliente de la página: en
 * el celular es el gesto natural para deshacer lo último que se abrió.
 *
 * Al abrir agrega una entrada al historial y al cerrar por otro medio la quita.
 * Si desde el modal se navega a otra página hay que hacerlo con `replace`, para
 * que esa entrada no quede de por medio al volver.
 */
export const useBackToClose = (open: boolean, onClose: () => void) => {
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    let popped = false;
    const dismiss = () => {
      popped = true;
      close.current();
    };
    // Al volver desde otra página el navegador puede restaurar esta tal como
    // quedó, con el modal abierto y su entrada ya gastada.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) dismiss();
    };

    window.history.pushState(window.history.state, "");
    window.addEventListener("popstate", dismiss);
    window.addEventListener("pageshow", onPageShow);

    return () => {
      window.removeEventListener("popstate", dismiss);
      window.removeEventListener("pageshow", onPageShow);
      if (!popped) window.history.back();
    };
  }, [open]);
};
