import React, { useState } from "react";
import { Button, Form } from "react-bootstrap";

import { FormFields } from "@/pages/Checkout/FormFields/FormFields";
import { FormValues } from "@/pages/Checkout/FormFields/formValues";
import {
  ISubscriptionDelivery,
  ISubscriptionUpdate,
} from "@/types/subscriptions";
import { SUBSCRIPTION_DELIVERY_FIELDS } from "@/utils/constants/common/forms";

interface DeliveryFormProps {
  delivery: ISubscriptionDelivery;
  saving: boolean;
  onSave: (update: ISubscriptionUpdate) => void;
  onCancel: () => void;
}

/** Cambiar a dónde y a qué celular van las próximas entregas. La usan la cuenta y el panel. */
export const DeliveryForm: React.FC<DeliveryFormProps> = ({
  delivery,
  saving,
  onSave,
  onCancel,
}) => {
  const [validated, setValidated] = useState(false);
  const [values, setValues] = useState<FormValues>({
    phone: delivery.phone,
    city: delivery.city,
    neighborhood: delivery.neighborhood,
    address: delivery.address,
    additionalInfo: delivery.additional_info ?? "",
  });

  const text = (key: string) => String(values[key] ?? "").trim();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (event.currentTarget.checkValidity() === false) {
      setValidated(true);
      return;
    }

    const additionalInfo = text("additionalInfo");
    onSave({
      phone: text("phone"),
      delivery: {
        city: text("city"),
        neighborhood: text("neighborhood"),
        address: text("address"),
        ...(additionalInfo ? { additionalInfo } : {}),
      },
    });
  };

  return (
    <Form noValidate validated={validated} onSubmit={submit}>
      <fieldset disabled={saving}>
        <FormFields
          fields={SUBSCRIPTION_DELIVERY_FIELDS}
          values={values}
          onChange={(name, value) =>
            setValues((current) => ({ ...current, [name]: value }))
          }
        />
        <div className="d-flex flex-wrap gap-2">
          <Button
            type="submit"
            size="sm"
            className="fmc-button"
            disabled={saving}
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
