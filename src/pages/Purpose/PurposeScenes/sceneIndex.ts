// Holgura sobre el punto donde se detienen las anclas, para que un salto a una
// sección caiga siempre dentro de ella.
const SLACK = 8;

/** Donde se detienen las anclas: ya viene en px y trae el alto de la cabecera. */
export const anchorLine = () =>
  parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;

/** La sección en escena: la última cuyo inicio ya llegó bajo la cabecera. */
export const sceneIndex = (scenes: Element[]) => {
  const line = anchorLine() + SLACK;

  return scenes.reduce(
    (current, scene, index) =>
      scene.getBoundingClientRect().top <= line ? index : current,
    0,
  );
};
