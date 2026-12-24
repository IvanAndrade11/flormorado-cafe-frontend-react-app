import React, { useCallback, useEffect, useState } from "react";
import { Form, Spinner, Table } from "react-bootstrap";

import {
  acknowledgeAlert,
  AdminRequestError,
  AdminUnauthorizedError,
  fetchAlerts,
  resolveAlert,
} from "@/services/admin";
import { IAdminAlert } from "@/types/admin";

import { OrderDetail } from "../OrdersPanel/OrderDetail/OrderDetail";
import { PanelBadge } from "../PanelBadge/PanelBadge";
import { countLabel, formatDateTime } from "../panelFormat";
import { PanelLoadMore } from "../PanelLoadMore/PanelLoadMore";
import { appendById, PAGE_SIZE, refreshLimit } from "../panelPaging";
import { SubscriptionDetail } from "../SubscriptionsPanel/SubscriptionDetail/SubscriptionDetail";
import { AlertDetail } from "./AlertDetail/AlertDetail";
import { alertText } from "./alertText";

const STATE_OPTIONS = [
  { value: "abiertas", label: "Abiertas" },
  { value: "cerradas", label: "Cerradas" },
  { value: "todas", label: "Todas" },
];

interface AlertsPanelProps {
  /** Cuántas siguen abiertas, para el contador de la pestaña. */
  onOpenCount: (count: number) => void;
  onUnauthorized: () => void;
}

export const AlertsPanel: React.FC<AlertsPanelProps> = ({
  onOpenCount,
  onUnauthorized,
}) => {
  const [alerts, setAlerts] = useState<IAdminAlert[]>([]);
  const [total, setTotal] = useState(0);
  const [state, setState] = useState("abiertas");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);

  const load = useCallback(
    async (nextState = "abiertas", limit = PAGE_SIZE) => {
      setLoading(true);
      setLoadError(false);
      setLoadMoreError(false);
      try {
        const page = await fetchAlerts({ state: nextState, limit });
        setAlerts(page.alertas);
        setTotal(page.total);
        onOpenCount(page.abiertas);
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
    [onOpenCount, onUnauthorized],
  );

  // Diferido a un microtask: `load` fija estado apenas se invoca, y
  // react-hooks/set-state-in-effect no lo permite en el cuerpo del efecto.
  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const loadMore = async () => {
    setLoadingMore(true);
    setLoadMoreError(false);
    try {
      const page = await fetchAlerts({
        state,
        limit: PAGE_SIZE,
        offset: alerts.length,
      });
      setAlerts((current) => appendById(current, page.alertas));
      setTotal(page.total);
      onOpenCount(page.abiertas);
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

  const reload = () => load(state, refreshLimit(alerts.length));

  const run = async (action: () => Promise<unknown>, onDone?: () => void) => {
    setUpdating(true);
    setActionError(null);
    try {
      await action();
      onDone?.();
      await reload();
    } catch (error) {
      if (error instanceof AdminUnauthorizedError) {
        onUnauthorized();
        return;
      }
      setActionError(
        error instanceof AdminRequestError && error.code === "alerta_cerrada"
          ? "Esta alerta ya estaba cerrada. Vuelve a abrir la lista para verla al día."
          : "No se pudo guardar el cambio. Intenta de nuevo.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const select = (id: number | null) => {
    setActionError(null);
    setSelectedId(id);
  };

  const selected = alerts.find((alert) => alert.id === selectedId);

  return (
    <div className="fmc-panel__section">
      <p className="fmc-panel__tab-lead">
        Lo que la tienda no puede resolver sola con los pagos de Mercado Pago.
        Las críticas van primero y también llegan por correo. Haz clic en una
        para ver qué pasó y qué hacer; muchas se cierran solas cuando el
        problema desaparece.
      </p>

      <div className="fmc-panel__filters">
        <Form.Select
          aria-label="Filtrar alertas"
          value={state}
          onChange={(e) => {
            setState(e.target.value);
            void load(e.target.value);
          }}
        >
          {STATE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Form.Select>
      </div>

      {loading && (
        <div className="fmc-panel__loading">
          <Spinner animation="border" size="sm" className="me-2" />
          Cargando alertas…
        </div>
      )}

      {!loading && loadError && (
        <div className="fmc-panel__error" role="alert">
          No se pudieron cargar las alertas. Intenta de nuevo.
        </div>
      )}

      {!loading && !loadError && alerts.length === 0 && (
        <div className="fmc-panel__empty" role="status">
          {state === "abiertas"
            ? "No hay alertas abiertas. Todo en orden."
            : "No hay alertas con ese filtro."}
        </div>
      )}

      {!loading && !loadError && alerts.length > 0 && (
        <>
          <p className="fmc-panel__count">
            {countLabel(alerts.length, total, "alerta(s)")}
          </p>
          <div className="fmc-panel__table-wrap">
            <Table responsive hover className="fmc-panel__table">
              <thead>
                <tr>
                  <th>Desde</th>
                  <th>Qué pasó</th>
                  <th>Pedido o suscripción</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr
                    key={alert.id}
                    className="fmc-panel__row"
                    onClick={() => select(alert.id)}
                  >
                    <td>{formatDateTime(alert.first_detected_at)}</td>
                    <td>{alertText(alert).title}</td>
                    <td>{alert.order_id ?? alert.detail.suscripcion ?? "—"}</td>
                    <td>
                      {alert.resolved_at ? (
                        <PanelBadge variant="done">Cerrada</PanelBadge>
                      ) : alert.severity === "critica" ? (
                        <PanelBadge variant="block">Crítica</PanelBadge>
                      ) : (
                        <PanelBadge variant="wait">Aviso</PanelBadge>
                      )}
                      {!alert.resolved_at && !alert.acknowledged_at && (
                        <>
                          {" "}
                          <PanelBadge variant="plum">Sin ver</PanelBadge>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          <PanelLoadMore
            shown={alerts.length}
            total={total}
            loading={loadingMore}
            failed={loadMoreError}
            noun="alertas"
            onLoadMore={() => void loadMore()}
          />
        </>
      )}

      {selected && (
        <AlertDetail
          key={selected.id}
          alert={selected}
          updating={updating}
          error={actionError}
          onAcknowledge={() => void run(() => acknowledgeAlert(selected.id))}
          onResolve={(note) =>
            void run(
              () => resolveAlert(selected.id, note),
              () => select(null),
            )
          }
          onOpenOrder={(id) => {
            select(null);
            setOrderId(id);
          }}
          onOpenSubscription={(id) => {
            select(null);
            setSubscriptionId(id);
          }}
          onClose={() => select(null)}
        />
      )}

      {orderId && (
        <OrderDetail
          orderId={orderId}
          onClose={() => setOrderId(null)}
          onStatusChanged={() => void reload()}
          onUnauthorized={onUnauthorized}
        />
      )}

      {subscriptionId && (
        <SubscriptionDetail
          subscriptionId={subscriptionId}
          onClose={() => setSubscriptionId(null)}
          onChanged={() => void reload()}
          onUnauthorized={onUnauthorized}
        />
      )}
    </div>
  );
};
