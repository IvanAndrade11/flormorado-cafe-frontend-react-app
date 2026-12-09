import * as configCat from "configcat-react";
import {
  STORE_PRODUCTS_JSON,
  STORE_CATEGORIES_JSON,
  COFFEE_GROWERS_JSON,
  BLOG_JSON,
} from "@/utils/constants/content";

export const useFlags = () => {
  // Único flag que sigue viniendo de ConfigCat (FMC-0045): el resto del
  // contenido pasó a src/content/*.json porque cambia poco y ya no vale la
  // pena cargar con la dependencia de red en build time que pedía Astro.
  const { value: testFlag, loading } = configCat.useFeatureFlag(
    "testFlag",
    false,
  );

  return {
    testFlag,
    storeProducts: STORE_PRODUCTS_JSON,
    storeCategories: STORE_CATEGORIES_JSON,
    coffeeGrowers: COFFEE_GROWERS_JSON,
    blog: BLOG_JSON,
    loading,
  };
};
