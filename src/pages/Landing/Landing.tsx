import React from "react";

import {
  Hero,
  CoffeeGrowers,
  CategoryCarousel,
  ProductCarousel,
} from "@/components/section";

export const Landing: React.FC = () => {
  return (
    <>
      <Hero />

      <ProductCarousel />

      <CoffeeGrowers />

      <CategoryCarousel />
    </>
  );
};
