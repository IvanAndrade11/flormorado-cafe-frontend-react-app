import "./CategoryCard.scss";

import React from "react";
import { useNavigate } from "react-router-dom";

import { setCategoryTitle } from "@/utils/constants/redux/sets";
import { URLS } from "@/utils/constants";
import { ICategory } from "@/types/configCat";
import { CategoryTitle } from "@/types/store";

// La tarjeta no se envuelve a sí misma: quien la pinta decide si va en una
// columna de la rejilla o en un elemento de la pista del carrusel.
export const CategoryCard: React.FC<ICategory> = ({ id, name, imageUrl }) => {
  const navigate = useNavigate();

  // La categoría viaja por Redux y no por la URL, así que la tienda no se
  // puede abrir con un enlace normal: el botón es lo que deja usarla con
  // teclado, que antes no se podía.
  const openCategory = (categoryTitle: CategoryTitle) => {
    setCategoryTitle(categoryTitle);
    navigate(URLS.store);
  };

  return (
    <button
      key={id}
      type="button"
      className="fmc-category-card"
      onClick={() => openCategory(name)}
    >
      <img src={imageUrl} alt="" loading="lazy" />
      <span className="fmc-category-card__veil" />
      <span className="fmc-category-card__title">{name}</span>
    </button>
  );
};
