import { useMemo } from "react";

import { useAppSelector } from "@/app/providers/redux";
import { IStoreProduct } from "@/types/configCat";

/** Los cafés del catálogo, con todos sus tamaños. */
export const useStoreProducts = (): IStoreProduct[] => {
  const storeProducts = useAppSelector(
    (state) => state.main.flags.storeProducts,
  );

  return useMemo(() => {
    if (!storeProducts) return [];
    const { products } = JSON.parse(storeProducts) as {
      products: IStoreProduct[];
    };
    return products;
  }, [storeProducts]);
};
