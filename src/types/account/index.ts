// Contrato de /account/* del backend de pedidos (flormorado-cafe-backend-orders,
// src/routes/account.ts). `/account/me` y `/account/orders` necesitan
// `Authorization: Bearer <token>` y devuelven un token renovado en cada llamada.

export interface IAccountCustomer {
  correo: string;
  celular: string;
  // Vacíos si la cuenta todavía no tiene pedidos: los trae el último. Solo
  // sirven para precargar el checkout, nunca como prueba de identidad.
  nombre: string;
  apellido: string;
  ciudad: string;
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
