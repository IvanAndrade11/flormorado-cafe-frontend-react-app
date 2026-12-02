import { FilterGroupId, SelectedFilters } from "@/types/store";
import { ICoffeeProduct } from "@/types/configCat";
import { getProductDepartment } from "./product";

/**
 * Parse de ids compactos del UI: "group:option"
 */
export const parseFilterId = (id: string): [FilterGroupId, string] | null => {
  const [g, opt] = id.split(":");
  if (!g || !opt) return null;
  return [g as FilterGroupId, opt];
};

/**
 * Crea un objeto de filtros vacíos
 */
export const createEmptyFilters = (): SelectedFilters => ({
  department: new Set<string>(),
  brand: new Set<string>(),
  size: new Set<string>(),
  origin: new Set<string>(),
  variety: new Set<string>(),
});

// El departamento no está en el catálogo: se resuelve desde el origen. Los
// demás grupos sí son campos del producto, y por eso el grupo se llama igual
// que el campo.
const getFilterValue = (
  product: ICoffeeProduct,
  group: FilterGroupId,
): string | undefined =>
  group === "department" ? getProductDepartment(product) : product[group];

/**
 * Aplica filtros a productos (OR dentro de cada grupo, AND entre grupos)
 */
export const filterProducts = (
  products: ICoffeeProduct[],
  selected: SelectedFilters,
): ICoffeeProduct[] => {
  const activeGroups = (Object.keys(selected) as FilterGroupId[]).filter(
    (g) => selected[g].size > 0,
  );
  if (activeGroups.length === 0) return products;

  return products.filter((p) => {
    for (const g of activeGroups) {
      const value = getFilterValue(p, g);
      // Un producto cuyo origen no esté en `ORIGINS` no tiene departamento, así
      // que no entra en ninguno: queda fuera en vez de colarse en todos.
      if (value === undefined || !selected[g].has(value)) return false;
    }
    return true;
  });
};
