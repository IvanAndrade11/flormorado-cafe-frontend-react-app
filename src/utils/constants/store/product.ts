import {
  ICoffeeGrower,
  ICoffeeProduct,
  IStoreProduct,
} from "@/types/configCat";
import { IOrigin } from "@/types/components";
import { ORIGINS } from "../common/origins";
import { COFFEE_GROWERS } from "../content";
import { parseCopPrice, FREE_SHIPPING_FROM } from "./cart";

/**
 * Sin tildes, sin espacios y en minúscula: es la llave con la que se comparan
 * los valores del catálogo, así que una opción del filtro no depende de cómo
 * esté escrito el valor en ConfigCat («San José», «san jose» y «sanjose» son el
 * mismo origen).
 */
export const normalizeFilterValue = (value: string): string =>
  value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "");

/** «flormorado» -> «Flormorado»: el catálogo guarda el valor, no la etiqueta. */
const toTitleCase = (value: string): string =>
  value
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

/** "500" -> "500 g"; "3000" -> "3 kg"; "2500" -> "2,5 kg". */
export const formatSize = (size: string): string => {
  const grams = Number(size);
  if (!Number.isFinite(grams) || grams <= 0) return size;
  if (grams < 1000) return `${grams} g`;

  return `${(grams / 1000).toLocaleString("es-CO")} kg`;
};

const findOriginByTown = (town: string): IOrigin | undefined =>
  ORIGINS.find(
    (origin) =>
      normalizeFilterValue(origin.town) === normalizeFilterValue(town),
  );

/**
 * La etiqueta que lee el cliente para un valor del catálogo: el producto guarda
 * `"somondoco"` o `"flormorado"` y la tienda muestra «Somondoco» y
 * «Flormorado». El pueblo y el departamento salen de `ORIGINS`, que es donde
 * están escritos; lo demás se capitaliza, que es mejor que dejar el hueco.
 */
export const getFilterLabel = (group: string, value: string): string => {
  if (group === "size") return formatSize(value);
  if (group === "department")
    return (
      ORIGINS.find((origin) => origin.id === value)?.department ??
      toTitleCase(value)
    );
  if (group === "origin")
    return findOriginByTown(value)?.town ?? toTitleCase(value);

  return toTitleCase(value);
};

/**
 * Lo que cuesta un gramo, para poder comparar presentaciones: sin esto, entre
 * una bolsa de 500 g y una de 2,5 kg no hay forma de saber cuál sale mejor.
 */
export const pricePerGram = (
  product: Pick<ICoffeeProduct, "size" | "price">,
): number | undefined => {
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
  product: Pick<IStoreProduct, "origin">,
): IOrigin | undefined => findOriginByTown(product.origin);

/** Quien cultiva este café, si ya está enlazado con su `productId`. */
export const getProductGrower = (
  product: Pick<IStoreProduct, "id">,
): ICoffeeGrower | undefined =>
  COFFEE_GROWERS.find(({ productId }) => productId === product.id);

/** El envío que anuncia la tarjeta, con las mismas reglas que el carrito. */
export const getShippingLabel = (
  product: Pick<ICoffeeProduct, "price" | "shippingPrice">,
): string =>
  parseCopPrice(product.price) >= FREE_SHIPPING_FROM
    ? "Envío gratis"
    : `Envío $${(product.shippingPrice || 0).toLocaleString("es-CO")}`;

/**
 * Las fotos del producto. El catálogo trae hoy una sola (`imageUrl`), así que
 * `images` es opcional y esto cae a esa única foto: la galería pinta una lista
 * sin saber si el flag ya se actualizó.
 */
export const getProductImages = (
  product: Pick<IStoreProduct, "images" | "imageUrl">,
): string[] => (product.images?.length ? product.images : [product.imageUrl]);

/**
 * El departamento del producto, con el id que usa el filtro.
 *
 * No es un campo del catálogo: sale del origen, porque el departamento es una
 * propiedad del pueblo y no del lote. Así no hay dos sitios que puedan decir
 * cosas distintas, y no hay que tocar el flag para que el filtro funcione.
 */
export const getProductDepartment = (
  product: Pick<IStoreProduct, "origin">,
): string | undefined => getProductOrigin(product)?.id;
