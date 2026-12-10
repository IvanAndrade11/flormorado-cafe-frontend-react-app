import "./ProductCarousel.scss";

import React, { useMemo } from "react";
import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import { URLS } from "@/utils/constants";
import { ICoffeeProduct } from "@/types/configCat";
import { Rail, StoreCard } from "@/components/ui";
import { setCategoryTitle } from "@/utils/constants/redux/sets";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { useAppSelector } from "@/app/providers/redux";

export const ProductCarousel: React.FC = () => {
  const navigate = useNavigate();

  const { ref, revealClassName, suppressHydrationWarning } =
    useRevealOnScroll<HTMLElement>();

  const { storeProducts } = useAppSelector((state) => state.main.flags);

  const productsList = useMemo<ICoffeeProduct[]>(() => {
    if (!storeProducts) return [];
    const { products } = JSON.parse(storeProducts) as {
      products: ICoffeeProduct[];
    };
    return products.filter((item) => item.category === "CAFÉ");
  }, [storeProducts]);

  if (productsList.length === 0) {
    return null;
  }

  const navigateToStore = () => {
    setCategoryTitle("CAFÉ");
    navigate(URLS.store);
  };

  return (
    <section
      id="product-carousel"
      ref={ref}
      className={revealClassName}
      suppressHydrationWarning={suppressHydrationWarning}
    >
      <div className="fmc-carousel-product-section">
        <Container>
          <div className="fmc-section-head">
            <h2>Explora nuestro café</h2>
            <button type="button" onClick={navigateToStore}>
              Ver la tienda
            </button>
          </div>

          <Rail label="nuestro café">
            {productsList.map((item, index) => (
              <li
                key={item.id}
                className="fmc-rail__item"
                data-fm-delay={(index % 3) + 1}
              >
                <StoreCard {...item} />
              </li>
            ))}
          </Rail>
        </Container>
      </div>
    </section>
  );
};
