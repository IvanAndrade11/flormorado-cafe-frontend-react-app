import { useMemo } from "react";

import { useStoreProducts } from "@/hooks/useStoreProducts";
import { expandCatalog, getProductImages, icons } from "@/utils/constants";

/** La foto de un producto por su id, la misma de la tienda. */
export const useCatalogImage = () => {
  const products = useStoreProducts();
  const catalog = useMemo(() => expandCatalog(products), [products]);

  return (productId: string): string => {
    const product = catalog.find(({ id }) => id === productId);
    // Un producto descontinuado ya no está en el catálogo: la bolsa genérica evita una imagen rota.
    return product ? getProductImages(product)[0] : icons.CoffeeBag;
  };
};
