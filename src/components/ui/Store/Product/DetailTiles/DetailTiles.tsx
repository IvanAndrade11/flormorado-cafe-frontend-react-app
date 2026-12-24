import "./DetailTiles.scss";

import React, { useState } from "react";

import { useMediaQuery } from "@/hooks/useMediaQuery";

export interface IDetailTile {
  id: string;
  term: string;
  value: string;
  /** Sin ella la casilla se muestra igual, pero no se abre. */
  hint?: string;
}

/**
 * Casillas de dato y valor que explican qué significa cada uno, de a una.
 *
 * En escritorio la explicación flota sobre lo de abajo y basta con pasar el
 * cursor: si empujara el contenido, la página saltaría con cada movimiento. En
 * pantallas angostas se toca la casilla y se abre debajo.
 */
export const DetailTiles: React.FC<{
  items: IDetailTile[];
  /** Para los datos que son una secuencia. */
  numbered?: boolean;
}> = ({ items, numbered = false }) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const opensOnHover = useMediaQuery("(min-width: 992px) and (hover: hover)");

  const List = numbered ? "ol" : "ul";

  const handleClick = (id: string, byPointer: boolean) => {
    // Con el cursor encima ya está abierta: el clic no debe cerrarla. El
    // teclado sí alterna, que no tiene otra forma de abrirla.
    const staysOpen = opensOnHover && byPointer;
    setOpenId(openId === id && !staysOpen ? null : id);
  };

  return (
    <List
      className={`fmc-detail-tiles${numbered ? " is-numbered" : ""}`}
      style={{ "--tiles": items.length } as React.CSSProperties}
      onKeyDown={(event) => event.key === "Escape" && setOpenId(null)}
    >
      {items.map(({ id, term, value, hint }, index) => {
        const isOpen = openId === id;
        const hintId = `detalle-${id}`;

        const summary = (
          <>
            {numbered && (
              <span className="fmc-detail-tiles__number" aria-hidden="true">
                {index + 1}
              </span>
            )}
            <span className="fmc-detail-tiles__text">
              <span className="fmc-detail-tiles__term">{term}</span>{" "}
              <span className="fmc-detail-tiles__value">{value}</span>
            </span>
          </>
        );

        if (!hint)
          return (
            <li key={id}>
              <div className="fmc-detail-tiles__tile">{summary}</div>
            </li>
          );

        return (
          <li
            key={id}
            onMouseEnter={() => opensOnHover && setOpenId(id)}
            onMouseLeave={() => opensOnHover && setOpenId(null)}
          >
            <button
              type="button"
              className="fmc-detail-tiles__tile"
              aria-expanded={isOpen}
              aria-controls={hintId}
              // `detail` es 0 cuando el clic viene del teclado.
              onClick={(event) => handleClick(id, event.detail > 0)}
            >
              {summary}
            </button>
            {/* Cerrada sigue en el HTML, para los buscadores. */}
            <p id={hintId} className="fmc-detail-tiles__hint" hidden={!isOpen}>
              {hint}
            </p>
          </li>
        );
      })}
    </List>
  );
};
