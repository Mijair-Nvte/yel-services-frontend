"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Pide datos a la API cada vez que cambia `key`, e ignora las respuestas que llegan tarde.
 * Mientras llega la respuesta nueva se conserva la anterior, para que la pantalla no parpadee.
 */
export function useRemoteData<T>(
  key: string,
  load: () => Promise<T>,
  delay = 0,
) {
  const [data, setData] = useState<T | null>(null);
  const [hasError, setHasError] = useState(false);
  const request = useRef(0);
  const latestLoad = useRef(load);

  useEffect(() => {
    latestLoad.current = load;
  });

  const reload = useCallback(async () => {
    const current = ++request.current;
    try {
      const response = await latestLoad.current();
      if (current !== request.current) return;
      setData(response);
      setHasError(false);
    } catch {
      if (current === request.current) setHasError(true);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(reload, delay);
    const counter = request;
    return () => {
      clearTimeout(timer);
      counter.current++;
    };
    // `delay` acompaña a `key`: por sí solo no pide datos de nuevo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reload]);

  return { data, hasError, reload };
}

/** La búsqueda espera a que la persona termine de escribir. */
export const searchDelay = (search?: string) => (search ? 300 : 0);

export const errorMessage = (error: unknown, fallback: string) =>
  (error as { message?: string })?.message || fallback;
