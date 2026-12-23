"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  OrgPartnerAdminService,
  type SellerFilters,
  type SellerPage,
} from "@/services/org_partners/org-partner-admin.service";

/** Lista de vendedores. Se vuelve a pedir al cambiar un filtro e ignora las respuestas que llegan tarde. */
export function useOrgPartnersAdmin(
  workspaceUid: string,
  { type, status, search, page, perPage }: SellerFilters,
) {
  const [result, setResult] = useState<SellerPage | null>(null);
  const [hasError, setHasError] = useState(false);
  const request = useRef(0);

  const load = useCallback(async () => {
    const current = ++request.current;
    try {
      const response = await OrgPartnerAdminService.list(workspaceUid, {
        type,
        status,
        search,
        page,
        perPage,
      });
      if (current !== request.current) return;
      setResult(response);
      setHasError(false);
    } catch {
      if (current === request.current) setHasError(true);
    }
  }, [workspaceUid, type, status, search, page, perPage]);

  useEffect(() => {
    // La búsqueda espera a que la persona termine de escribir.
    const timer = setTimeout(load, search ? 300 : 0);
    const counter = request;
    return () => {
      clearTimeout(timer);
      counter.current++;
    };
  }, [load, search]);

  return { result, hasError, reload: load };
}
