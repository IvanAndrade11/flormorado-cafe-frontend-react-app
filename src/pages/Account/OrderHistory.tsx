import "./AccountAuth.scss";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Button, Spinner, Table } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { Loader } from "@/components/common";
import { useAppSelector } from "@/app/providers/redux";
import { setAccountSession } from "@/utils/constants/redux/sets";
import {
  URLS,
  customerPaymentMethod,
  customerStatusLabel,
  customerStatusVariant,
  formatOrderDate,
  formatPrice,
} from "@/utils/constants";
import { IAccountOrder } from "@/types/account";
import {
  AccountUnauthorizedError,
  fetchAccountOrders,
} from "@/services/account";
import { appendById } from "../Panel/panelPaging";
import { AccountBadge } from "./AccountBadge/AccountBadge";
import { AccountNav } from "./AccountNav/AccountNav";
import { ChangeEmailModal } from "./ChangeEmailModal/ChangeEmailModal";
import { OrderDetailModal } from "./OrderDetailModal/OrderDetailModal";

// Pocos a propósito: lo que está en curso siempre es lo más reciente, y el resto está a un botón.
const ORDERS_PAGE = 8;

/** Historial de la cuenta: los pedidos hechos con la sesión iniciada o con su correo (FMC-0053). */
export const OrderHistory: React.FC = () => {
  const navigate = useNavigate();
  const session = useAppSelector((state) => state.main.session.account);
  // fetchAccountOrders renueva el token en cada llamada, así que guardarlo en
  // Redux cambia `session` -- si el efecto de abajo dependiera de `session`
  // entero, esa misma renovación lo volvería a disparar: pedido tras pedido,
  // sin parar, hasta que el limitador de tasa corta con 429. La ref deja leer
  // el valor vigente sin que sus cambios reenganchen el efecto.
  const sessionRef = useRef(session);

  const [orders, setOrders] = useState<IAccountOrder[] | null>(null);
  const [total, setTotal] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [changingEmail, setChangingEmail] = useState(false);
  const [emailChanged, setEmailChanged] = useState<string | null>(null);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    if (!session) navigate(URLS.accountAuth, { replace: true });
  }, [session, navigate]);

  // Estable para poder pasarla al modal sin que su efecto de carga la vea
  // cambiar en cada render y repita el fetch de más.
  const handleUnauthorized = useCallback(() => {
    setAccountSession(null);
    navigate(URLS.accountAuth, { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!sessionRef.current) return;

    const load = async () => {
      const current = sessionRef.current;
      if (!current) return;

      try {
        const {
          token,
          pedidos,
          total: count,
        } = await fetchAccountOrders(current.token, {
          limit: ORDERS_PAGE,
          offset: 0,
        });
        // Solo renueva el token: el perfil ya está en Redux, no lo repite esta respuesta.
        setAccountSession({ ...current, token });
        setOrders(pedidos);
        setTotal(count ?? pedidos.length);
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
    // callback, no del cuerpo síncrono del efecto. Sin `session`/`sessionRef`
    // en las dependencias a propósito: solo debe correr una vez, al montar
    // (ver el comentario sobre `sessionRef` más arriba).
    void Promise.resolve().then(() => load());
  }, [navigate]);

  const loadMore = async () => {
    const current = sessionRef.current;
    if (!current || !orders) return;

    setLoadingMore(true);
    setLoadMoreFailed(false);
    try {
      const {
        token,
        pedidos,
        total: count,
      } = await fetchAccountOrders(current.token, {
        limit: ORDERS_PAGE,
        offset: orders.length,
      });
      setAccountSession({ ...current, token });
      const merged = appendById(orders, pedidos);
      setOrders(merged);
      // Una tanda incompleta es la última, aunque un pedido hecho mientras tanto haya subido el total.
      setTotal(
        pedidos.length < ORDERS_PAGE ? merged.length : (count ?? merged.length),
      );
    } catch (requestError) {
      if (requestError instanceof AccountUnauthorizedError) {
        handleUnauthorized();
        return;
      }
      setLoadMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  };

  // `navigate` recarga la página (ver `StaticRouter`): el loader cubre el
  // instante entre el montaje y esa recarga, en vez de un blanco.
  if (!session) return <Loader show />;

  return (
    <div className="container fmc-account-auth fmc-account-auth--wide">
      <div className="fmc-account-auth__surface">
        <AccountNav current="pedidos" />

        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h1 className="fmc-account-auth__title fmc-account-auth__title--inline">
              Mis pedidos
            </h1>
            <p className="fmc-account-auth__meta">
              Tu cuenta: {session.customer.correo} ·{" "}
              <button
                type="button"
                className="fmc-account-auth__link-button"
                onClick={() => {
                  setEmailChanged(null);
                  setChangingEmail(true);
                }}
              >
                Cambiar correo
              </button>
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

        {emailChanged && (
          <Alert
            variant="success"
            role="status"
            dismissible
            onClose={() => setEmailChanged(null)}
          >
            Listo: tu cuenta ahora usa {emailChanged}. Cerramos tu sesión en los
            demás dispositivos y le avisamos al correo anterior.
          </Alert>
        )}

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
            Todavía no tienes pedidos. Cuando compres con este correo o con tu
            sesión iniciada, los verás aquí.
          </Alert>
        )}

        {orders && orders.length > 0 && (
          <Table responsive hover className="align-middle">
            <thead>
              <tr>
                <th>Pedido</th>
                <th className="d-none d-sm-table-cell">Fecha</th>
                <th className="d-none d-md-table-cell">Pago</th>
                <th>Estado</th>
                <th className="text-end">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="fmc-account-auth__row"
                  role="button"
                  tabIndex={0}
                  aria-label={`Ver detalle del pedido ${order.id}`}
                  onClick={() => setSelectedOrderId(order.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedOrderId(order.id);
                    }
                  }}
                >
                  <td className="text-nowrap">{order.id}</td>
                  <td className="text-nowrap d-none d-sm-table-cell">
                    {formatOrderDate(order.created_at)}
                  </td>
                  <td className="d-none d-md-table-cell">
                    {customerPaymentMethod(order)}
                  </td>
                  <td>
                    <AccountBadge
                      variant={customerStatusVariant(
                        order.status,
                        order.payment_state,
                      )}
                    >
                      {customerStatusLabel(order.status, order.payment_state)}
                    </AccountBadge>
                  </td>
                  <td className="text-end">$ {formatPrice(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}

        {orders && total > ORDERS_PAGE && (
          <div className="fmc-account-auth__more">
            <p className="fmc-account-auth__meta" role="status">
              Mostrando {orders.length} de {total} pedidos
            </p>
            {orders.length < total && (
              <Button
                variant="outline-secondary"
                disabled={loadingMore}
                onClick={() => void loadMore()}
              >
                {loadingMore ? "Cargando…" : "Ver más pedidos"}
              </Button>
            )}
            {loadMoreFailed && (
              <p className="fmc-account-auth__more-error" role="alert">
                No pudimos cargar más. Espera un momento e inténtalo de nuevo.
              </p>
            )}
          </div>
        )}
      </div>

      {changingEmail && (
        <ChangeEmailModal
          onClose={() => setChangingEmail(false)}
          onChanged={(email) => {
            setChangingEmail(false);
            setEmailChanged(email);
          }}
          onUnauthorized={handleUnauthorized}
        />
      )}

      {selectedOrderId && (
        <OrderDetailModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
          onUnauthorized={handleUnauthorized}
        />
      )}
    </div>
  );
};
