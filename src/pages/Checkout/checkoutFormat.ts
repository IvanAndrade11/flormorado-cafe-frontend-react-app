import { formatPrice } from "@/utils/constants";

// Espacio que no parte línea: un precio no debe quedar con el "$" en un renglón
// y el número en el siguiente, cosa que pasa en celular.
export const cop = (value: number) => `$\u00a0${formatPrice(value)}`;

/** "martes, 22 de diciembre, 3:45 p. m.", siempre en hora de Colombia. */
export const formatDeadline = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Bogota",
  }).format(new Date(iso));
