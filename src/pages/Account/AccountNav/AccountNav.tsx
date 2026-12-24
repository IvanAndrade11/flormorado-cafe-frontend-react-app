import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAppSelector } from "@/app/providers/redux";
import { fetchSubscriptions } from "@/services/account";
import { URLS } from "@/utils/constants";

import { useAccountCall } from "../useAccountCall";

/** Entre «Mis pedidos» y «Mis suscripciones». */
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

  if (!enabled && !subscribed && current === "pedidos") return null;

  const items = [
    { id: "pedidos", label: "Mis pedidos", url: URLS.accountOrders },
    {
      id: "suscripciones",
      label: "Mis suscripciones",
      url: URLS.accountSubscriptions,
    },
  ];

  return (
    <nav className="fmc-account-auth__nav" aria-label="Mi cuenta">
      {items.map((item) => (
        <Link
          key={item.id}
          to={item.url}
          aria-current={item.id === current ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
};
