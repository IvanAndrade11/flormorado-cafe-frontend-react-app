import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { StoreCard, Title, NavbarStore } from "@/components/ui";
import { setLoader } from "@/utils/constants/redux/sets";
import { OrderId, SelectedFilters } from "@/types/store";
import { IStoreProduct } from "@/types/configCat";
import {
  buildFilterGroups,
  createEmptyFilters,
  filterProducts,
  productsByCategory,
  orderProducts,
  parseFilterId,
} from "@/utils/constants";
import { useAppSelector } from "@/app/providers/redux";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";

export const Store: React.FC = () => {
  const { ref, revealClassName, suppressHydrationWarning } =
    useRevealOnScroll<HTMLDivElement>();

  const [orderId, setOrderId] = useState<OrderId>("older");
  const [selected, setSelected] =
    useState<SelectedFilters>(createEmptyFilters());

  // Con `store.getState()` la tienda se quedaba con la categoría que hubiera al
  // montar, igual que los flags en `FMC-0037`.
  const categoryTitle = useAppSelector(
    (state) => state.main.session.categoryTitle,
  );
  const { storeProducts } = useAppSelector((state) => state.main.flags);

  const allProducts = useMemo<IStoreProduct[]>(() => {
    if (!storeProducts) return [];
    const { products } = JSON.parse(storeProducts) as {
      products: IStoreProduct[];
    };
    return productsByCategory(products, categoryTitle);
  }, [storeProducts, categoryTitle]);

  useEffect(() => {
    setLoader(!storeProducts);
  }, [storeProducts]);

  // Otro catálogo —otra categoría, u otro valor del flag— trae otras opciones,
  // y una selección de las anteriores seguiría filtrando sin que se vea ninguna
  // casilla marcada. Se ajusta en el render, que es el patrón de React para
  // esto y además esquiva `set-state-in-effect`.
  const [filteredCatalog, setFilteredCatalog] = useState(allProducts);
  if (filteredCatalog !== allProducts) {
    setFilteredCatalog(allProducts);
    setSelected(createEmptyFilters());
  }

  // Los filtros los arma la tienda porque es quien tiene el catálogo: sus
  // opciones son los valores que de verdad están en los productos, y los de un
  // grupo salen de lo que dejan los demás.
  const filterGroups = useMemo(
    () => buildFilterGroups(allProducts, selected),
    [allProducts, selected],
  );

  const visibleProducts = useMemo(() => {
    const filtered = filterProducts(allProducts, selected);
    return orderProducts(orderId, filtered);
  }, [allProducts, selected, orderId]);

  const orderBy = useCallback((id: OrderId) => setOrderId(id), []);

  const filter = useCallback((id: string) => {
    const parsed = parseFilterId(id);
    if (!parsed) return;
    const [group, opt] = parsed;

    setSelected((prev) => {
      const next: SelectedFilters = {
        ...prev,
        [group]: new Set(prev[group]),
      };
      if (next[group].has(opt)) next[group].delete(opt);
      else next[group].add(opt);
      return next;
    });
  }, []);

  const clearFilters = useCallback(() => {
    setSelected(createEmptyFilters());
  }, []);

  return (
    <>
      <div className="container">
        {/* No se ve, pero es el encabezado de la página para los buscadores y
            los lectores de pantalla, y dice qué categoría está abierta. */}
        <h1 className="visually-hidden">{categoryTitle}</h1>

        <Container className="mt-2 mb-5">
          <Row>
            <Col>
              <NavbarStore
                orderBy={orderBy}
                filter={filter}
                clearFilters={clearFilters}
                selected={selected}
                groups={filterGroups}
              />
            </Col>
          </Row>

          {visibleProducts.length > 0 ? (
            <Row>
              <Col>
                <div
                  ref={ref}
                  className={revealClassName}
                  suppressHydrationWarning={suppressHydrationWarning}
                >
                  <Row xs={1} sm={2} md={2} lg={3} xl={4} className="g-4">
                    {visibleProducts.map((item, index) => (
                      <Col key={item.id} data-fm-delay={(index % 3) + 1}>
                        <StoreCard {...item} />
                      </Col>
                    ))}
                  </Row>
                </div>
              </Col>
            </Row>
          ) : (
            <Title title="No hay productos disponibles" bold={true} />
          )}
        </Container>
      </div>
    </>
  );
};
