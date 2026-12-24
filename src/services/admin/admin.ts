import { ORDERS_API_URL } from "@/services/orders";
import {
  ContactMessageStatus,
  IAdminAlert,
  IAdminContactMessage,
  IAdminCustomer,
  IAdminCustomerDetail,
  IAdminOrderDetail,
  IAdminOrderListItem,
  IAdminSubscriptionDetail,
  IAdminSubscriptionItem,
  RefundMovementInput,
} from "@/types/admin";
import { SubscriptionChange } from "@/types/subscriptions";

// Un solo usuario (el negocio), así que el panel no maneja sesiones ni
// tokens con expiración: la clave misma es lo que se manda como
// `Authorization: Bearer <clave>` en cada llamada. Vive en `sessionStorage`
// para que se borre sola al cerrar la pestaña, nunca en `localStorage`.
const STORAGE_KEY = "fmc-panel-key";

const readStoredKey = (): string | null => {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const writeStoredKey = (key: string): void => {
  try {
    sessionStorage.setItem(STORAGE_KEY, key);
  } catch {
    // Almacenamiento bloqueado (privado/incógnito): el panel funciona igual,
    // solo vuelve a pedir la clave en la próxima recarga.
  }
};

export const clearStoredAdminKey = (): void => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // no-op
  }
};

export const hasStoredAdminKey = (): boolean => readStoredKey() !== null;

export class AdminUnauthorizedError extends Error {}

/** Un rechazo del backend: `code` es su campo `error` y `body`, la respuesta completa. */
export class AdminRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | null,
    readonly body: Record<string, unknown>,
  ) {
    super(`admin ${status}${code ? ` ${code}` : ""}`);
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH";
  body?: unknown;
  /** Clave a probar en vez de la guardada — solo la usa `loginToPanel`. */
  key?: string;
}

const request = async <T>(
  path: string,
  { method = "GET", body, key }: RequestOptions = {},
): Promise<T> => {
  const token = key ?? readStoredKey();
  if (!token) throw new AdminUnauthorizedError("sin clave guardada");

  const response = await fetch(`${ORDERS_API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (response.status === 401) {
    clearStoredAdminKey();
    throw new AdminUnauthorizedError("clave inválida");
  }

  if (!response.ok) {
    const detail = (await response.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    throw new AdminRequestError(
      response.status,
      typeof detail.error === "string" ? detail.error : null,
      detail,
    );
  }

  return (await response.json()) as T;
};

/** Prueba la clave contra el backend y, si es válida, la guarda para el resto de la pestaña. */
export const loginToPanel = async (key: string): Promise<boolean> => {
  try {
    await request("/admin/orders?limit=1", { key });
    writeStoredKey(key);
    return true;
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) return false;
    throw error;
  }
};

export const logoutOfPanel = (): void => clearStoredAdminKey();

export interface PageParams {
  limit?: number;
  offset?: number;
}

const setPage = (search: URLSearchParams, { limit, offset }: PageParams) => {
  if (limit) search.set("limit", String(limit));
  if (offset) search.set("offset", String(offset));
};

export interface FetchOrdersParams extends PageParams {
  q?: string;
  status?: string;
  /** Situación del reembolso; "pendiente" reúne los que faltan por cerrar. */
  refund?: string;
  withAlerts?: boolean;
}

export const fetchOrders = (params: FetchOrdersParams = {}) => {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.status) search.set("status", params.status);
  if (params.refund) search.set("reembolso", params.refund);
  if (params.withAlerts) search.set("alertas", "1");
  setPage(search, params);
  const qs = search.toString();

  return request<{ pedidos: IAdminOrderListItem[]; total: number }>(
    `/admin/orders${qs ? `?${qs}` : ""}`,
  );
};

export const fetchOrderDetail = (id: string) =>
  request<IAdminOrderDetail>(`/admin/orders/${encodeURIComponent(id)}`);

export const updateOrderStatus = (id: string, status: string) =>
  request<{ ok: true }>(`/admin/orders/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
  });

export const registerRefundMovement = (
  orderId: string,
  paymentId: string,
  movement: RefundMovementInput,
) =>
  request<{ ok: true; movimiento: number }>(
    `/admin/orders/${encodeURIComponent(orderId)}/payments/${encodeURIComponent(paymentId)}/movements`,
    { method: "POST", body: movement },
  );

export interface FetchAlertsParams extends PageParams {
  state?: string;
}

export interface AlertsPage {
  alertas: IAdminAlert[];
  total: number;
  abiertas: number;
  sinVer: number;
}

export const fetchAlerts = async (
  params: FetchAlertsParams = {},
): Promise<AlertsPage> => {
  const search = new URLSearchParams();
  if (params.state) search.set("estado", params.state);
  setPage(search, params);
  const qs = search.toString();

  try {
    return await request<AlertsPage>(`/admin/alerts${qs ? `?${qs}` : ""}`);
  } catch (error) {
    // Un backend anterior a FMC-0049 no tiene la ruta: es lo mismo que no tener alertas.
    if (error instanceof AdminRequestError && error.status === 404) {
      return { alertas: [], total: 0, abiertas: 0, sinVer: 0 };
    }
    throw error;
  }
};

export const acknowledgeAlert = (id: number) =>
  request<{ ok: true }>(`/admin/alerts/${id}/acknowledge`, { method: "PATCH" });

export const resolveAlert = (id: number, note: string) =>
  request<{ ok: true }>(`/admin/alerts/${id}/resolve`, {
    method: "PATCH",
    body: { nota: note },
  });

export interface FetchSubscriptionsParams extends PageParams {
  q?: string;
  status?: string;
}

export const fetchSubscriptions = async (
  params: FetchSubscriptionsParams = {},
) => {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.status) search.set("estado", params.status);
  setPage(search, params);
  const qs = search.toString();

  try {
    return await request<{
      suscripciones: IAdminSubscriptionItem[];
      total: number;
    }>(`/admin/subscriptions${qs ? `?${qs}` : ""}`);
  } catch (error) {
    // Un backend anterior a la suscripción no tiene la ruta: es lo mismo que no tener ninguna.
    if (error instanceof AdminRequestError && error.status === 404) {
      return { suscripciones: [], total: 0 };
    }
    throw error;
  }
};

export const fetchSubscriptionDetail = (id: string) =>
  request<IAdminSubscriptionDetail>(
    `/admin/subscriptions/${encodeURIComponent(id)}`,
  );

export const changeSubscription = (id: string, change: SubscriptionChange) =>
  request<IAdminSubscriptionDetail>(
    `/admin/subscriptions/${encodeURIComponent(id)}`,
    { method: "PATCH", body: change },
  );

export interface FetchCustomersParams extends PageParams {
  q?: string;
  /** "1" solo quienes autorizaron novedades, "0" solo los que están de baja. */
  marketing?: string;
}

export const fetchCustomers = (params: FetchCustomersParams = {}) => {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.marketing) search.set("marketing", params.marketing);
  setPage(search, params);
  const qs = search.toString();

  return request<{ clientes: IAdminCustomer[]; total: number }>(
    `/admin/customers${qs ? `?${qs}` : ""}`,
  );
};

export const fetchCustomerDetail = (id: number) =>
  request<IAdminCustomerDetail>(`/admin/customers/${id}`);

export const optOutCustomer = (id: number) =>
  request<{ ok: true }>(`/admin/customers/${id}/opt-out`, { method: "PATCH" });

// No es un borrado: anonimiza la ficha y sus cuentas y borra los mensajes de
// contacto, pero los pedidos se conservan por el deber contable. De ahí el verbo PATCH.
export const suppressCustomer = (id: number) =>
  request<{
    ok: true;
    yaEstaba: boolean;
    mensajesBorrados: number;
    cuentasCerradas?: number;
  }>(`/admin/customers/${id}/suppress`, { method: "PATCH" });

// La cuenta, la ficha y los pedidos no cambian: el cliente vuelve a entrar con un código a su correo.
export const closeAccountSessions = (accountId: number) =>
  request<{ ok: true }>(`/admin/accounts/${accountId}/close-sessions`, {
    method: "PATCH",
  });

// `total` falta con un backend anterior a FMC-0055, que devuelve todos los mensajes de una vez.
export const fetchContactMessages = (params: PageParams = {}) => {
  const search = new URLSearchParams();
  setPage(search, params);
  const qs = search.toString();

  return request<{ mensajes: IAdminContactMessage[]; total?: number }>(
    `/admin/contact-messages${qs ? `?${qs}` : ""}`,
  );
};

export const updateContactMessageStatus = (
  id: number,
  status: ContactMessageStatus,
) =>
  request<{ ok: true }>(`/admin/contact-messages/${id}/status`, {
    method: "PATCH",
    body: { status },
  });
