import { Contact } from "@/pages/Contact";
import { withMemoryRouter } from "./withMemoryRouter";

// client:load en el .astro: el formulario necesita JS desde el primer pintado.
export const ContactIsland = withMemoryRouter(Contact);
