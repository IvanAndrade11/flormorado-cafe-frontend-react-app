# ☕ Flormorado Café — Frontend

> Aplicación web e-commerce para **Flormorado Café**, una marca colombiana de café de especialidad y productos artesanales. Desplegada en producción en [flormoradocafe.com](https://flormoradocafe.com).

---

## 📋 Tabla de contenido

- [Descripción del proyecto](#-descripción-del-proyecto)
- [Tecnologías principales](#-tecnologías-principales)
- [Arquitectura del proyecto](#-arquitectura-del-proyecto)
- [Requisitos previos](#-requisitos-previos)
- [Instalación y configuración](#-instalación-y-configuración)
- [Variables de entorno](#-variables-de-entorno)
- [Scripts disponibles](#-scripts-disponibles)
- [Despliegue](#-despliegue)
- [Estructura de carpetas](#-estructura-de-carpetas)
- [Rutas de la aplicación](#-rutas-de-la-aplicación)
- [Licencia](#-licencia)
- [Autor](#-autor)

---

## 🧾 Descripción del proyecto

**Flormorado Café** es una Single Page Application (SPA) que permite a los usuarios explorar y comprar café de especialidad colombiano y productos artesanales como harina de sagú. La aplicación incluye:

- **Landing page** con carruseles de productos y categorías.
- **Tienda** con catálogo de productos, filtros avanzados (tipo, marca, tamaño, origen, variedad) y ordenamiento.
- **Detalle de producto** con configurador de tamaño (cada uno con su precio), molienda, cantidad, carrito de compras y compra directa, con una barra fija que mantiene los botones a la vista.
- **Blog** con artículos dinámicos y contenido HTML sanitizado (DOMPurify).
- **Páginas institucionales**: Nuestro propósito, Orígenes, Términos y condiciones y Política de tratamiento de datos personales.
- **Carrito de compras** con agrupación inteligente de productos por tipo de molienda y persistencia en `localStorage`.
- **Checkout** en 3 pasos (contacto, entrega y pago) con guardado opcional de datos para compras futuras. Al confirmar, envía el pedido al backend de pedidos y muestra una pantalla de confirmación con el número de pedido.
- **Contacto** con formulario de un solo paso (nombre, teléfono opcional, correo, asunto y mensaje) que envía el mensaje al backend, el cual lo guarda y lo reenvía por correo al negocio.
- **Cuenta de cliente** (`/cuenta`, `FMC-0048` y `FMC-0053`): se entra con el correo y un código de 6 dígitos, sin contraseña ni registro aparte. Muestra los pedidos de la cuenta, deja retomar el pago de uno de Mercado Pago que quedó sin pagar y permite cambiar el correo. Con la sesión iniciada, el checkout precarga los datos y el pedido queda en la cuenta.
- **Suscripción mensual** (`FMC-0049`, con el flag `subscriptionsEnabled`): una o dos bolsas del mismo café cada mes con 10 % menos y cobro automático en Mercado Pago. Se elige en la página del café, y desde «Mis suscripciones» el cliente la pausa, la cancela o cambia la molienda o la dirección.
- **Panel de control** (`/panel`, `FMC-0020`) protegido por clave: suscripciones con sus cobros y acciones, pedidos con búsqueda (número, documento, celular, correo o nombre) y cambio de estado, clientes con búsqueda, filtro por novedades, historial, baja de novedades por WhatsApp, supresión de datos, los celulares, correos y cuentas de cada ficha con «Cerrar sesiones», y mensajes de contacto con seguimiento. Cada fila abre su detalle en un modal. Consume la API del backend de pedidos.
- **Feature flags** con ConfigCat para habilitar o deshabilitar funcionalidades de forma remota.
- **Diseño responsive** optimizado para desktop y dispositivos móviles.

---

## 🛠️ Tecnologías principales

| Categoría             | Tecnología                                                                    |
| --------------------- | ----------------------------------------------------------------------------- |
| **Framework UI**      | React 19                                                                      |
| **Lenguaje**          | TypeScript 5                                                                  |
| **Estado global**     | Redux Toolkit + React Redux                                                   |
| **Enrutamiento**      | React Router DOM v7 (HashRouter)                                              |
| **Estilos**           | Bootstrap 5, React Bootstrap, Sass/SCSS                                       |
| **Tipografía**        | Source Sans 3 (`@fontsource`), Economica (local)                              |
| **Bundler**           | Webpack 5 (con ts-loader, sass-loader, dotenv-webpack)                        |
| **Feature Flags**     | ConfigCat (auto-polling)                                                      |
| **Device Detection**  | react-device-detect                                                           |
| **Sanitización HTML** | DOMPurify (contenido del blog)                                                |
| **Formateo**          | Prettier                                                                      |
| **Linter**            | ESLint 9 (flat config) + typescript-eslint + eslint-plugin-react/react-hooks  |
| **Testing**           | Jest + Testing Library (`@testing-library/react`)                             |
| **CI**                | GitHub Actions (type-check, lint, formato, tests y build en cada PR a `main`) |
| **Deploy**            | GitHub Pages (`gh-pages`) con dominio personalizado                           |

---

## 🏗️ Arquitectura del proyecto

La aplicación sigue una arquitectura modular basada en componentes con separación clara de responsabilidades:

```
src/
├── app/              → Configuración de la aplicación (router, providers, Redux store)
├── assets/           → Recursos estáticos (imágenes, íconos, fuentes, videos)
├── components/       → Componentes reutilizables organizados por capa
│   ├── common/       → Componentes genéricos (Loader, Toast, Turnstile)
│   ├── layout/       → Estructura de página (Navbar, NavbarStore, Footer)
│   ├── section/      → Secciones de contenido (Banner, Carruseles)
│   └── ui/           → Componentes de interfaz (Cards, Product, ShoppingCart, etc.)
├── hooks/            → Custom hooks (useFlags, useInit)
├── pages/            → Vistas/páginas de la aplicación
├── services/         → Integraciones externas (envío de pedidos y de mensajes de contacto al backend)
├── styles/           → Estilos globales y variables SCSS
├── types/            → Definiciones de tipos TypeScript
└── utils/            → Utilidades y constantes
```

**Flujo de datos:**

```
ConfigCat (Feature Flags)
        ↓
  Redux Store ← → Componentes React
        ↓
  React Router (HashRouter) → Páginas
```

---

## ✅ Requisitos previos

- [Node.js](https://nodejs.org/) **v18+** o **v20+** (LTS recomendado).
- **npm** (viene incluido con Node.js).

Puedes verificar la instalación con:

```bash
node -v
npm -v
```

---

## 🚀 Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/IvanAndrade11/flormorado-cafe-frontend-react-app.git
cd flormorado-cafe-frontend-react-app
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea los archivos `.env.development` y `.env.production` en la raíz del proyecto (ver sección [Variables de entorno](#-variables-de-entorno)).

### 4. Iniciar el servidor de desarrollo

```bash
npm start
```

La aplicación estará disponible en **http://localhost:3000** con recarga en caliente (HMR).

---

## 🔐 Variables de entorno

Las variables de entorno se gestionan a través de [`dotenv-webpack`](https://www.npmjs.com/package/dotenv-webpack). Webpack selecciona automáticamente el archivo según el modo de compilación.

| Variable             | Descripción                                                                                                                                                   | Archivo  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `NODE_ENV`           | Entorno de ejecución                                                                                                                                          | `.env.*` |
| `SDK_CNFCT`          | SDK Key de ConfigCat (feature flags)                                                                                                                          | `.env.*` |
| `ORDERS_API_URL`     | URL del [backend de pedidos](https://github.com/IvanAndrade11/flormorado-cafe-backend-orders), usado tanto por el checkout como por el formulario de contacto | `.env.*` |
| `TURNSTILE_SITE_KEY` | Clave **pública** del widget de [Turnstile](https://developers.cloudflare.com/turnstile/) (captcha de Cloudflare) del checkout y el formulario de contacto    | `.env.*` |

`ORDERS_API_URL` es opcional: si falta, el checkout y el formulario de contacto usan la URL de producción. En `.env.development` conviene apuntarla a `http://localhost:8787` para probar contra el backend corriendo en local con `wrangler dev`.

`TURNSTILE_SITE_KEY` también es opcional: sin ella el captcha no se muestra y las peticiones salen sin token, que es lo que espera un backend que todavía no exige la verificación. Para probar en local sirve la clave `1x00000000000000000000BB` (siempre pasa) junto con `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` en el `.dev.vars` del backend. `.env.example` lista todas las variables.

**Archivos de entorno:**

- `.env.development` → Usado al ejecutar `npm start`.
- `.env.production` → Usado al ejecutar `npm run build`.

> ⚠️ Los archivos `.env.*` están incluidos en `.gitignore` para proteger claves sensibles. Solicita las credenciales al administrador del proyecto.

---

## 📜 Scripts disponibles

| Script               | Comando                  | Descripción                                                                                                                      |
| -------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| **`start`**          | `npm start`              | Inicia el servidor de desarrollo en `localhost:3000` con HMR.                                                                    |
| **`build`**          | `npm run build`          | Genera el bundle optimizado para producción en la carpeta `dist/`.                                                               |
| **`preview`**        | `npm run preview`        | Sirve la carpeta `dist/` localmente para previsualizar el build de producción.                                                   |
| **`deploy`**         | `npm run deploy`         | Despliega la carpeta `dist/` a GitHub Pages (ejecuta `predeploy` automáticamente).                                               |
| **`predeploy`**      | _(automático)_           | Comprueba que estés en `main` al día con `origin/main`, ejecuta `build` y crea `dist/CNAME` con el dominio `flormoradocafe.com`. |
| **`prettier`**       | `npm run prettier`       | Formatea todo el código fuente con Prettier.                                                                                     |
| **`prettier:check`** | `npm run prettier:check` | Verifica que el código cumpla con las reglas de formato de Prettier (sin modificar archivos).                                    |
| **`lint`**           | `npm run lint`           | Corre ESLint sobre `src/**/*.{ts,tsx}`.                                                                                          |
| **`lint:fix`**       | `npm run lint:fix`       | Corre ESLint con `--fix` para corregir automáticamente lo que se pueda.                                                          |
| **`test`**           | `npm test`               | Corre la suite de pruebas con Jest una sola vez.                                                                                 |
| **`test:watch`**     | `npm run test:watch`     | Corre Jest en modo watch, re-ejecutando las pruebas al guardar cambios.                                                          |

---

## 🌐 Despliegue

La aplicación se despliega en **GitHub Pages** con un dominio personalizado.

### Proceso de despliegue

```bash
npm run deploy
```

Este comando ejecuta automáticamente:

1. `scripts/check-deploy.mjs` — Se niega a publicar si no estás en `main`, si hay cambios sin commit o si `main` no coincide con `origin/main` (`FMC-0055`). Este deploy no pasa por el CI: publica lo que haya en tu carpeta, y sin esta comprobación una rama a medio revisar llegaba a producción. En una emergencia, `FMC_DEPLOY_ANYWAY=1 npm run deploy` se la salta.
2. `npm run build` — Compila el proyecto en modo producción.
3. Crea el archivo `dist/CNAME` con el valor `flormoradocafe.com`.
4. Publica los archivos estáticos de `dist/` en la rama `gh-pages` usando el paquete [`gh-pages`](https://www.npmjs.com/package/gh-pages).

> **Orden con el backend:** cuando un cambio toca los dos repos, primero se mezcla el backend y después se despliega este. En `FMC-0053` no es opcional: con la sesión iniciada, el checkout manda el encabezado `Authorization`, que un backend anterior rechaza por CORS, y el pedido no se crea.
>
> **`FMC-0054` va al revés:** primero se despliega esta tienda, que publica `/catalogo.json`, y después se mezcla el backend que lo lee.

> **`FMC-0049` (Mercado Pago):** primero el backend, con sus secretos, y después esta tienda. Antes de desplegar, revisa que `effectiveDate` de la política y de los términos (`src/utils/constants/common/legal.ts`) sea el día del despliegue. El pago aparece en el checkout solo cuando se enciende el flag `mercadoPagoEnabled` en ConfigCat (`docs/configCat/mercadoPagoEnabled.jsonc`).
>
> **La suscripción mensual (`FMC-0049`, segunda entrega) también va después de su backend.** Antes de desplegar, crea el flag `subscriptionsEnabled` apagado en los dos ambientes de ConfigCat (`docs/configCat/subscriptionsEnabled.jsonc`) y pon en `effectiveDate` el día del despliegue: los términos y la política pasan a la versión 1.2.

### Dominio personalizado

La aplicación utiliza **HashRouter** (`/#/ruta`) para garantizar compatibilidad con GitHub Pages, que no soporta enrutamiento del lado del servidor.

| Entorno      | URL                                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Producción   | [https://flormoradocafe.com](https://flormoradocafe.com)                                                                                 |
| GitHub Pages | [https://ivanandrade11.github.io/flormorado-cafe-frontend-react-app](https://ivanandrade11.github.io/flormorado-cafe-frontend-react-app) |

---

## 📂 Estructura de carpetas

```
flormorado-cafe-frontend-react-app/
│
├── public/                     # Archivos estáticos públicos
│   ├── index.html              # Plantilla HTML principal
│   └── icon.svg                # Favicon SVG
│
├── src/
│   ├── __mocks__/               # Stubs de assets/estilos para Jest (fileMock.js)
│   │
│   ├── app/
│   │   ├── providers/
│   │   │   └── redux/          # Redux store (con persistencia del carrito en localStorage), reducers y acciones
│   │   └── router/             # Configuración de rutas (React Router, páginas cargadas con React.lazy)
│   │
│   ├── assets/
│   │   ├── fonts/              # Fuentes personalizadas (Economica)
│   │   ├── icons/              # Íconos del proyecto
│   │   ├── images/             # Imágenes estáticas
│   │   └── videos/             # Videos para banners y secciones
│   │
│   ├── components/
│   │   ├── common/             # Loader, Toast, Turnstile
│   │   ├── layout/             # Navbar, NavbarStore, Footer
│   │   ├── section/            # Banner, CategoryCarousel, CoffeeGrowers, ProductCarousel
│   │   └── ui/                 # CarouselMessage, CategoryCard, Product, ShoppingCart,
│   │                           #   StoreCard, Title, WhatsAppButton, PopDropdown, ListItemWithIcon
│   │
│   ├── hooks/                  # Custom hooks
│   │   ├── useFlags.ts         # Hook para feature flags (ConfigCat)
│   │   ├── useInit.ts          # Hook de inicialización de la app
│   │   └── useDocumentMeta.ts  # Hook para aplicar título/meta tags SEO por página
│   │
│   ├── pages/                  # Páginas de la aplicación
│   │   ├── Landing/            # Página principal
│   │   ├── Store/              # Catálogo de productos con filtros
│   │   │   ├── Categories/     # Vista por categorías
│   │   │   └── ProductDetail/  # Detalle y configurador de producto
│   │   ├── Purpose/            # Nuestro propósito (contenido en utils/constants/common/purpose.ts)
│   │   ├── Origins/            # Orígenes del café
│   │   ├── Contact/            # Página de contacto
│   │   ├── Blog/               # Lista de artículos
│   │   │   └── BlogPost/       # Artículo individual (con sanitización DOMPurify)
│   │   ├── Checkout/           # Flujo de checkout (contacto → entrega → pago) y estado del pago con Mercado Pago
│   │   ├── Terms/              # Términos y condiciones (contenido de ejemplo)
│   │   ├── Account/            # Cuenta de cliente: ingreso por código, pedidos y cambio de correo
│   │   └── Panel/              # Panel de control (pedidos, pagos, alertas, clientes, mensajes de contacto)
│   │
│   ├── services/               # Integraciones externas (orders: envío de pedidos; contact: envío de mensajes; admin: API del panel; account: cuentas de cliente)
│   │
│   ├── styles/
│   │   ├── globals.scss        # Variables SCSS (colores, gradientes, tipografía)
│   │   └── styles.scss         # Estilos globales de la aplicación
│   │
│   ├── types/                  # Definiciones de tipos TypeScript
│   │   ├── components/         # Tipos para props de componentes
│   │   ├── configCat/          # Tipos para feature flags y productos
│   │   ├── store/              # Tipos del estado Redux
│   │   └── ui/                 # Tipos para componentes UI
│   │
│   ├── utils/
│   │   └── constants/          # Constantes de la aplicación
│   │       ├── common/         # URLs, menú de navegación, campos de formularios, utilidades
│   │       ├── media/          # Rutas a íconos, imágenes y videos
│   │       ├── redux/          # Estado inicial del store y setters tipados
│   │       ├── storage/        # Claves de localStorage (carrito, checkout)
│   │       └── store/          # Datos, filtros y ordenamiento de tienda
│   │
│   ├── App.tsx                 # Componente raíz
│   ├── index.tsx               # Punto de entrada de la aplicación
│   └── typings.d.ts            # Declaraciones de tipos para módulos
│
├── docs/                       # Documentación del proyecto
│   └── configCat/              # Documentación de feature flags
│
├── .github/
│   └── workflows/ci.yml        # CI: type-check, lint, formato, tests y build en cada PR a main
│
├── webpack.config.js           # Configuración de Webpack
├── tsconfig.json               # Configuración de TypeScript
├── eslint.config.js            # Configuración de ESLint (flat config)
├── jest.config.js              # Configuración de Jest
├── jest.setup.ts               # Setup de Jest (matchers de @testing-library/jest-dom)
├── package.json                # Dependencias y scripts del proyecto
└── .gitignore                  # Archivos ignorados por Git
```

---

## 🗺️ Rutas de la aplicación

| Ruta                        | Página          | Descripción                                                                                                                   |
| --------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `/`                         | Landing         | Página principal con carruseles y hero                                                                                        |
| `/tienda`                   | Store           | Catálogo de productos con filtros                                                                                             |
| `/tienda/:productId`        | ProductDetail   | Detalle y configurador de un producto                                                                                         |
| `/tienda/categorias`        | Categories      | Vista por categorías                                                                                                          |
| `/nuestro-proposito`        | Purpose         | Qué hacemos, nuestra historia, impacto y propósito                                                                            |
| `/origenes`                 | Origins         | Cafés de origen, mapa y caficultores aliados                                                                                  |
| `/contacto`                 | Contact         | Formulario de contacto (envía el mensaje al backend, que lo reenvía por correo)                                               |
| `/blog`                     | Blog            | Lista de artículos del blog                                                                                                   |
| `/blog/:slug`               | BlogPost        | Artículo individual del blog                                                                                                  |
| `/checkout`                 | Checkout        | Flujo de compra: contacto, entrega y pago                                                                                     |
| `/checkout/pago`            | PaymentResult   | Estado del pago con Mercado Pago; a esta página vuelve el comprador (`FMC-0049`)                                              |
| `/terminos-y-condiciones`   | Terms           | Términos y condiciones de venta (Ley 1480 de 2011)                                                                            |
| `/politica-de-datos`        | Privacy         | Política de tratamiento de datos personales (Ley 1581 de 2012)                                                                |
| `/panel`                    | Panel           | Panel de control (pedidos, pagos y devoluciones, alertas, suscripciones, clientes, mensajes de contacto), protegido por clave |
| `/cuenta/ingresar`          | AccountAuth     | Ingreso con código de 6 dígitos al correo; la primera vez crea la cuenta                                                      |
| `/catalogo.json`            | —               | Catálogo de productos en JSON, una entrada por café y tamaño; el backend verifica cada pedido contra él (`FMC-0054`)          |
| `/cuenta/pedidos`           | OrderHistory    | Historial de pedidos de la cuenta, cambio de correo y cierre de sesión                                                        |
| `/cuenta/suscripcion/nueva` | NewSubscription | Alta de una suscripción mensual; de aquí se va a Mercado Pago a autorizar el cobro (`FMC-0049`)                               |
| `/cuenta/suscripciones`     | Subscriptions   | Suscripciones de la cuenta; con `?suscripcion=ID`, el detalle de una, que es a donde vuelve Mercado Pago (`FMC-0049`)         |

> **Nota:** Al usar HashRouter, las rutas en producción se acceden como `https://flormoradocafe.com/#/tienda`. Cada página se carga de forma diferida (`React.lazy`), en su propio chunk de JavaScript.

---

## 📄 Licencia

Este proyecto utiliza la licencia **ISC**.

---

## 👤 Autor

**Iván Andrade** — Colombia 🇨🇴

- GitHub: [@IvanAndrade11](https://github.com/IvanAndrade11)
