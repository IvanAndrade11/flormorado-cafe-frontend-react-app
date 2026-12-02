import React from "react";

/**
 * El cacharro con el que se prepara cada molienda, dibujado a trazo.
 *
 * Va en SVG dentro del componente y no como archivo en `assets`: son cuatro
 * trazos de pocos bytes, y así heredan el color con `currentColor` —en el botón
 * elegido, que es morado, se vuelven beige sin una segunda versión del icono—.
 */
const SHAPES: Record<string, React.ReactNode> = {
  // Máquina de espresso: grupo arriba, dos chorros y la taza.
  fina: (
    <>
      <rect x="4" y="3" width="16" height="4.8" rx="1.5" />
      <path d="M9.6 7.8v1.5h4.8V7.8" />
      <path d="M10.9 10.4v2.2M13.1 10.4v2.2" />
      <path d="M7.4 13.6h9.2l-1 3.6a2.3 2.3 0 0 1-2.2 1.7h-2.8a2.3 2.3 0 0 1-2.2-1.7z" />
    </>
  ),
  // Cafetera de goteo: el cono con el filtro y la jarra debajo.
  media: (
    <>
      <path d="M6 3.8h12l-3.4 5.8H9.4z" />
      <path d="M12 10.4v1.4" />
      <path d="M8.6 13h6.8v3.9a3.4 3.4 0 0 1-6.8 0z" />
    </>
  ),
  // Prensa francesa: el vástago, el émbolo dentro y el asa.
  gruesa: (
    <>
      <path d="M12 2.6v2.6" />
      <path d="M9.6 5.2h4.8" />
      <rect x="7.6" y="7" width="8.8" height="13" rx="1.6" />
      <path d="M8.6 11.4h6.8" />
      <path d="M16.4 10.4a2.6 2.6 0 0 1 0 5.2" />
    </>
  ),
  // En grano: dos granos con su hendidura.
  grano: (
    <>
      <g transform="rotate(-30 8.4 8.6)">
        <ellipse cx="8.4" cy="8.6" rx="2.9" ry="4.1" />
        <path d="M8.4 4.5c-1.2 2-1.2 6.2 0 8.2" />
      </g>
      <g transform="rotate(-30 15.6 15.4)">
        <ellipse cx="15.6" cy="15.4" rx="2.9" ry="4.1" />
        <path d="M15.6 11.3c-1.2 2-1.2 6.2 0 8.2" />
      </g>
    </>
  ),
};

export const GrindingIcon: React.FC<{ id: string }> = ({ id }) => {
  const shape = SHAPES[id];
  if (!shape) return null;

  return (
    <svg
      className="fmc-grinding__icon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shape}
    </svg>
  );
};
