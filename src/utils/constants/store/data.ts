import { OrderId } from "@/types/store";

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

export const CAFE_FILTERS = [
  // Los ids son los de `ORIGINS`, que es de donde sale el departamento de cada
  // producto: no hay un campo `department` en el catálogo.
  {
    id: "department",
    value: "Departamento",
    options: [
      {
        id: "boyaca",
        value: "Boyacá",
      },
      {
        id: "caldas",
        value: "Caldas",
      },
      {
        id: "tolima",
        value: "Tolima",
      },
    ],
  },
  {
    id: "brand",
    value: "Marca",
    options: [
      {
        id: "flormorado",
        value: "Flormorado",
      },
    ],
  },
  {
    id: "size",
    value: "Tamaño",
    options: [
      {
        id: "250",
        value: "250 g",
      },
      {
        id: "340",
        value: "340 g",
      },
      {
        id: "500",
        value: "500 g",
      },
      {
        id: "3000",
        value: "3000 g",
      },
    ],
  },
  {
    id: "origin",
    value: "Origen",
    options: [
      {
        id: "somondoco",
        value: "Somondoco",
      },
    ],
  },
  {
    id: "variety",
    value: "Variedad",
    options: [
      {
        id: "Castillo",
        value: "Castillo",
      },
      {
        id: "Arábico",
        value: "Arábico",
      },
      {
        id: "Caturra",
        value: "Caturra",
      },
      {
        id: "Blend",
        value: "Blend",
      },
      {
        id: "Otros",
        value: "Otros",
      },
    ],
  },
  // {
  //   id: "profile",
  //   value: "Perfil de taza",
  //   options: [
  //     {
  //       id: "balanced",
  //       value: "Balanceado",
  //     },
  //     {
  //       id: "strong",
  //       value: "Fuerte",
  //     },
  //     {
  //       id: "soft",
  //       value: "Suave",
  //     },
  //   ],
  // },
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
