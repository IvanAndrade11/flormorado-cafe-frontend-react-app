import "./ProductOrigin.scss";

import React from "react";
import { Link } from "react-router-dom";

import { IOrigin } from "@/types/components";
import { URLS } from "@/utils/constants";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";

/**
 * El perfil de taza del origen, con su altura y su piso térmico.
 *
 * Lo que describe es el **origen** y no el lote, igual que en la tarjeta de la
 * tienda, así que el texto lo dice: leído como nota de cata del producto
 * prometería una precisión que el catálogo no tiene.
 */
export const ProductOrigin: React.FC<{ origin: IOrigin }> = ({ origin }) => {
  const { ref, revealClassName, suppressHydrationWarning } =
    useRevealOnScroll<HTMLElement>();

  return (
    <section
      id="origen"
      ref={ref}
      className={`fmc-product-origin ${revealClassName}`}
      suppressHydrationWarning={suppressHydrationWarning}
    >
      <p className="fmc-product-origin__eyebrow">
        {origin.town} · {origin.department}
      </p>

      <h2>El perfil de su origen</h2>

      <p className="fmc-product-origin__lead">{origin.headline}</p>

      <p className="fmc-product-origin__profile">{origin.cupProfile}</p>

      <ul className="fmc-product-origin__facts">
        <li>
          <span>Altura</span>
          {origin.altitude}
        </li>
        <li>
          <span>Piso térmico</span>
          {origin.thermalFloor}
        </li>
      </ul>

      <p className="fmc-product-origin__note">
        Así se comporta en taza el café de {origin.town}; cada cosecha trae sus
        matices.
      </p>

      <Link to={URLS.origins} className="fmc-product-origin__link">
        Conoce nuestros tres orígenes
      </Link>
    </section>
  );
};
