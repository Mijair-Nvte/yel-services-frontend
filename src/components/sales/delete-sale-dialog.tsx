"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/hooks/sales/use-remote-data";
import { formatMoney } from "@/lib/format";
import { SalesService, type Sale } from "@/services/org_sales/sales.service";

export function DeleteSaleDialog({
  workspaceUid,
  sale,
  onClose,
  onDeleted,
}: {
  workspaceUid: string;
  sale: Sale;
  onClose: () => void;
  onDeleted: () => Promise<void>;
}) {
  const [isWorking, setIsWorking] = useState(false);

  const handleDelete = async () => {
    setIsWorking(true);
    try {
      await SalesService.remove(workspaceUid, sale.id);
      toast.success("Venta eliminada.");
      await onDeleted();
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo eliminar la venta."));
      setIsWorking(false);
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => !open && !isWorking && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar esta venta?</AlertDialogTitle>
          <AlertDialogDescription>
            {sale.service || "Producto sin nombre"} de{" "}
            {sale.customer?.name || "un cliente sin nombre"}, por{" "}
            {formatMoney(sale.total)}. Dejará de contar en Ventas, Comisiones y
            Reportes. No se devuelve el dinero al cliente.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isWorking}>Cancelar</AlertDialogCancel>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isWorking}
          >
            {isWorking ? "Eliminando…" : "Eliminar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
