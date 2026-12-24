import "./StoreCard.scss";

import React from "react";
import { Link } from "react-router-dom";

import { IStoreProduct } from "@/types/configCat";
import { GrowerPortrait } from "@/components/ui/GrowerPortrait/GrowerPortrait";
import {
  URLS,
  getCheapestSize,
  getFilterLabel,
  getProductGrower,
  getProductOrigin,
  isInStock,
  pricePerGram,
} from "@/utils/constants";

// La tarjeta no se envuelve a sí misma: quien la pinta decide si va en una
// columna de la rejilla o en un elemento de la pista del carrusel.
export const StoreCard: React.FC<IStoreProduct> = (props) => {
  const { id, name, imageUrl, roastOptions, variety, sizes } = props;

  const origin = getProductOrigin(props);
  const grower = getProductGrower(props);
  const cheapest = getCheapestSize(props);
  const hasManySizes = sizes.length > 1;
  // Con varios tamaños el precio por gramo del más pequeño es el más alto de
  // todos: al lado de «desde» diría lo contrario de lo que dice el precio.
  const perGram = hasManySizes ? undefined : pricePerGram(cheapest);

  // «LA SOMONDOCANA - SAN ISIDRO» son el café y su lote: en una sola línea se
  // partían por cualquier sitio y los cafés hermanos se confundían.
  const [coffeeName, ...lot] = name.split(" - ");
  const lotName = lot.join(" - ");

  return (
    <article className="fmc-product-card">
      <div className="fmc-product-card__media">
        <img src={imageUrl} alt={name} loading="lazy" />

        {!isInStock(props) && (
          <span className="fmc-product-card__sold">Agotado</span>
        )}
      </div>

      <div className="fmc-product-card__body">
        {/* El enlace se estira sobre toda la tarjeta con un `::after`, así que
              el título es a la vez el nombre y el destino: hay teclado, foco y
              se puede abrir en otra pestaña, que con un `onClick` no había. */}
        <h3 className="fmc-product-card__title">
          <Link to={`${URLS.store}/${id}`} className="fmc-product-card__link">
            {coffeeName}
            {lotName && (
              <>
                {" "}
                <span className="fmc-product-card__lot">{lotName}</span>
              </>
            )}
          </Link>
        </h3>

        {origin && (
          <p className="fmc-product-card__profile">{origin.headline}</p>
        )}

        <dl className="fmc-product-card__specs">
          <div>
            <dt>Variedad</dt>
            <dd>{variety}</dd>
          </div>
          <div>
            <dt>Tostión</dt>
            <dd>{roastOptions}</dd>
          </div>
          <div className="fmc-product-card__origin">
            <dt>Origen</dt>
            <dd>
              {[
                origin?.town ?? getFilterLabel("origin", props.origin),
                origin?.department,
              ]
                .filter(Boolean)
                .join(", ")}
            </dd>
          </div>
        </dl>

        <div className="fmc-product-card__footer">
          <div>
            <p className="fmc-product-card__price">
              {hasManySizes && (
                <span className="fmc-product-card__from">Desde </span>
              )}
              ${cheapest.price} <span>COP</span>
            </p>
            {perGram !== undefined && (
              <p className="fmc-product-card__per-gram">
                ${perGram.toLocaleString("es-CO")} por gramo
              </p>
            )}
          </div>

          {/* Solo con foto: unas iniciales sueltas aquí no dirían nada. */}
          {grower?.img && (
            <GrowerPortrait
              grower={grower}
              alt={`${grower.name} cultiva este café`}
            />
          )}
        </div>
      </div>
    </article>
  );
};
