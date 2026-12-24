// Tras un paso, lo mínimo antes de aceptar otro: es lo que dura el relevo.
const LOCK_MS = 400;
// Un silencio así de largo entre eventos separa dos gestos.
const GAP_MS = 120;
// Los eventos llegan a tirones; el impulso se mide sumando los de esta ventana.
const WINDOW_MS = 150;
// Empujar sin pausa tanto tiempo ya es querer seguir pasando.
const PUSH_MS = 1000;
// El clic más lento de un mouse en macOS manda 4 px; por debajo de esto es el
// temblor de apoyar los dedos.
const MIN_TRAVEL = 3;
const REST_MS = 400;

/**
 * Distingue un gesto nuevo de la inercia del anterior: un trackpad sigue
 * mandando eventos más de un segundo después de levantar los dedos, y sin esto
 * un solo gesto se saltaría varias secciones.
 *
 * La inercia solo decae y nunca cambia de sentido: si el impulso vuelve a
 * crecer después de caer, o se invierte, alguien hizo otro gesto.
 */
export const createGesture = () => {
  let recent: { size: number; at: number }[] = [];
  let direction = 0;
  let lastAt = -Infinity;
  let spentAt = -Infinity;
  let held = false;
  let peak = 0;
  let floor = Infinity;
  let travel = 0;

  return {
    /**
     * Registra un evento de rueda y dice qué hacer con él: `spent` si es del
     * gesto ya atendido, `weak` si todavía es ruido y `step` si debe avanzar.
     */
    read: (delta: number, now: number): "spent" | "weak" | "step" => {
      const size = Math.abs(delta);
      const gap = now - lastAt;
      const isReversed = Math.sign(delta) !== direction;

      if (isReversed) recent = [];
      recent = recent.filter(({ at }) => now - at < WINDOW_MS);
      recent.push({ size, at: now });
      const push = recent.reduce((sum, event) => sum + event.size, 0);

      travel = isReversed || gap > REST_MS ? size : travel + size;
      direction = Math.sign(delta);
      lastAt = now;

      if (held) {
        const elapsed = now - spentAt;
        const hasFallen = floor <= peak / 2;
        const isNew =
          isReversed ||
          (elapsed >= LOCK_MS &&
            (gap > GAP_MS || (hasFallen && push > floor * 1.5 + 6))) ||
          (elapsed >= PUSH_MS && push >= peak * 0.8);

        if (push > peak) {
          peak = push;
          floor = push;
        }
        floor = Math.min(floor, push);

        if (!isNew) return "spent";
        held = false;
        travel = size;
      }

      return travel < MIN_TRAVEL ? "weak" : "step";
    },
    /** Da el gesto por atendido. */
    spend: (now: number) => {
      held = true;
      spentAt = now;
      peak = 0;
      floor = Infinity;
    },
  };
};
