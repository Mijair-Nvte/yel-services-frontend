"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CommunityService,
  type CommunityGroup,
} from "@/services/community/community.service";

export function useCommunityGroups(workspaceUid: string) {
  const [groups, setGroups] = useState<CommunityGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      setGroups(await CommunityService.listGroups(workspaceUid));
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceUid]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { groups, isLoading, hasError, reload };
}
