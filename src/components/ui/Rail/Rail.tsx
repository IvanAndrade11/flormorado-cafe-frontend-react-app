import "./Rail.scss";

import React, { useEffect, useState } from "react";

import { useMediaQuery } from "@/hooks/useMediaQuery";

// Un poco menos de lo que se ve, para que la tarjeta del borde no desaparezca
// de golpe y se entienda que la fila siguió moviéndose.
const STEP_RATIO = 0.8;

/**
 * Fila que se desplaza a lo ancho, con parada en cada tarjeta.
 *
 * Reemplaza al `Carousel` de Bootstrap, que agrupaba las tarjetas en
 * diapositivas de tres y las pasaba solo: con el agrupado nada insinuaba que
 * hubiera más café, y el autoavance cada 2,5 s no daba tiempo ni a leer una
 * tarjeta. Aquí el navegador hace el trabajo —`overflow-x` con `scroll-snap`—
 * así que el dedo en el celular y las flechas en el escritorio recorren lo
 * mismo, y la tarjeta del borde asoma para decir que la fila sigue.
 */
export const Rail: React.FC<{
  children: React.ReactNode;
  label: string;
}> = ({ children, label }) => {
  const [track, setTrack] = useState<HTMLUListElement | null>(null);
  // Arranca sin flechas: aparecen al medir, y si todo cabe no aparecen nunca.
  const [edges, setEdges] = useState({ start: true, end: true });

  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const measure = (element: HTMLUListElement) => {
    const max = element.scrollWidth - element.clientWidth;
    setEdges({
      start: element.scrollLeft <= 2,
      end: element.scrollLeft >= max - 2,
    });
  };

  useEffect(() => {
    if (!track || typeof ResizeObserver === "undefined") return;

    // Mide al observar y en cada cambio de tamaño, que es cuando puede dejar
    // de haber desbordamiento. El estado se escribe desde el callback, nunca
    // en el cuerpo del efecto.
    const observer = new ResizeObserver(() => measure(track));
    observer.observe(track);
    return () => observer.disconnect();
  }, [track]);

  const step = (direction: 1 | -1) => {
    if (!track) return;

    track.scrollBy({
      left: direction * track.clientWidth * STEP_RATIO,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const hasOverflow = !(edges.start && edges.end);

  return (
    <div className="fmc-rail">
      {hasOverflow && (
        <button
          type="button"
          className="fmc-rail__arrow fmc-rail__arrow--prev"
          onClick={() => step(-1)}
          disabled={edges.start}
          aria-label={`Anterior: ${label}`}
        />
      )}

      <ul
        ref={setTrack}
        className="fmc-rail__track"
        onScroll={(event) => measure(event.currentTarget)}
      >
        {children}
      </ul>

      {hasOverflow && (
        <button
          type="button"
          className="fmc-rail__arrow fmc-rail__arrow--next"
          onClick={() => step(1)}
          disabled={edges.end}
          aria-label={`Siguiente: ${label}`}
        />
      )}
    </div>
  );
};
