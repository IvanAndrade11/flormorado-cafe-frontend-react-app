import "./ProductDetail.scss";

import { useEffect, useMemo } from "react";
import { Container } from "react-bootstrap";
import { useParams, Link } from "react-router-dom";

import {
  ProductGallery,
  ProductInfo,
  ProductConfigurator,
  ProductSpecs,
  ProductOrigin,
  Rail,
  StoreCard,
  Title,
} from "@/components/ui";
import { IStoreProduct } from "@/types/configCat";
import { URLS, getProductImages, getProductOrigin } from "@/utils/constants";
import { setLoader } from "@/utils/constants/redux/sets";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { useAppSelector } from "@/app/providers/redux";

// Los suficientes para que la pista tenga sentido sin convertirse en la tienda.
const RELATED_LIMIT = 8;

export const ProductDetail = () => {
  const { productId } = useParams();
  const { storeProducts } = useAppSelector((state) => state.main.flags);

  const {
    ref: relatedRef,
    revealClassName,
    suppressHydrationWarning,
  } = useRevealOnScroll<HTMLElement>();

  const products = useMemo<IStoreProduct[]>(() => {
    if (!storeProducts) return [];
    const { products: list } = JSON.parse(storeProducts) as {
      products: IStoreProduct[];
    };
    return list;
  }, [storeProducts]);

  const product = products.find((item) => item.id === productId);
  const origin = product && getProductOrigin(product);

  const related = product
    ? products
        .filter(
          (item) =>
            item.id !== product.id && item.category === product.category,
        )
        .slice(0, RELATED_LIMIT)
    : [];

  // Sin esto, compartir el enlace de un café daba el título genérico del sitio.
  useDocumentMeta({
    title: product && `${product.name} | Flormorado Café`,
    description:
      product &&
      (product.shortDescription?.replace(/\s*\n+\s*/g, " · ").trim() ||
        origin?.headline),
    image: product?.imageUrl,
  });

  useEffect(() => {
    setLoader(!storeProducts);
  }, [storeProducts]);

  if (!product)
    return (
      <Container className="py-5 text-center">
        <Title title="El producto no existe o no está disponible." />
      </Container>
    );

  return (
    <Container className="py-3 fmc-product-page">
      <div className="mb-4">
        <Link
          to={URLS.store}
          className="text-decoration-none d-inline-flex align-items-center fmc-back-button"
        >
          <span className="me-2 fs-4">←</span> Volver a la tienda
        </Link>
      </div>

      {/* Rejilla y no `Row`/`Col` porque el orden cambia: en el celular el
          nombre va antes de la foto, y en escritorio la foto ocupa la columna
          izquierda completa con el nombre y la compra a su derecha. */}
      <div className="fmc-product-layout">
        <div className="fmc-product-layout__head">
          <ProductInfo product={product} />
        </div>

        <div className="fmc-product-layout__gallery">
          <ProductGallery
            images={getProductImages(product)}
            productName={product.name}
          />
        </div>

        <div className="fmc-product-layout__buy">
          {/* Con `key` para que otro café empiece con su propio tamaño elegido:
              al llegar desde «otros cafés» la página no se remonta. */}
          <ProductConfigurator key={product.id} product={product} />
        </div>
      </div>

      <ProductSpecs product={product} />

      {origin && <ProductOrigin origin={origin} />}

      {related.length > 0 && (
        <section
          id="otros-cafes"
          ref={relatedRef}
          className={`fmc-product-related ${revealClassName}`}
          suppressHydrationWarning={suppressHydrationWarning}
        >
          <div className="fmc-section-head">
            <h2>Otros cafés</h2>
          </div>

          <Rail label="otros cafés">
            {related.map((item, index) => (
              <li
                key={item.id}
                className="fmc-rail__item"
                data-fm-delay={(index % 3) + 1}
              >
                <StoreCard {...item} />
              </li>
            ))}
          </Rail>
        </section>
      )}
    </Container>
  );
};
