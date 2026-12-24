import "./GrowerPortrait.scss";

import React from "react";

import { ICoffeeGrower } from "@/types/configCat";

const getInitials = (name: string): string =>
  name
    .split(" ")
    .slice(0, 2)
    .map(([initial]) => initial)
    .join("");

/** Decorativo en los dos casos: el nombre va siempre escrito al lado. */
export const GrowerPortrait: React.FC<{ grower: ICoffeeGrower }> = ({
  grower: { name, img },
}) =>
  img ? (
    <img src={img} alt="" loading="lazy" className="fmc-grower-portrait" />
  ) : (
    <span className="fmc-grower-portrait" aria-hidden="true">
      {getInitials(name)}
    </span>
  );
