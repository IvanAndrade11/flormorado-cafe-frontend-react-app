import { useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { useAppSelector } from "@/app/providers/redux";
import { AccountUnauthorizedError } from "@/services/account";
import { setAccountSession } from "@/utils/constants/redux/sets";

import { loginUrl } from "./nextUrl";

/**
 * Llamadas a `/account/*`: guarda el token renovado y, si la sesión venció, la
 * cierra. Con `returnTo`, sin sesión manda a ingresar y de vuelta a esa página.
 */
export const useAccountCall = (returnTo?: string) => {
  const navigate = useNavigate();
  const session = useAppSelector((state) => state.main.session.account);
  // Cada respuesta renueva el token: con la sesión en las dependencias, un efecto que llama se repetiría solo.
  const sessionRef = useRef(session);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    if (!session && returnTo) navigate(loginUrl(returnTo), { replace: true });
  }, [session, navigate, returnTo]);

  /** `null` es que no hay sesión, o que venció. */
  const call = useCallback(
    async <T extends { token: string }>(
      send: (token: string) => Promise<T>,
    ): Promise<T | null> => {
      if (!sessionRef.current) return null;
      try {
        const result = await send(sessionRef.current.token);
        if (sessionRef.current) {
          setAccountSession({ ...sessionRef.current, token: result.token });
        }
        return result;
      } catch (error) {
        if (!(error instanceof AccountUnauthorizedError)) throw error;
        setAccountSession(null);
        return null;
      }
    },
    [],
  );

  return { session, call };
};
