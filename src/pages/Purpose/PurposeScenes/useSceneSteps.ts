import { useEffect } from "react";

import { createGesture } from "./gesture";
import { anchorLine, sceneIndex } from "./sceneIndex";

// Lo que puede tardar en llegar un desplazamiento suave.
const TRAVEL_MS = 700;

const KEYS: Record<string, number> = {
  ArrowDown: 1,
  PageDown: 1,
  " ": 1,
  ArrowUp: -1,
  PageUp: -1,
};

/**
 * Entre qué posiciones de scroll se lee una sección completa. `fits` es que se
 * ve entera sin recorrerla, contando el hueco que deja la cabecera al
 * esconderse: ahí ningún gesto se gasta en moverla unos pocos píxeles.
 */
const rangeOf = (scene: HTMLElement) => {
  const stage = scene.firstElementChild as HTMLElement;
  const header =
    anchorLine() + (parseFloat(getComputedStyle(scene).scrollMarginTop) || 0);
  const start = Math.max(
    0,
    window.scrollY + scene.getBoundingClientRect().top - header,
  );
  const overflow = Math.max(
    0,
    stage.offsetHeight - (window.innerHeight - header),
  );

  return { start, end: start + overflow, fits: overflow <= header };
};

/**
 * Un gesto de rueda, trackpad o teclado pasa exactamente una sección, igual al
 * bajar que al subir. Un texto más alto que la pantalla se recorre primero, y
 * desde la última sección hacia abajo el scroll es el de siempre.
 *
 * El dedo no pasa por aquí: su scroll nativo ya recorre el tramo de un gesto.
 */
export const useSceneSteps = (root: HTMLElement | null) => {
  useEffect(() => {
    if (!root) return;

    const scenes = Array.from(root.children) as HTMLElement[];
    const gesture = createGesture();
    // A dónde va el último paso: si llega otro gesto antes de terminar, se
    // cuenta desde ahí y no desde la posición a medio camino.
    let goal: { index: number; top: number; at: number } | null = null;

    // La hoja de estilos decide si hay escenas; aquí no se repite la condición.
    const enabled = () => {
      const stage = scenes[0]?.firstElementChild;
      return !!stage && getComputedStyle(stage).position === "sticky";
    };

    const targetOf = (direction: number, distance: number, now: number) => {
      const isMoving = !!goal && now - goal.at < TRAVEL_MS;
      const index = goal && isMoving ? goal.index : sceneIndex(scenes);
      const current = goal && isMoving ? goal.top : window.scrollY;
      const { start, end, fits } = rangeOf(scenes[index]);
      const isLast = index === scenes.length - 1;

      if (direction > 0) {
        if (isLast) return null;
        const left = end - current;
        if (left > 1 && !fits)
          return distance < left ? null : { index, top: end, isNext: false };
        const next = rangeOf(scenes[index + 1]);
        const nextIsLast = index + 1 === scenes.length - 1;
        return {
          index: index + 1,
          top: next.fits && !nextIsLast ? next.end : next.start,
          isNext: true,
        };
      }

      const from = isLast ? current : Math.min(current, end);
      if (from - start > 1 && (isLast || !fits))
        return distance < from - start
          ? null
          : { index, top: start, isNext: false };
      if (index === 0) return null;
      const previous = rangeOf(scenes[index - 1]);
      return {
        index: index - 1,
        top: previous.fits ? previous.start : previous.end,
        isNext: false,
      };
    };

    /** Lleva la página a su destino, o la deja al navegador si no hay uno. */
    const step = (event: Event, delta: number, canMove: boolean) => {
      const now = event.timeStamp;
      const target = targetOf(Math.sign(delta), Math.abs(delta), now);
      if (!target) {
        goal = null;
        return;
      }

      event.preventDefault();
      if (!canMove) return;

      gesture.spend(now);
      goal = { index: target.index, top: target.top, at: now };
      // Al pasar a la siguiente las dos secciones están fijas y el salto no se
      // ve. En los demás casos el contenido sí se mueve con la página.
      window.scrollTo({
        top: target.top,
        behavior: target.isNext ? "instant" : "smooth",
      });
    };

    const isOverlay = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest(".offcanvas, .modal");

    const onWheel = (event: WheelEvent) => {
      const { deltaX, deltaY } = event;
      // `ctrlKey` es el zoom de pellizco. Lo no cancelable ya lo está moviendo
      // el navegador, y corregirlo a medio camino da saltos.
      if (!event.cancelable || event.ctrlKey || isOverlay(event.target)) return;
      if (!deltaY || Math.abs(deltaX) > Math.abs(deltaY) || !enabled()) return;

      const reading = gesture.read(deltaY, event.timeStamp);
      if (reading === "spent") event.preventDefault();
      else step(event, deltaY, reading === "step");
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const direction = KEYS[event.key];
      if (!direction || event.defaultPrevented || isOverlay(event.target))
        return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (
        event.target instanceof Element &&
        event.target.closest("button, input, select, textarea")
      )
        return;
      if (!enabled()) return;

      const distance = event.key.startsWith("Arrow")
        ? 40
        : window.innerHeight * 0.9;
      const isBack = event.key === " " && event.shiftKey;
      // Con la tecla sostenida el navegador la repite sin parar.
      step(event, distance * (isBack ? -1 : direction), !event.repeat);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [root]);
};
