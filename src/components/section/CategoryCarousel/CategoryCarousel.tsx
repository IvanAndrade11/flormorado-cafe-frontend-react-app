import "./CategoryCarousel.scss";

import React, { useEffect, useMemo } from "react";
import { Col, Container, Row } from "react-bootstrap";

import { setLoader } from "@/utils/constants/redux/sets";
import { ICategory } from "@/types/configCat";
import { CategoryCard, Rail } from "@/components/ui";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useAppSelector } from "@/app/providers/redux";

export const CategoryCarousel: React.FC = () => {
  const { storeCategories } = useAppSelector((state) => state.main.flags);

  const { ref, revealClassName, suppressHydrationWarning } =
    useRevealOnScroll<HTMLElement>();

  // Por media query y no por user agent: lo que decide si las tres caben una
  // al lado de otra es el ancho de la ventana, no el aparato.
  const isWide = useMediaQuery("(min-width: 768px)");

  const categoriesList = useMemo<ICategory[]>(() => {
    if (!storeCategories) return [];
    const { categories } = JSON.parse(storeCategories) as {
      categories: ICategory[];
    };
    return categories;
  }, [storeCategories]);

  useEffect(() => {
    setLoader(!storeCategories);
  }, [storeCategories]);

  return (
    <section
      id="category-carousel"
      ref={ref}
      className={revealClassName}
      suppressHydrationWarning={suppressHydrationWarning}
    >
      <div className="fmc-carousel-category-section">
        <Container>
          <div className="fmc-section-head">
            <h2>Categorías</h2>
          </div>

          {isWide ? (
            <Row xs={1} sm={2} md={3} className="g-4 justify-content-center">
              {categoriesList.map((item: ICategory, index: number) => (
                <Col key={item.id} data-fm-delay={(index % 3) + 1}>
                  <CategoryCard {...item} />
                </Col>
              ))}
            </Row>
          ) : (
            // En el celular van en la misma pista que el café: el carrusel con
            // fundido que había antes escondía las otras dos categorías.
            <Rail label="categorías">
              {categoriesList.map((item: ICategory, index: number) => (
                <li
                  key={item.id}
                  className="fmc-rail__item"
                  data-fm-delay={(index % 3) + 1}
                >
                  <CategoryCard {...item} />
                </li>
              ))}
            </Rail>
          )}
        </Container>
      </div>
    </section>
  );
};
