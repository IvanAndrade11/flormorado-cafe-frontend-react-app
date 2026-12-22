// Contrato de POST /orders del backend (flormorado-cafe-backend-orders,
// src/schemas/order.ts). Si el backend cambia su esquema, esto cambia con él.

export type PaymentMethod = "cash_on_delivery" | "bre_b" | "mercado_pago";

export interface IOrderItemPayload {
  productId: string;
  quantity: number;
  grinding: string;
  // El precio que el cliente vio. El backend no cobra con él: lo compara contra
  // el catálogo para detectar un carrito con precios viejos.
  unitPrice: number;
}

interface IPaymentIdentity {
  documentType: string;
  documentNumber: string;
}

export type IOrderPaymentPayload = {
  method: PaymentMethod;
} & IPaymentIdentity;

export interface IOrderPayload {
  idempotencyKey: string;
  contact: {
    name: string;
    surname: string;
    email: string;
    phone: string;
    whatsappOptIn: boolean;
    marketingConsentVersion: string;
    // Versión de la política de tratamiento de datos vigente al hacer el
    // pedido. La aceptación es implícita, así que esto es la prueba de qué se
    // le informó al cliente.
    privacyPolicyVersion: string;
    // Versión de los términos y condiciones vigentes al comprar: es lo que
    // permite saber qué condiciones aceptó cada cliente.
    termsVersion: string;
  };
  delivery: {
    city: string;
    neighborhood: string;
    address: string;
    additionalInfo?: string;
  };
  payment: IOrderPaymentPayload;
  items: IOrderItemPayload[];
  declaredTotal: number;
}

export type OrderFailure =
  | { code: "producto_inexistente"; productId: string }
  | { code: "producto_agotado"; productId: string }
  | { code: "precio_desactualizado"; productId: string; actual: number }
  | { code: "total_no_coincide"; actual: number };

/** A dónde transferir en un pago por BRE-B. Lo define el backend, no la tienda. */
export interface IBreBInstructions {
  key: string;
  holder: string;
}

export type SubmitOrderResult =
  | {
      kind: "created";
      orderId: string;
      total: number;
      alreadyExisted: boolean;
      breB?: IBreBInstructions;
      // Solo con Mercado Pago; `null` si no respondió y hay que pedirlo otra vez.
      checkoutUrl?: string | null;
    }
  | { kind: "stale_cart"; failures: OrderFailure[] }
  | { kind: "invalid" }
  // Turnstile no pudo confirmar que quien envía es una persona.
  | { kind: "verification_failed" }
  // Mercado Pago no puede cobrar ahora; el pedido no se creó.
  | { kind: "payment_unavailable" }
  | { kind: "unavailable" };

/** Lo que muestra la pantalla de confirmación, capturado antes de vaciar el carrito. */
export interface IOrderConfirmation {
  orderId: string;
  email: string;
  paymentMethod: PaymentMethod;
  breB?: IBreBInstructions;
  // Con Mercado Pago, la credencial para consultar el pago al volver.
  paymentKey?: string;
  items: {
    key: string;
    name: string;
    grinding: string;
    quantity: number;
    lineTotal: number;
  }[];
  subtotal: number;
  shipping: number;
  total: number;
  delivery: {
    address: string;
    neighborhood: string;
    city: string;
    additionalInfo?: string;
  };
}

export type PaymentState = "aprobado" | "pendiente" | "rechazado" | "sin_pago";

/** Respuesta de `GET /orders/:id/pago`. */
export interface IOrderPayment {
  orderId: string;
  status: string;
  state: PaymentState;
  total: number;
  // `null` si ya no se puede pagar o si Mercado Pago no respondió: ofrecerlo invitaría a pagar dos veces.
  payUrl: string | null;
  payUntil: string | null;
}

export type OrderPaymentResult =
  | { kind: "found"; payment: IOrderPayment }
  | { kind: "not_found" }
  | { kind: "unavailable" };
