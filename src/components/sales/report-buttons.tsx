"use client";

import { useState } from "react";
import { FileDown, FileSpreadsheet, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/hooks/sales/use-remote-data";
import type { ReportFormat } from "@/services/org_sales/report";

const formats = [
  { format: "xlsx", label: "Excel", icon: FileSpreadsheet },
  { format: "pdf", label: "PDF", icon: FileDown },
] as const;

/** Descarga todo lo que cumple los filtros, no solo la página visible. */
export function ReportButtons({
  disabled,
  onExport,
}: {
  disabled: boolean;
  onExport: (format: ReportFormat) => Promise<void>;
}) {
  const [working, setWorking] = useState<ReportFormat | null>(null);

  const handleExport = async (format: ReportFormat) => {
    setWorking(format);
    try {
      await onExport(format);
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo generar el reporte."));
    } finally {
      setWorking(null);
    }
  };

  return (
    <div className="flex gap-2">
      {formats.map(({ format, label, icon: Icon }) => (
        <Button
          key={format}
          variant="outline"
          disabled={disabled || working !== null}
          onClick={() => handleExport(format)}
        >
          {working === format ? <Loader2 className="animate-spin" /> : <Icon />}
          {label}
        </Button>
      ))}
    </div>
  );
}
