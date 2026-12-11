import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Modal, Spinner } from "react-bootstrap";
import { useAppSelector } from "@/app/providers/redux";
import { setAccountSession } from "@/utils/constants/redux/sets";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  customerStatusCalloutLabel,
  customerStatusHint,
  formatOrderDate,
  formatPrice,
  getProductImages,
  icons,
  orderStatusVariant,
} from "@/utils/constants";
import { ICoffeeProduct } from "@/types/configCat";
import { IAccountOrderDetail } from "@/types/account";
import {
  AccountUnauthorizedError,
  fetchAccountOrderDetail,
} from "@/services/account";
import { cityLabel } from "@/services/orders";
import { AccountBadge } from "../AccountBadge/AccountBadge";

interface OrderDetailModalProps {
  orderId: string;
  onClose: () => void;
  onUnauthorized: () => void;
}

/** Imagen del producto, igual que en la tienda: resuelta desde el mismo catálogo de ConfigCat, por `product_id`. */
const useCatalogImage = () => {
  const { storeProducts } = useAppSelector((state) => state.main.flags);

  const catalog = useMemo<ICoffeeProduct[]>(() => {
    if (!storeProducts) return [];
    const { products } = JSON.parse(storeProducts) as {
      products: ICoffeeProduct[];
    };
    return products;
  }, [storeProducts]);

  return (productId: string): string => {
    const product = catalog.find((p) => p.id === productId);
    // El catálogo cambia con el tiempo: un producto descontinuado ya no está,
    // y la bolsa genérica evita dejar el hueco de una imagen rota.
    return product ? getProductImages(product)[0] : icons.CoffeeBag;
  };
};

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  orderId,
  onClose,
  onUnauthorized,
}) => {
  const session = useAppSelector((state) => state.main.session.account);
  // Igual que en OrderHistory: el fetch renueva el token y eso cambiaría
  // `session` en cada carga, así que no puede ir en las dependencias del
  // efecto de abajo o se repetiría solo. La ref deja leer el valor vigente
  // sin ese problema.
  const sessionRef = useRef(session);
  const [detail, setDetail] = useState<IAccountOrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resolveImage = useCatalogImage();

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    const current = sessionRef.current;
    if (!current) return;

    const load = async () => {
      try {
        const { token, pedido } = await fetchAccountOrderDetail(
          current.token,
          orderId,
        );
        setAccountSession({ ...current, token });
        setDetail(pedido);
      } catch (requestError) {
        if (requestError instanceof AccountUnauthorizedError) {
          onUnauthorized();
          return;
        }
        setError("No pudimos cargar el detalle de este pedido.");
      }
    };

    // react-hooks/set-state-in-effect: fijar estado tiene que salir de un
    // callback, no del cuerpo síncrono del efecto.
    void Promise.resolve().then(() => load());
  }, [orderId, onUnauthorized]);

  return (
    <Modal show onHide={onClose} size="lg" centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title className="fmc-account-auth__order-title">
          Pedido {orderId}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {!detail && !error && (
          <div className="d-flex justify-content-center py-4">
            <Spinner animation="border" />
          </div>
        )}

        {error && (
          <Alert variant="danger" role="alert">
            {error}
          </Alert>
        )}

        {detail && (
          <>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <AccountBadge variant={orderStatusVariant(detail.status)}>
                {ORDER_STATUS_LABELS[detail.status] ?? detail.status}
              </AccountBadge>
              <span className="fmc-account-auth__meta">
                {formatOrderDate(detail.created_at)} ·{" "}
                {PAYMENT_METHOD_LABELS[detail.payment_method] ??
                  detail.payment_method}
              </span>
            </div>

            <div
              className={`fmc-account-auth__callout${
                detail.status === "cancelado"
                  ? " fmc-account-auth__callout--block"
                  : detail.status === "entregado"
                    ? " fmc-account-auth__callout--done"
                    : ""
              }`}
            >
              <p className="fmc-account-auth__callout-label">
                {customerStatusCalloutLabel(detail.status)}
              </p>
              <p className="fmc-account-auth__callout-body">
                {customerStatusHint(
                  detail.payment_method,
                  detail.status,
                  detail.total,
                )}
              </p>
            </div>

            <div className="fmc-account-auth__detail-section">
              <p className="fmc-account-auth__detail-label">Productos</p>
              {detail.items.map((item, index) => (
                <div
                  className="fmc-account-auth__product"
                  key={`${item.product_id}-${item.grinding}-${item.size}-${index}`}
                >
                  <img
                    className="fmc-account-auth__product-image"
                    src={resolveImage(item.product_id)}
                    alt={item.name}
                  />
                  <div className="fmc-account-auth__product-info">
                    <p className="fmc-account-auth__product-name mb-0">
                      {item.name}
                    </p>
                    <p className="fmc-account-auth__product-meta">
                      {[item.brand, item.grinding, item.size]
                        .filter(Boolean)
                        .join(" · ")}{" "}
                      · {item.quantity}{" "}
                      {item.quantity === 1 ? "unidad" : "unidades"}
                    </p>
                  </div>
                  <span className="fmc-account-auth__product-total">
                    $ {formatPrice(item.unit_price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="fmc-account-auth__detail-columns">
              <div className="fmc-account-auth__detail-section">
                <p className="fmc-account-auth__detail-label">Resumen</p>
                <div className="fmc-account-auth__totals">
                  <div className="fmc-account-auth__totals-row">
                    <span>Subtotal</span>
                    <span>$ {formatPrice(detail.subtotal)}</span>
                  </div>
                  <div className="fmc-account-auth__totals-row">
                    <span>Envío</span>
                    <span>
                      {detail.shipping === 0
                        ? "Gratis"
                        : `$ ${formatPrice(detail.shipping)}`}
                    </span>
                  </div>
                  <div className="fmc-account-auth__totals-row fmc-account-auth__totals-row--total">
                    <span>Total</span>
                    <span>$ {formatPrice(detail.total)}</span>
                  </div>
                </div>
              </div>

              <div className="fmc-account-auth__detail-section">
                <p className="fmc-account-auth__detail-label">Entrega</p>
                <p className="fmc-account-auth__address mb-0">
                  {detail.address}
                  <br />
                  {detail.neighborhood}, {cityLabel(detail.city)}
                  {detail.additional_info && (
                    <>
                      <br />
                      {detail.additional_info}
                    </>
                  )}
                </p>
              </div>
            </div>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};
