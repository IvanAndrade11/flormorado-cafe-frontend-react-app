import { ICoffeeProduct, IStoreProduct } from "@/types/configCat";
import { computeCartTotals, formatCopPrice, parseCopPrice } from "./cart";
import { expandCatalog } from "./sizes";

// Son términos publicados: tienen que coincidir con los del backend
// (flormorado-cafe-backend-orders, src/utils/constants/subscriptions.ts).
export const SUBSCRIPTION_DISCOUNT_PERCENT = 10;
export const SUBSCRIPTION_BAGS = [1, 2];
export const SUBSCRIPTION_GIFT = "un regalo de bienvenida";
export const SUBSCRIPTION_PENDING_HOURS = 48;
export const SUBSCRIPTION_MAX_PAUSE_DAYS = 90;

export interface ISubscriptionPrice {
  listPrice: number;
  unitPrice: number;
  subtotal: number;
  shipping: number;
  /** Lo que se cobra cada mes, con el envío. */
  amount: number;
}

/** La misma cuenta con que el backend verifica `declaredAmount`. */
export const subscriptionPrice = (
  product: ICoffeeProduct,
  bags: number,
): ISubscriptionPrice => {
  const listPrice = parseCopPrice(product.price);
  const unitPrice = Math.round(
    (listPrice * (100 - SUBSCRIPTION_DISCOUNT_PERCENT)) / 100,
  );
  const { subtotal, shipping, total } = computeCartTotals([
    { ...product, price: formatCopPrice(unitPrice), quantity: bags },
  ]);

  return { listPrice, unitPrice, subtotal, shipping, amount: total };
};

export const bagsLabel = (bags: number): string =>
  bags === 1 ? "1 bolsa" : `${bags} bolsas`;

/** Los cafés que se pueden recibir pagando lo mismo: el cobro autorizado es por un monto fijo. */
export const coffeesWithSameAmount = (
  products: IStoreProduct[],
  bags: number,
  amount: number,
): ICoffeeProduct[] =>
  expandCatalog(products).filter(
    (product) =>
      product.suscripcion === true &&
      product.stock &&
      subscriptionPrice(product, bags).amount === amount,
  );
