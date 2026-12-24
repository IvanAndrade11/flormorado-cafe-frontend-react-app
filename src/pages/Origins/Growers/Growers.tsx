import "./Growers.scss";

import React, { useState, useSyncExternalStore } from "react";
import { Nav, Tab } from "react-bootstrap";

import { GrowerPortrait } from "@/components/ui";
import { COFFEE_GROWERS } from "@/utils/constants/content";

import { GrowerProfile } from "./GrowerProfile";

const subscribeToHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

const findGrower = (id: string) => COFFEE_GROWERS.find((g) => g.id === id);

/**
 * Un caficultor a la vez, elegido por su retrato.
 *
 * El `id` del caficultor va en su botón y no en la ficha: es lo que está siempre
 * a la vista, así que `/origenes#<id>` aterriza con el selector arriba y la
 * ficha debajo.
 */
export const Growers: React.FC = () => {
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  const [picked, setPicked] = useState<string | null>(null);

  const current = findGrower(picked ?? hash) ?? COFFEE_GROWERS[0];
  const next =
    COFFEE_GROWERS[
      (COFFEE_GROWERS.indexOf(current) + 1) % COFFEE_GROWERS.length
    ];

  const select = (id: string | null) => {
    if (!id) return;
    setPicked(id);
    // Para que la dirección se pueda compartir, sin llenar el historial.
    window.history.replaceState(window.history.state, "", `#${id}`);
  };

  const goToNext = () => {
    select(next.id);
    // El botón queda al final de la ficha: sin volver arriba, la siguiente
    // empezaría a leerse por el final.
    const tab = document.getElementById(next.id);
    tab?.focus({ preventScroll: true });
    tab?.scrollIntoView();
  };

  return (
    <section id="caficultores" className="fmc-origin-growers">
      <h2 className="fmc-origin-growers__title">
        Nuestros caficultores aliados
      </h2>

      <Tab.Container
        activeKey={current.id}
        onSelect={select}
        generateChildId={(key, type) =>
          type === "tab" ? String(key) : `ficha-${key}`
        }
      >
        <Nav className="fmc-origin-growers__picker" aria-label="Caficultores">
          {COFFEE_GROWERS.map((grower) => (
            <Nav.Link
              key={grower.id}
              as="button"
              type="button"
              eventKey={grower.id}
              className="fmc-origin-growers__tab"
            >
              <GrowerPortrait grower={grower} />
              <span>
                <span className="fmc-origin-growers__tab-name">
                  {grower.name}
                </span>
                <span className="fmc-origin-growers__tab-farm">
                  {grower.farm ?? grower.town}
                </span>
              </span>
            </Nav.Link>
          ))}
        </Nav>

        <Tab.Content>
          {COFFEE_GROWERS.map((grower) => (
            <Tab.Pane key={grower.id} eventKey={grower.id} transition={false}>
              <GrowerProfile grower={grower} />
            </Tab.Pane>
          ))}
        </Tab.Content>
      </Tab.Container>

      <button
        type="button"
        className="fmc-origin-growers__next"
        onClick={goToNext}
      >
        Conoce a {next.name} <span aria-hidden="true">→</span>
      </button>
    </section>
  );
};
