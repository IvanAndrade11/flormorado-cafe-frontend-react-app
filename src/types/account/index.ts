// Contrato de /account/* del backend de pedidos (flormorado-cafe-backend-orders,
// src/routes/account.ts). `/account/me` y `/account/orders` necesitan
// `Authorization: Bearer <token>` y devuelven un token renovado en cada llamada.

export interface IAccountCustomer {
  correo: string;
  // Vacíos si la cuenta todavía no tiene pedidos: los trae el último. Solo
  // sirven para precargar el checkout, nunca como prueba de identidad.
  celular: string;
  nombre: string;
  apellido: string;
  ciudad: string;
}

export type CodeLimitScope = "correo" | "general";

/**
 * Respuesta al pedir un código. `codigosRestantes` llegó en FMC-0056: un
 * backend anterior no lo manda, y entonces no se sabe cuántos quedan.
 */
export interface ICodeSent {
  enviado: true;
  codigosRestantes?: number;
  alcance?: CodeLimitScope;
  disponibleDesde?: string;
}

/** Lo que se guarda en Redux/localStorage: el token vigente y el perfil. */
export interface IAccountSession {
  token: string;
  customer: IAccountCustomer;
}

export interface IAccountOrder {
  id: string;
  created_at: string;
  status: string;
  payment_method: string;
  total: number;
}

export interface IAccountOrderItem {
  product_id: string;
  name: string;
  brand: string | null;
  grinding: string | null;
  size: string | null;
  unit_price: number;
  quantity: number;
}

export interface IAccountOrderDetail {
  id: string;
  created_at: string;
  status: string;
  payment_method: string;
  subtotal: number;
  shipping: number;
  total: number;
  city: string;
  neighborhood: string;
  address: string;
  additional_info: string | null;
  items: IAccountOrderItem[];
}
