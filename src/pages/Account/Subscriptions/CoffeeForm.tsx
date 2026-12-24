import React, { useState } from "react";
import { Button, Form } from "react-bootstrap";

import { ISubscription, ISubscriptionUpdate } from "@/types/subscriptions";
import { GRINDING_OPTIONS } from "@/utils/constants";

import { useOtherCoffees } from "./useOtherCoffees";

interface CoffeeFormProps {
  subscription: ISubscription;
  saving: boolean;
  onSave: (update: ISubscriptionUpdate) => void;
  onCancel: () => void;
}

/** Cambiar el café o la molienda de las próximas entregas. La usan la cuenta y el panel. */
export const CoffeeForm: React.FC<CoffeeFormProps> = ({
  subscription,
  saving,
  onSave,
  onCancel,
}) => {
  const others = useOtherCoffees(subscription);
  const [productId, setProductId] = useState(subscription.product_id);
  const [grinding, setGrinding] = useState(subscription.grinding);

  const update: ISubscriptionUpdate = {
    ...(productId !== subscription.product_id ? { productId } : {}),
    ...(grinding !== subscription.grinding ? { grinding } : {}),
  };

  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(update);
      }}
    >
      <fieldset disabled={saving}>
        {others.length > 0 && (
          <Form.Group controlId="subscription-coffee" className="mb-3">
            <Form.Label>Café</Form.Label>
            <Form.Select
              value={productId}
              onChange={(event) => setProductId(event.target.value)}
            >
              <option value={subscription.product_id}>
                {subscription.product_name}
              </option>
              {others.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </Form.Select>
            <Form.Text>
              Solo aparecen los que tienen el mismo cobro mensual, que es el que
              se autorizó en Mercado Pago.
            </Form.Text>
          </Form.Group>
        )}

        <Form.Group controlId="subscription-grinding" className="mb-3">
          <Form.Label>Molienda</Form.Label>
          <Form.Select
            value={grinding}
            onChange={(event) => setGrinding(event.target.value)}
          >
            {GRINDING_OPTIONS.map(({ id, value, hint }) => (
              <option key={id} value={value}>
                {value}, para {hint}
              </option>
            ))}
          </Form.Select>
        </Form.Group>

        <div className="d-flex flex-wrap gap-2">
          <Button
            type="submit"
            size="sm"
            className="fmc-button"
            disabled={saving || Object.keys(update).length === 0}
          >
            {saving ? "Guardando…" : "Guardar el cambio"}
          </Button>
          <Button size="sm" variant="outline-secondary" onClick={onCancel}>
            Volver
          </Button>
        </div>
      </fieldset>
    </Form>
  );
};
