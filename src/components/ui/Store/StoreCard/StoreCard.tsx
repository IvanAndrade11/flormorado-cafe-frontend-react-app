import "./StoreCard.scss";

import React from "react";
import { Link } from "react-router-dom";

import { ICoffeeProduct } from "@/types/configCat";
import {
  URLS,
  formatSize,
  getFilterLabel,
  getProductOrigin,
  getShippingLabel,
  pricePerGram,
} from "@/utils/constants";

// La tarjeta no se envuelve a sí misma: quien la pinta decide si va en una
// columna de la rejilla o en un elemento de la pista del carrusel.
export const StoreCard: React.FC<ICoffeeProduct> = (props) => {
  const { id, name, imageUrl, stock, roastOptions, variety, price } = props;

  const origin = getProductOrigin(props);
  const perGram = pricePerGram(props);
  const sizeLabel = formatSize(props.size);

  return (
    <article className="fmc-product-card">
      <div className="fmc-product-card__media">
        <img src={imageUrl} alt={name} loading="lazy" />

        {origin && (
          <span className="fmc-product-card__tag">{origin.department}</span>
        )}

        {!stock && <span className="fmc-product-card__sold">Agotado</span>}
      </div>

      <div className="fmc-product-card__body">
        <p className="fmc-product-card__origin">
          {origin?.town ?? getFilterLabel("origin", props.origin)} · {variety}
        </p>

        {/* El enlace se estira sobre toda la tarjeta con un `::after`, así que
              el título es a la vez el nombre y el destino: hay teclado, foco y
              se puede abrir en otra pestaña, que con un `onClick` no había. */}
        <h3 className="fmc-product-card__title">
          <Link to={`${URLS.store}/${id}`} className="fmc-product-card__link">
            {name}
          </Link>
        </h3>

        {origin && (
          <p className="fmc-product-card__profile">{origin.headline}</p>
        )}

        <ul className="fmc-product-card__chips">
          <li>Tostión {roastOptions.toLowerCase()}</li>
          <li>{sizeLabel}</li>
        </ul>

        <div className="fmc-product-card__footer">
          <p className="fmc-product-card__price">
            ${price} <span>COP</span>
          </p>
          <p className="fmc-product-card__meta">
            {perGram !== undefined && (
              <span>${perGram.toLocaleString("es-CO")} por gramo</span>
            )}
            <span className="fmc-product-card__shipping">
              {getShippingLabel(props)}
            </span>
          </p>
        </div>
      </div>
    </article>
  );
};
