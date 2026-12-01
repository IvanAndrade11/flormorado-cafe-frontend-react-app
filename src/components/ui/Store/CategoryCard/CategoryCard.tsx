import "./CategoryCard.scss";

import React from "react";
import { useNavigate } from "react-router-dom";
import { Col } from "react-bootstrap";

import { setCategoryTitle } from "@/utils/constants/redux/sets";
import { URLS } from "@/utils/constants";
import { ICategory } from "@/types/configCat";
import { CategoryTitle } from "@/types/store";

// `revealDelay` lo pone quien la pinta dentro de una sección que aparece, para
// escalonar la entrada; sin él la tarjeta se comporta como siempre.
export const CategoryCard: React.FC<ICategory & { revealDelay?: number }> = ({
  id,
  name,
  imageUrl,
  revealDelay,
}) => {
  const navigate = useNavigate();

  // La categoría viaja por Redux y no por la URL, así que la tienda no se
  // puede abrir con un enlace normal: el botón es lo que deja usarla con
  // teclado, que antes no se podía.
  const openCategory = (categoryTitle: CategoryTitle) => {
    setCategoryTitle(categoryTitle);
    navigate(URLS.store);
  };

  return (
    <Col key={id} data-fm-delay={revealDelay}>
      <button
        type="button"
        className="fmc-category-card"
        onClick={() => openCategory(name)}
      >
        <img src={imageUrl} alt="" loading="lazy" />
        <span className="fmc-category-card__veil" />
        <span className="fmc-category-card__title">{name}</span>
      </button>
    </Col>
  );
};
