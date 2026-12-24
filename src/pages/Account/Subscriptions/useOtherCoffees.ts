import { useStoreProducts } from "@/hooks/useStoreProducts";
import { ICoffeeProduct } from "@/types/configCat";
import { ISubscription } from "@/types/subscriptions";
import { coffeesWithSameAmount } from "@/utils/constants";

/** Por cuáles cafés se puede cambiar el de una suscripción: depende de los precios de hoy, y puede no haber ninguno. */
export const useOtherCoffees = (
  subscription: ISubscription | undefined,
): ICoffeeProduct[] => {
  const products = useStoreProducts();
  if (!subscription) return [];

  return coffeesWithSameAmount(
    products,
    subscription.bags,
    subscription.amount,
  ).filter(({ id }) => id !== subscription.product_id);
};
