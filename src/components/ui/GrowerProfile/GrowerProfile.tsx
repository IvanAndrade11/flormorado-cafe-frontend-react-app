import "./GrowerProfile.scss";

import React from "react";

import { ICoffeeGrower } from "@/types/configCat";
import { icons, URLS } from "@/utils/constants";

import { GrowerPhotos } from "./GrowerPhotos";
import { GrowerPortrait } from "../GrowerPortrait/GrowerPortrait";

interface IGrowerFact {
  label: string;
  value?: string | number;
}

const onlyKnown = (facts: IGrowerFact[]) => facts.filter(({ value }) => value);

const getStats = (grower: ICoffeeGrower) =>
  onlyKnown([
    {
      label: "metros de altitud",
      value: grower.altitude?.toLocaleString("es-CO"),
    },
    { label: "plantas de café", value: grower.plants },
    { label: "cosechas", value: grower.harvests },
    { label: "personas recolectan", value: grower.pickers },
  ]);

const getSteps = (grower: ICoffeeGrower) =>
  onlyKnown([
    { label: "Variedad", value: grower.varieties?.join(" y ") },
    { label: "Proceso", value: grower.process },
    {
      label: "Fermentación",
      value: grower.fermentationHours && `${grower.fermentationHours} horas`,
    },
    { label: "Secado", value: grower.drying },
    { label: "Perfil de taza", value: grower.cupProfile },
  ]);

export const GrowerProfile: React.FC<{
  grower: ICoffeeGrower;
  /** Se apaga en la página de su café, donde el enlace no llevaría a nada. */
  showCoffeeLink?: boolean;
}> = ({ grower, showCoffeeLink = true }) => {
  const stats = getStats(grower);
  const steps = getSteps(grower);

  return (
    <article className="fmc-grower">
      <header className="fmc-grower__header">
        <GrowerPortrait grower={grower} />
        <div>
          <p className="fmc-grower__place">
            {grower.town}, {grower.department}
          </p>
          <h3 className="fmc-grower__name">{grower.name}</h3>
          {grower.farm && (
            <p className="fmc-grower__farm">Finca {grower.farm}</p>
          )}
        </div>
        {showCoffeeLink && grower.productId && (
          <a
            href={`${URLS.store}/${grower.productId}`}
            className="fmc-grower__coffee"
          >
            Probar su café
          </a>
        )}
      </header>

      <div className="fmc-grower__body">
        {grower.headline && (
          <p className="fmc-grower__headline">{grower.headline}</p>
        )}

        {stats.length > 0 && (
          <dl className="fmc-grower__stats">
            {stats.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="fmc-grower__story">
          {grower.story ? (
            grower.story.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))
          ) : (
            <p>Muy pronto te contaremos su historia.</p>
          )}
        </div>

        <GrowerPhotos grower={grower} />

        {steps.length > 0 && (
          <>
            <h4 className="fmc-grower__subtitle">Así trabaja su café</h4>
            <dl className="fmc-grower__steps">
              {steps.map(({ label, value }) => (
                <div key={label}>
                  <dt>
                    <img
                      src={icons.GrainCoffee}
                      alt=""
                      width={18}
                      height={18}
                    />
                    {label}
                  </dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>
    </article>
  );
};
