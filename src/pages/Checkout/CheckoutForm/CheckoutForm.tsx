import React, { useState } from "react";
import { Accordion, Alert, Button, Card, Form, Spinner } from "react-bootstrap";
import { ICheckoutForm } from "@/types/components";
import { CheckoutHeader } from "../CheckoutHeader/CheckoutHeader";
import { FormFields } from "../FormFields/FormFields";
import { FormValues, visibleValues } from "../FormFields/formValues";

export const CheckoutForm: React.FC<ICheckoutForm> = ({
  title,
  formFields,
  eventKey,
  setActiveKey,
  setForm,
  nextActiveKey,
  labelBtn,
  defaultValues,
  submitting = false,
  submitError,
}) => {
  const [validated, setValidated] = useState(false);
  const [values, setValues] = useState<FormValues>(() => ({
    ...defaultValues,
  }));

  const setFieldValue = (name: string, value: string | boolean) =>
    setValues((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (event.currentTarget.checkValidity() === false) {
      setValidated(true);
      return;
    }

    setForm(visibleValues(formFields, values));
    setValidated(true);
    if (nextActiveKey) setActiveKey(nextActiveKey);
  };

  return (
    <Card>
      <CheckoutHeader
        title={title}
        validated={validated}
        setActiveKey={setActiveKey}
        eventKey={eventKey}
      />
      <Accordion.Collapse eventKey={eventKey.toString()}>
        <Card.Body>
          <Form
            noValidate
            validated={validated}
            onSubmit={handleSubmit}
            className="mt-3"
          >
            {/* Bloqueado mientras se envía: cambiar un dato a mitad del envío
                haría que la confirmación no coincida con lo que se guardó. */}
            <fieldset disabled={submitting}>
              <FormFields
                fields={formFields}
                values={values}
                onChange={setFieldValue}
              />
            </fieldset>
            <hr className="mt-1 mb-4" />
            {submitError && (
              <Alert variant="danger" className="mb-4" role="alert">
                {submitError}
              </Alert>
            )}
            <div className="d-flex justify-content-center">
              <Button
                type="submit"
                className="fmc-button"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Spinner
                      as="span"
                      animation="border"
                      size="sm"
                      aria-hidden="true"
                      className="me-2"
                    />
                    Enviando pedido…
                  </>
                ) : (
                  labelBtn
                )}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Accordion.Collapse>
    </Card>
  );
};
