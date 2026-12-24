import { AccountRequestError } from "@/services/account";

const PRODUCT_UNAVAILABLE =
  "Ese café no está disponible para suscripción en este momento.";

const GATEWAY_UNAVAILABLE =
  "No pudimos confirmar el cambio con Mercado Pago. Espera unos minutos y revisa aquí cómo quedó antes de intentarlo otra vez.";

const STALE =
  "Tu suscripción cambió mientras tanto. Ya la pusimos al día: revísala e inténtalo de nuevo.";

const CHANGE_MESSAGES: Record<string, string> = {
  datos_invalidos: "Algunos datos no pasaron la validación. Revísalos.",
  producto_inexistente: PRODUCT_UNAVAILABLE,
  producto_agotado: PRODUCT_UNAVAILABLE,
  producto_sin_suscripcion: PRODUCT_UNAVAILABLE,
  monto_no_coincide:
    "Ese café ya no cuesta lo mismo que tu suscripción, así que no se puede cambiar por él.",
  accion_invalida: STALE,
  suscripcion_cambio: STALE,
  pasarela_no_disponible: GATEWAY_UNAVAILABLE,
  catalogo_no_disponible:
    "No pudimos consultar el catálogo y no cambiamos nada. Inténtalo de nuevo en un momento.",
  demasiadas_peticiones:
    "Hiciste varias solicitudes seguidas. Espera un minuto e inténtalo de nuevo.",
};

const UNKNOWN =
  "No pudimos completar la solicitud. Revisa tu conexión y mira aquí cómo quedó antes de intentarlo otra vez.";

export const errorCode = (error: unknown): string | undefined =>
  error instanceof AccountRequestError ? error.code : undefined;

/** Qué decirle al cliente cuando un cambio en su suscripción no se pudo hacer. */
export const changeErrorMessage = (error: unknown): string =>
  CHANGE_MESSAGES[errorCode(error) ?? ""] ?? UNKNOWN;

/** El cambio no se hizo porque lo que se ve en pantalla ya no es lo vigente. */
export const isStale = (error: unknown): boolean =>
  ["accion_invalida", "suscripcion_cambio"].includes(errorCode(error) ?? "");
