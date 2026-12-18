"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CommunityService,
  type CommunityGroup,
} from "@/services/community/community.service";

export function useCommunityGroup(workspaceUid: string, groupUid: string) {
  const [group, setGroup] = useState<CommunityGroup | null>(null);
  const [hasError, setHasError] = useState(false);

  /** Vuelve a leer el grupo sin vaciar la pantalla (contadores, solicitudes). */
  const refresh = useCallback(async () => {
    try {
      setGroup(await CommunityService.getGroup(workspaceUid, groupUid));
      setHasError(false);
    } catch {
      setHasError(true);
    }
  }, [workspaceUid, groupUid]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { group, setGroup, hasError, refresh };
}
