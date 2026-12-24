import productsData from "@/content/products.json";
import { expandCatalog } from "@/utils/constants";
import type { IStoreProduct } from "@/types/configCat";

// El backend verifica cada pedido contra este archivo (FMC-0054): así la tienda y el cobro leen el mismo catálogo.
// Va una entrada por café y tamaño, que es la forma que el backend conoce.
export const GET = () =>
  new Response(
    JSON.stringify({
      products: expandCatalog(productsData.products as IStoreProduct[]),
    }),
    {
      headers: { "Content-Type": "application/json; charset=utf-8" },
    },
  );
