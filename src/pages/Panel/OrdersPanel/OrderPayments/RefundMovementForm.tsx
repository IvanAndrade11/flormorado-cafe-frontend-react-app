import React, { useState } from "react";
import { Button, Form, Spinner, Table } from "react-bootstrap";

import {
  AdminRequestError,
  AdminUnauthorizedError,
  registerRefundMovement,
} from "@/services/admin";
import {
  IAdminPayment,
  IAdminRefundMovement,
  IRefundFigures,
  RefundMovementInput,
  RefundMovementKind,
} from "@/types/admin";

import { cop } from "../../panelFormat";
import { MOVEMENT_LABELS } from "../../paymentFormat";

const NOTE_MIN = 5;
const NOTE_MAX = 300;

const OPTIONS: {
  value: RefundMovementKind;
  label: string;
  help: string;
  noteRequired: boolean;
}[] = [
  {
    value: "declarado_mp",
    label: "Ya lo devolví en Mercado Pago",
    help: "Regístralo después de hacer la devolución allá. No cierra nada todavía: el sistema le pregunta a Mercado Pago y lo cierra cuando lo confirma.",
    noteRequired: false,
  },
  {
    value: "adeudado",
    label: "Hay que devolverle dinero al cliente",
    help: "Abre una devolución, por todo el pago o por una parte.",
    noteRequired: false,
  },
  {
    value: "devuelto_fuera",
    label: "Lo devolví por otro medio",
    help: "Por ejemplo, una transferencia. En la nota escribe el medio y el número de la transferencia.",
    noteRequired: true,
  },
  {
    value: "condonado",
    label: "Se acordó no devolverlo",
    help: "En la nota explica qué acordaron con el cliente.",
    noteRequired: true,
  },
  {
    value: "intento_fallido",
    label: "Intenté devolverlo y falló",
    help: "Deja constancia del intento. No cambia ninguna cifra.",
    noteRequired: true,
  },
];

const FIGURES: { key: keyof IRefundFigures; label: string }[] = [
  { key: "adeudado", label: "Por devolver" },
  { key: "reembolsadoMp", label: "Devuelto, según Mercado Pago" },
  { key: "declaradoSinConfirmar", label: "Declarado, sin confirmar" },
  { key: "devueltoFuera", label: "Devuelto por otro medio" },
  { key: "condonado", label: "Se acordó no devolver" },
  { key: "saldoProyectado", label: "Saldo" },
];

/** Pesos enteros, con o sin puntos de miles. `null` si no se entiende: nunca adivina un decimal. */
const parseAmount = (text: string): number | null => {
  const clean = text.replace(/[$\s]/g, "");
  return /^(\d+|\d{1,3}(\.\d{3})+)$/.test(clean)
    ? Number(clean.replace(/\./g, ""))
    : null;
};

const errorText = (error: unknown): string => {
  if (!(error instanceof AdminRequestError)) {
    return "No pudimos saber si el movimiento quedó registrado. Actualiza el pedido y revisa la lista antes de intentarlo otra vez.";
  }
  const { code, body } = error;
  if (code === "monto_supera_pago") {
    return `El monto es mayor de lo que admite este pago: como máximo ${cop(Number(body.maximo))}.`;
  }
  if (code === "pago_no_cobrado") {
    return "Este pago nunca se cobró, así que no hay nada que devolver.";
  }
  if (code === "sin_reembolso_abierto") {
    return "Este pago no tiene ninguna devolución abierta.";
  }
  if (code === "correccion_negativa" || code === "correccion_invalida") {
    return "Ese movimiento ya no se puede corregir así. Actualiza el pedido y vuelve a intentarlo.";
  }
  return "No se pudo registrar el movimiento. Revisa los datos e intenta de nuevo.";
};

export interface Correction {
  movement: IAdminRefundMovement;
  /** Lo que vale hoy, con las correcciones anteriores. */
  net: number;
}

interface RefundMovementFormProps {
  orderId: string;
  payment: IAdminPayment;
  version: string;
  /** Sin ella se registra un movimiento nuevo. */
  correction?: Correction;
  onDone: (notice: string) => void;
  /** El dinero del pedido cambió: hay que recargar antes de decidir. */
  onStale: () => void;
  onCancel: () => void;
  onUnauthorized: () => void;
}

export const RefundMovementForm: React.FC<RefundMovementFormProps> = ({
  orderId,
  payment,
  version,
  correction,
  onDone,
  onStale,
  onCancel,
  onUnauthorized,
}) => {
  const open =
    payment.refund_case === "abierto" ||
    payment.refund_case === "por_verificar";
  const [kind, setKind] = useState<RefundMovementKind>(
    open ? "declarado_mp" : "adeudado",
  );
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<{
    before: IRefundFigures;
    after: IRefundFigures;
  } | null>(null);

  const options = OPTIONS.filter(
    (option) => option.value !== "intento_fallido" || open,
  );
  const option = OPTIONS.find((item) => item.value === kind) ?? OPTIONS[0];
  const withAmount = Boolean(correction) || kind !== "intento_fallido";
  const noteRequired = Boolean(correction) || option.noteRequired;

  // Las cifras de la advertencia son de lo que se envió: si algo cambia, ya no aplican.
  const edit = (change: () => void) => {
    change();
    setWarning(null);
    setError(null);
  };

  const buildInput = (): RefundMovementInput | string => {
    const text = note.trim();
    if (
      noteRequired ? text.length < NOTE_MIN : text && text.length < NOTE_MIN
    ) {
      return `Escribe una nota de al menos ${NOTE_MIN} caracteres.`;
    }
    const value = withAmount ? parseAmount(amount) : 0;
    if (value === null) {
      return "Escribe el monto en pesos, sin centavos. Por ejemplo: 25.000";
    }

    if (correction) {
      const difference = value - correction.net;
      return difference === 0
        ? "Ese es el valor que ya tiene."
        : {
            version,
            corrige: correction.movement.id,
            monto: difference,
            nota: text,
          };
    }
    if (kind === "intento_fallido") return { version, tipo: kind, nota: text };
    if (value === 0) return "El monto debe ser mayor que cero.";
    if (kind === "devuelto_fuera" || kind === "condonado") {
      return { version, tipo: kind, monto: value, nota: text };
    }
    return {
      version,
      tipo: kind,
      monto: value,
      ...(text ? { nota: text } : {}),
    };
  };

  const save = async (confirmed: boolean) => {
    const input = buildInput();
    if (typeof input === "string") {
      setError(input);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await registerRefundMovement(orderId, payment.id, {
        ...input,
        ...(confirmed ? { confirmar: true } : {}),
      });
      onDone(
        !correction && kind === "declarado_mp"
          ? "Movimiento registrado. Le estamos preguntando a Mercado Pago si ya aparece la devolución: actualiza el pedido en un momento para ver la respuesta."
          : "Movimiento registrado.",
      );
    } catch (failure) {
      setSaving(false);
      if (failure instanceof AdminUnauthorizedError) {
        onUnauthorized();
        return;
      }
      if (failure instanceof AdminRequestError) {
        if (failure.code === "pedido_cambio") {
          setWarning(null);
          setError(
            "El pago de este pedido cambió mientras lo mirabas. Ya cargamos las cifras nuevas: revísalas antes de registrar el movimiento.",
          );
          onStale();
          return;
        }
        if (failure.code === "saldo_proyectado_negativo") {
          setWarning({
            before: failure.body.antes as IRefundFigures,
            after: failure.body.despues as IRefundFigures,
          });
          return;
        }
      }
      setError(errorText(failure));
    }
  };

  const id = `movimiento-${payment.id}`;

  return (
    <Form
      className="fmc-panel__movement-form"
      onSubmit={(event) => {
        event.preventDefault();
        void save(false);
      }}
    >
      <fieldset disabled={saving}>
        {correction ? (
          <p className="mb-3">
            Vas a corregir{" "}
            <strong>{MOVEMENT_LABELS[correction.movement.kind]}</strong>, que
            hoy vale <strong>{cop(correction.net)}</strong>. El movimiento
            original no se borra: queda con su corrección al lado.
          </p>
        ) : (
          <Form.Group className="mb-3" controlId={`${id}-tipo`}>
            <Form.Label>Qué pasó</Form.Label>
            <Form.Select
              value={kind}
              onChange={(e) =>
                edit(() => setKind(e.target.value as RefundMovementKind))
              }
            >
              {options.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Form.Select>
            <Form.Text>{option.help}</Form.Text>
          </Form.Group>
        )}

        {withAmount && (
          <Form.Group className="mb-3" controlId={`${id}-monto`}>
            <Form.Label>
              {correction ? "Valor correcto, en pesos" : "Monto, en pesos"}
            </Form.Label>
            <Form.Control
              inputMode="numeric"
              autoComplete="off"
              placeholder="25.000"
              value={amount}
              onChange={(e) => edit(() => setAmount(e.target.value))}
            />
            {correction && (
              <Form.Text>
                Escribe cuánto debió ser, no la diferencia. Si no debió
                registrarse, escribe 0.
              </Form.Text>
            )}
          </Form.Group>
        )}

        <Form.Group className="mb-3" controlId={`${id}-nota`}>
          <Form.Label>Nota{noteRequired ? "" : " (opcional)"}</Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            maxLength={NOTE_MAX}
            value={note}
            onChange={(e) => edit(() => setNote(e.target.value))}
          />
          <Form.Text>
            No escribas números completos de cuenta: basta el número de la
            transferencia o los últimos 4 dígitos. Las notas no se pueden
            borrar.
          </Form.Text>
        </Form.Group>
      </fieldset>

      {error && (
        <div className="fmc-panel__error mb-3" role="alert">
          {error}
        </div>
      )}

      {warning && (
        <div
          className="fmc-panel__callout fmc-panel__callout--warn"
          role="alert"
        >
          <p className="fmc-panel__callout-label">
            Se estarían devolviendo {cop(-warning.after.saldoProyectado)} de más
          </p>
          <p className="fmc-panel__callout-body">
            Puede que este mismo dinero ya esté contado en otro movimiento, por
            ejemplo una devolución en Mercado Pago que todavía no se confirma.
            Si es el mismo dinero, cancela y corrige el otro movimiento. Si de
            verdad es una devolución aparte, regístrala.
          </p>
          <div className="fmc-panel__table-wrap mt-3">
            <Table responsive size="sm" className="fmc-panel__table">
              <thead>
                <tr>
                  <th>Cuenta</th>
                  <th>Antes</th>
                  <th>Después</th>
                </tr>
              </thead>
              <tbody>
                {FIGURES.map(({ key, label }) => (
                  <tr key={key}>
                    <td>{label}</td>
                    <td>{cop(warning.before[key])}</td>
                    <td>
                      {warning.before[key] === warning.after[key] ? (
                        cop(warning.after[key])
                      ) : (
                        <strong>{cop(warning.after[key])}</strong>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </div>
      )}

      <div className="fmc-panel__status-actions">
        {warning ? (
          <Button
            size="sm"
            variant="outline-danger"
            className="fmc-panel__status-button"
            disabled={saving}
            onClick={() => void save(true)}
          >
            {saving ? "Registrando…" : "Es aparte, registrarla"}
          </Button>
        ) : (
          <Button
            type="submit"
            size="sm"
            variant="outline-primary"
            className="fmc-panel__status-button"
            disabled={saving}
          >
            {saving ? (
              <Spinner
                as="span"
                animation="border"
                size="sm"
                aria-hidden="true"
              />
            ) : correction ? (
              "Registrar corrección"
            ) : (
              "Registrar movimiento"
            )}
          </Button>
        )}
        <Button
          size="sm"
          variant="outline-secondary"
          className="fmc-panel__status-button"
          disabled={saving}
          onClick={onCancel}
        >
          Cancelar
        </Button>
      </div>
    </Form>
  );
};
