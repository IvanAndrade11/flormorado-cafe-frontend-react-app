export interface IGrowerPhoto {
  url: string;
  // Qué se ve en la foto, para quien usa lector de pantalla.
  alt?: string;
}

// Solo el nombre y el lugar son obligatorios: los datos de una finca llegan por
// partes, y lo que falta no se pinta.
export interface ICoffeeGrower {
  // También es el ancla de su ficha: `/origenes#<id>`.
  id: string;
  name: string;
  town: string;
  department: string;
  // Sin foto se pintan sus iniciales.
  img?: string;
  // Las del carrusel de su ficha; `img` no se repite aquí.
  photos?: IGrowerPhoto[];
  farm?: string;
  // En m s. n. m.
  altitude?: number;
  // Una frase que resume su historia.
  headline?: string;
  story?: string[];
  // Texto y no número: suele ser aproximado («+3.000»).
  plants?: string;
  harvests?: number;
  // Cuántas personas recolectan.
  pickers?: number;
  varieties?: string[];
  process?: string;
  fermentationHours?: number;
  drying?: string;
  cupProfile?: string;
  // El café de su finca en el catálogo.
  productId?: string;
}

export type ProductCategory = "CAFÉ" | "SAGÚ"; // | ?"OTROS PRODUCTOS";

export interface IFeatureFlags {
  testFlag: boolean;
  mercadoPagoEnabled: boolean;
  subscriptionsEnabled: boolean;
  storeProducts: string;
  storeCategories: string;
  coffeeGrowers: string;
  blog: string;
}

export interface ICategory {
  id: string;
  name: ProductCategory;
  imageUrl: string;
}

interface ICoffee {
  id: string;
  brand: string;
  name: string;
  imageUrl: string;
  // Fotos adicionales, si el catálogo las trae: la galería cae a `[imageUrl]`
  // cuando no existen (`getProductImages`).
  images?: string[];
  shortDescription: string;
  grinding: string;
  roastOptions: string;
  variety: string;
  shippingPrice: number;
  process: {
    benefit: string;
    drying: string;
    controlledFermentation: string;
  };
  productDescription: string;
  tags: string[];
  category: ProductCategory;
  origin: string;
  // Se puede pedir con suscripción mensual (FMC-0049). El backend lo lee del catálogo publicado.
  suscripcion?: boolean;

  createdAt?: string | number | Date;
}

// Lo que cambia entre una bolsa y otra del mismo café.
export interface IProductSize {
  size: string; // gramos, sin unidad
  price: string;
  stock: boolean;
}

/** Un café de la tienda, con todos los tamaños en que se vende (`products.json`). */
export interface IStoreProduct extends ICoffee {
  sizes: IProductSize[];
}

/**
 * Un café en un tamaño concreto: lo que va al carrito, lo que se publica en
 * `/catalogo.json` y lo que el backend cobra. Sale de `toCoffeeProduct`.
 */
export interface ICoffeeProduct extends ICoffee, IProductSize {
  quantity?: number;
}

export interface IBlogFlormorado {
  blogFlormorado: IBlog;
}

export interface IBlog {
  title: string;
  description: string;
  language: string;
  entries: IBlogEntry[];
}

export interface IBlogEntry {
  id: string;
  slug: string;
  status: "draft" | "published";

  title: string;
  excerpt?: string;

  content: IBlogContent;

  featuredImage?: IBlogImage;

  author?: IBlogAuthor;

  categories?: string[];
  tags?: string[];

  readingTimeMinutes?: number;

  publishedAt: string; // ISO 8601
  updatedAt?: string; // ISO 8601

  seo?: IBlogSEO;
}

export interface IBlogContent {
  type: "html";
  body: string;
}

export interface IBlogImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface IBlogAuthor {
  name: string;
  role?: string;
  avatarUrl?: string;
}

export interface IBlogSEO {
  metaTitle?: string;
  metaDescription?: string;
  metaImage?: string;
}
