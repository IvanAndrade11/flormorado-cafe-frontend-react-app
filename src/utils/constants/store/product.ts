import { ICoffeeProduct } from "@/types/configCat";
import { IOrigin } from "@/types/components";
import { ORIGINS } from "../common/origins";
import { CAFE_FILTERS } from "./data";
import { parseCopPrice, FREE_SHIPPING_FROM } from "./cart";

// Sin tildes, sin espacios y en minúscula, para comparar lo que escribe el
// catálogo con lo que escriben las constantes.
const normalize = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "");

/**
 * La etiqueta que el filtro le da a un valor del catálogo: el producto guarda
 * `"origin"` o `"somondoco"` y la tienda tiene que mostrar «Origen» y
 * «Somondoco». Sin coincidencia devuelve el valor tal cual, que es mejor que
 * dejar el hueco.
 */
export const getFilterLabel = (group: string, value: string): string => {
  const options = CAFE_FILTERS.find((filter) => filter.id === group)?.options;
  return options?.find((option) => option.id === value)?.value ?? value;
};

/** "500" -> "500 g"; "3000" -> "3 kg"; "2500" -> "2,5 kg". */
export const formatSize = (size: string): string => {
  const grams = Number(size);
  if (!Number.isFinite(grams) || grams <= 0) return size;
  if (grams < 1000) return `${grams} g`;

  return `${(grams / 1000).toLocaleString("es-CO")} kg`;
};

/**
 * Lo que cuesta un gramo, para poder comparar presentaciones: sin esto, entre
 * una bolsa de 500 g y una de 2,5 kg no hay forma de saber cuál sale mejor.
 */
export const pricePerGram = (product: ICoffeeProduct): number | undefined => {
  const grams = Number(product.size);
  if (!Number.isFinite(grams) || grams <= 0) return undefined;

  return Math.round(parseCopPrice(product.price) / grams);
};

/**
 * El origen del producto, con su perfil de taza y sus datos.
 *
 * El catálogo guarda el pueblo en minúscula y `ORIGINS` lo guarda escrito, así
 * que la comparación va normalizada. Un producto de un origen que todavía no
 * esté en esa lista devuelve `undefined` y la tarjeta no muestra esa línea.
 */
export const getProductOrigin = (
  product: ICoffeeProduct,
): IOrigin | undefined =>
  ORIGINS.find(
    (origin) => normalize(origin.town) === normalize(product.origin),
  );

/** El envío que anuncia la tarjeta, con las mismas reglas que el carrito. */
export const getShippingLabel = (product: ICoffeeProduct): string =>
  parseCopPrice(product.price) >= FREE_SHIPPING_FROM
    ? "Envío gratis"
    : `Envío $${(product.shippingPrice || 0).toLocaleString("es-CO")}`;

/**
 * Las fotos del producto. El catálogo trae hoy una sola (`imageUrl`), así que
 * `images` es opcional y esto cae a esa única foto: la galería pinta una lista
 * sin saber si el flag ya se actualizó.
 */
export const getProductImages = (product: ICoffeeProduct): string[] =>
  product.images?.length ? product.images : [product.imageUrl];

/**
 * El departamento del producto, con el id que usa el filtro.
 *
 * No es un campo del catálogo: sale del origen, porque el departamento es una
 * propiedad del pueblo y no del lote. Así no hay dos sitios que puedan decir
 * cosas distintas, y no hay que tocar el flag para que el filtro funcione.
 */
export const getProductDepartment = (
  product: ICoffeeProduct,
): string | undefined => getProductOrigin(product)?.id;
