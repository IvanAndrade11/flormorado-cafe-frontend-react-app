import "./AccountAuth.scss";

import React, { useEffect, useState } from "react";
import { Alert, Badge, Button, Spinner, Table } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "@/app/providers/redux";
import { setAccountSession } from "@/utils/constants/redux/sets";
import { ORDER_STATUS_LABELS, URLS, formatPrice } from "@/utils/constants";
import { IAccountOrder } from "@/types/account";
import {
  AccountUnauthorizedError,
  fetchAccountOrders,
} from "@/services/account";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: "Contraentrega",
  bre_b: "Transferencia BRE-B",
};

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** Historial de pedidos de la cuenta, invitado incluido (vinculado por celular). */
export const OrderHistory: React.FC = () => {
  const navigate = useNavigate();
  const session = useAppSelector((state) => state.main.session.account);

  const [orders, setOrders] = useState<IAccountOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) navigate(URLS.accountAuth, { replace: true });
  }, [session, navigate]);

  useEffect(() => {
    if (!session) return;

    const load = async () => {
      try {
        const { token, pedidos } = await fetchAccountOrders(session.token);
        // Solo renueva el token: el perfil ya está en Redux, no lo repite esta respuesta.
        setAccountSession({ ...session, token });
        setOrders(pedidos);
      } catch (requestError) {
        if (requestError instanceof AccountUnauthorizedError) {
          setAccountSession(null);
          navigate(URLS.accountAuth, { replace: true });
          return;
        }
        setError(
          "No pudimos cargar tu historial. Inténtalo de nuevo en un momento.",
        );
      }
    };

    // react-hooks/set-state-in-effect: fijar estado tiene que salir de un
    // callback, no del cuerpo síncrono del efecto.
    void Promise.resolve().then(() => load());
  }, [session, navigate]);

  if (!session) return null;

  return (
    <div className="container fmc-account-auth" style={{ maxWidth: 720 }}>
      <div className="fmc-account-auth__surface">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h1 className="fmc-account-auth__title">Mis pedidos</h1>
            <p className="fmc-account-auth__lead mb-0">
              {session.customer.correo}
            </p>
          </div>
          <Button
            variant="outline-secondary"
            size="sm"
            onClick={() => {
              setAccountSession(null);
              navigate(URLS.home);
            }}
          >
            Cerrar sesión
          </Button>
        </div>

        {error && (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        )}

        {!orders && !error && (
          <div className="d-flex justify-content-center py-4">
            <Spinner animation="border" />
          </div>
        )}

        {orders && orders.length === 0 && (
          <Alert variant="light" className="border">
            Todavía no tienes pedidos. Cuando compres, con este celular o este
            correo, los verás aquí.
          </Alert>
        )}

        {orders && orders.length > 0 && (
          <Table responsive hover className="align-middle">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Fecha</th>
                <th>Pago</th>
                <th>Estado</th>
                <th className="text-end">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{formatDate(order.created_at)}</td>
                  <td>
                    {PAYMENT_METHOD_LABELS[order.payment_method] ??
                      order.payment_method}
                  </td>
                  <td>
                    <Badge bg="secondary">
                      {ORDER_STATUS_LABELS[order.status] ?? order.status}
                    </Badge>
                  </td>
                  <td className="text-end">$ {formatPrice(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </div>
  );
};
