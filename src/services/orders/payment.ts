import { OrderPaymentResult, PaymentState } from "@/types/orders";
import { URLS } from "@/utils/constants/common/data";

import { ORDERS_API_URL } from "./orders";

/** La página que consulta el pago; la misma a la que devuelve Mercado Pago. */
export const paymentPageUrl = (orderId: string, key: string) =>
  `${URLS.checkoutPayment}?${new URLSearchParams({ pedido: orderId, llave: key })}`;

export interface FetchOrderPaymentOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  baseUrl?: string;
}

/** Estado del pago de un pedido de Mercado Pago. No reintenta: eso lo decide la página. */
export const fetchOrderPayment = async (
  orderId: string,
  key: string,
  {
    fetchImpl = globalThis.fetch,
    timeoutMs = 20000,
    baseUrl = ORDERS_API_URL,
  }: FetchOrderPaymentOptions = {},
): Promise<OrderPaymentResult> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(
      `${baseUrl}/orders/${encodeURIComponent(orderId)}/pago?${new URLSearchParams({ llave: key })}`,
      { signal: controller.signal },
    );
    if (response.status === 404) return { kind: "not_found" };
    if (!response.ok) return { kind: "unavailable" };

    const body = (await response.json()) as {
      pedido: string;
      estado: string;
      estadoPago: PaymentState;
      total: number;
      pagoUrl: string | null;
      pagoVence: string | null;
    };
    return {
      kind: "found",
      payment: {
        orderId: body.pedido,
        status: body.estado,
        state: body.estadoPago,
        total: body.total,
        payUrl: body.pagoUrl,
        payUntil: body.pagoVence,
      },
    };
  } catch {
    return { kind: "unavailable" };
  } finally {
    clearTimeout(timer);
  }
};
