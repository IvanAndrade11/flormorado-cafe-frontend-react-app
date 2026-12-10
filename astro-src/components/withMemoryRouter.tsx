import type { ComponentType } from "react";
import { StaticRouter } from "./StaticRouter";

// FMC-0046: <Link>/useNavigate necesitan un Router ancestro incluso sin
// hidratar (Astro renderiza a HTML igual) — ver StaticRouter.tsx para por qué
// no es MemoryRouter. La composición vive en una función de React, no en un
// .astro, porque Astro no comparte contexto entre tags anidados en su
// plantilla.
export const withMemoryRouter = <P extends object>(
  Component: ComponentType<P>,
) => {
  const Wrapped = ({ pathname, ...props }: P & { pathname: string }) => (
    <StaticRouter pathname={pathname}>
      <Component {...(props as P)} />
    </StaticRouter>
  );
  return Wrapped;
};
