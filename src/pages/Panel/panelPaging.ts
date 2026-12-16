// Los mismos topes que `/admin/*` en el backend: 50 por defecto, 200 como máximo.
export const PAGE_SIZE = 50;
export const MAX_PAGE_SIZE = 200;

// Con paginación por posición, un pedido nuevo corre la lista y la página siguiente repite una fila.
export const appendById = <T extends { id: string | number }>(
  current: T[],
  next: T[],
): T[] => {
  const seen = new Set(current.map((item) => item.id));
  return [...current, ...next.filter((item) => !seen.has(item.id))];
};

// Tras una acción se recargan las filas que ya se veían, para no devolver al negocio a la primera página.
export const refreshLimit = (shown: number) =>
  Math.min(Math.max(shown, PAGE_SIZE), MAX_PAGE_SIZE);
