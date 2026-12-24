import { useEffect, useState } from "react";

import { sceneIndex } from "./sceneIndex";
import { useSceneSteps } from "./useSceneSteps";

// Mientras la página termina de armarse se corrige el salto a la ancla.
const SETTLE_MS = 3000;

/**
 * Dice cuál de las secciones hijas del contenedor está en escena: la última
 * cuyo inicio ya llegó debajo de la cabecera.
 *
 * Aquí el scroll solo se lee; quien lo mueve es `useSceneSteps`. También mide
 * cada escenario y deja su alto en `--scene-h`: la hoja de estilos lo necesita
 * para que un texto más alto que la pantalla se recorra entero antes de
 * quedarse fijo.
 */
export const useActiveScene = () => {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [active, setActive] = useState(0);
  const [isSettled, setIsSettled] = useState(false);
  useSceneSteps(root);

  // Dos cuadros: el primero pinta las secciones ya ocultas, y solo después se
  // permiten las transiciones.
  useEffect(() => {
    if (!root) return;
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => setIsSettled(true));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [root]);

  useEffect(() => {
    if (!root) return;

    const scenes = Array.from(root.children);
    let frame = 0;

    const measure = () => {
      frame = 0;
      setActive(sceneIndex(scenes));
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    const sizes =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver((entries) => {
            entries.forEach(({ target }) => {
              const stage = target as HTMLElement;
              stage.style.setProperty("--scene-h", `${stage.offsetHeight}px`);
            });
            schedule();
          });
    scenes.forEach((scene) => {
      if (scene.firstElementChild) sizes?.observe(scene.firstElementChild);
    });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      sizes?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [root]);

  // La cabecera es otra isla y puede montarse después de que el navegador ya
  // saltó a la ancla: empuja todo hacia abajo y dejaría en escena la sección
  // anterior. Se corrige hasta que el visitante mueva la página.
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    const page = document.querySelector(".fm-container");
    if (!root || !target || !page || !root.contains(target)) return;
    if (typeof ResizeObserver === "undefined") return;

    // `instant`: Bootstrap anima todo salto, y una animación a mitad de carga se
    // corta y deja la página arriba.
    const observer = new ResizeObserver(() => {
      target.scrollIntoView({ behavior: "instant" });
      // El plazo corre desde el primer aviso y no desde el montaje: en una
      // pestaña de fondo no hay avisos hasta que alguien la mira.
      timer ??= window.setTimeout(release, SETTLE_MS);
    });
    const release = () => observer.disconnect();
    let timer: number | undefined;
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

    observer.observe(page);
    events.forEach((name) =>
      window.addEventListener(name, release, { once: true, passive: true }),
    );

    return () => {
      release();
      events.forEach((name) => window.removeEventListener(name, release));
      window.clearTimeout(timer);
    };
  }, [root]);

  return { ref: setRoot, active, isReady: root !== null, isSettled };
};
