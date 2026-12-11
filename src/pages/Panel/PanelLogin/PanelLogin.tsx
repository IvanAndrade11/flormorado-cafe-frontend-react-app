import React, { useState } from "react";
import { Alert, Button, FloatingLabel, Form, Spinner } from "react-bootstrap";

import { loginToPanel } from "@/services/admin";

interface PanelLoginProps {
  onSuccess: () => void;
}

export const PanelLogin: React.FC<PanelLoginProps> = ({ onSuccess }) => {
  const [key, setKey] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!key.trim()) return;

    setVerifying(true);
    setErrorMessage(null);

    try {
      const ok = await loginToPanel(key.trim());
      if (ok) {
        onSuccess();
      } else {
        setErrorMessage("Clave incorrecta. Intenta de nuevo.");
      }
    } catch {
      setErrorMessage("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <Form onSubmit={handleSubmit}>
      <p className="fmc-panel__login-lead">
        Bienvenido de nuevo. Ingresa la clave para ver los pedidos, los clientes
        y los mensajes de contacto.
      </p>

      <Form.Group controlId="panel-key" className="mb-3">
        <FloatingLabel controlId="panel-key" label="Clave del panel">
          <Form.Control
            type="password"
            placeholder="Clave del panel"
            autoFocus
            value={key}
            onChange={(e) => setKey(e.target.value)}
            disabled={verifying}
          />
        </FloatingLabel>
      </Form.Group>

      {errorMessage && (
        <Alert variant="danger" className="mb-3" role="alert">
          {errorMessage}
        </Alert>
      )}

      <div className="d-flex justify-content-center mt-2">
        <Button
          type="submit"
          className="fmc-button"
          disabled={verifying || !key.trim()}
        >
          {verifying ? (
            <>
              <Spinner
                as="span"
                animation="border"
                size="sm"
                aria-hidden="true"
                className="me-2"
              />
              Verificando…
            </>
          ) : (
            "Entrar"
          )}
        </Button>
      </div>
    </Form>
  );
};
