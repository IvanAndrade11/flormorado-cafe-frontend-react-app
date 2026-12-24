import "../AccountAuth.scss";
import "./Subscriptions.scss";

import React, { useEffect, useRef, useState } from "react";
import { Alert, Button, Form, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";

import { useAppSelector } from "@/app/providers/redux";
import { Loader } from "@/components/common";
import { useStoreProducts } from "@/hooks/useStoreProducts";
import { cop } from "@/pages/Checkout/checkoutFormat";
import { FormFields } from "@/pages/Checkout/FormFields/FormFields";
import {
  FormValues,
  visibleValues,
} from "@/pages/Checkout/FormFields/formValues";
import { accountPrefillValues, loadSavedInfo } from "@/pages/Checkout/prefill";
import {
  AccountRequestError,
  createSubscription,
  fetchSubscriptions,
} from "@/services/account";
import { createIdempotencyKey } from "@/services/orders";
import { INewSubscription, ISubscription } from "@/types/subscriptions";
import {
  DATA_POLICY,
  GRINDING_OPTIONS,
  SUBSCRIPTION_BAGS,
  SUBSCRIPTION_DISCOUNT_PERCENT,
  SUBSCRIPTION_GIFT,
  TERMS,
  URLS,
  getProductImages,
  readNewSubscriptionChoice,
  subscriptionPageUrl,
  subscriptionPrice,
  toCoffeeProduct,
} from "@/utils/constants";
import {
  DELIVERY_FORM_FIELDS,
  SUBSCRIPTION_CONTACT_FIELDS,
  SUBSCRIPTION_PAYER_FIELDS,
} from "@/utils/constants/common/forms";

import { useAccountCall } from "../useAccountCall";
import { ExistingSubscription } from "./ExistingSubscription";
import { errorCode } from "./subscriptionErrors";
import { SubscriptionTotals } from "./SubscriptionTotals";

const FIELDS = [
  ...SUBSCRIPTION_CONTACT_FIELDS,
  ...DELIVERY_FORM_FIELDS,
  ...SUBSCRIPTION_PAYER_FIELDS,
];

const text = (values: FormValues, key: string) =>
  String(values[key] ?? "").trim();

const toRequest = (
  values: FormValues,
  coffee: Pick<
    INewSubscription,
    "productId" | "grinding" | "bags" | "declaredAmount"
  >,
): INewSubscription => {
  const additionalInfo = text(values, "additionalInfo");
  return {
    ...coffee,
    idempotencyKey: "",
    contact: {
      name: text(values, "name"),
      surname: text(values, "surname"),
      phone: text(values, "phone"),
    },
    documentType: text(values, "documentType"),
    documentNumber: text(values, "documentNumber"),
    delivery: {
      city: text(values, "city"),
      neighborhood: text(values, "neighborhood"),
      address: text(values, "address"),
      ...(additionalInfo ? { additionalInfo } : {}),
    },
    payerEmail: text(values, "payerEmail"),
    termsVersion: TERMS.version,
    privacyPolicyVersion: DATA_POLICY.version,
  };
};

const PRODUCT_CODES = [
  "producto_inexistente",
  "producto_agotado",
  "producto_sin_suscripcion",
];
const UNAVAILABLE_CODES = ["pasarela_no_disponible", "catalogo_no_disponible"];

const failureMessage = (error: unknown): React.ReactNode => {
  const code = errorCode(error) ?? "";
  if (PRODUCT_CODES.includes(code)) {
    return (
      <>
        Este café no está disponible para suscripción en este momento.{" "}
        <Link to={URLS.store}>Elige otro en la tienda</Link>.
      </>
    );
  }
  if (code === "limite_suscripciones") {
    return (
      <>
        Tu cuenta ya tiene el máximo de suscripciones abiertas. Cancela alguna
        en <Link to={URLS.accountSubscriptions}>Mis suscripciones</Link> para
        crear otra.
      </>
    );
  }
  if (UNAVAILABLE_CODES.includes(code)) {
    return "La suscripción no está disponible en este momento. No se creó nada ni se hizo ningún cobro: inténtalo más tarde.";
  }
  if (code === "datos_invalidos") {
    return "Algunos datos no pasaron la validación. Revísalos e inténtalo de nuevo.";
  }
  if (code === "demasiadas_peticiones") {
    return "Hiciste varias solicitudes seguidas. Espera un minuto e inténtalo de nuevo.";
  }
  return "No pudimos crear tu suscripción. Revisa tu conexión e inténtalo de nuevo: no se hizo ningún cobro.";
};

const Notice: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="container fmc-account-auth">
    <div className="fmc-account-auth__surface text-center">
      <h1 className="fmc-account-auth__title">{title}</h1>
      {children}
    </div>
  </div>
);

/** El alta de una suscripción: los datos y a Mercado Pago, que es quien pide la tarjeta (FMC-0049). */
export const NewSubscription: React.FC = () => {
  const [choice] = useState(() =>
    readNewSubscriptionChoice(window.location.search),
  );
  const [returnTo] = useState(
    () => `${URLS.accountNewSubscription}${window.location.search}`,
  );
  const { session, call } = useAccountCall(returnTo);
  const enabled = useAppSelector(
    (state) => state.main.flags.subscriptionsEnabled,
  );
  const products = useStoreProducts();

  const [values, setValues] = useState<FormValues>(() => ({
    ...loadSavedInfo(),
    ...accountPrefillValues(session),
    payerEmail: session?.customer.correo ?? "",
  }));
  const [accepted, setAccepted] = useState(false);
  const [validated, setValidated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<React.ReactNode>(null);
  // El cobro que calculó el backend cuando no coincide con el de esta página.
  const [currentAmount, setCurrentAmount] = useState<number | null>(null);
  const [redirect, setRedirect] = useState<{ id: string; url: string } | null>(
    null,
  );
  const [open, setOpen] = useState<ISubscription[]>([]);
  // Reintentar lo mismo reusa la llave y el backend devuelve la que ya creó.
  const attempt = useRef<{ key: string; fingerprint: string } | null>(null);

  // Solo para avisar que ya hay una de este café: si falla, el formulario sirve igual.
  useEffect(() => {
    void call(fetchSubscriptions)
      .then((result) =>
        setOpen(
          (result?.suscripciones ?? []).filter(
            ({ status }) => status !== "cancelada",
          ),
        ),
      )
      .catch(() => undefined);
  }, [call]);

  if (!session || enabled === undefined) return <Loader show />;

  if (!enabled) {
    return (
      <Notice title="Suscripción no disponible">
        <p className="fmc-account-auth__lead">
          En este momento no estamos recibiendo suscripciones nuevas. Puedes
          comprar tu café como siempre en la tienda.
        </p>
        <Link className="btn btn-primary fmc-button" to={URLS.store}>
          Ir a la tienda
        </Link>
      </Notice>
    );
  }

  const coffee = products.find(({ id }) => id === choice.coffee);
  const size = coffee?.sizes.find((option) => option.size === choice.size);
  // «Suscribirme de nuevo», aquí y en el correo, trae el nombre: es lo que guarda la suscripción.
  const grinding = GRINDING_OPTIONS.find(
    ({ id, value }) => id === choice.grinding || value === choice.grinding,
  );

  if (
    !coffee?.suscripcion ||
    !size?.stock ||
    !grinding ||
    !SUBSCRIPTION_BAGS.includes(choice.bags)
  ) {
    return (
      <Notice title="Elige tu café">
        <p className="fmc-account-auth__lead">
          Entra a la página del café que quieres recibir, activa «Suscríbete y
          paga {SUBSCRIPTION_DISCOUNT_PERCENT} % menos» y vuelve a intentarlo
          desde allí.
        </p>
        <Link className="btn btn-primary fmc-button" to={URLS.store}>
          Ver los cafés
        </Link>
      </Notice>
    );
  }

  if (redirect) {
    // Se queda en pantalla si el cliente vuelve con «atrás» desde Mercado Pago.
    return (
      <Notice title="Te estamos llevando a Mercado Pago">
        <p className="fmc-account-auth__lead">
          Allí escribes tu tarjeta y autorizas el cobro mensual. Si la página no
          se abre, entra desde aquí.
        </p>
        <Button className="fmc-button" href={redirect.url}>
          Autorizar en Mercado Pago
        </Button>
        <p className="mt-3 mb-0">
          <a href={subscriptionPageUrl(redirect.id)}>
            Ver cómo va mi suscripción
          </a>
        </p>
      </Notice>
    );
  }

  const product = toCoffeeProduct(coffee, size);
  const price = subscriptionPrice(product, choice.bags);
  const amount = currentAmount ?? price.amount;
  const repeated = open.find(({ product_id: id }) => id === product.id);

  const setValue = (name: string, value: string | boolean) =>
    setValues((current) => ({ ...current, [name]: value }));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.currentTarget.checkValidity() === false) {
      setValidated(true);
      return;
    }

    const draft = toRequest(visibleValues(FIELDS, values), {
      productId: product.id,
      grinding: grinding.value,
      bags: choice.bags,
      declaredAmount: amount,
    });
    const fingerprint = JSON.stringify(draft);
    if (attempt.current?.fingerprint !== fingerprint) {
      attempt.current = { key: createIdempotencyKey(), fingerprint };
    }
    const idempotencyKey = attempt.current.key;

    setSubmitting(true);
    setError(null);
    try {
      const result = await call((token) =>
        createSubscription(token, { ...draft, idempotencyKey }),
      );
      if (!result) return;

      const { id } = result.suscripcion;
      // Sin enlace, la página de la suscripción lo vuelve a pedir.
      const url = result.autorizarUrl ?? subscriptionPageUrl(id);
      setRedirect({ id, url });
      window.scrollTo({ top: 0 });
      window.location.assign(url);
    } catch (requestError) {
      const actual =
        requestError instanceof AccountRequestError &&
        requestError.code === "monto_no_coincide"
          ? requestError.details.actual
          : undefined;
      if (actual === undefined) {
        setError(failureMessage(requestError));
        return;
      }
      setCurrentAmount(actual);
      // Lo que había aceptado era otro valor.
      setAccepted(false);
      setError(
        <>
          El precio cambió hace un momento: ahora son{" "}
          <strong>{cop(actual)} cada mes</strong>. Si estás de acuerdo, acéptalo
          abajo y continúa.
        </>,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container fmc-account-auth fmc-subscription-new">
      <h1 className="fmc-account-auth__title">Suscríbete al Club Flormorado</h1>
      <p className="fmc-account-auth__lead">
        Déjanos los datos de quien lo recibe. La tarjeta la escribes después, en
        la página de Mercado Pago.
      </p>

      {repeated && <ExistingSubscription subscription={repeated} />}

      <div className="fmc-subscription-new__layout">
        <Form
          noValidate
          validated={validated}
          onSubmit={submit}
          className="fmc-account-auth__surface"
        >
          <fieldset disabled={submitting}>
            <h2 className="fmc-account-auth__detail-label">
              Quién recibe el café
            </h2>
            <FormFields
              fields={SUBSCRIPTION_CONTACT_FIELDS}
              values={values}
              onChange={setValue}
            />

            <h2 className="fmc-account-auth__detail-label">
              Dónde lo entregamos
            </h2>
            <FormFields
              fields={DELIVERY_FORM_FIELDS}
              values={values}
              onChange={setValue}
            />

            <h2 className="fmc-account-auth__detail-label">Cómo lo pagas</h2>
            {/* Antes del campo: llega con el correo de la cuenta, y lo que va debajo de algo ya lleno no se lee. */}
            <p className="fmc-subscription-new__note">
              <strong>Escribe el correo de tu cuenta de Mercado Pago</strong> o,
              si no tienes, el que vas a poner allá. Si no es el mismo, Mercado
              Pago rechaza el pago. Solo recibe{" "}
              <strong>tarjeta de crédito</strong>.
            </p>
            <FormFields
              fields={SUBSCRIPTION_PAYER_FIELDS}
              values={values}
              onChange={setValue}
            />

            <Form.Check
              required
              type="checkbox"
              id="subscription-consent"
              className="mb-4"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
              feedback="Para suscribirte tienes que aceptar el cobro mensual y las condiciones."
              feedbackType="invalid"
              label={
                <>
                  Autorizo que Mercado Pago cobre{" "}
                  <strong>{cop(amount)} cada mes</strong> a mi tarjeta de
                  crédito hasta que yo cancele la suscripción, y acepto los{" "}
                  <Link
                    to={URLS.terms}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    términos y condiciones
                  </Link>{" "}
                  y la{" "}
                  <Link
                    to={URLS.privacy}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    política de tratamiento de datos personales
                  </Link>
                  .
                </>
              }
            />
          </fieldset>

          {error && (
            <Alert variant="danger" role="alert">
              {error}
            </Alert>
          )}

          <div className="d-flex justify-content-center">
            <Button type="submit" className="fmc-button" disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    aria-hidden="true"
                    className="me-2"
                  />
                  Creando tu suscripción…
                </>
              ) : (
                "Continuar a Mercado Pago"
              )}
            </Button>
          </div>
        </Form>

        <aside className="fmc-account-auth__surface">
          <h2 className="fmc-account-auth__detail-label">
            Lo que recibes cada mes
          </h2>
          <div className="fmc-account-auth__product">
            <img
              className="fmc-account-auth__product-image"
              src={getProductImages(product)[0]}
              alt=""
            />
            <div className="fmc-account-auth__product-info">
              <p className="fmc-account-auth__product-name mb-0">
                {product.name}
              </p>
              <p className="fmc-account-auth__product-meta">
                Molienda: {grinding.value}
              </p>
              <Link
                className="fmc-account-auth__link-button"
                to={`${URLS.store}/${coffee.id}`}
              >
                Cambiar
              </Link>
            </div>
          </div>

          {currentAmount === null ? (
            <SubscriptionTotals
              bags={choice.bags}
              listPrice={price.listPrice}
              discountPercent={SUBSCRIPTION_DISCOUNT_PERCENT}
              subtotal={price.subtotal}
              shipping={price.shipping}
              amount={price.amount}
            />
          ) : (
            <div className="fmc-account-auth__totals">
              <div className="fmc-account-auth__totals-row fmc-account-auth__totals-row--total">
                <span>Pagas cada mes, con envío</span>
                <span>{cop(currentAmount)}</span>
              </div>
            </div>
          )}

          <ul className="fmc-subscription-new__terms">
            <li>La primera entrega lleva {SUBSCRIPTION_GIFT}.</li>
            <li>
              El primer cobro se hace poco después de que lo autorices, y se
              repite cada mes.
            </li>
            <li>El valor no sube mientras sigas suscrito.</li>
            <li>
              Sin tiempo mínimo: la pausas o la cancelas cuando quieras desde
              «Mis suscripciones».
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
};
