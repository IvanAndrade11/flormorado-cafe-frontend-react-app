import { ICoffeeProduct, IFeatureFlags } from "../configCat";

export type CategoryTitle =
  "CAFÉ" | "SAGÚ" | "OTROS PRODUCTOS" | "NUESTROS PRODUCTOS"; // catch-all: no es una categoría de storeCategories

export interface ISession {
  loader: boolean;
  categoryTitle: CategoryTitle;
  showCart: boolean;
  toast: {
    show: boolean;
    message: string;
    // El carrito de antes de la acción, cuando se puede deshacer. Es una copia
    // serializable y no una función, que no tiene sitio en el store.
    undoCart?: ICoffeeProduct[] | null;
  };
  cart: ICoffeeProduct[];
}

export interface IMainState {
  session: ISession;
  flags: Partial<IFeatureFlags>;
}

export type OrderId =
  | "priceMayus" // Mayor precio (desc)
  | "priceMinus" // Menor precio (asc)
  | "nameDescendant" // Nombre Z→A
  | "nameAscendant" // Nombre A→Z
  | "older" // Más antiguos
  | "newer"; // Más recientes

// `department` no es un campo del catálogo: sale del origen del producto
// (`getProductDepartment`). Los demás sí son campos de `ICoffeeProduct`.
export type FilterGroupId =
  "department" | "brand" | "size" | "origin" | "variety";

export type SelectedFilters = Record<FilterGroupId, Set<string>>;
