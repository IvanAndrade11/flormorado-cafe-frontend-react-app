import "./PurposeScenes.scss";

import React from "react";

import { StoryCards, StorySectionBody } from "@/components/section";
import { IStoryImage, IStorySection } from "@/types/components";
import { useActiveScene } from "./useActiveScene";

const SceneImage: React.FC<{ image: IStoryImage }> = ({ image }) => (
  <figure className="fmc-scene__media">
    <img src={image.src} alt={image.alt} />
  </figure>
);

/**
 * La frase de entrada y las secciones, una por pantalla: al bajar, cada una se
 * desvanece y la siguiente aparece en el mismo sitio. La última ya no se va, y
 * desde ella la página sigue como cualquier otra.
 *
 * Quien pidió menos movimiento las ve una debajo de otra (ver la hoja de
 * estilos).
 */
export const PurposeScenes: React.FC<{
  lead: string;
  leadImage: IStoryImage;
  sections: IStorySection[];
}> = ({ lead, leadImage, sections }) => {
  const { ref, active, isReady, isSettled } = useActiveScene();

  // Sin estado hasta que el componente corre en el navegador: con él, la hoja
  // de estilos oculta las demás secciones.
  const stateOf = (index: number) =>
    !isReady
      ? undefined
      : index === active
        ? "active"
        : index < active
          ? "past"
          : "next";

  return (
    <div className="fmc-scenes" data-settled={isSettled} ref={ref}>
      <section className="fmc-scene fmc-scene--lead" data-state={stateOf(0)}>
        <div className="fmc-scene__stage">
          <p className="fmc-scene__lead">{lead}</p>
          <SceneImage image={leadImage} />

          {/* Con una sola sección en pantalla, nada más dice que hay otras. */}
          <a
            href={`#${sections[0].id}`}
            className="fmc-scene__hint"
            aria-label="Ir a la siguiente sección"
          />
        </div>
      </section>

      {sections.map((section, index) => (
        <section
          key={section.id}
          id={section.id}
          className={`fmc-scene${section.image ? "" : " fmc-scene--solo"}`}
          data-state={stateOf(index + 1)}
        >
          <div className="fmc-scene__stage">
            {section.image && <SceneImage image={section.image} />}

            <div className="fmc-scene__text">
              <StorySectionBody section={section} />
            </div>

            {section.highlightsLayout === "cards" && section.highlights && (
              <StoryCards highlights={section.highlights} />
            )}
          </div>
        </section>
      ))}
    </div>
  );
};
