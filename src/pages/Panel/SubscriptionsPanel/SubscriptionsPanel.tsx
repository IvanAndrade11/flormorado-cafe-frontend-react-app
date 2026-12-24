import React, { useCallback, useEffect, useState } from "react";
import { Spinner, Table } from "react-bootstrap";

import { AdminUnauthorizedError, fetchSubscriptions } from "@/services/admin";
import { IAdminSubscriptionItem } from "@/types/admin";
import { SubscriptionStatus } from "@/types/subscriptions";
import {
  bagsLabel,
  SUBSCRIPTION_STATUS_LABELS,
  SUBSCRIPTION_STATUS_VARIANTS,
} from "@/utils/constants";

import { PanelBadge } from "../PanelBadge/PanelBadge";
import {
  EMPTY_FILTERS,
  PanelFilters,
  type PanelFilterValues,
} from "../PanelFilters/PanelFilters";
import { cop, countLabel, formatDate } from "../panelFormat";
import { PanelLoadMore } from "../PanelLoadMore/PanelLoadMore";
import { appendById, PAGE_SIZE, refreshLimit } from "../panelPaging";
import { SubscriptionDetail } from "./SubscriptionDetail/SubscriptionDetail";

const STATUSES = Object.keys(
  SUBSCRIPTION_STATUS_LABELS,
) as SubscriptionStatus[];

const STATUS_FILTER_OPTIONS = [
  { value: "", label: "Todos los estados" },
  ...STATUSES.map((status) => ({
    value: status,
    label: SUBSCRIPTION_STATUS_LABELS[status],
  })),
];

interface SubscriptionsPanelProps {
  onUnauthorized: () => void;
}

/** La pestaña «Suscripciones» (FMC-0049). */
export const SubscriptionsPanel: React.FC<SubscriptionsPanelProps> = ({
  onUnauthorized,
}) => {
  const [subscriptions, setSubscriptions] = useState<IAdminSubscriptionItem[]>(
    [],
  );
  const [total, setTotal] = useState(0);
  const [applied, setApplied] = useState<PanelFilterValues>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(
    async (filters: PanelFilterValues = EMPTY_FILTERS, limit = PAGE_SIZE) => {
      setLoading(true);
      setLoadError(false);
      setLoadMoreError(false);
      try {
        const { suscripciones, total: count } = await fetchSubscriptions({
          q: filters.q || undefined,
          status: filters.option || undefined,
          limit,
        });
        setSubscriptions(suscripciones);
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

  // Diferido a un microtask: `load` fija estado apenas se invoca, y
  // react-hooks/set-state-in-effect no lo permite en el cuerpo del efecto.
  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const handleSearch = (filters: PanelFilterValues) => {
    setApplied(filters);
    void load(filters);
  };

  const loadMore = async () => {
    setLoadingMore(true);
    setLoadMoreError(false);
    try {
      const { suscripciones, total: count } = await fetchSubscriptions({
        q: applied.q || undefined,
        status: applied.option || undefined,
        limit: PAGE_SIZE,
        offset: subscriptions.length,
      });
      setSubscriptions((current) => appendById(current, suscripciones));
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
        Quién recibe su café cada mes. El cobro lo hace Mercado Pago, y con cada
        pago aprobado aparece un pedido en la pestaña Pedidos. Haz clic en una
        para ver sus cobros, cambiar la molienda o la dirección, o pausarla o
        cancelarla si el cliente te lo pide por otro canal.
      </p>

      <PanelFilters
        searchLabel="Buscar suscripciones"
        placeholder="Número de suscripción, documento, celular, correo o nombre"
        optionLabel="Filtrar por estado"
        options={STATUS_FILTER_OPTIONS}
        onSearch={handleSearch}
      />

      {loading && (
        <div className="fmc-panel__loading">
          <Spinner animation="border" size="sm" className="me-2" />
          Cargando suscripciones…
        </div>
      )}

      {!loading && loadError && (
        <div className="fmc-panel__error" role="alert">
          No se pudieron cargar las suscripciones. Intenta de nuevo.
        </div>
      )}

      {!loading && !loadError && subscriptions.length === 0 && (
        <div className="fmc-panel__empty" role="status">
          {applied.q || applied.option
            ? "No hay suscripciones con ese filtro."
            : "Todavía no hay suscripciones."}
        </div>
      )}

      {!loading && !loadError && subscriptions.length > 0 && (
        <>
          <p className="fmc-panel__count">
            {countLabel(subscriptions.length, total, "suscripción(es)")}
          </p>
          <div className="fmc-panel__table-wrap">
            <Table responsive hover className="fmc-panel__table">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Cliente</th>
                  <th>Café</th>
                  <th>Cobro mensual</th>
                  <th>Próximo cobro</th>
                  <th>Entregas</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((subscription) => (
                  <tr
                    key={subscription.id}
                    className="fmc-panel__row"
                    onClick={() => setSelectedId(subscription.id)}
                  >
                    <td className="text-nowrap">{subscription.id}</td>
                    <td>
                      {subscription.customer_name}{" "}
                      {subscription.customer_surname}
                    </td>
                    <td>
                      {subscription.product_name}
                      <br />
                      <span className="fmc-panel__muted">
                        {bagsLabel(subscription.bags)} · {subscription.grinding}
                      </span>
                    </td>
                    <td>{cop(subscription.amount)}</td>
                    <td>
                      {subscription.status === "activa" &&
                      subscription.next_payment_date
                        ? formatDate(subscription.next_payment_date)
                        : "—"}
                    </td>
                    <td>{subscription.deliveries}</td>
                    <td>
                      <PanelBadge
                        variant={
                          SUBSCRIPTION_STATUS_VARIANTS[subscription.status]
                        }
                      >
                        {SUBSCRIPTION_STATUS_LABELS[subscription.status]}
                      </PanelBadge>
                      {subscription.agotado &&
                        subscription.status === "activa" && (
                          <>
                            {" "}
                            <PanelBadge variant="block">
                              Producto agotado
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
            shown={subscriptions.length}
            total={total}
            loading={loadingMore}
            failed={loadMoreError}
            noun="suscripciones"
            onLoadMore={() => void loadMore()}
          />
        </>
      )}

      {selectedId && (
        <SubscriptionDetail
          subscriptionId={selectedId}
          onClose={() => setSelectedId(null)}
          onChanged={() =>
            void load(applied, refreshLimit(subscriptions.length))
          }
          onUnauthorized={onUnauthorized}
        />
      )}
    </div>
  );
};
