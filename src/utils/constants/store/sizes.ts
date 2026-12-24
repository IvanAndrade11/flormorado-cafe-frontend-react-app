import { ICoffeeProduct, IProductSize, IStoreProduct } from "@/types/configCat";
import { parseCopPrice } from "./cart";
import { formatSize } from "./product";

/**
 * Un café en uno de sus tamaños, listo para venderse.
 *
 * El id lleva el tamaño porque para el backend cada bolsa es un producto aparte
 * con su precio. El nombre también: el resumen de pedidos, el panel y los avisos
 * del carrito solo muestran el nombre, y sin el tamaño no dirían qué empacar.
 */
export const toCoffeeProduct = (
  product: IStoreProduct,
  option: IProductSize,
): ICoffeeProduct => {
  // La lista de tamaños no viaja en la línea: ya hay uno elegido.
  const coffee: Omit<IStoreProduct, "sizes"> & { sizes?: IProductSize[] } = {
    ...product,
  };
  delete coffee.sizes;

  return {
    ...coffee,
    ...option,
    id: `${product.id}-${option.size}`,
    name: `${product.name} · ${formatSize(option.size)}`,
  };
};

/** El catálogo como lo espera el backend: una entrada por café y tamaño. */
export const expandCatalog = (products: IStoreProduct[]): ICoffeeProduct[] =>
  products.flatMap((product) =>
    product.sizes.map((option) => toCoffeeProduct(product, option)),
  );

export const isInStock = (product: IStoreProduct): boolean =>
  product.sizes.some((option) => option.stock);

/**
 * El tamaño más barato, que es el del «desde» de la tarjeta y el que abre
 * elegido en la ficha. Los agotados solo cuentan si no queda ninguno: anunciar
 * un precio que no se puede comprar sería un engaño.
 */
export const getCheapestSize = (product: IStoreProduct): IProductSize => {
  const available = product.sizes.filter((option) => option.stock);

  return (available.length > 0 ? available : product.sizes).reduce(
    (cheapest, option) =>
      parseCopPrice(option.price) < parseCopPrice(cheapest.price)
        ? option
        : cheapest,
  );
};

/**
 * Cuánto menos cuesta el gramo que en la bolsa más pequeña, en porcentaje. Se
 * redondea hacia abajo para no prometer de más; 0 si no hay ahorro.
 */
export const getSizeSavings = (
  coffee: Pick<IStoreProduct, "sizes">,
  option: IProductSize,
): number => {
  const perGram = ({ size, price }: IProductSize) =>
    parseCopPrice(price) / Number(size);
  const smallest = coffee.sizes.reduce((min, current) =>
    Number(current.size) < Number(min.size) ? current : min,
  );
  const savings = Math.floor((1 - perGram(option) / perGram(smallest)) * 100);

  return savings > 0 ? savings : 0;
};
