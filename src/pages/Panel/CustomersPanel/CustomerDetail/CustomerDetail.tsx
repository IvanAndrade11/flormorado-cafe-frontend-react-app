import React, { useCallback, useEffect, useState } from "react";
import { Button, Modal, Spinner, Table } from "react-bootstrap";

import {
  AdminRequestError,
  AdminUnauthorizedError,
  closeAccountSessions,
  fetchCustomerDetail,
  optOutCustomer,
  suppressCustomer,
} from "@/services/admin";
import { IAdminCustomerDetail, IAdminUsedContact } from "@/types/admin";
import { orderStatusVariant, ORDER_STATUS_LABELS } from "@/utils/constants";

import { PanelBadge } from "../../PanelBadge/PanelBadge";
import { cop, formatDate } from "../../panelFormat";

type Confirming = "baja" | "supresion" | `sesiones-${number}` | null;

const UsedContactRows: React.FC<{
  kind: string;
  contacts: IAdminUsedContact[];
}> = ({ kind, contacts }) =>
  contacts.map((contact) => (
    <tr key={`${kind}-${contact.valor}`}>
      <td>{kind}</td>
      <td>{contact.valor}</td>
      <td>{contact.pedidos}</td>
      <td>{formatDate(contact.primera_vez)}</td>
      <td>{formatDate(contact.ultima_vez)}</td>
    </tr>
  ));

/** Con una suscripción abierta no se suprime: se borraría a quién entregarle lo que le siguen cobrando. */
const suppressErrorMessage = (error: unknown): string => {
  if (
    error instanceof AdminRequestError &&
    error.code === "suscripcion_activa"
  ) {
    const ids = error.body.suscripciones;
    return `Este cliente tiene suscripciones abiertas${Array.isArray(ids) ? ` (${ids.join(", ")})` : ""} y Mercado Pago le seguiría cobrando. Cancélalas primero en la pestaña Suscripciones y después suprime sus datos.`;
  }
  return "No se pudieron suprimir los datos del cliente. Intenta de nuevo.";
};

interface CustomerDetailProps {
  customerId: number;
  onClose: () => void;
  onChanged: () => void;
  onUnauthorized: () => void;
}

export const CustomerDetail: React.FC<CustomerDetailProps> = ({
  customerId,
  onClose,
  onChanged,
  onUnauthorized,
}) => {
  const [detail, setDetail] = useState<IAdminCustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [confirming, setConfirming] = useState<Confirming>(null);
  const [updating, setUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setDetail(await fetchCustomerDetail(customerId));
    } catch (error) {
      if (error instanceof AdminUnauthorizedError) {
        onUnauthorized();
        return;
      }
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [customerId, onUnauthorized]);

  // Diferido a un microtask: `load` fija estado apenas se invoca, y
  // react-hooks/set-state-in-effect exige que fijar estado ocurra en un
  // callback, no de forma síncrona en el cuerpo del efecto.
  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  // Las acciones son el mismo flujo: confirmar, llamar, recargar. Lo único
  // que cambia es qué se llama y qué decir si sale bien o mal.
  const run = async (
    accion: () => Promise<unknown>,
    error: string | ((e: unknown) => string),
    success?: string,
  ) => {
    setUpdating(true);
    setActionError(null);
    setNotice(null);
    try {
      await accion();
      setConfirming(null);
      if (success) setNotice(success);
      onChanged();
      await load();
    } catch (e) {
      if (e instanceof AdminUnauthorizedError) {
        onUnauthorized();
        return;
      }
      setActionError(typeof error === "string" ? error : error(e));
    } finally {
      setUpdating(false);
    }
  };

  const cancelConfirming = () => {
    setActionError(null);
    setConfirming(null);
  };

  const handleOptOut = () =>
    run(
      () => optOutCustomer(customerId),
      "No se pudo dar de baja al cliente. Intenta de nuevo.",
    );

  const handleSuppress = () =>
    run(() => suppressCustomer(customerId), suppressErrorMessage);

  const handleCloseSessions = (accountId: number, email: string) =>
    run(
      () => closeAccountSessions(accountId),
      "No se pudieron cerrar las sesiones. Intenta de nuevo.",
      `Se cerraron las sesiones de ${email}. Para volver a entrar tendrá que pedir un código a su correo.`,
    );

  const customer = detail?.cliente;
  const suppressed = Boolean(customer?.suppressed_at);
  const authorized = customer?.whatsapp_marketing === 1;
  const phones = detail?.celulares;
  const emails = detail?.correos;
  const accounts = detail?.cuentas;
  const activeAccounts = (accounts ?? []).filter((a) => !a.suppressed_at);

  return (
    <Modal show onHide={onClose} size="lg" centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title>
          {!customer
            ? "Cliente"
            : suppressed
              ? "Datos suprimidos"
              : `${customer.name} ${customer.surname}`}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loading && !detail && (
          <div className="fmc-panel__loading">
            <Spinner animation="border" size="sm" className="me-2" />
            Cargando…
          </div>
        )}

        {!loading && loadError && (
          <div className="fmc-panel__error" role="alert">
            No se pudo cargar el detalle del cliente.
          </div>
        )}

        {customer && detail && (
          <>
            <div className="fmc-panel__detail-section">
              <dl className="fmc-panel__detail-grid">
                <div>
                  <dt>Documento</dt>
                  <dd>
                    {customer.document_type} {customer.document_number}
                  </dd>
                </div>
                <div>
                  <dt>Último contacto</dt>
                  <dd>
                    {customer.phone}
                    <br />
                    {customer.email}
                    <br />
                    {customer.city}
                  </dd>
                </div>
                <div>
                  <dt>Compras</dt>
                  <dd>
                    {customer.pedidos} pedido(s)
                    <br />
                    <strong>{cop(customer.total_comprado)}</strong> en total
                  </dd>
                </div>
                <div>
                  <dt>Cliente desde</dt>
                  <dd>{formatDate(customer.created_at)}</dd>
                </div>
              </dl>
            </div>

            <div className="fmc-panel__detail-section">
              <h3 className="fmc-panel__section-title">
                Novedades por WhatsApp:{" "}
                {authorized ? (
                  <PanelBadge variant="done">Autorizadas</PanelBadge>
                ) : (
                  <PanelBadge variant="muted">De baja</PanelBadge>
                )}
              </h3>

              <div className="fmc-panel__callout">
                <p className="fmc-panel__callout-label">Qué sigue</p>
                <p className="fmc-panel__callout-body">
                  {authorized
                    ? `Autorizó recibir novedades (último cambio: ${formatDate(customer.marketing_updated_at)}). Si te pide por otro canal que dejes de escribirle, dalo de baja aquí.`
                    : `No recibe novedades desde ${formatDate(customer.marketing_updated_at)}. Solo vuelve a recibirlas si él mismo marca la casilla en un próximo pedido; no lo reactives desde aquí.`}
                </p>
              </div>

              {actionError && confirming !== "supresion" && (
                <div className="fmc-panel__error mb-3" role="alert">
                  {actionError}
                </div>
              )}

              {notice && (
                <div className="fmc-panel__callout mb-3" role="status">
                  <p className="fmc-panel__callout-body">{notice}</p>
                </div>
              )}

              {authorized &&
                !suppressed &&
                (confirming === "baja" ? (
                  <div className="fmc-panel__status-actions">
                    <Button
                      size="sm"
                      variant="outline-danger"
                      className="fmc-panel__status-button"
                      disabled={updating}
                      onClick={() => void handleOptOut()}
                    >
                      {updating ? (
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          aria-hidden="true"
                        />
                      ) : (
                        "Sí, dar de baja"
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      className="fmc-panel__status-button"
                      disabled={updating}
                      onClick={cancelConfirming}
                    >
                      Cancelar
                    </Button>
                  </div>
                ) : (
                  <div className="fmc-panel__status-actions">
                    <Button
                      size="sm"
                      variant="outline-danger"
                      className="fmc-panel__status-button"
                      onClick={() => setConfirming("baja")}
                    >
                      Dar de baja de las novedades
                    </Button>
                  </div>
                ))}
            </div>

            {!suppressed &&
              phones &&
              emails &&
              phones.length + emails.length > 0 && (
                <div className="fmc-panel__detail-section">
                  <h3 className="fmc-panel__section-title">
                    Celulares y correos usados
                  </h3>
                  <div className="fmc-panel__table-wrap">
                    <Table responsive size="sm" className="fmc-panel__table">
                      <thead>
                        <tr>
                          <th>Dato</th>
                          <th>Valor</th>
                          <th>Pedidos</th>
                          <th>Primera vez</th>
                          <th>Última vez</th>
                        </tr>
                      </thead>
                      <tbody>
                        <UsedContactRows kind="Celular" contacts={phones} />
                        <UsedContactRows kind="Correo" contacts={emails} />
                      </tbody>
                    </Table>
                  </div>
                </div>
              )}

            {!suppressed && accounts && (
              <div className="fmc-panel__detail-section">
                <h3 className="fmc-panel__section-title">
                  Cuentas:{" "}
                  {activeAccounts.length > 0 ? (
                    <PanelBadge variant="done">
                      {activeAccounts.length} activa(s)
                    </PanelBadge>
                  ) : (
                    <PanelBadge variant="muted">Sin cuenta</PanelBadge>
                  )}
                </h3>

                <div className="fmc-panel__callout">
                  <p className="fmc-panel__callout-label">Qué sigue</p>
                  <p className="fmc-panel__callout-body">
                    {accounts.length > 0
                      ? "Una cuenta es un correo verificado con un código: el celular y el documento no dan acceso. Si el cliente cree que alguien entró a su cuenta, cierra sus sesiones y tendrá que volver a ingresar con un código a su correo. La cuenta, la ficha y los pedidos no cambian."
                      : "Ningún pedido de esta ficha se hizo desde una cuenta. El cliente puede crearla en «Mi cuenta» con su correo: los pedidos hechos con ese correo pasan a ella."}
                  </p>
                </div>

                {accounts.map((account) => (
                  <div key={account.id} className="fmc-panel__account">
                    <p className="mb-1">
                      <strong>{account.email}</strong>{" "}
                      {account.suppressed_at && (
                        <PanelBadge variant="muted">Suprimida</PanelBadge>
                      )}
                      <br />
                      <span className="fmc-panel__muted">
                        Cuenta desde {formatDate(account.created_at)} ·{" "}
                        {account.pedidos} pedido(s) de esta ficha
                      </span>
                      {account.correos_anteriores.length > 0 && (
                        <>
                          <br />
                          <span className="fmc-panel__muted">
                            Correos anteriores:{" "}
                            {account.correos_anteriores
                              .map(
                                (previous) =>
                                  `${previous.email} (hasta ${formatDate(previous.replaced_at ?? previous.verified_at)})`,
                              )
                              .join(", ")}
                          </span>
                        </>
                      )}
                    </p>

                    {!account.suppressed_at &&
                      (confirming === `sesiones-${account.id}` ? (
                        <div className="fmc-panel__status-actions">
                          <Button
                            size="sm"
                            variant="outline-danger"
                            className="fmc-panel__status-button"
                            disabled={updating}
                            onClick={() =>
                              void handleCloseSessions(
                                account.id,
                                account.email,
                              )
                            }
                          >
                            {updating ? (
                              <Spinner
                                as="span"
                                animation="border"
                                size="sm"
                                aria-hidden="true"
                              />
                            ) : (
                              "Sí, cerrar sus sesiones"
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            className="fmc-panel__status-button"
                            disabled={updating}
                            onClick={cancelConfirming}
                          >
                            Cancelar
                          </Button>
                        </div>
                      ) : (
                        <div className="fmc-panel__status-actions">
                          <Button
                            size="sm"
                            variant="outline-danger"
                            className="fmc-panel__status-button"
                            onClick={() =>
                              setConfirming(`sesiones-${account.id}`)
                            }
                          >
                            Cerrar sesiones
                          </Button>
                        </div>
                      ))}
                  </div>
                ))}
              </div>
            )}

            <div className="fmc-panel__detail-section">
              <h3 className="fmc-panel__section-title">
                Supresión de datos:{" "}
                {suppressed ? (
                  <PanelBadge variant="muted">Atendida</PanelBadge>
                ) : (
                  <PanelBadge variant="done">Ficha vigente</PanelBadge>
                )}
              </h3>

              <div className="fmc-panel__callout">
                <p className="fmc-panel__callout-label">
                  {suppressed ? "Qué pasó" : "Qué borra y qué no"}
                </p>
                <p className="fmc-panel__callout-body">
                  {suppressed
                    ? `Se atendió el ${formatDate(customer.suppressed_at as string)}. Esta ficha ya no conserva nombre, correo, documento ni celular, las cuentas con que hizo sus pedidos quedaron eliminadas y sus mensajes del formulario de contacto se borraron. Sus pedidos siguen abajo: la ley permite conservarlos porque son soporte contable.`
                    : "Si el cliente pide que borres sus datos tienes quince días hábiles para resolver. Al suprimir desaparecen de esta ficha su nombre, correo, documento y celular, se eliminan las cuentas con que hizo sus pedidos, se borran sus datos en las suscripciones canceladas y todos sus mensajes del formulario de contacto. Si tiene una suscripción sin cancelar, cancélala primero. Sus pedidos se conservan tal como están, con los datos que llevan, porque son el soporte contable que las normas obligan a guardar: la ley permite negar la supresión en ese caso. Si te pregunta, esa es la respuesta exacta."}
                </p>
              </div>

              {!suppressed &&
                confirming === "supresion" &&
                activeAccounts.length > 0 && (
                  <div className="fmc-panel__callout fmc-panel__callout--warn">
                    <p className="fmc-panel__callout-label">
                      También se eliminan estas cuentas
                    </p>
                    <p className="fmc-panel__callout-body">
                      {activeAccounts.map((a) => a.email).join(", ")}. Revisa
                      que sean de esta persona: una cuenta pudo comprar también
                      para otra ficha, y esos pedidos dejarán de verse en ella.
                    </p>
                  </div>
                )}

              {actionError && confirming === "supresion" && (
                <div className="fmc-panel__error mb-3" role="alert">
                  {actionError}
                </div>
              )}

              {!suppressed &&
                (confirming === "supresion" ? (
                  <div className="fmc-panel__status-actions">
                    <Button
                      size="sm"
                      variant="outline-danger"
                      className="fmc-panel__status-button"
                      disabled={updating}
                      onClick={() => void handleSuppress()}
                    >
                      {updating ? (
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          aria-hidden="true"
                        />
                      ) : (
                        "Sí, suprimir — no se puede deshacer"
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-secondary"
                      className="fmc-panel__status-button"
                      disabled={updating}
                      onClick={cancelConfirming}
                    >
                      Cancelar
                    </Button>
                  </div>
                ) : (
                  <div className="fmc-panel__status-actions">
                    <Button
                      size="sm"
                      variant="outline-danger"
                      className="fmc-panel__status-button"
                      onClick={() => setConfirming("supresion")}
                    >
                      Suprimir los datos del cliente
                    </Button>
                  </div>
                ))}
            </div>

            <div className="fmc-panel__detail-section">
              <h3 className="fmc-panel__section-title">Historial de pedidos</h3>
              <div className="fmc-panel__table-wrap">
                <Table responsive size="sm" className="fmc-panel__table">
                  <thead>
                    <tr>
                      <th>Número</th>
                      <th>Fecha</th>
                      <th>Total</th>
                      <th>Estado</th>
                      <th>Casilla de novedades</th>
                      <th>Aceptó</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.historial.map((order) => (
                      <tr key={order.id}>
                        <td>{order.id}</td>
                        <td>{formatDate(order.created_at)}</td>
                        <td>{cop(order.total)}</td>
                        <td>
                          <PanelBadge
                            variant={orderStatusVariant(order.status)}
                          >
                            {ORDER_STATUS_LABELS[order.status] ?? order.status}
                          </PanelBadge>
                        </td>
                        <td>
                          {order.whatsapp_opt_in
                            ? `Marcada${order.marketing_consent_version ? ` · texto ${order.marketing_consent_version}` : ""}`
                            : "Sin marcar"}
                        </td>
                        <td>
                          {order.privacy_policy_version || order.terms_version
                            ? [
                                order.privacy_policy_version &&
                                  `Política ${order.privacy_policy_version}`,
                                order.terms_version &&
                                  `Términos ${order.terms_version}`,
                              ]
                                .filter(Boolean)
                                .join(" · ")
                            : "Sin registro"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};
