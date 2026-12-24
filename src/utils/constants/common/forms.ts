import { IFormFields } from "@/types/components";

// Este texto es lo que el cliente autoriza al marcar la casilla (Ley 1581 de
// 2012), y cada pedido guarda la versión que vio como prueba. Si cambia el
// texto, tiene que cambiar la versión.
export const WHATSAPP_MARKETING_CONSENT = {
  version: "2026-09-16",
  label: "Enviarme novedades y ofertas por WhatsApp",
};

export const CONTACT_FORM_FIELDS = [
  {
    rowId: 1,
    cols: [
      {
        colId: 1,
        md: 6,
        name: "name",
        label: "Nombre",
        type: "text",
        required: true,
        pattern: undefined,
        minLength: 3,
        maxLength: 20,
        feedback: "Por favor, ingresa tu nombre.",
      },
      {
        colId: 2,
        md: 6,
        name: "surname",
        label: "Apellido",
        type: "text",
        required: true,
        pattern: undefined,
        minLength: 3,
        maxLength: 20,
        feedback: "Por favor, ingresa tu apellido.",
      },
    ],
  },
  {
    rowId: 2,
    cols: [
      {
        colId: 1,
        md: 8,
        name: "email",
        label: "Correo electrónico",
        type: "email",
        required: true,
        pattern: "^.+@.+\\.[a-zA-Z]{2,}$",
        minLength: 5,
        maxLength: 100,
        feedback: "Por favor, ingresa un correo electrónico válido.",
      },
      {
        colId: 2,
        md: 4,
        name: "phone",
        label: "Teléfono",
        type: "tel",
        required: true,
        pattern: "^3[0-9]{9}$",
        minLength: 10,
        maxLength: 10,
        feedback: "Por favor, ingresa un teléfono válido (ej: 3001234567).",
      },
    ],
  },
  {
    rowId: 3,
    cols: [
      {
        colId: 1,
        md: 12,
        name: "saveInfo",
        label: "Guardar mi información para una próxima compra",
        type: "checkbox",
        required: false,
        pattern: undefined,
        minLength: 0,
        maxLength: 0,
        feedback: "",
      },
    ],
  },
  {
    rowId: 4,
    cols: [
      {
        colId: 1,
        md: 12,
        name: "whtsppOptIn",
        label: WHATSAPP_MARKETING_CONSENT.label,
        type: "checkbox",
        required: false,
        pattern: undefined,
        minLength: 0,
        maxLength: 0,
        feedback: "",
      },
    ],
  },
];

export const BOGOTA_NEARBY_CITIES = [
  { value: "bogota", label: "Bogotá D.C." },
  { value: "soacha", label: "Soacha" },
  { value: "chia", label: "Chía" },
  { value: "cota", label: "Cota" },
  { value: "cajica", label: "Cajicá" },
  { value: "la-calera", label: "La Calera" },
  { value: "mosquera", label: "Mosquera" },
  { value: "funza", label: "Funza" },
];

export const DELIVERY_FORM_FIELDS = [
  {
    rowId: 1,
    cols: [
      {
        colId: 1,
        md: 6,
        name: "city",
        label: "Ciudad / Municipio",
        type: "select",
        required: true,
        pattern: undefined,
        minLength: 0,
        maxLength: 0,
        feedback: "Selecciona la ciudad o municipio de entrega.",
        options: BOGOTA_NEARBY_CITIES,
      },
      {
        colId: 2,
        md: 6,
        name: "neighborhood",
        label: "Barrio",
        type: "text",
        required: true,
        pattern: undefined,
        minLength: 3,
        maxLength: 30,
        feedback: "Por favor, ingresa tu barrio.",
      },
    ],
  },
  {
    rowId: 2,
    cols: [
      {
        colId: 1,
        md: 5,
        name: "address",
        label: "Dirección",
        type: "text",
        required: true,
        pattern: undefined,
        minLength: 8,
        maxLength: 60,
        feedback:
          "Ingresa una dirección con formato válido, ej: Calle 123 # 45-67.",
      },
      {
        colId: 2,
        md: 7,
        name: "additionalInfo",
        label: "Indicaciones adicionales (opcional)",
        type: "text",
        required: false,
        pattern: undefined,
        minLength: 0,
        maxLength: 60,
        feedback: "",
      },
    ],
  },
];

const MERCADO_PAGO = "mercado_pago";

export const PAYMENT_FORM_FIELDS: IFormFields[] = [
  {
    rowId: 1,
    cols: [
      {
        colId: 1,
        md: 5,
        name: "documentType",
        label: "Tipo de documento",
        type: "select",
        required: true,
        pattern: undefined,
        minLength: 0,
        maxLength: 0,
        feedback: "Selecciona tu tipo de documento.",
        options: [
          { value: "CC", label: "Cédula de ciudadanía" },
          { value: "CE", label: "Cédula de extranjería" },
          { value: "NIT", label: "NIT" },
          { value: "PA", label: "Pasaporte" },
        ],
      },
      {
        colId: 2,
        md: 7,
        name: "documentNumber",
        label: "Número de documento",
        type: "text",
        required: true,
        pattern: "^[0-9]{5,15}$",
        minLength: 5,
        maxLength: 15,
        feedback: "Ingresa un número de documento válido.",
        hideWhen: { field: "documentType", equals: "PA" },
      },
      // Mismo campo con otra regla: un pasaporte puede llevar letras (FMC-0055).
      {
        colId: 3,
        md: 7,
        name: "documentNumber",
        label: "Número de pasaporte",
        type: "text",
        required: true,
        pattern: "^[A-Za-z0-9]{5,15}$",
        minLength: 5,
        maxLength: 15,
        feedback:
          "Ingresa un número de pasaporte válido, solo letras y números.",
        showWhen: { field: "documentType", equals: "PA" },
      },
    ],
  },
  {
    rowId: 2,
    cols: [
      {
        colId: 1,
        md: 12,
        name: "paymentMethod",
        label: "Método de pago",
        type: "select",
        required: true,
        pattern: undefined,
        minLength: 0,
        maxLength: 0,
        feedback: "Selecciona un método de pago.",
        options: [
          { value: "cash_on_delivery", label: "Pago contraentrega" },
          { value: "bre_b", label: "Llave BRE-B" },
          {
            value: MERCADO_PAGO,
            label: "Tarjeta, PSE o Bancolombia (Mercado Pago)",
          },
        ],
      },
    ],
  },
  {
    rowId: 3,
    cols: [
      {
        colId: 1,
        md: 12,
        name: "defaultConfirmationNote",
        label:
          "Te enviaremos la confirmación del pedido a tu correo electrónico.",
        type: "note",
        required: false,
        pattern: undefined,
        minLength: 0,
        maxLength: 0,
        feedback: "",
        hideWhen: { field: "paymentMethod", equals: ["bre_b", MERCADO_PAGO] },
      },
    ],
  },
  {
    rowId: 4,
    cols: [
      {
        colId: 1,
        md: 12,
        name: "breConfirmationNote",
        label:
          "Te enviaremos la confirmación del pedido y las instrucciones para pagar con la llave BRE-B a tu correo electrónico.",
        type: "note",
        required: false,
        pattern: undefined,
        minLength: 0,
        maxLength: 0,
        feedback: "",
        showWhen: { field: "paymentMethod", equals: "bre_b" },
      },
    ],
  },
  {
    rowId: 5,
    cols: [
      {
        colId: 1,
        md: 12,
        name: "mercadoPagoNote",
        label:
          "Al realizar el pedido te llevamos a la página de Mercado Pago para que pagues con tarjeta, PSE o Transferencia con Bancolombia. Tienes 24 horas para hacerlo, y cuando se apruebe el pago te enviamos la confirmación a tu correo electrónico.",
        type: "note",
        required: false,
        pattern: undefined,
        minLength: 0,
        maxLength: 0,
        feedback: "",
        showWhen: { field: "paymentMethod", equals: MERCADO_PAGO },
      },
    ],
  },
];

/** Los campos de pago; con el flag `mercadoPagoEnabled` apagado, sin Mercado Pago (FMC-0049). */
export const paymentFormFields = (
  mercadoPagoEnabled: boolean,
): IFormFields[] =>
  mercadoPagoEnabled
    ? PAYMENT_FORM_FIELDS
    : PAYMENT_FORM_FIELDS.map((row) => ({
        ...row,
        cols: row.cols.map((col) =>
          col.name === "paymentMethod"
            ? {
                ...col,
                options: col.options?.filter(
                  (option) => option.value !== MERCADO_PAGO,
                ),
              }
            : col,
        ),
      }));

const [PERSON_ROW, REACH_ROW] = CONTACT_FORM_FIELDS;
const [DOCUMENT_ROW] = PAYMENT_FORM_FIELDS;

const PHONE_ROW: IFormFields = {
  rowId: 1,
  cols: REACH_ROW.cols
    .filter((col) => col.name === "phone")
    .map((col) => ({ ...col, label: "Celular", md: 12 })),
};

/** Quién recibe la suscripción (FMC-0049). El correo no se pide: es el de la cuenta. */
export const SUBSCRIPTION_CONTACT_FIELDS: IFormFields[] = [
  PERSON_ROW,
  { ...PHONE_ROW, rowId: 2 },
  { ...DOCUMENT_ROW, rowId: 3 },
];

export const SUBSCRIPTION_PAYER_FIELDS: IFormFields[] = [
  {
    rowId: 1,
    cols: REACH_ROW.cols
      .filter((col) => col.name === "email")
      .map((col) => ({
        ...col,
        name: "payerEmail",
        label: "Correo con que pagas en Mercado Pago",
        md: 12,
      })),
  },
];

/** Lo que se puede cambiar de una suscripción para las próximas entregas. */
export const SUBSCRIPTION_DELIVERY_FIELDS: IFormFields[] = [
  PHONE_ROW,
  ...DELIVERY_FORM_FIELDS.map((row) => ({ ...row, rowId: row.rowId + 1 })),
];
