import { IStoreProduct } from "@/types/configCat";
import { formatSize } from "./product";

export interface IProductStep {
  id: string;
  term: string;
  value: string;
  // Qué significa ese valor. Opcional: un valor que el catálogo traiga y aquí
  // no esté explicado se muestra sin explicación, no se esconde.
  hint?: string;
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

const VARIETY_HINTS: Record<string, string> = {
  blend:
    "Mezcla de variedades del mismo origen, buscando una taza estable durante todo el año.",
  arabico:
    "Arábica, la especie de los cafés finos: más dulce y aromática que la robusta, y más delicada de cultivar.",
  castillo:
    "Variedad colombiana resistente a la roya, de taza dulce y acidez media.",
  caturra:
    "Variedad de porte bajo y maduración temprana, apreciada por su acidez brillante.",
};

const BENEFIT_HINTS: Record<string, string> = {
  lavado:
    "Se despulpa, fermenta y lava para quitarle el mucílago. Es el beneficio que deja la taza más limpia y la acidez más definida.",
  honey:
    "Se despulpa, pero se seca con parte del mucílago pegado al grano: suma dulzor y cuerpo.",
  miel: "Se despulpa, pero se seca con parte del mucílago pegado al grano: suma dulzor y cuerpo.",
  natural:
    "Se seca la cereza entera, sin despulpar, y el grano toma notas frutales más intensas.",
};

const ROAST_HINTS: Record<string, string> = {
  clara:
    "Tueste claro: respeta la acidez y las notas florales o frutales del origen.",
  media:
    "Tueste medio: el punto en que el dulzor y la acidez del origen se equilibran, sin notas a quemado.",
  oscura:
    "Tueste oscuro: más cuerpo y amargor, con notas a cacao que pesan más que el origen.",
};

// El secado viene escrito libre y suele combinar método y lugar («Marquesina -
// Sol»), así que se busca por lo que contiene y no por igualdad.
const getDryingHint = (value: string): string | undefined => {
  const drying = normalize(value);

  if (drying.includes("marquesina"))
    return "Secado al sol bajo marquesina: el techo lo protege de la lluvia, así que el grano pierde humedad despacio y por igual.";
  if (drying.includes("sol") || drying.includes("patio"))
    return "Secado al sol: el método tradicional, lento y pendiente del clima.";
  if (drying.includes("mecanic") || drying.includes("silo"))
    return "Secado mecánico: aire caliente forzado, más rápido y sin depender del clima.";

  return undefined;
};

const FERMENTATION_HINT =
  "Las horas que la cereza fermenta antes de lavarse, con la temperatura vigilada: de ahí sale buena parte del dulzor y de las notas frutales.";

// Diez gramos por taza es la medida de referencia de la SCA (55 g por litro).
const GRAMS_PER_CUP = 10;

/** "340" -> 34, para poder decir cuánto rinde cada tamaño. */
export const getCups = (size: string): number | undefined => {
  const grams = Number(size);
  if (!Number.isFinite(grams) || grams <= 0) return undefined;

  return Math.round(grams / GRAMS_PER_CUP);
};

const getSizesHint = (product: IStoreProduct): string | undefined => {
  const cups = product.sizes
    .map((option) => getCups(option.size))
    .filter((value) => value !== undefined);
  if (cups.length === 0) return undefined;

  const min = Math.min(...cups);
  const max = Math.max(...cups);
  const range = min === max ? `unas ${min}` : `entre ${min} y ${max}`;

  return `Alcanza para ${range} tazas, calculando ${GRAMS_PER_CUP} g por taza.`;
};

/**
 * Lo que le pasó a este café, en orden: de la mata a la bolsa.
 *
 * El catálogo ya trae los datos; lo que faltaba era qué significan. «Marquesina
 * - Sol» o «14 horas» no le dicen nada a quien va a comprar café, y era la
 * mitad de la ficha técnica.
 */
export const getProductJourney = (product: IStoreProduct): IProductStep[] =>
  [
    {
      id: "variedad",
      term: "Variedad",
      value: product.variety,
      hint: VARIETY_HINTS[normalize(product.variety || "")],
    },
    {
      id: "beneficio",
      term: "Beneficio",
      value: product.process.benefit,
      hint: BENEFIT_HINTS[normalize(product.process.benefit || "")],
    },
    {
      id: "fermentacion",
      term: "Fermentación controlada",
      value: product.process.controlledFermentation,
      hint: FERMENTATION_HINT,
    },
    {
      id: "secado",
      term: "Secado",
      value: product.process.drying,
      hint: getDryingHint(product.process.drying || ""),
    },
    {
      id: "tostion",
      term: "Tostión",
      value: product.roastOptions,
      hint: ROAST_HINTS[normalize(product.roastOptions || "")],
    },
    {
      id: "presentacion",
      term: "Presentación",
      value: product.sizes.map(({ size }) => formatSize(size)).join(" · "),
      hint: getSizesHint(product),
    },
  ].filter((step) => step.value?.trim());
