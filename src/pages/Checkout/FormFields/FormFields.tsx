import React from "react";
import { Alert, Col, FloatingLabel, Form, Row } from "react-bootstrap";

import { IFormCols, IFormFields } from "@/types/components";
import { FormValues, isVisible } from "./formValues";

interface FormFieldsProps {
  fields: IFormFields[];
  values: FormValues;
  onChange: (name: string, value: string | boolean) => void;
}

/** Pinta los campos declarados en `utils/constants/common/forms.ts`. */
export const FormFields: React.FC<FormFieldsProps> = ({
  fields,
  values,
  onChange,
}) => {
  // Un flag que se apaga con la página abierta quita la opción elegida: hay que volver a elegir.
  const selectedOption = (col: IFormCols) =>
    col.options?.find((option) => option.value === values[col.name])?.value ??
    "";

  return fields.map((row) => (
    <Row key={row.rowId}>
      {row.cols.map((col) => {
        if (!isVisible(values, col)) return null;

        if (col.type === "note") {
          return (
            <Col key={col.colId} md={col.md} className="mb-4">
              <Alert variant="info" className="mb-0">
                {col.label}
              </Alert>
            </Col>
          );
        }

        if (col.type === "checkbox") {
          return (
            <Col key={col.colId} md={col.md} className="mb-4">
              <Form.Check
                type="checkbox"
                id={col.name}
                label={col.label}
                checked={!!values[col.name]}
                onChange={(e) => onChange(col.name, e.target.checked)}
              />
            </Col>
          );
        }

        return (
          <Form.Group
            key={col.colId}
            as={Col}
            md={col.md}
            controlId={col.name}
            className="mb-4"
          >
            <FloatingLabel controlId={col.name} label={col.label}>
              {col.type === "select" ? (
                <Form.Select
                  required={col.required}
                  name={col.name}
                  value={selectedOption(col)}
                  onChange={(e) => onChange(col.name, e.target.value)}
                >
                  <option value="" disabled>
                    Selecciona una opción
                  </option>
                  {col.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Form.Select>
              ) : (
                <Form.Control
                  required={col.required}
                  type={col.type}
                  name={col.name}
                  placeholder={col.label}
                  pattern={col.pattern}
                  minLength={col.minLength}
                  maxLength={col.maxLength}
                  value={(values[col.name] as string) ?? ""}
                  onChange={(e) => onChange(col.name, e.target.value)}
                />
              )}
              <Form.Control.Feedback type="invalid">
                {col.feedback}
              </Form.Control.Feedback>
            </FloatingLabel>
          </Form.Group>
        );
      })}
    </Row>
  ));
};
