import "./Panel.scss";
import React, { useCallback, useState } from "react";
import { Button, Tab, Tabs } from "react-bootstrap";

import { hasStoredAdminKey, logoutOfPanel } from "@/services/admin";

import { AlertsPanel } from "./AlertsPanel/AlertsPanel";
import { ContactMessagesPanel } from "./ContactMessagesPanel/ContactMessagesPanel";
import { CustomersPanel } from "./CustomersPanel/CustomersPanel";
import { OrdersPanel } from "./OrdersPanel/OrdersPanel";
import { PanelBadge } from "./PanelBadge/PanelBadge";
import { PanelLogin } from "./PanelLogin/PanelLogin";
import { SubscriptionsPanel } from "./SubscriptionsPanel/SubscriptionsPanel";

export const Panel: React.FC = () => {
  const [authed, setAuthed] = useState(hasStoredAdminKey());
  const [openAlerts, setOpenAlerts] = useState(0);

  // Cualquier vista puede llamar esto cuando una petición responde 401 (clave
  // vencida o rotada a mitad de sesión), no solo el formulario de entrada.
  // Estable a propósito: si cambiara en cada render, el contador de alertas haría recargar todas las pestañas.
  const handleUnauthorized = useCallback(() => setAuthed(false), []);

  const handleLogout = () => {
    logoutOfPanel();
    setAuthed(false);
  };

  if (!authed) {
    return (
      <div className="container fmc-panel fmc-panel--login">
        <div className="fmc-panel__login-surface">
          <h1 className="fmc-panel__login-title">Panel de control</h1>
          <PanelLogin onSuccess={() => setAuthed(true)} />
        </div>
      </div>
    );
  }

  return (
    <div className="container fmc-panel mb-5">
      <div className="fmc-panel__surface">
        <div className="fmc-panel__header">
          <div className="pt-2">
            <p className="fmc-panel__eyebrow">
              PANEL DE CONTROL · uso interno
              <Button className="fmc-panel__logout" onClick={handleLogout}>
                Cerrar sesión
              </Button>
            </p>
            <p className="fmc-panel__dek">
              Aquí ves cómo va el negocio: qué pedidos hay que preparar, quién
              recibe su café cada mes, quién autorizó recibir novedades y quién
              te ha escrito por el formulario de contacto.
            </p>
          </div>
        </div>

        <Tabs
          defaultActiveKey="pedidos"
          className="mb-4 fmc-panel-tabs"
          id="fmc-panel-tabs"
        >
          <Tab eventKey="pedidos" title="Pedidos">
            <OrdersPanel onUnauthorized={handleUnauthorized} />
          </Tab>
          <Tab
            eventKey="alertas"
            title={
              openAlerts > 0 ? (
                <>
                  Alertas <PanelBadge variant="block">{openAlerts}</PanelBadge>
                </>
              ) : (
                "Alertas"
              )
            }
          >
            <AlertsPanel
              onOpenCount={setOpenAlerts}
              onUnauthorized={handleUnauthorized}
            />
          </Tab>
          <Tab eventKey="suscripciones" title="Suscripciones">
            <SubscriptionsPanel onUnauthorized={handleUnauthorized} />
          </Tab>
          <Tab eventKey="clientes" title="Clientes">
            <CustomersPanel onUnauthorized={handleUnauthorized} />
          </Tab>
          <Tab eventKey="mensajes" title="Mensajes de contacto">
            <ContactMessagesPanel onUnauthorized={handleUnauthorized} />
          </Tab>
        </Tabs>
      </div>
    </div>
  );
};
