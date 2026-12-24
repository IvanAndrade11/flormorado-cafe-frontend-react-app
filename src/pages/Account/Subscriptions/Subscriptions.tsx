import "../AccountAuth.scss";
import "./Subscriptions.scss";

import React, { useState } from "react";
import { Link } from "react-router-dom";

import { Loader } from "@/components/common";
import { URLS, subscriptionPageUrl } from "@/utils/constants";

import { AccountNav } from "../AccountNav/AccountNav";
import { useAccountCall } from "../useAccountCall";
import { SubscriptionDetail } from "./SubscriptionDetail";
import { SubscriptionList } from "./SubscriptionList";

/** «Mis suscripciones»; con `?suscripcion=`, el detalle de una, que es a donde vuelve Mercado Pago (FMC-0049). */
export const Subscriptions: React.FC = () => {
  const [selectedId] = useState(() =>
    new URLSearchParams(window.location.search).get("suscripcion"),
  );
  const { session, call } = useAccountCall(
    selectedId ? subscriptionPageUrl(selectedId) : URLS.accountSubscriptions,
  );

  if (!session) return <Loader show />;

  return (
    <div className="container fmc-account-auth fmc-account-auth--wide">
      <div className="fmc-account-auth__surface">
        <AccountNav current="suscripciones" />

        {selectedId ? (
          <>
            <Link
              className="fmc-account-auth__link-button d-inline-block mb-3"
              to={URLS.accountSubscriptions}
            >
              Ver todas mis suscripciones
            </Link>
            <SubscriptionDetail id={selectedId} call={call} />
          </>
        ) : (
          <>
            <h1 className="fmc-account-auth__title fmc-account-auth__title--inline mb-3">
              Mis suscripciones
            </h1>
            <SubscriptionList call={call} />
          </>
        )}
      </div>
    </div>
  );
};
