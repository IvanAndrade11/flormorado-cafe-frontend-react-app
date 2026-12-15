import { ORDERS_API_URL } from "@/services/orders";
import {
  IAccountCustomer,
  IAccountOrder,
  IAccountOrderDetail,
  IAccountSession,
} from "@/types/account";

export class AccountUnauthorizedError extends Error {}

/** `code` es el `error` que manda el backend (`correo_en_uso`, `codigo_vencido`…). */
export class AccountRequestError extends Error {
  constructor(
    public status: number,
    public code?: string,
  ) {
    super(code ?? `account_${status}`);
  }
}

interface RequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
  token?: string;
  turnstileToken?: string;
  timeoutMs?: number;
}

const request = async <T>(
  path: string,
  {
    method = "GET",
    body,
    token,
    turnstileToken,
    timeoutMs = 15000,
  }: RequestOptions = {},
): Promise<T> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${ORDERS_API_URL}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(turnstileToken ? { "X-Turnstile-Token": turnstileToken } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });

    // Un 401 solo significa "sesión inválida" en las rutas que mandan un
    // token: `/account/verify` también usa 401, pero para "código
    // incorrecto" (sin token, porque todavía no hay sesión), y ese error
    // tiene que llegar con su `code` para que la pantalla muestre el mensaje
    // correcto en vez de tratarlo como una sesión vencida.
    if (response.status === 401 && token) throw new AccountUnauthorizedError();

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      throw new AccountRequestError(response.status, payload.error);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
};

export const registerAccount = (
  phone: string,
  email: string,
  turnstileToken?: string,
) =>
  request<{ enviado: true }>("/account/register", {
    method: "POST",
    body: { phone, email },
    turnstileToken,
  });

export const loginAccount = (email: string, turnstileToken?: string) =>
  request<{ enviado: true }>("/account/login", {
    method: "POST",
    body: { email },
    turnstileToken,
  });

/** Verifica el código y de una vez trae el perfil, para no dejar la pantalla a medio armar. */
export const verifyAccountCode = async (
  email: string,
  code: string,
): Promise<IAccountSession> => {
  const { token } = await request<{ token: string }>("/account/verify", {
    method: "POST",
    body: { email, code },
  });
  return fetchAccountMe(token);
};

export const fetchAccountMe = async (
  token: string,
): Promise<IAccountSession> => {
  const { token: renewed, cliente } = await request<{
    token: string;
    cliente: IAccountCustomer;
  }>("/account/me", { token });

  return { token: renewed, customer: cliente };
};

/** Solo renueva el token: el perfil de la sesión ya está en Redux, no hace falta repetirlo. */
export const fetchAccountOrders = (token: string) =>
  request<{ token: string; pedidos: IAccountOrder[] }>("/account/orders", {
    token,
  });

/** Se pide solo al abrir el modal de detalle: la fila de la lista no trae productos ni dirección. */
export const fetchAccountOrderDetail = (token: string, orderId: string) =>
  request<{ token: string; pedido: IAccountOrderDetail }>(
    `/account/orders/${encodeURIComponent(orderId)}`,
    { token },
  );
