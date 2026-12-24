import products from "@/content/products.json";
import categories from "@/content/categories.json";
import coffeeGrowers from "@/content/coffeeGrowers.json";
import blog from "@/content/blog.json";
import { ICoffeeGrower } from "@/types/configCat";

// Hasta FMC-0044 estos cuatro venían de ConfigCat como flags, cada uno un
// STRING con este mismo JSON adentro (FMC-0045). Los componentes que los
// consumen siguen haciendo JSON.parse(flags.X) tal cual, así que se
// re-serializan aquí para no tocarlos: este módulo es el único lugar que sabe
// que el dato ahora es local.
export const STORE_PRODUCTS_JSON = JSON.stringify(products);
export const STORE_CATEGORIES_JSON = JSON.stringify(categories);
export const COFFEE_GROWERS_JSON = JSON.stringify(coffeeGrowers);
// Sin pasar por Redux, para `/origenes`, que no monta su Provider.
export const COFFEE_GROWERS: ICoffeeGrower[] = coffeeGrowers.growers;
export const BLOG_JSON = JSON.stringify(blog);
