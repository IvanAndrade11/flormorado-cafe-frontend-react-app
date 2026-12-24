import React, { useEffect, useMemo } from "react";
import { Col, Row } from "react-bootstrap";

import { setLoader } from "@/utils/constants/redux/sets";
import { Title } from "@/components/ui";
import { ICategory } from "@/types/configCat";
import { CategoryCard } from "@/components/ui/Store/CategoryCard/CategoryCard";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { useAppSelector } from "@/app/providers/redux";

export const Categories: React.FC = () => {
  const { storeCategories } = useAppSelector((state) => state.main.flags);

  const { ref, revealClassName, suppressHydrationWarning } =
    useRevealOnScroll<HTMLDivElement>();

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
    storeCategories &&
    categoriesList.length > 0 && (
      <>
        <div className="container">
          <Title title="CATEGORIAS" />

          <div
            ref={ref}
            className={revealClassName}
            suppressHydrationWarning={suppressHydrationWarning}
          >
            <Row
              xs={1}
              sm={2}
              lg={3}
              className="g-4 mt-2 mb-5 justify-content-center"
            >
              {categoriesList.map((item: ICategory, index: number) => (
                <Col key={item.id} data-fm-delay={(index % 3) + 1}>
                  <CategoryCard {...item} />
                </Col>
              ))}
            </Row>
          </div>
        </div>
      </>
    )
  );
};
