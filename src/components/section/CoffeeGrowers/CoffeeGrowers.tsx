import "./CoffeeGrowers.scss";

import React, { useEffect, useMemo } from "react";

import { GrowerPortrait } from "@/components/ui";
import { URLS } from "@/utils/constants";
import { setLoader } from "@/utils/constants/redux/sets";
import { ICoffeeGrower } from "@/types/configCat";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { useAppSelector } from "@/app/providers/redux";

export const CoffeeGrowers: React.FC = () => {
  const { coffeeGrowers } = useAppSelector((state) => state.main.flags);

  const { ref, revealClassName, suppressHydrationWarning } =
    useRevealOnScroll<HTMLElement>();

  const growers = useMemo<ICoffeeGrower[]>(() => {
    if (!coffeeGrowers) return [];
    const { growers: list } = JSON.parse(coffeeGrowers) as {
      growers: ICoffeeGrower[];
    };
    return list;
  }, [coffeeGrowers]);

  useEffect(() => {
    setLoader(!coffeeGrowers);
  }, [coffeeGrowers]);

  if (growers.length === 0) return null;

  return (
    <section
      id="caficultores"
      ref={ref}
      className={revealClassName}
      suppressHydrationWarning={suppressHydrationWarning}
    >
      <div className="fmc-growers">
        <div className="container">
          <h2 className="fmc-growers__title">
            Conoce nuestros caficultores aliados
          </h2>

          <ul className="fmc-growers__list">
            {growers.map((grower) => (
              <li key={grower.id}>
                <a
                  href={`${URLS.origins}#${grower.id}`}
                  className="fmc-growers__link"
                >
                  <GrowerPortrait grower={grower} />
                  <span className="fmc-growers__name">{grower.name}</span>
                  <span className="fmc-growers__place">
                    {grower.town}, {grower.department}
                  </span>
                  <span className="fmc-growers__more">Conocer más</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
