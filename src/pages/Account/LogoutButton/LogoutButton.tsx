import React from "react";
import { Button } from "react-bootstrap";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";

import { URLS } from "@/utils/constants";
import { setAccountSession } from "@/utils/constants/redux/sets";

export const LogoutButton: React.FC = () => {
  const navigate = useNavigate();

  const logout = () => {
    // Sin sesión, la página manda a ingresar: eso tiene que pasar antes, porque gana la última navegación.
    flushSync(() => setAccountSession(null));
    navigate(URLS.home);
  };

  return (
    <Button variant="outline-secondary" size="sm" onClick={logout}>
      Cerrar sesión
    </Button>
  );
};
