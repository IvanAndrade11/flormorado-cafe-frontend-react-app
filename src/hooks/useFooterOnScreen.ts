import { useEffect, useState } from "react";

/**
 * Dice si la parte del pie que los botones flotantes no pueden tapar está a la
 * vista, para apartarlos mientras tanto.
 *
 * Lo que se observa es la **columna legal** (`#footer-legal`) y no el pie
 * entero. Observando el pie entero bastaba con que asomara su borde: en el
 * celular mide unos 590 px de una pantalla de 810, así que los botones
 * desaparecían durante el último tercio de cualquier página, con contenido
 * todavía por leer, que es como se vio el fallo. La columna legal es el último
 * bloque del pie y lleva el enlace a la SIC, que la Ley 1480 obliga a mantener
 * visible: es exactamente lo que no puede quedar debajo de un botón.
 *
 * En escritorio las dos reglas coinciden casi siempre, porque esa columna entra
 * en pantalla con el resto del pie.
 *
 * Si el navegador no tiene `IntersectionObserver` (o no hay pie, como en las
 * pruebas) devuelve `false` y los botones se quedan visibles: el pie conserva
 * un margen inferior suficiente para que, en ese caso, no tapen nada.
 */
export const useFooterOnScreen = (): boolean => {
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const target =
      document.getElementById("footer-legal") ??
      document.getElementById("footer");
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    observer.observe(target);

    return () => observer.disconnect();
  }, []);

  return onScreen;
};
