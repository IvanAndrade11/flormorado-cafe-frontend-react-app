import products from "@/content/products.json";

// El backend verifica cada pedido contra este archivo (FMC-0054): así la tienda y el cobro leen el mismo catálogo.
export const GET = () =>
  new Response(JSON.stringify(products), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
