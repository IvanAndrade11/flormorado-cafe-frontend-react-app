import React, { useCallback, useEffect, useState } from "react";
import { Spinner, Table } from "react-bootstrap";

import {
  AdminUnauthorizedError,
  fetchOrders,
  type FetchOrdersParams,
} from "@/services/admin";
import { IAdminOrderListItem } from "@/types/admin";
import { orderStatusVariant, ORDER_STATUS_LABELS } from "@/utils/constants";

import { PanelBadge } from "../PanelBadge/PanelBadge";
import {
  EMPTY_FILTERS,
  PanelFilters,
  type PanelFilterValues,
} from "../PanelFilters/PanelFilters";
import {
  cop,
  countLabel,
  formatDate,
  hasNotificationFailure,
} from "../panelFormat";
import { PanelLoadMore } from "../PanelLoadMore/PanelLoadMore";
import { appendById, PAGE_SIZE, refreshLimit } from "../panelPaging";
import { OrderDetail } from "./OrderDetail/OrderDetail";

interface OrdersPanelProps {
  onUnauthorized: () => void;
}

const REFUND_FILTER = "devoluciones";
const ALERT_FILTER = "alertas";

const STATUS_FILTER_OPTIONS = [
  { value: "", label: "Todos los estados" },
  { value: "nuevo", label: "Nuevo" },
  { value: "pago_confirmado", label: "Pago confirmado" },
  { value: "en_preparacion", label: "En preparación" },
  { value: "por_entregar", label: "Por entregar" },
  { value: "entregado", label: "Entregado" },
  { value: "cancelado", label: "Cancelado" },
  { value: REFUND_FILTER, label: "Con devoluciones por cerrar" },
  { value: ALERT_FILTER, label: "Con alertas abiertas" },
];

// Los dos últimos no son estados del pedido: viajan en su propio parámetro.
const filterParams = ({ q, option }: PanelFilterValues): FetchOrdersParams => ({
  q: q || undefined,
  ...(option === REFUND_FILTER
    ? { refund: "pendiente" }
    : option === ALERT_FILTER
      ? { withAlerts: true }
      : { status: option || undefined }),
});

export const OrdersPanel: React.FC<OrdersPanelProps> = ({ onUnauthorized }) => {
  const [orders, setOrders] = useState<IAdminOrderListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [applied, setApplied] = useState<PanelFilterValues>(EMPTY_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(
    async (filters: PanelFilterValues = EMPTY_FILTERS, limit = PAGE_SIZE) => {
      setLoading(true);
      setLoadError(false);
      setLoadMoreError(false);
      try {
        const { pedidos, total: count } = await fetchOrders({
          ...filterParams(filters),
          limit,
        });
        setOrders(pedidos);
        setTotal(count);
      } catch (error) {
        if (error instanceof AdminUnauthorizedError) {
          onUnauthorized();
          return;
        }
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    },
    [onUnauthorized],
  );

  // Solo al montar: la búsqueda y el filtro se disparan al enviar el
  // formulario, no en cada tecla, para no golpear el backend en cada cambio.
  // `load` fija estado apenas se invoca, así que se difiere a un microtask en
  // vez de llamarlo directo: react-hooks/set-state-in-effect solo permite
  // fijar estado en un callback, nunca de forma síncrona en el cuerpo del
  // efecto.
  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const handleSearch = (filters: PanelFilterValues) => {
    setApplied(filters);
    load(filters);
  };

  const handleStatusChanged = () => {
    load(applied, refreshLimit(orders.length));
  };

  const loadMore = async () => {
    setLoadingMore(true);
    setLoadMoreError(false);
    try {
      const { pedidos, total: count } = await fetchOrders({
        ...filterParams(applied),
        limit: PAGE_SIZE,
        offset: orders.length,
      });
      setOrders((current) => appendById(current, pedidos));
      setTotal(count);
    } catch (error) {
      if (error instanceof AdminUnauthorizedError) {
        onUnauthorized();
        return;
      }
      setLoadMoreError(true);
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="fmc-panel__section">
      <p className="fmc-panel__tab-lead">
        Los pedidos más recientes primero. Busca por número de pedido,
        documento, celular, correo o nombre del cliente. Haz clic en uno para
        ver el detalle completo y avanzarlo de estado a medida que lo preparas.
      </p>

      <PanelFilters
        searchLabel="Buscar pedidos"
        placeholder="Número de pedido, documento, celular, correo o nombre"
        optionLabel="Filtrar por estado"
        options={STATUS_FILTER_OPTIONS}
        onSearch={handleSearch}
      />

      {loading && (
        <div className="fmc-panel__loading">
          <Spinner animation="border" size="sm" className="me-2" />
          Cargando pedidos…
        </div>
      )}

      {!loading && loadError && (
        <div className="fmc-panel__error" role="alert">
          No se pudieron cargar los pedidos. Intenta de nuevo.
        </div>
      )}

      {!loading && !loadError && orders.length === 0 && (
        <div className="fmc-panel__empty" role="status">
          No hay pedidos con ese filtro.
        </div>
      )}

      {!loading && !loadError && orders.length > 0 && (
        <>
          <p className="fmc-panel__count">
            {countLabel(orders.length, total, "pedido(s)")}
          </p>
          <div className="fmc-panel__table-wrap">
            <Table responsive hover className="fmc-panel__table">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="fmc-panel__row"
                    onClick={() => setSelectedId(order.id)}
                  >
                    <td>{order.id}</td>
                    <td>{formatDate(order.created_at)}</td>
                    <td>
                      {order.customer_name} {order.customer_surname}
                    </td>
                    <td>{cop(order.total)}</td>
                    <td>
                      <PanelBadge variant={orderStatusVariant(order.status)}>
                        {ORDER_STATUS_LABELS[order.status] ?? order.status}
                      </PanelBadge>
                      {order.subscription_id && (
                        <>
                          {" "}
                          <PanelBadge variant="plum">Suscripción</PanelBadge>
                        </>
                      )}
                      {order.payment_method === "mercado_pago" &&
                        order.status === "nuevo" && (
                          <>
                            {" "}
                            <PanelBadge variant="muted">Sin pagar</PanelBadge>
                          </>
                        )}
                      {Boolean(order.refunds_pending) && (
                        <>
                          {" "}
                          <PanelBadge variant="wait">
                            Devolución por cerrar
                          </PanelBadge>
                        </>
                      )}
                      {Boolean(order.alerts_open) && (
                        <>
                          {" "}
                          <PanelBadge variant="block">Alerta</PanelBadge>
                        </>
                      )}
                      {hasNotificationFailure(order.email_status) && (
                        <>
                          {" "}
                          <PanelBadge variant="block">
                            Notificación fallida
                          </PanelBadge>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          <PanelLoadMore
            shown={orders.length}
            total={total}
            loading={loadingMore}
            failed={loadMoreError}
            noun="pedidos"
            onLoadMore={loadMore}
          />
        </>
      )}

      {selectedId && (
        <OrderDetail
          orderId={selectedId}
          onClose={() => setSelectedId(null)}
          onStatusChanged={handleStatusChanged}
          onUnauthorized={onUnauthorized}
        />
      )}
    </div>
  );
};
