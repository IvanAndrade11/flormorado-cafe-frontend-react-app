import * as configCat from "configcat-react";
import {
  STORE_PRODUCTS_JSON,
  STORE_CATEGORIES_JSON,
  COFFEE_GROWERS_JSON,
  BLOG_JSON,
} from "@/utils/constants/content";

export const useFlags = () => {
  // Lo único que sigue viniendo de ConfigCat son los interruptores (FMC-0045):
  // el contenido pasó a src/content/*.json.
  const { value: testFlag, loading: testFlagLoading } =
    configCat.useFeatureFlag("testFlag", false);
  const { value: mercadoPagoEnabled, loading: mercadoPagoLoading } =
    configCat.useFeatureFlag("mercadoPagoEnabled", false);
  const { value: subscriptionsEnabled, loading: subscriptionsLoading } =
    configCat.useFeatureFlag("subscriptionsEnabled", false);

  return {
    testFlag,
    mercadoPagoEnabled,
    subscriptionsEnabled,
    storeProducts: STORE_PRODUCTS_JSON,
    storeCategories: STORE_CATEGORIES_JSON,
    coffeeGrowers: COFFEE_GROWERS_JSON,
    blog: BLOG_JSON,
    loading: testFlagLoading || mercadoPagoLoading || subscriptionsLoading,
  };
};
