import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAppSelector } from "@/app/providers/redux";
import { fetchSubscriptions } from "@/services/account";
import { URLS } from "@/utils/constants";

import { LogoutButton } from "../LogoutButton/LogoutButton";
import { useAccountCall } from "../useAccountCall";

/** La barra de la cuenta: «Mis pedidos», «Mis suscripciones» y «Cerrar sesión». */
export const AccountNav: React.FC<{
  current: "pedidos" | "suscripciones";
}> = ({ current }) => {
  const enabled = useAppSelector(
    (state) => state.main.flags.subscriptionsEnabled,
  );
  const { call } = useAccountCall();
  const [subscribed, setSubscribed] = useState(false);

  // Con el flag apagado, quien ya está suscrito igual tiene que encontrar dónde pausar o cancelar.
  const ask = enabled === false && current === "pedidos";
  useEffect(() => {
    if (!ask) return;
    void call(fetchSubscriptions)
      .then((result) => setSubscribed(Boolean(result?.suscripciones.length)))
      .catch(() => undefined);
  }, [ask, call]);

  const items = [{ id: "pedidos", url: URLS.accountOrders }];
  if (enabled || subscribed || current === "suscripciones") {
    items.push({
      id: "suscripciones",
      url: URLS.accountSubscriptions,
    });
  }

  return (
    <div className="fmc-account-auth__bar">
      <nav className="fmc-account-auth__nav" aria-label="Mi cuenta">
        {items.map((item) => (
          <Link
            key={item.id}
            to={item.url}
            aria-current={item.id === current ? "page" : undefined}
          >
            {/* En el celular «Mis» no cabe al lado de «Cerrar sesión». */}
            <span className="d-none d-sm-inline">Mis </span>
            <span className="fmc-account-auth__nav-name">{item.id}</span>
          </Link>
        ))}
      </nav>
      <LogoutButton />
    </div>
  );
};
