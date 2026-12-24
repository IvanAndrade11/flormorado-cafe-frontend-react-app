import { ORDERS_API_URL } from "@/services/orders";
import {
  CodeLimitScope,
  IAccountCustomer,
  IAccountOrder,
  IAccountOrderDetail,
  IAccountSession,
  ICodeSent,
} from "@/types/account";

export class AccountUnauthorizedError extends Error {}

/** Lo que acompaña a un `limite_diario` o a un `codigo_incorrecto` (FMC-0056). */
export interface AccountErrorDetails {
  intentosRestantes?: number;
  alcance?: CodeLimitScope;
  disponibleDesde?: string;
  /** El cobro mensual de hoy, con un `monto_no_coincide` (FMC-0049). */
  actual?: number;
}

/** `code` es el `error` que manda el backend (`correo_en_uso`, `codigo_vencido`…). */
export class AccountRequestError extends Error {
  constructor(
    public status: number,
    public code?: string,
    public details: AccountErrorDetails = {},
  ) {
    super(code ?? `account_${status}`);
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  token?: string;
  turnstileToken?: string;
  timeoutMs?: number;
}

export const request = async <T>(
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

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      } & AccountErrorDetails;
      // Con sesión, un 401 también puede ser un código mal escrito (`/account/email/verify`): solo `no_autorizado` cierra la sesión.
      if (
        response.status === 401 &&
        token &&
        (!payload.error || payload.error === "no_autorizado")
      ) {
        throw new AccountUnauthorizedError();
      }
      throw new AccountRequestError(response.status, payload.error, {
        intentosRestantes: payload.intentosRestantes,
        alcance: payload.alcance,
        disponibleDesde: payload.disponibleDesde,
        actual: payload.actual,
      });
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
};

// Sirve para entrar y para crear la cuenta: el backend la crea al verificar el código (FMC-0053).
export const loginAccount = (email: string, turnstileToken?: string) =>
  request<ICodeSent>("/account/login", {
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
export const fetchAccountOrders = (
  token: string,
  { limit, offset }: { limit: number; offset: number },
) =>
  // Un backend anterior a FMC-0049 ignora el límite: manda todos y sin `total`.
  request<{ token: string; pedidos: IAccountOrder[]; total?: number }>(
    `/account/orders?limit=${limit}&offset=${offset}`,
    { token },
  );

/** Se pide solo al abrir el modal de detalle: la fila de la lista no trae productos ni dirección. */
export const fetchAccountOrderDetail = (token: string, orderId: string) =>
  request<{ token: string; pedido: IAccountOrderDetail }>(
    `/account/orders/${encodeURIComponent(orderId)}`,
    { token },
  );

/** Manda el código al correo nuevo; el cambio no ocurre hasta verificarlo. */
export const requestEmailChange = (
  token: string,
  email: string,
  turnstileToken?: string,
) =>
  request<ICodeSent>("/account/email", {
    method: "POST",
    body: { email },
    token,
    turnstileToken,
  });

export const verifyEmailChange = (token: string, code: string) =>
  request<{ token: string; correo: string }>("/account/email/verify", {
    method: "POST",
    body: { code },
    token,
  });
