import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { JSDOM } from "jsdom";

// FMC-0046: BlogPost.tsx sanea el HTML del post con DOMPurify.sanitize, que
// sin un window global no es una función (solo la fábrica UMD) — revienta el
// build de Astro en vez de en el navegador. Antes de que nada más cargue, se
// le da un window/document reales (jsdom), que es justo lo que ya usan los
// tests con jest-environment-jsdom: ni IntersectionObserver ni ResizeObserver
// existen ahí, así que useRevealOnScroll/Rail siguen cayendo a su valor
// seguro de siempre, sin tocar esos hooks.
//
// matchMedia sí hay que ponerlo a mano: jsdom no lo implementa (undefined,
// ni siquiera la función), y mientras nuestro useMediaQuery.ts comprueba que
// sea función antes de llamarlo, el de @restart/hooks que usa React-Bootstrap
// (Offcanvas del filtro de /tienda) no — invoca targetWindow.matchMedia(query)
// a secas y revienta. El talón siempre dice que no coincide ningún media
// query, el mismo resultado al que ya caían los dos hooks cuando no existía
// en absoluto.
if (typeof globalThis.window === "undefined") {
  const { window } = new JSDOM("");
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
  globalThis.window = window;
  globalThis.document = window.document;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Mismo archivo que leía dotenv-webpack para npm start/npm run build
// (astro build pone NODE_ENV=production, astro dev lo deja en development).
const envFile =
  process.env.NODE_ENV === "production"
    ? ".env.production"
    : ".env.development";
const { parsed: env = {} } = dotenv.config({
  path: path.resolve(__dirname, envFile),
});

// FMC-0046: mismos alias que tsconfig.json, para que los componentes React
// existentes se importen igual desde un .astro.
export default defineConfig({
  output: "static",
  site: "https://flormoradocafe.com",
  // astro-src y no src: Astro trata cualquier .ts/.tsx dentro de <srcDir>/pages
  // como ruta propia (no solo los .astro), y choca con las carpetas de las
  // páginas de React Router que siguen viviendo en src/pages/ (Blog.tsx,
  // Panel.tsx...) — son componentes, no rutas de Astro. Los .astro delgados
  // viven aparte; los componentes React se siguen importando desde src/ con
  // los mismos alias de siempre (hallazgo del spike, FMC-0046).
  srcDir: "./astro-src",
  // Las fichas del catálogo anterior a los tamaños (FMC-0049): siguen en Google y en
  // enlaces compartidos, y ninguna equivale a un café de ahora.
  redirects: {
    "/tienda/FLORMORADO340": "/tienda/",
    "/tienda/FLORMORADO500": "/tienda/",
    "/tienda/FLORMORADO2500": "/tienda/",
    "/tienda/FLORMORADO3000": "/tienda/",
  },
  integrations: [
    react(),
    // FMC-0046 (Fase 8): sitemap.xml real a partir de las rutas que de verdad
    // generó el build — checkout, panel y cuenta no tienen valor de SEO y
    // además llevan Disallow en robots.txt, así que tampoco van en el sitemap.
    sitemap({
      filter: (page) =>
        !page.includes("/checkout") &&
        !page.includes("/panel") &&
        !page.includes("/cuenta"),
    }),
  ],
  vite: {
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
        "@components": path.resolve(__dirname, "src/components"),
        "@pages": path.resolve(__dirname, "src/pages"),
        "@assets": path.resolve(__dirname, "src/assets"),
      },
    },
    // Mismos nombres que leía dotenv-webpack antes de retirarse (SDK_CNFCT,
    // ORDERS_API_URL, TURNSTILE_SITE_KEY): reemplazo textual de process.env.X,
    // sin tocar el código que los lee ni pedirles el prefijo PUBLIC_ que
    // exige Astro.
    define: {
      "process.env.SDK_CNFCT": JSON.stringify(env.SDK_CNFCT || ""),
      "process.env.ORDERS_API_URL": JSON.stringify(env.ORDERS_API_URL || ""),
      "process.env.TURNSTILE_SITE_KEY": JSON.stringify(
        env.TURNSTILE_SITE_KEY || "",
      ),
    },
  },
});
