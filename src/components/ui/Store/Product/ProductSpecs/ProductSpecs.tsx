import "./ProductSpecs.scss";

import React from "react";

import { ICoffeeProduct } from "@/types/configCat";
import { getProductJourney } from "@/utils/constants";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";

/**
 * Lo que le pasó a este café, en orden: variedad, beneficio, fermentación,
 * secado, tostión y presentación.
 *
 * Antes era una lista de términos con su valor, y la mitad no se entendía sin
 * saber de café: «Marquesina - Sol» o «14 horas» no le dicen nada a quien va a
 * comprar. Cada paso lleva ahora qué significa (`getProductJourney`), y van
 * numerados porque son un recorrido y no seis datos sueltos.
 */
export const ProductSpecs: React.FC<{ product: ICoffeeProduct }> = ({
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
        De la planta a tu taza: lo que pasó con este café y qué significa cada
        paso.
      </p>

      <ol className="fmc-product-specs__steps">
        {journey.map((step, index) => (
          <li key={step.id}>
            <span className="fmc-product-specs__number" aria-hidden="true">
              {index + 1}
            </span>
            <p className="fmc-product-specs__term">{step.term}</p>
            <p className="fmc-product-specs__value">{step.value}</p>
            {step.hint && (
              <p className="fmc-product-specs__hint">{step.hint}</p>
            )}
          </li>
        ))}
      </ol>

      {/* Las dos descripciones del catálogo van aquí y no antes de las
          tarjetas: el título habla de los seis pasos, y una descripción larga
          delante le quitaba el sitio. */}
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
    </section>
  );
};
