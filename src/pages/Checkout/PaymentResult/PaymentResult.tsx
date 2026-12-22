import "./PaymentResult.scss";

import React, { useCallback, useEffect, useState } from "react";
import { Button, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";

import { fetchOrderPayment } from "@/services/orders";
import { IOrderPayment, OrderPaymentResult } from "@/types/orders";
import { DATA_CONTROLLER, DELIVERY_WINDOW, URLS } from "@/utils/constants";

import { cop, formatDeadline } from "../checkoutFormat";
import { loadLastOrder } from "../lastOrder";
import { OrderConfirmation } from "../OrderConfirmation/OrderConfirmation";

// Pocas y espaciadas: la ruta admite 10 consultas por minuto por IP, compartidas con crear pedidos.
const FOLLOW_UP_MS = [4000, 8000, 15000, 30000];
// Sin esta espera, insistir con el botón agota ese límite y deja al comprador sin consultar ni comprar un minuto.
const RECHECK_WAIT_S = 10;

interface PaymentTarget {
  orderId: string;
  key: string;
  // Volvió de Mercado Pago con un pago hecho, aunque todavía no aparezca en la consulta.
  cameWithPayment: boolean;
}

const readTarget = (): PaymentTarget | null => {
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get("pedido");
  const key = params.get("llave");
  if (orderId && key) {
    // Cualquiera puede escribir estos parámetros: solo sirven para no ofrecer pagar otra vez.
    const paymentId = params.get("payment_id") ?? params.get("collection_id");
    return {
      orderId,
      key,
      cameWithPayment: Boolean(paymentId) && paymentId !== "null",
    };
  }

  // En local Mercado Pago no devuelve al comprador: se abre la página a mano, sin parámetros.
  const last = loadLastOrder();
  return last?.paymentKey
    ? { orderId: last.orderId, key: last.paymentKey, cameWithPayment: false }
    : null;
};

type View =
  | "loading"
  | "missing"
  | "unavailable"
  | "canceled"
  | "paid"
  | "processing"
  | "rejected"
  | "unpaid"
  | "expired"
  | "no_link";

const paymentView = (payment: IOrderPayment, confirming: boolean): View => {
  if (payment.status === "cancelado") return "canceled";
  if (payment.state === "aprobado") return "paid";
  if (payment.state === "pendiente") return "processing";
  if (confirming && payment.state === "sin_pago") return "processing";
  if (payment.payUrl) {
    return payment.state === "rechazado" ? "rejected" : "unpaid";
  }
  const over =
    payment.payUntil !== null && Date.parse(payment.payUntil) <= Date.now();
  return over ? "expired" : "no_link";
};

const TITLES: Record<View, string> = {
  loading: "Estamos consultando tu pago",
  missing: "No encontramos tu pedido",
  unavailable: "No pudimos consultar tu pago",
  canceled: "Este pedido se canceló",
  paid: "¡Tu pago quedó aprobado!",
  processing: "Tu pago está en proceso",
  rejected: "Tu pago no se aprobó",
  unpaid: "Falta el pago de tu pedido",
  expired: "El plazo para pagar terminó",
  no_link: "No pudimos abrir la página de pago",
};

const Message: React.FC<{ view: View; payment: IOrderPayment | null }> = ({
  view,
  payment,
}) => {
  const total = payment && <strong>{cop(payment.total)}</strong>;
  const deadline = payment?.payUntil && formatDeadline(payment.payUntil);

  switch (view) {
    case "loading":
      return <p>Le estamos preguntando a Mercado Pago cómo va.</p>;
    case "missing":
      return (
        <p>
          Entra a <Link to={URLS.accountOrders}>tus pedidos</Link> con el correo
          de la compra y ábrelo desde allí. Si no aparece, escríbenos con tu
          número de pedido y lo revisamos.
        </p>
      );
    case "unavailable":
      return (
        <p>
          Tu pedido está guardado. Si ya pagaste, no pagues otra vez: la
          confirmación te llega al correo cuando el pago se apruebe.
        </p>
      );
    case "canceled":
      return (
        <p>
          No lo vamos a preparar. Si alcanzaste a pagarlo, te devolvemos el
          dinero por el mismo medio de pago.
        </p>
      );
    case "paid":
      return (
        <p>
          Recibimos {total} y ya podemos preparar tu pedido. Lo entregamos en{" "}
          <strong>{DELIVERY_WINDOW}</strong>, y la confirmación te llega al
          correo.
        </p>
      );
    case "processing":
      return (
        <p>
          Todavía no nos confirman el pago de {total}. Suele tardar unos
          minutos, y algo más si tu banco lo está revisando.{" "}
          <strong>No pagues otra vez</strong>: te escribimos al correo cuando
          quede aprobado.
        </p>
      );
    case "rejected":
      return (
        <p>
          Tu pedido sigue guardado. Puedes intentarlo de nuevo, con el mismo
          medio de pago o con otro
          {deadline && (
            <>
              , hasta el <strong>{deadline}</strong>
            </>
          )}
          . Si no lo pagas, se cancela solo.
        </p>
      );
    case "unpaid":
      return (
        <>
          <p>
            Tu pedido está guardado y lo preparamos cuando se apruebe el pago de{" "}
            {total}.
            {deadline && (
              <>
                {" "}
                Tienes hasta el <strong>{deadline}</strong>; después se cancela
                solo.
              </>
            )}
          </p>
          <p>
            Si acabas de pagar, espera un momento y vuelve a consultar antes de
            intentarlo otra vez.
          </p>
        </>
      );
    case "expired":
      return (
        <p>
          El pedido se cancela solo. Si todavía quieres tus productos, haz uno
          nuevo desde la tienda.
        </p>
      );
    case "no_link":
      return (
        <p>
          Tu pedido está guardado, pero Mercado Pago no nos dio el enlace para
          pagarlo. Vuelve a consultar en un momento; si sigue igual, escríbenos.
        </p>
      );
  }
};

const RECHECK: View[] = [
  "unavailable",
  "processing",
  "rejected",
  "unpaid",
  "no_link",
];
const CONTACT: View[] = ["missing", "unavailable", "canceled", "no_link"];
const STORE: View[] = ["missing", "canceled", "paid", "expired"];

/** Cómo va el pago de Mercado Pago de un pedido (FMC-0049). El estado sale solo del backend. */
export const PaymentResult: React.FC = () => {
  const [target] = useState(readTarget);
  const [lastOrder] = useState(loadLastOrder);
  const [result, setResult] = useState<OrderPaymentResult | null>(null);
  const [checks, setChecks] = useState(0);
  const [checking, setChecking] = useState(false);
  const [wait, setWait] = useState(0);

  const load = useCallback(async () => {
    if (!target) return;
    setChecking(true);
    setResult(await fetchOrderPayment(target.orderId, target.key));
    setChecks((count) => count + 1);
    setWait(RECHECK_WAIT_S);
    setChecking(false);
  }, [target]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  // Con «atrás» desde Mercado Pago el navegador muestra la página congelada, con un estado viejo.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) void load();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [load]);

  useEffect(() => {
    if (wait === 0) return;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const payment = result?.kind === "found" ? result.payment : null;
  const confirming =
    Boolean(target?.cameWithPayment) && checks <= FOLLOW_UP_MS.length;

  const view: View =
    !target || result?.kind === "not_found"
      ? "missing"
      : !result
        ? "loading"
        : payment
          ? paymentView(payment, confirming)
          : "unavailable";

  const waiting = view === "processing" || view === "unavailable";
  useEffect(() => {
    const delay = FOLLOW_UP_MS[checks - 1];
    if (!waiting || checking || delay === undefined) return;
    const timer = setTimeout(() => void load(), delay);
    return () => clearTimeout(timer);
  }, [waiting, checking, checks, load]);

  if (view === "paid" && lastOrder && lastOrder.orderId === payment?.orderId) {
    return <OrderConfirmation confirmation={lastOrder} />;
  }

  return (
    <section
      className="fmc-payment-result"
      aria-labelledby="fmc-payment-result-title"
    >
      <div role="status" aria-live="polite">
        {view === "loading" && <Spinner animation="border" aria-hidden />}
        <h1 id="fmc-payment-result-title">{TITLES[view]}</h1>
        {target && (
          <p className="fmc-payment-result__order">
            Pedido <strong>{target.orderId}</strong>
          </p>
        )}
        <Message view={view} payment={payment} />
      </div>

      <div className="fmc-payment-result__actions">
        {payment?.payUrl && (view === "unpaid" || view === "rejected") && (
          <Button className="fmc-button" href={payment.payUrl}>
            {view === "rejected" ? "Intentar de nuevo" : "Ir a pagar"}
          </Button>
        )}
        {RECHECK.includes(view) && (
          <Button
            variant="outline-secondary"
            disabled={checking || wait > 0}
            onClick={() => void load()}
          >
            {checking
              ? "Consultando…"
              : wait > 0
                ? `Vuelve a consultar en ${wait} s`
                : "Volver a consultar"}
          </Button>
        )}
        {CONTACT.includes(view) && (
          <Button
            variant="outline-secondary"
            href={DATA_CONTROLLER.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Escríbenos por WhatsApp
          </Button>
        )}
        {STORE.includes(view) && (
          <Link className="btn btn-primary fmc-button" to={URLS.store}>
            Ir a la tienda
          </Link>
        )}
      </div>
    </section>
  );
};
