import "./ProductGallery.scss";

import React, { useState } from "react";

/**
 * Las fotos del producto: la grande arriba y, si hay más de una, miniaturas
 * debajo para cambiarla.
 *
 * Antes era un `Carousel` de dos diapositivas con la misma `imageUrl` en las
 * dos, porque el catálogo trae una sola foto: un carrusel que no llevaba a
 * ninguna parte. Ahora recibe la lista (`getProductImages`), así que con una
 * foto se ve una foto y el día que el flag traiga varias no hay que tocar nada.
 */
export const ProductGallery: React.FC<{
  images: string[];
  productName: string;
}> = ({ images, productName }) => {
  const [selected, setSelected] = useState(0);

  // Al pasar a otro producto desde «otros cafés» el componente no se remonta,
  // así que el índice puede apuntar más allá de la lista nueva.
  const active = Math.min(selected, images.length - 1);

  return (
    <div className="fmc-gallery">
      <figure className="fmc-gallery__main">
        <img src={images[active]} alt={productName} />
      </figure>

      {images.length > 1 && (
        <ul className="fmc-gallery__thumbs">
          {images.map((image, index) => (
            <li key={image}>
              <button
                type="button"
                className="fmc-gallery__thumb"
                aria-current={index === active ? "true" : undefined}
                aria-label={`Foto ${index + 1} de ${images.length}`}
                onClick={() => setSelected(index)}
              >
                <img src={image} alt="" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
