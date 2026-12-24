import React, { useState } from "react";

import { ISubscriptionHistoryEntry } from "@/types/subscriptions";
import { formatOrderDateTime, historyText } from "@/utils/constants";

// Se puede pausar y reanudar sin límite: sin este corte, la lista empuja los botones fuera de la vista.
const VISIBLE_ENTRIES = 5;

interface SubscriptionHistoryProps {
  /** De la más reciente a la más antigua. */
  entries: ISubscriptionHistoryEntry[];
}

export const SubscriptionHistory: React.FC<SubscriptionHistoryProps> = ({
  entries,
}) => {
  const [showAll, setShowAll] = useState(false);

  // Sin pausas, el historial solo repetiría la fecha de alta que ya está arriba.
  if (!entries.some(({ kind }) => kind === "pausada")) return null;

  const visible = showAll ? entries : entries.slice(0, VISIBLE_ENTRIES);

  return (
    <div className="fmc-account-auth__detail-section">
      <h2 className="fmc-account-auth__detail-label">Historial</h2>
      <ul className="fmc-subscription__history">
        {visible.map((entry) => (
          <li key={entry.id}>
            <span>{historyText(entry)}</span>
            <time dateTime={entry.created_at}>
              {formatOrderDateTime(entry.created_at)}
            </time>
          </li>
        ))}
      </ul>
      {entries.length > VISIBLE_ENTRIES && (
        <button
          type="button"
          className="fmc-account-auth__link-button mt-3"
          aria-expanded={showAll}
          onClick={() => setShowAll((shown) => !shown)}
        >
          {showAll ? "Ver menos" : `Ver todo el historial (${entries.length})`}
        </button>
      )}
    </div>
  );
};
