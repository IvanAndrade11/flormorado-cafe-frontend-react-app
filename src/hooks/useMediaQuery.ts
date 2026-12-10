import { useSyncExternalStore } from "react";

/**
 * Responde a una media query desde JavaScript, para lo que el CSS no puede
 * decidir solo: si un video arranca, o si se pinta el menú de escritorio.
 *
 * `useSyncExternalStore`, no `useState`+efecto: con Astro, este componente se
 * puede renderizar primero en el servidor (sin `matchMedia` real, ver el talón
 * de `astro.config.mjs`) y después hidratarse en el navegador real. Leer
 * `matchMedia` una sola vez al montar —como hacía esta función antes de
 * FMC-0046— deja clavado el valor del servidor: React detecta el
 * desajuste entre lo que pintó el servidor y lo que pintaría el cliente, pero
 * para un atributo como el `src` de un `<video>` no lo corrige ("this won't
 * be patched up"), así que en el celular se quedaba con el video de
 * escritorio. `getServerSnapshot` le da al servidor el mismo valor seguro de
 * siempre (`false`, como cuando no existe `matchMedia`), y ya en el
 * navegador, tras hidratar, `getSnapshot` fuerza una re-sincronización real
 * con el valor del dispositivo — un cambio de estado de verdad, no un parche
 * de hidratación, así que sí dispara el remonte del `<video>`.
 */
export const useMediaQuery = (query: string): boolean => {
  const getSnapshot = () =>
    typeof window.matchMedia === "function" && window.matchMedia(query).matches;

  const subscribe = (onStoreChange: () => void) => {
    if (typeof window.matchMedia !== "function") return () => {};

    const list = window.matchMedia(query);
    list.addEventListener("change", onStoreChange);
    return () => list.removeEventListener("change", onStoreChange);
  };

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
};
