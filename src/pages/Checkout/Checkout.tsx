import { Turnstile, type TurnstileHandle } from "@/components/common";
import { ProductListGroup } from "@/components/ui";
import "./Checkout.scss";

import React, { useRef, useState } from "react";
import {
  Accordion,
  Alert,
  Button,
  Col,
  Container,
  Image,
  Row,
} from "react-bootstrap";
import { TotalView } from "@/components/ui/Store/ShoppingCart/TotalView/TotalView";
import {
  DELIVERY_WINDOW,
  expandCatalog,
  images,
  URLS,
} from "@/utils/constants";
import { Link, useNavigate } from "react-router-dom";
import { CheckoutForm } from "./CheckoutForm/CheckoutForm";
import { OrderConfirmation } from "./OrderConfirmation/OrderConfirmation";
import { PaymentResult } from "./PaymentResult";
import { loadLastOrder, saveLastOrder } from "./lastOrder";
import {
  CONTACT_FORM_FIELDS,
  DELIVERY_FORM_FIELDS,
  paymentFormFields,
} from "@/utils/constants/common/forms";
import { IFormFields } from "@/types/components";
import { ICoffeeProduct, IStoreProduct } from "@/types/configCat";
import { IOrderConfirmation } from "@/types/orders";
import { IAccountSession } from "@/types/account";
import { CHECKOUT_STORAGE_KEY } from "@/utils/constants/storage/data";
import { useAppSelector } from "@/app/providers/redux";
import { setCart } from "@/utils/constants/redux/sets";
import { reconcileCart } from "@/utils/constants/store/cart";
import {
  buildConfirmation,
  buildOrderPayload,
  createIdempotencyKey,
  paymentPageUrl,
  submitOrder,
} from "@/services/orders";

type FormValues = Record<string, string | boolean>;

const persistableFieldNames = (fields: IFormFields[]) =>
  fields.flatMap((row) =>
    row.cols.filter((col) => col.type !== "note").map((col) => col.name),
  );

const CONTACT_FIELD_NAMES = persistableFieldNames(CONTACT_FORM_FIELDS);
const DELIVERY_FIELD_NAMES = persistableFieldNames(DELIVERY_FORM_FIELDS);

const loadSavedInfo = (): FormValues => {
  try {
    const raw = localStorage.getItem(CHECKOUT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

/**
 * Precarga desde la cuenta de cliente activa (FMC-0048), por encima de lo
 * guardado en `localStorage` con "guardar mi información" -- que puede ser
 * de meses atrás, mientras que la cuenta es lo último que el cliente dijo.
 * Celular/nombre/apellido/ciudad quedan vacíos en una cuenta que nunca ha comprado:
 * en ese caso no pisan lo que ya hubiera guardado localmente.
 */
const accountPrefillValues = (session: IAccountSession | null): FormValues => {
  if (!session) return {};

  const { customer } = session;
  const values: FormValues = { email: customer.correo };
  if (customer.celular) values.phone = customer.celular;
  if (customer.nombre) values.name = customer.nombre;
  if (customer.apellido) values.surname = customer.apellido;
  if (customer.ciudad) values.city = customer.ciudad;
  return values;
};

const saveInfoIfRequested = (values: FormValues) => {
  try {
    if (!values.saveInfo) {
      localStorage.removeItem(CHECKOUT_STORAGE_KEY);
      return;
    }

    const toPersist: FormValues = {
      saveInfo: true,
      whtsppOptIn: !!values.whtsppOptIn,
    };
    [...CONTACT_FIELD_NAMES, ...DELIVERY_FIELD_NAMES].forEach((name) => {
      if (values[name] !== undefined) toPersist[name] = values[name];
    });

    localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(toPersist));
  } catch {
    // localStorage unavailable — info just won't be remembered
  }
};

const parseCatalog = (storeProducts?: string): ICoffeeProduct[] => {
  if (!storeProducts) return [];
  try {
    const { products } = JSON.parse(storeProducts) as {
      products?: IStoreProduct[];
    };
    return expandCatalog(products ?? []);
  } catch {
    return [];
  }
};

const UNAVAILABLE_MESSAGE =
  "No pudimos confirmar tu pedido. Tu carrito sigue guardado: revisa tu conexión e inténtalo de nuevo en un momento.";

const INVALID_MESSAGE =
  "Algunos datos no pasaron la validación. Revisa tu información de contacto, entrega y pago, y vuelve a intentarlo.";

const VERIFICATION_MESSAGE =
  "No pudimos verificar que eres una persona. Recarga la página, revisa que ningún bloqueador de contenido esté frenando la verificación e inténtalo de nuevo. Tu carrito sigue guardado.";

const PAYMENT_UNAVAILABLE_MESSAGE =
  "El pago con tarjeta, PSE o Bancolombia no está disponible en este momento. Elige otro método de pago o inténtalo más tarde. Tu pedido no se creó y tu carrito sigue guardado.";

const staleCartMessage = (
  repriced: string[],
  removed: string[],
  cartIsEmpty: boolean,
): React.ReactNode => {
  if (cartIsEmpty) {
    return (
      <>
        Los productos de tu carrito ya no están disponibles.{" "}
        <Link to={URLS.store}>Vuelve a la tienda</Link> para elegir otros.
      </>
    );
  }

  if (repriced.length === 0 && removed.length === 0) {
    // El catálogo del navegador ya estaba al día y el del servidor todavía no.
    return "Los precios cambiaron hace un momento. Espera un par de minutos y vuelve a confirmar tu pedido.";
  }

  return (
    <>
      Actualizamos tu carrito porque algunos productos cambiaron desde que lo
      armaste:
      <ul className="mb-2 mt-2">
        {repriced.map((name) => (
          <li key={`p-${name}`}>
            <strong>{name}</strong> cambió de precio
          </li>
        ))}
        {removed.map((name) => (
          <li key={`r-${name}`}>
            <strong>{name}</strong> ya no está disponible
          </li>
        ))}
      </ul>
      Revisa el nuevo total en el resumen y vuelve a confirmar tu pedido.
    </>
  );
};

export const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const cart = useAppSelector((state) => state.main.session.cart);
  const storeProducts = useAppSelector(
    (state) => state.main.flags.storeProducts,
  );
  const accountSession = useAppSelector((state) => state.main.session.account);
  const mercadoPagoEnabled = useAppSelector(
    (state) => state.main.flags.mercadoPagoEnabled === true,
  );

  const [activeKey, setActiveKey] = useState<string>("contact");
  const [form, setForm] = useState<FormValues>(() => ({
    ...loadSavedInfo(),
    ...accountPrefillValues(accountSession),
  }));
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<React.ReactNode>(null);
  const [redirect, setRedirect] = useState<{
    payUrl: string;
    statusUrl: string;
  } | null>(null);
  // Si el carrito está vacío al entrar, lo más probable es que el cliente haya
  // recargado la confirmación: se la volvemos a mostrar.
  const [confirmation, setConfirmation] = useState<IOrderConfirmation | null>(
    () => (cart.length === 0 ? loadLastOrder() : null),
  );

  // La llave de idempotencia identifica un intento con un contenido concreto.
  // Si el envío falla, reintentar el mismo pedido reusa la llave y el backend
  // devuelve el que ya creó; pero si el cliente cambia algo, es otro pedido.
  const attempt = useRef<{ key: string; fingerprint: string } | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);

  const handleStepSubmit = (formValues: FormValues) => {
    setForm((prev) => {
      const merged = { ...prev, ...formValues };
      saveInfoIfRequested(merged);
      return merged;
    });
  };

  const handlePlaceOrder = async (formValues: FormValues) => {
    const merged = { ...form, ...formValues };
    handleStepSubmit(formValues);

    const draft = buildOrderPayload(merged, cart, "");
    const fingerprint = JSON.stringify(draft);
    if (attempt.current?.fingerprint !== fingerprint) {
      attempt.current = { key: createIdempotencyKey(), fingerprint };
    }
    const payload = { ...draft, idempotencyKey: attempt.current.key };

    setSubmitting(true);
    setSubmitError(null);
    // Sin la clave del widget (o con el widget bloqueado) no hay token y la
    // petición sale sin él; decide el backend si lo exige.
    const turnstileToken = await turnstile.current?.getToken();
    // El token va fuera de la llave de idempotencia: se renueva solo y no cambia el pedido.
    const result = await submitOrder(payload, {
      turnstileToken,
      sessionToken: accountSession?.token,
    });
    // Un token vale una sola vez: el siguiente intento necesita uno nuevo.
    turnstile.current?.reset();
    setSubmitting(false);

    switch (result.kind) {
      case "created": {
        const snapshot = buildConfirmation(payload, cart, result);
        saveLastOrder(snapshot);
        // El carrito se vacía solo aquí, con el pedido ya confirmado: si algo
        // falla antes, el cliente conserva su carrito para reintentar.
        setCart([]);
        attempt.current = null;
        window.scrollTo({ top: 0 });

        if (snapshot.paymentKey) {
          const statusUrl = paymentPageUrl(
            snapshot.orderId,
            snapshot.paymentKey,
          );
          // Sin enlace, la página del pago lo vuelve a pedir.
          const payUrl = result.checkoutUrl ?? statusUrl;
          setRedirect({ payUrl, statusUrl });
          window.location.assign(payUrl);
          return;
        }
        setConfirmation(snapshot);
        return;
      }
      case "stale_cart": {
        const reconciled = reconcileCart(
          cart,
          parseCatalog(storeProducts),
          result.failures,
        );
        if (reconciled.repriced.length || reconciled.removed.length) {
          setCart(reconciled.cart);
        }
        setSubmitError(
          staleCartMessage(
            reconciled.repriced,
            reconciled.removed,
            reconciled.cart.length === 0,
          ),
        );
        return;
      }
      case "invalid":
        setSubmitError(INVALID_MESSAGE);
        return;
      case "verification_failed":
        setSubmitError(VERIFICATION_MESSAGE);
        return;
      case "payment_unavailable":
        setSubmitError(PAYMENT_UNAVAILABLE_MESSAGE);
        return;
      default:
        setSubmitError(UNAVAILABLE_MESSAGE);
    }
  };

  return (
    <Container>
      <Row className="text-center fmc-checkout-logo">
        <Link to="/">
          <Image src={images.LogoNombre} alt="Flormorado Café" />
        </Link>
      </Row>

      {redirect ? (
        // Se queda en pantalla si el cliente vuelve con «atrás» desde Mercado Pago.
        <div className="fmc-checkout-empty">
          <h1>Te estamos llevando a pagar</h1>
          <p>
            Tu pedido ya está guardado. Si la página de Mercado Pago no se abre,
            entra desde aquí.
          </p>
          <Button className="fmc-button" href={redirect.payUrl}>
            Ir a pagar
          </Button>
          <p className="mt-3">
            <a href={redirect.statusUrl}>Ver el estado de mi pago</a>
          </p>
        </div>
      ) : confirmation?.paymentKey ? (
        <PaymentResult />
      ) : confirmation ? (
        <OrderConfirmation confirmation={confirmation} />
      ) : cart.length === 0 ? (
        <div className="fmc-checkout-empty">
          <h1>Tu carrito está vacío</h1>
          <p>Agrega productos desde la tienda para hacer tu pedido.</p>
          <Button className="fmc-button" onClick={() => navigate(URLS.store)}>
            Ir a la tienda
          </Button>
        </div>
      ) : (
        <Row>
          <Col md={7} className="mb-3">
            <Accordion activeKey={activeKey}>
              <CheckoutForm
                title="Información de Contacto"
                formFields={CONTACT_FORM_FIELDS}
                eventKey={"contact"}
                setActiveKey={setActiveKey}
                setForm={handleStepSubmit}
                nextActiveKey="delivery"
                labelBtn="Continuar"
                defaultValues={form}
              />
              <CheckoutForm
                title="Datos de Entrega"
                formFields={DELIVERY_FORM_FIELDS}
                eventKey={"delivery"}
                setActiveKey={setActiveKey}
                setForm={handleStepSubmit}
                nextActiveKey="payment"
                labelBtn="Continuar"
                defaultValues={form}
              />
              <CheckoutForm
                title="Pago"
                formFields={paymentFormFields(mercadoPagoEnabled)}
                eventKey={"payment"}
                setActiveKey={setActiveKey}
                setForm={(values) => {
                  void handlePlaceOrder(values);
                }}
                labelBtn="Realizar pedido"
                submitting={submitting}
                submitError={submitError}
              />
            </Accordion>
            <Turnstile ref={turnstile} action="checkout" />
          </Col>
          <Col md={5} className="mb-3">
            <Alert variant="success">
              <Alert.Heading>
                Tu compra es <strong>100% segura</strong>
              </Alert.Heading>
              <p>
                Entregamos en <strong>{DELIVERY_WINDOW}</strong> en Bogotá y
                municipios aledaños.
              </p>
              <p className="mb-0">
                Al realizar el pago, aceptas nuestros{" "}
                <Link to={URLS.terms} target="_blank" rel="noopener noreferrer">
                  términos y condiciones
                </Link>{" "}
                y el tratamiento de tus datos conforme a la{" "}
                <Link
                  to={URLS.privacy}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  política de tratamiento de datos personales
                </Link>
                .
              </p>
            </Alert>
            <Accordion defaultActiveKey="0">
              <Accordion.Item eventKey="0">
                <Accordion.Header>Resumen del pedido</Accordion.Header>
                <Accordion.Body>
                  <ProductListGroup cart={cart} />
                  <TotalView cart={cart} showSub={true} />
                </Accordion.Body>
              </Accordion.Item>
            </Accordion>
          </Col>
        </Row>
      )}
    </Container>
  );
};
