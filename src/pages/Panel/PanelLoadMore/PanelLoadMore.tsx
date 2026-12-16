import React from "react";
import { Button, Spinner } from "react-bootstrap";

import { PAGE_SIZE } from "../panelPaging";

interface PanelLoadMoreProps {
  shown: number;
  total: number;
  loading: boolean;
  failed: boolean;
  noun: string;
  onLoadMore: () => void;
}

export const PanelLoadMore: React.FC<PanelLoadMoreProps> = ({
  shown,
  total,
  loading,
  failed,
  noun,
  onLoadMore,
}) => {
  if (shown >= total) return null;

  const next = Math.min(PAGE_SIZE, total - shown);

  return (
    <div className="fmc-panel__load-more">
      <Button
        type="button"
        variant="outline-secondary"
        className="fmc-panel__filter-button"
        disabled={loading}
        onClick={onLoadMore}
      >
        {loading ? (
          <>
            <Spinner animation="border" size="sm" className="me-2" />
            Cargando…
          </>
        ) : (
          `Cargar ${next} ${noun} más`
        )}
      </Button>
      {failed && (
        <p className="fmc-panel__load-more-error" role="alert">
          No se pudieron cargar más. Intenta de nuevo.
        </p>
      )}
    </div>
  );
};
