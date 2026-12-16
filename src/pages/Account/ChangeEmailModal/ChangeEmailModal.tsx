import React, { useRef, useState } from "react";
import {
  Alert,
  Button,
  FloatingLabel,
  Form,
  Modal,
  Spinner,
} from "react-bootstrap";
import { Turnstile, type TurnstileHandle } from "@/components/common";
import { useAppSelector } from "@/app/providers/redux";
import { setAccountSession } from "@/utils/constants/redux/sets";
import {
  AccountRequestError,
  AccountUnauthorizedError,
  requestEmailChange,
  verifyEmailChange,
} from "@/services/account";
import { useCodeLimits } from "../useCodeLimits";

const ERROR_MESSAGES: Record<string, string> = {
  datos_invalidos: "Revisa el correo ingresado e inténtalo de nuevo.",
  mismo_correo: "Ese ya es el correo de tu cuenta. Escribe uno distinto.",
  correo_en_uso:
    "Ese correo ya tiene su propia cuenta. Ingresa con él o escoge otro.",
  codigo_no_encontrado: "Ese código ya no existe. Solicita uno nuevo.",
  codigo_vencido: "Ese código venció. Solicita uno nuevo.",
  codigo_incorrecto:
    "El código no coincide. Revisa los 6 dígitos e inténtalo de nuevo.",
  intentos_agotados: "Demasiados intentos con ese código. Solicita uno nuevo.",
  verificacion_fallida:
    "No pudimos verificar que eres una persona. Recarga la página e inténtalo de nuevo.",
  no_se_pudo_enviar:
    "No pudimos enviar el correo. Inténtalo de nuevo en un momento.",
  demasiadas_peticiones:
    "Hiciste varias solicitudes seguidas. Espera un minuto e inténtalo de nuevo.",
};

const UNAVAILABLE_MESSAGE =
  "No pudimos completar la solicitud. Revisa tu conexión e inténtalo de nuevo.";

const messageFor = (error: unknown): string =>
  error instanceof AccountRequestError
    ? (ERROR_MESSAGES[error.code ?? ""] ?? UNAVAILABLE_MESSAGE)
    : UNAVAILABLE_MESSAGE;

interface ChangeEmailModalProps {
  onClose: () => void;
  onChanged: (email: string) => void;
  onUnauthorized: () => void;
}

type Step = "email" | "code";

/** Cambio del correo de la cuenta: el código va al correo nuevo, que es lo que hay que probar (FMC-0053). */
export const ChangeEmailModal: React.FC<ChangeEmailModalProps> = ({
  onClose,
  onChanged,
  onUnauthorized,
}) => {
  const session = useAppSelector((state) => state.main.session.account);

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validated, setValidated] = useState(false);
  const turnstile = useRef<TurnstileHandle>(null);
  const limits = useCodeLimits();
  const blocked = limits.blocks(email);

  const fail = (requestError: unknown, ownMessage?: string | null) => {
    if (requestError instanceof AccountUnauthorizedError) {
      onUnauthorized();
      return;
    }
    setError(ownMessage ?? messageFor(requestError));
  };

  const sendCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!session) return;
    if (event.currentTarget.checkValidity() === false) {
      setValidated(true);
      return;
    }

    setSubmitting(true);
    setError(null);
    const turnstileToken = await turnstile.current?.getToken();

    try {
      const result = await requestEmailChange(
        session.token,
        email.trim(),
        turnstileToken,
      );
      limits.codeSent(email, result);
      setCode("");
      setStep("code");
      setValidated(false);
    } catch (requestError) {
      if (!limits.sendFailed(email, requestError)) fail(requestError);
    } finally {
      turnstile.current?.reset();
      setSubmitting(false);
    }
  };

  const verifyCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!session) return;
    if (event.currentTarget.checkValidity() === false) {
      setValidated(true);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const { token, correo } = await verifyEmailChange(
        session.token,
        code.trim(),
      );
      // Cambian el token y el correo: las otras sesiones de la cuenta quedaron cerradas.
      setAccountSession({ token, customer: { ...session.customer, correo } });
      onChanged(correo);
    } catch (requestError) {
      fail(requestError, limits.verifyFailed(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>
          {step === "email" ? "Cambiar correo" : "Revisa tu correo nuevo"}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {step === "email" ? (
          <Form noValidate validated={validated} onSubmit={sendCode}>
            <p>
              Te enviaremos un código de 6 dígitos al correo nuevo. Al
              confirmarlo cerraremos tu sesión en los demás dispositivos y
              avisaremos a <strong>{session?.customer.correo}</strong> del
              cambio.
            </p>
            <fieldset disabled={submitting}>
              <Form.Group controlId="account-new-email" className="mb-3">
                <FloatingLabel
                  controlId="account-new-email"
                  label="Correo nuevo"
                >
                  <Form.Control
                    required
                    type="email"
                    placeholder="Correo nuevo"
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
            </fieldset>

            {blocked ? (
              <Alert variant="warning" className="mb-3" role="alert">
                {limits.limitMessage}
              </Alert>
            ) : (
              error && (
                <Alert variant="danger" className="mb-3" role="alert">
                  {error}
                </Alert>
              )
            )}

            <Turnstile ref={turnstile} action="account" />

            <div className="d-flex justify-content-end gap-2 mt-2">
              <Button
                variant="outline-secondary"
                disabled={submitting}
                onClick={onClose}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="fmc-button"
                disabled={submitting || blocked}
              >
                {submitting ? (
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    aria-hidden="true"
                  />
                ) : (
                  "Enviar código"
                )}
              </Button>
            </div>
          </Form>
        ) : limits.exhausted ? (
          <Alert variant="warning" className="mb-0" role="alert">
            {limits.limitMessage}
          </Alert>
        ) : (
          <Form noValidate validated={validated} onSubmit={verifyCode}>
            <p>
              Te mandamos un código a <strong>{email}</strong>. Vence en 10
              minutos.
            </p>
            <fieldset disabled={submitting || limits.codeSpent}>
              <Form.Group controlId="account-change-code" className="mb-3">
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

            {limits.lastCodeNote && (
              <p className="small mb-2">{limits.lastCodeNote}</p>
            )}

            <div className="d-flex justify-content-between align-items-center mt-2">
              {limits.canRequestAnother ? (
                <button
                  type="button"
                  className="fmc-account-auth__link-button"
                  disabled={submitting}
                  onClick={() => {
                    setStep("email");
                    setCode("");
                    setError(null);
                  }}
                >
                  Pedir otro código
                </button>
              ) : (
                <span />
              )}
              <Button
                type="submit"
                className="fmc-button"
                disabled={submitting || limits.codeSpent}
              >
                {submitting ? (
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    aria-hidden="true"
                  />
                ) : (
                  "Cambiar correo"
                )}
              </Button>
            </div>
          </Form>
        )}
      </Modal.Body>
    </Modal>
  );
};
