import { FilterGroupId, OrderId } from "@/types/store";

export const STORE_ORDER_BY: { id: OrderId; value: string }[] = [
  {
    id: "priceMayus",
    value: "Mayor precio",
  },
  {
    id: "priceMinus",
    value: "Menor precio",
  },
  {
    id: "nameDescendant",
    value: "Nombre descendente",
  },
  {
    id: "nameAscendant",
    value: "Nombre ascendente",
  },
  {
    id: "older",
    value: "Más antiguos",
  },
  {
    id: "newer",
    value: "Más recientes",
  },
];

// Aquí va el título de cada grupo de filtros y nada más: las opciones las deriva
// `buildFilterGroups` del catálogo, porque una lista escrita a mano se
// desincroniza del flag y acaba ofreciendo opciones que no filtran nada.
export const CAFE_FILTER_GROUPS: { id: FilterGroupId; value: string }[] = [
  {
    id: "department",
    value: "Departamento",
  },
  {
    id: "brand",
    value: "Marca",
  },
  {
    id: "size",
    value: "Tamaño",
  },
  {
    id: "origin",
    value: "Origen",
  },
  {
    id: "variety",
    value: "Variedad",
  },
];

// El `hint` dice para qué sirve cada molienda: es la pregunta que se hace quien
// elige, y sin responderla la lista era un trámite. Va como fragmento en
// minúscula porque quien lo pinta lo completa («Para …»), y solo se muestra el
// de la opción elegida: cuatro explicaciones a la vez eran demasiado texto.
export const GRINDING_OPTIONS = [
  {
    id: "fina",
    value: "Fina",
    hint: "moka o espresso",
  },
  {
    id: "media",
    value: "Media",
    hint: "cafetera de goteo",
  },
  {
    id: "gruesa",
    value: "Gruesa",
    hint: "prensa francesa o cold brew",
  },
  {
    id: "grano",
    value: "En grano",
    hint: "molerlo en casa",
  },
];
