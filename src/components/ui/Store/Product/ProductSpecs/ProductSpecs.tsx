import "./ProductSpecs.scss";

import React from "react";

import { DetailTiles } from "../DetailTiles/DetailTiles";
import { IStoreProduct } from "@/types/configCat";
import { getProductJourney } from "@/utils/constants";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";

/**
 * Lo que le pasó a este café, en orden: variedad, beneficio, fermentación,
 * secado, tostión y presentación.
 *
 * Antes era una lista de términos con su valor, y la mitad no se entendía sin
 * saber de café: «Marquesina - Sol» o «14 horas» no le dicen nada a quien va a
 * comprar. Cada paso lleva qué significa (`getProductJourney`), y van numerados
 * porque son un recorrido y no seis datos sueltos.
 *
 * La explicación sale al pasar por el paso o tocarlo (`DetailTiles`), de a
 * una: las seis a la vez hacían la tarjeta más alta que la compra.
 */
export const ProductSpecs: React.FC<{ product: IStoreProduct }> = ({
  product,
}) => {
  const { ref, revealClassName, suppressHydrationWarning } =
    useRevealOnScroll<HTMLElement>();

  const journey = getProductJourney(product);
  const description = product.productDescription?.trim();
  const shortDescription = product.shortDescription?.trim();

  return (
    <section
      id="ficha-tecnica"
      ref={ref}
      className={`fmc-product-specs ${revealClassName}`}
      suppressHydrationWarning={suppressHydrationWarning}
    >
      <h2>El recorrido del grano</h2>
      <p className="fmc-product-specs__lead">
        De la planta a tu taza. Cada paso te cuenta qué significa.
      </p>

      <DetailTiles items={journey} numbered />

      {/* Lo que escribe el catálogo va después de los pasos, que son lo que
          anuncia el título. */}
      {(shortDescription || description || product.tags.length > 0) && (
        <div className="fmc-product-specs__footer">
          {(shortDescription || description) && (
            <div className="fmc-product-specs__notes">
              {shortDescription && <p>{shortDescription}</p>}
              {description && <p>{description}</p>}
            </div>
          )}

          {product.tags.length > 0 && (
            <ul className="fmc-product-specs__tags" aria-label="Etiquetas">
              {product.tags.map((tag) => (
                <li key={tag}>#{tag}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
};
