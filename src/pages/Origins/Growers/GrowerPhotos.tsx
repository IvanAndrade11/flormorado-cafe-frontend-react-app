import React from "react";

import { Rail } from "@/components/ui";
import { ICoffeeGrower } from "@/types/configCat";

/** Las fotos de su finca, en la misma pista que el café de la portada. */
export const GrowerPhotos: React.FC<{ grower: ICoffeeGrower }> = ({
  grower: { name, photos },
}) => {
  if (!photos?.length) return null;

  return (
    <div className="fmc-grower__photos">
      <Rail label={`fotos de ${name}`}>
        {photos.map(({ url, alt }, index) => (
          <li key={url} className="fmc-rail__item">
            <img
              src={url}
              alt={alt ?? `Foto ${index + 1} de ${name}`}
              loading="lazy"
            />
          </li>
        ))}
      </Rail>
    </div>
  );
};
