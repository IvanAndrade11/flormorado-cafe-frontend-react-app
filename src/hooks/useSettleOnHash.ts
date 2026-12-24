import { useEffect } from "react";

// Tiempo de sobra para que se monten las islas de la cabecera y el pie.
const SETTLE_MS = 3000;

/**
 * Deja la página en la ancla de la URL mientras termina de cargar.
 *
 * La cabecera es otra isla y se monta después de que el navegador ya saltó:
 * empuja todo hacia abajo y la sección pedida quedaba a media pantalla. Se
 * corrige con cada cambio de alto hasta que pasa el plazo o el visitante mueve
 * la página, lo que ocurra primero.
 *
 * `/nuestro-proposito` hace lo mismo dentro de `useActiveScene`.
 */
export const useSettleOnHash = () => {
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    const page = document.querySelector(".fm-container");
    if (!target || !page || typeof ResizeObserver === "undefined") return;

    let timer: number | undefined;
    // `instant`: Bootstrap anima todo salto, y una animación a mitad de carga
    // se corta y deja la página a medio camino.
    const observer = new ResizeObserver(() => {
      target.scrollIntoView({ behavior: "instant" });
      timer ??= window.setTimeout(release, SETTLE_MS);
    });
    const release = () => observer.disconnect();
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

    observer.observe(page);
    events.forEach((name) =>
      window.addEventListener(name, release, { once: true, passive: true }),
    );

    return () => {
      release();
      events.forEach((name) => window.removeEventListener(name, release));
      window.clearTimeout(timer);
    };
  }, []);
};
