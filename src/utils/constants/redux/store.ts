import { IMainState } from "@/types/store";
import {
  STORE_PRODUCTS_JSON,
  STORE_CATEGORIES_JSON,
  COFFEE_GROWERS_JSON,
  BLOG_JSON,
} from "@/utils/constants/content";

export const initialState: IMainState = {
  session: {
    loader: true,
    categoryTitle: "NUESTROS PRODUCTOS",
    showCart: false,
    toast: {
      show: false,
      message: "",
      undoCart: null,
    },
    cart: [],
    account: null,
  },
  // FMC-0046: estos cuatro ya no son async desde FMC-0045 (vienen del repo,
  // no de un fetch a ConfigCat), así que no hay razón para esperar a
  // useInit()/useEffect para tenerlos — y Astro los necesita así: NavbarIsland
  // es client:only, nunca se ejecuta en el build, así que si el store los
  // esperaba de un efecto, el HTML estático se quedaba sin productos, posts o
  // cafeteros. useInit() los sigue despachando igual al montar (mismo valor,
  // sin parpadeo) y de ahí sí salen testFlag, mercadoPagoEnabled y
  // subscriptionsEnabled, los únicos que siguen siendo remotos de verdad.
  flags: {
    storeProducts: STORE_PRODUCTS_JSON,
    storeCategories: STORE_CATEGORIES_JSON,
    coffeeGrowers: COFFEE_GROWERS_JSON,
    blog: BLOG_JSON,
  },
};
