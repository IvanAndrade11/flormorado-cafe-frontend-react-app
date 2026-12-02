import "./ProductInfo.scss";

import React from "react";

import { ICoffeeProduct } from "@/types/configCat";
import { getFilterLabel, getProductOrigin } from "@/utils/constants";

/**
 * Lo que identifica al café: departamento, pueblo y variedad, el nombre y la
 * descripción corta del catálogo.
 *
 * El precio, el gramaje y el envío no están aquí: viven en la caja de compra,
 * con la molienda y el botón, que es donde se usan. Arriba competían con el
 * nombre y dejaban la columna partida en dos bloques sin relación. Las dos
 * descripciones del catálogo tampoco: bajan con la ficha técnica, porque vienen
 * de ConfigCat y una larga empujaba toda la compra fuera de pantalla.
 */
export const ProductInfo: React.FC<{ product: ICoffeeProduct }> = ({
  product,
}) => {
  const origin = getProductOrigin(product);

  // El departamento sale del origen y no del campo `type` del catálogo, que ya
  // no distingue nada: todo el café es de origen.
  const eyebrow = [
    origin?.department,
    origin?.town ?? getFilterLabel("origin", product.origin),
    product.variety,
  ].filter(Boolean);

  return (
    <header className="fmc-product-head">
      <p className="fmc-product-head__eyebrow">{eyebrow.join(" · ")}</p>

      <h1 className="fmc-product-head__name">{product.name}</h1>

      {origin && (
        <p className="fmc-product-head__nickname">{origin.nickname}</p>
      )}
    </header>
  );
};
