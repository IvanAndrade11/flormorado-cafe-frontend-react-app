import "./InfiniteCarousel.scss";

import React, { useEffect, useMemo } from "react";

import { setLoader } from "@/utils/constants/redux/sets";
import { ICoffeeGrower } from "@/types/configCat";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";
import { useAppSelector } from "@/app/providers/redux";

// Ancho de cada retrato más su separación, en píxeles. El CSS lo lee de aquí
// para calcular lo que mide la pista: antes iba escrito a mano para ocho
// caficultores y el flag trae cinco, así que el bucle no cerraba donde debía.
const CARD_WIDTH = 276;

export const InfiniteCarousel: React.FC = () => {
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

  // La lista va duplicada para que el bucle no tenga costura: la animación
  // recorre la primera mitad y vuelve al principio sin que se note.
  const track = [...growers, ...growers];

  return (
    <section
      id="infinite-carousel"
      ref={ref}
      className={revealClassName}
      suppressHydrationWarning={suppressHydrationWarning}
    >
      <div className="fmc-growers">
        <h2 className="fmc-growers__title">
          Conoce nuestros caficultores aliados
        </h2>

        <div className="fmc-growers__viewport">
          <ul
            className="fmc-growers__track"
            style={{ width: `${track.length * CARD_WIDTH}px` }}
          >
            {track.map((grower, index) => (
              <li
                key={index}
                className="fmc-growers__item"
                // La segunda vuelta es la misma gente: para un lector de
                // pantalla sería repetir la lista entera.
                aria-hidden={index >= growers.length}
              >
                <img
                  src={grower.img}
                  alt={`${grower.name}, caficultor aliado de Flormorado Café`}
                  loading="lazy"
                />
                <span>{grower.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
