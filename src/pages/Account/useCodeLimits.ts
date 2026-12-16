import { useState } from "react";

import { AccountRequestError } from "@/services/account";
import type { CodeLimitScope, ICodeSent } from "@/types/account";

interface DailyLimit {
  scope: CodeLimitScope;
  email: string;
  availableAt?: string;
}

// Con estos tres el código ya no sirve: solo queda pedir otro.
const SPENT_CODE_ERRORS = [
  "intentos_agotados",
  "codigo_vencido",
  "codigo_no_encontrado",
];

const normalize = (email: string) => email.trim().toLowerCase();

const formatMoment = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("es-CO", {
        day: "numeric",
        month: "long",
        hour: "numeric",
        minute: "2-digit",
      })
    : undefined;

const dailyLimitMessage = ({ scope, availableAt }: DailyLimit) => {
  const when = formatMoment(availableAt);
  const next = when
    ? `Podrás pedir otro desde el ${when}.`
    : "Podrás pedir otro mañana.";
  return scope === "correo"
    ? `Ya usaste los códigos que permitimos al día para este correo. ${next}`
    : `Por hoy ya enviamos todos los códigos que podemos. ${next}`;
};

const attemptsLeft = (left: number) =>
  left === 1
    ? "Te queda 1 intento con este código."
    : `Te quedan ${left} intentos con este código.`;

/**
 * Qué botones siguen teniendo sentido con los topes de FMC-0056: «Entrar»
 * mientras el código tenga intentos, «Pedir otro código» mientras queden
 * códigos hoy, y ninguno cuando se acabaron los dos.
 */
export const useCodeLimits = () => {
  // `null` = no se sabe (backend anterior): no se apaga nada por las dudas.
  const [remainingCodes, setRemainingCodes] = useState<number | null>(null);
  const [codeSpent, setCodeSpent] = useState(false);
  const [limit, setLimit] = useState<DailyLimit | null>(null);

  const codeSent = (email: string, result: ICodeSent) => {
    setCodeSpent(false);
    setRemainingCodes(result.codigosRestantes ?? null);
    setLimit(
      result.codigosRestantes === 0
        ? {
            scope: result.alcance ?? "correo",
            email: normalize(email),
            availableAt: result.disponibleDesde,
          }
        : null,
    );
  };

  /** `true` si el error era el tope diario: el componente no muestra el suyo. */
  const sendFailed = (email: string, error: unknown): boolean => {
    if (
      !(error instanceof AccountRequestError) ||
      error.code !== "limite_diario"
    ) {
      return false;
    }
    setLimit({
      scope: error.details.alcance ?? "correo",
      email: normalize(email),
      availableAt: error.details.disponibleDesde,
    });
    return true;
  };

  /** El mensaje para un código fallido, o `null` para usar el del componente. */
  const verifyFailed = (error: unknown): string | null => {
    if (!(error instanceof AccountRequestError)) return null;

    if (SPENT_CODE_ERRORS.includes(error.code ?? "")) {
      setCodeSpent(true);
      return null;
    }

    const left = error.details.intentosRestantes;
    if (error.code !== "codigo_incorrecto" || left === undefined) return null;
    if (left > 0) return `El código no coincide. ${attemptsLeft(left)}`;

    setCodeSpent(true);
    return "El código no coincide y ya no quedan intentos con él.";
  };

  const exhausted = codeSpent && remainingCodes === 0;

  return {
    codeSpent,
    exhausted,
    canRequestAnother: remainingCodes !== 0,
    lastCodeNote:
      !codeSpent && remainingCodes === 0
        ? limit?.scope === "general"
          ? "Es el último código que podemos enviar hoy."
          : "Es el último código que puedes pedir hoy para este correo."
        : null,
    limitMessage: limit ? dailyLimitMessage(limit) : null,
    /** El tope por correo se levanta si escribe otro correo; el general, no. */
    blocks: (email: string) =>
      limit !== null &&
      (limit.scope === "general" || limit.email === normalize(email)),
    codeSent,
    sendFailed,
    verifyFailed,
  };
};
