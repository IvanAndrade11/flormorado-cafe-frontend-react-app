import "./AccountAuth.scss";

import React, { useEffect, useRef, useState } from "react";
import { Alert, Button, FloatingLabel, Form, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { Loader, Turnstile, type TurnstileHandle } from "@/components/common";
import { useAppSelector } from "@/app/providers/redux";
import { setAccountSession } from "@/utils/constants/redux/sets";
import { URLS } from "@/utils/constants";
import {
  AccountRequestError,
  loginAccount,
  registerAccount,
  verifyAccountCode,
} from "@/services/account";

const ERROR_MESSAGES: Record<string, string> = {
  datos_invalidos:
    "Revisa el número celular y el correo ingresados e inténtalo de nuevo.",
  correo_en_uso:
    "Ese correo ya tiene una cuenta. Si es la tuya, inicia sesión con tu número celular y ese correo.",
  cuenta_no_encontrada:
    "No encontramos una cuenta con ese correo. Escribe también tu número celular para crear una.",
  codigo_no_encontrado: "Ese código ya no existe. Solicita uno nuevo.",
  codigo_vencido: "Ese código venció. Solicita uno nuevo.",
  codigo_incorrecto:
    "El código no coincide. Revisa los 6 dígitos e inténtalo de nuevo.",
  intentos_agotados: "Demasiados intentos con ese código. Solicita uno nuevo.",
  verificacion_fallida:
    "No pudimos verificar que eres una persona. Recarga la página e inténtalo de nuevo.",
  no_se_pudo_enviar:
    "No pudimos enviar el correo. Inténtalo de nuevo en un momento.",
};

const UNAVAILABLE_MESSAGE =
  "No pudimos completar la solicitud. Revisa tu conexión e inténtalo de nuevo.";

const messageFor = (error: unknown): string => {
  if (error instanceof AccountRequestError) {
    return ERROR_MESSAGES[error.code ?? ""] ?? UNAVAILABLE_MESSAGE;
  }
  return UNAVAILABLE_MESSAGE;
};

type Step = "identity" | "code";

/** Inicio de sesión / registro con código de 6 dígitos al correo (FMC-0048). */
export const AccountAuth: React.FC = () => {
  const navigate = useNavigate();
  const session = useAppSelector((state) => state.main.session.account);

  const [step, setStep] = useState<Step>("identity");
  const [needsPhone, setNeedsPhone] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validated, setValidated] = useState(false);
  const turnstile = useRef<TurnstileHandle>(null);

  // Quien ya tiene sesión no necesita este formulario: `navigate` recarga la
  // página (ver `StaticRouter`), así que entre el montaje y esa recarga no
  // se alcanza a pintar el formulario -- se ve el loader en su lugar.
  useEffect(() => {
    if (session) navigate(URLS.accountOrders, { replace: true });
  }, [session, navigate]);

  if (session) return <Loader show />;

  const sendCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.currentTarget.checkValidity() === false) {
      setValidated(true);
      return;
    }

    setSubmitting(true);
    setError(null);
    const turnstileToken = await turnstile.current?.getToken();

    try {
      if (needsPhone) {
        await registerAccount(phone.trim(), email.trim(), turnstileToken);
      } else {
        await loginAccount(email.trim(), turnstileToken);
      }
      setStep("code");
      setValidated(false);
    } catch (requestError) {
      // Sin cuenta todavía: se revela el campo de celular en el mismo paso,
      // en vez de un segundo formulario aparte.
      if (
        requestError instanceof AccountRequestError &&
        requestError.code === "cuenta_no_encontrada" &&
        !needsPhone
      ) {
        setNeedsPhone(true);
      }
      setError(messageFor(requestError));
    } finally {
      turnstile.current?.reset();
      setSubmitting(false);
    }
  };

  const verifyCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.currentTarget.checkValidity() === false) {
      setValidated(true);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const accountSession = await verifyAccountCode(email.trim(), code.trim());
      setAccountSession(accountSession);
      navigate(URLS.accountOrders);
    } catch (requestError) {
      setError(messageFor(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container fmc-account-auth">
      <div className="fmc-account-auth__surface">
        {step === "identity" ? (
          <>
            <h1 className="fmc-account-auth__title">Mi cuenta</h1>
            <p className="fmc-account-auth__lead">
              Escribe tu correo electrónico para ingresar. Te enviaremos un
              código de 6 dígitos para verificar tu identidad.
            </p>

            <Form noValidate validated={validated} onSubmit={sendCode}>
              <fieldset disabled={submitting}>
                <Form.Group controlId="account-email" className="mb-3">
                  <FloatingLabel
                    controlId="account-email"
                    label="Correo electrónico"
                  >
                    <Form.Control
                      required
                      type="email"
                      placeholder="Correo electrónico"
                      pattern="^.+@.+\.[a-zA-Z]{2,}$"
                      minLength={5}
                      maxLength={100}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <Form.Control.Feedback type="invalid">
                      Ingresa un correo electrónico válido.
                    </Form.Control.Feedback>
                  </FloatingLabel>
                </Form.Group>

                {needsPhone && (
                  <Form.Group controlId="account-phone" className="mb-3">
                    <FloatingLabel controlId="account-phone" label="Celular">
                      <Form.Control
                        required
                        type="tel"
                        placeholder="Celular"
                        pattern="^3[0-9]{9}$"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                      <Form.Control.Feedback type="invalid">
                        Ingresa un celular colombiano válido (ej: 3001234567).
                      </Form.Control.Feedback>
                    </FloatingLabel>
                  </Form.Group>
                )}
              </fieldset>

              {error && (
                <Alert variant="danger" className="mb-3" role="alert">
                  {error}
                </Alert>
              )}

              <Turnstile ref={turnstile} action="account" />

              <div className="d-flex justify-content-center mt-2">
                <Button
                  type="submit"
                  className="fmc-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Enviando…
                    </>
                  ) : needsPhone ? (
                    "Crear cuenta"
                  ) : (
                    "Enviar código"
                  )}
                </Button>
              </div>
            </Form>
          </>
        ) : (
          <>
            <h1 className="fmc-account-auth__title">Revisa tu correo</h1>
            <p className="fmc-account-auth__lead">
              Te mandamos un código de 6 dígitos a <strong>{email}</strong>.
              Vence en 10 minutos.
            </p>

            <Form noValidate validated={validated} onSubmit={verifyCode}>
              <fieldset disabled={submitting}>
                <Form.Group controlId="account-code" className="mb-3">
                  <Form.Control
                    required
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="000000"
                    pattern="^[0-9]{6}$"
                    maxLength={6}
                    className="fmc-account-auth__code-input"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  />
                  <Form.Control.Feedback type="invalid">
                    Ingresa el código de 6 dígitos.
                  </Form.Control.Feedback>
                </Form.Group>
              </fieldset>

              {error && (
                <Alert variant="danger" className="mb-3" role="alert">
                  {error}
                </Alert>
              )}

              <div className="d-flex justify-content-center mt-2">
                <Button
                  type="submit"
                  className="fmc-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Verificando…
                    </>
                  ) : (
                    "Entrar"
                  )}
                </Button>
              </div>

              <div className="text-center mt-3">
                <button
                  type="button"
                  className="fmc-account-auth__link-button"
                  onClick={() => {
                    setStep("identity");
                    setCode("");
                    setError(null);
                  }}
                >
                  Pedir otro código
                </button>
              </div>
            </Form>
          </>
        )}
      </div>
    </div>
  );
};
