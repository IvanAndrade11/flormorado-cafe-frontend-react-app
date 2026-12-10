import { IStoryImage, IStorySection } from "@/types/components";

// Fuera de `media/images.ts`: el pie usa ese objeto y las ataría al chunk inicial.
import CoffeePlantFloweringBeeRight from "@/assets/images/illustrations/plants/coffee-plant-flowering-bee-right.svg?url";
import OpenHandsRoastedBeans from "@/assets/images/illustrations/others/open-hands-roasted-beans.svg?url";
import WomanCherryBasket from "@/assets/images/illustrations/peasants/woman-cherry-basket.svg?url";

// La única foto del sitio se sirve desde Cloudinary, como el video de la
// portada: el original mide 4032x3024 y pesa 4,5 MB para una caja de 350 px.
const PARTNERS_PHOTO =
  "https://res.cloudinary.com/dcbnyk8uk/image/upload/f_auto,q_auto,w_900,c_limit/v1796259369/partners_nxsitb.jpg";

export const PURPOSE_LEAD_IMAGE: IStoryImage = {
  src: CoffeePlantFloweringBeeRight,
  alt: "Ilustración de una rama de café en flor con una abeja acercándose",
};

export const PURPOSE_LEAD =
  "Conectamos lo mejor del campo colombiano con los amantes del buen café, " +
  "construyendo un puente directo, transparente y humano entre el origen y tu taza.";

export const PURPOSE_SECTIONS: IStorySection[] = [
  {
    id: "que-hacemos",
    question: "¿Qué hacemos?",
    paragraphs: [
      "Conectamos lo mejor del campo colombiano con tu mesa. FLORMORADO representa el origen que florece gracias a la diversidad y riqueza sensorial de los mejores cafés de origen de Boyacá, Caldas y Tolima, junto con productos tradicionales como la harina de sagú.",
      "Somos un puente transparente y humano: no solo comercializamos, ponemos nombre, rostro e historia a cada cosecha. En la parte posterior de cada empaque encontrarás los datos específicos del caficultor que hizo posible tu café y del agricultor que procesó tu sagú, buscando que el reconocimiento y el valor real se queden siempre en las manos de quien cultiva la tierra.",
    ],
    image: {
      src: WomanCherryBasket,
      alt: "Ilustración de una caficultora con sombrero sosteniendo un canasto de cerezas de café",
    },
  },
  {
    id: "nuestro-impacto",
    question: "¿Cómo buscamos impactar?",
    paragraphs: [
      "Brindando dignidad, equidad y futuro para las familias agricultoras. Actuamos a través de tres pilares:",
    ],
    highlightsLayout: "cards",
    highlights: [
      {
        id: "retribucion-justa",
        title: "Retribución justa",
        description:
          "Pagamos precios superiores por carga de café para que los caficultores comprueben que es posible vivir dignamente de su esfuerzo.",
      },
      {
        id: "somondoco-origen",
        title: "Resaltar a Somondoco como origen",
        description:
          "Damos visibilidad a la riqueza agrícola del municipio, impulsando tanto el café como el sagú y promoviendo cultivos sanos y sostenibles que enamoren a quien los prueba. A este origen sumamos cafés de regiones con tradición como Caldas y Planadas, ampliando la riqueza sensorial sin perder el foco en quienes cultivan la tierra.",
      },
      {
        id: "visibilidad-mujer-rural",
        title: "Mujer rural",
        description:
          "Reconocemos y respaldamos el papel fundamental de las mujeres en la caficultura, en especial en labores clave como la recolección y el secado del grano.",
      },
    ],
  },
  {
    id: "nuestro-proposito",
    question: "¿Cuál es nuestro propósito?",
    paragraphs: [
      "Redefinir la forma en que el mundo ve y valora el agro colombiano. Para esto, FLORMORADO garantiza la calidad de su café a través de la trazabilidad de cada empaque, buscando transparencia entre quien cultiva y quien comercializa, abriendo camino para que los consumidores reconozcan y compren directamente al agricultor.",
      "Honramos el legado de quienes nos enseñaron a cuidar la tierra con respeto y conexión espiritual, fomentando una cultura cafetera sostenible que protege el medio ambiente y pone al campesino siempre en el primer lugar.",
    ],
    image: {
      src: OpenHandsRoastedBeans,
      alt: "Ilustración de dos manos abiertas sosteniendo granos de café tostado en forma de corazón",
    },
  },
  {
    id: "nuestra-historia",
    question: "¿Cuál es nuestra historia?",
    paragraphs: [
      "FLORMORADO nació de una semilla plantada con amor en tiempos de incertidumbre y del profundo convencimiento de que la tierra tiene un alma que merece ser honrada. Empezamos a cultivar durante la pandemia en una finca que, en su momento, no era cafetera y que hoy dio luz y vida a este proyecto. Actualmente, este sueño persiste en manos de dos hermanos que unieron fuerzas para conectar la tradición ancestral de nuestros orígenes y los amantes del buen café.",
      "Guiados por una visión respetuosa y espiritual de la agricultura, entendimos que el campo merece una nueva mirada. FLORMORADO es el reflejo de ese legado: un homenaje al trabajo duro, a la sabiduría de los abuelos y a la huella de un hombre que —a través del conocimiento, el entendimiento y el amor— nos enseñó que un alimento cultivado con alma transforma a quien lo siembra y a quien lo disfruta.",
    ],
    quote: "Para nosotros, Denys e Iván, ¡el origen lo es todo!",
    image: {
      src: PARTNERS_PHOTO,
      alt: "Denys e Iván, los dos hermanos detrás de FLORMORADO, en la finca donde empezó el proyecto",
    },
  },
];
