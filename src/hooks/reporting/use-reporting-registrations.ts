import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  OrgReportingService,
  RegistrationsReportResponse,
} from "@/services/reporting/org-reporting.service";

export function useReportingRegistrations(
  workspaceUid: string,
  start: string,
  end: string,
  isComparing: boolean,
  compareStart: string,
  compareEnd: string,
) {
  const [data, setData] = useState<RegistrationsReportResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Al escribir una fecha, el campo pasa por valores vacíos o invertidos
    const isValid = (from: string, to: string) => from && to && from <= to;
    if (!workspaceUid || !isValid(start, end)) return;
    if (isComparing && !isValid(compareStart, compareEnd)) return;

    let isCurrent = true;
    const load = async () => {
      setIsLoading(true);
      try {
        const report = await OrgReportingService.getRegistrationsReport(
          workspaceUid,
          start,
          end,
          isComparing ? compareStart : null,
          isComparing ? compareEnd : null,
        );
        if (isCurrent) setData(report);
      } catch {
        if (isCurrent) {
          setData(null);
          toast.error("Error al cargar el reporte de usuarios registrados.");
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };
    void load();

    return () => {
      isCurrent = false;
    };
  }, [workspaceUid, start, end, isComparing, compareStart, compareEnd]);

  return { data, isLoading };
}
