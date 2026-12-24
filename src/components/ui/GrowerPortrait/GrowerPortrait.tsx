import "./GrowerPortrait.scss";

import React from "react";

import { ICoffeeGrower } from "@/types/configCat";

const getInitials = (name: string): string =>
  name
    .split(" ")
    .slice(0, 2)
    .map(([initial]) => initial)
    .join("");

/**
 * Decorativo mientras el nombre esté escrito al lado. Donde el retrato va solo,
 * `alt` dice quién es.
 */
export const GrowerPortrait: React.FC<{
  grower: ICoffeeGrower;
  alt?: string;
}> = ({ grower: { name, img }, alt = "" }) =>
  img ? (
    <img src={img} alt={alt} loading="lazy" className="fmc-grower-portrait" />
  ) : (
    <span className="fmc-grower-portrait" aria-hidden="true">
      {getInitials(name)}
    </span>
  );
