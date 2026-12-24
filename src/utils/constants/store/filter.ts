import {
  FilterGroupId,
  IFilterGroup,
  IFilterOption,
  SelectedFilters,
} from "@/types/store";
import { IStoreProduct } from "@/types/configCat";
import { CAFE_FILTER_GROUPS } from "./data";
import {
  getFilterLabel,
  getProductDepartment,
  normalizeFilterValue,
} from "./product";

/**
 * Parse de ids compactos del UI: "group:option"
 */
export const parseFilterId = (id: string): [FilterGroupId, string] | null => {
  // Parte por el primer `:` y no por todos: la opción sale del catálogo y
  // podría traerlo dentro, en cuyo caso un `split` se quedaría con un trozo.
  const separator = id.indexOf(":");
  const opt = separator < 0 ? "" : id.slice(separator + 1);
  if (separator <= 0 || !opt) return null;

  return [id.slice(0, separator) as FilterGroupId, opt];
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
// que el campo. Es una lista porque un café se vende en varios tamaños.
const getRawFilterValues = (
  product: IStoreProduct,
  group: FilterGroupId,
): string[] => {
  if (group === "size") return product.sizes.map((option) => option.size);

  const value =
    group === "department" ? getProductDepartment(product) : product[group];

  return value ? [value] : [];
};

// La comparación va por el valor normalizado, no por el que escribe ConfigCat:
// de lo contrario una opción solo filtra si coincide carácter por carácter con
// el campo del producto, tildes y mayúsculas incluidas.
const getFilterValues = (
  product: IStoreProduct,
  group: FilterGroupId,
): string[] => getRawFilterValues(product, group).map(normalizeFilterValue);

// Los gramos de menor a mayor; lo demás alfabético, que es como se busca un
// pueblo o una variedad en una lista.
const compareOptions = (
  group: FilterGroupId,
): ((a: IFilterOption, b: IFilterOption) => number) =>
  group === "size"
    ? (a, b) => Number(a.id) - Number(b.id)
    : (a, b) => a.value.localeCompare(b.value, "es");

/**
 * Aplica filtros a productos (OR dentro de cada grupo, AND entre grupos)
 */
export const filterProducts = (
  products: IStoreProduct[],
  selected: SelectedFilters,
): IStoreProduct[] => {
  const activeGroups = (Object.keys(selected) as FilterGroupId[]).filter(
    (g) => selected[g].size > 0,
  );
  if (activeGroups.length === 0) return products;

  return products.filter((p) => {
    for (const g of activeGroups) {
      // Un producto cuyo origen no esté en `ORIGINS` no tiene departamento, así
      // que no entra en ninguno: queda fuera en vez de colarse en todos.
      if (!getFilterValues(p, g).some((value) => selected[g].has(value)))
        return false;
    }
    return true;
  });
};

// El conteo sale de los productos que pasan los OTROS grupos, nunca el propio:
// dentro de un grupo las opciones se suman (OR), así que descontar lo ya marcado
// en él mismo dejaría una sola opción con productos.
const optionsFor = (
  products: IStoreProduct[],
  selected: SelectedFilters,
  group: FilterGroupId,
): IFilterOption[] => {
  const counts = new Map<string, number>();

  filterProducts(products, { ...selected, [group]: new Set<string>() }).forEach(
    (product) => {
      getFilterValues(product, group).forEach((option) =>
        counts.set(option, (counts.get(option) ?? 0) + 1),
      );
    },
  );

  // Las opciones son las del catálogo entero, incluidas las que ahora dejan
  // cero: se pintan deshabilitadas en su sitio y así el panel no se reordena
  // bajo el dedo al marcar una casilla. La etiqueta sale de ahí por lo mismo —si
  // el flag escribe el mismo valor de dos formas, la opción cambiaría de nombre
  // según los filtros puestos—.
  const labels = new Map<string, string>();

  products.forEach((product) => {
    getRawFilterValues(product, group).forEach((raw) => {
      const option = normalizeFilterValue(raw);
      if (!labels.has(option)) labels.set(option, getFilterLabel(group, raw));
    });
  });

  return [...labels]
    .map(([id, value]) => ({ id, value, count: counts.get(id) ?? 0 }))
    .sort(compareOptions(group));
};

/**
 * Los grupos de filtros, con cuántos productos deja cada opción.
 *
 * Las opciones salen del catálogo y no de una lista escrita a mano: así no
 * puede ofrecerse una que deje la tienda vacía —el filtro «Variedad» llegó a
 * ofrecer tres variedades que ningún producto tenía— ni faltar una que sí
 * filtra. El `count` va medido contra los demás grupos ya marcados, así que al
 * elegir Boyacá los pueblos de Caldas y Tolima quedan en cero. Un grupo que no
 * tiene ningún valor en todo el catálogo no se pinta.
 */
export const buildFilterGroups = (
  products: IStoreProduct[],
  selected: SelectedFilters,
): IFilterGroup[] =>
  CAFE_FILTER_GROUPS.map(({ id, value }) => ({
    id,
    value,
    options: optionsFor(products, selected, id),
  })).filter((group) => group.options.length > 0);
