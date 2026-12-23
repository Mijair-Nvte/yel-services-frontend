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

export type SellerAction =
  | "assign_internal"
  | "make_internal"
  | "make_external"
  | "suspend"
  | "reactivate"
  | "approve"
  | "reject";

/** Qué hace cada acción, explicado antes de confirmarla. */
const actions: Record<
  SellerAction,
  {
    title: (name: string) => string;
    description: string;
    confirm: string;
    done: string;
    destructive?: boolean;
  }
> = {
  assign_internal: {
    title: (name) => `¿Agregar a ${name} como vendedor interno?`,
    description:
      "Recibirá su código al momento. Verá su panel en Gana refiriendo de la tienda, con la misma cuenta y correo que ya usa.",
    confirm: "Agregar vendedor",
    done: "Vendedor interno agregado.",
  },
  make_internal: {
    title: (name) => `¿Pasar a ${name} a vendedor interno?`,
    description:
      "Sus ventas nuevas usarán los porcentajes de internos. Lo que ya ganó no cambia y conserva su código y sus enlaces.",
    confirm: "Pasar a interno",
    done: "Ahora es vendedor interno.",
  },
  make_external: {
    title: (name) => `¿Pasar a ${name} a vendedor externo?`,
    description:
      "Sus ventas nuevas usarán los porcentajes de externos. Lo que ya ganó no cambia y conserva su código. Si no ha aceptado las políticas de Gana refiriendo, la tienda se las pedirá para ver su panel.",
    confirm: "Pasar a externo",
    done: "Ahora es vendedor externo.",
  },
  suspend: {
    title: (name) => `¿Suspender a ${name}?`,
    description:
      "Sus enlaces seguirán abriendo la tienda, pero las compras nuevas no le darán comisión. Lo que ya ganó se conserva y puedes reactivarlo cuando quieras.",
    confirm: "Suspender",
    done: "Vendedor suspendido.",
    destructive: true,
  },
  reactivate: {
    title: (name) => `¿Reactivar a ${name}?`,
    description:
      "Volverá a ganar comisión con el mismo código. Las compras hechas mientras estuvo suspendido no se le asignan.",
    confirm: "Reactivar",
    done: "Vendedor reactivado.",
  },
  approve: {
    title: (name) => `¿Aprobar a ${name}?`,
    description: "Recibirá su código y podrá ganar comisión desde hoy.",
    confirm: "Aprobar",
    done: "Vendedor aprobado.",
  },
  reject: {
    title: (name) => `¿Rechazar la solicitud de ${name}?`,
    description: "No podrá unirse a Gana refiriendo hasta que lo apruebes.",
    confirm: "Rechazar",
    done: "Solicitud rechazada.",
    destructive: true,
  },
};

type SellerActionDialogProps = {
  action: SellerAction;
  name: string;
  run: () => Promise<unknown>;
  /** Actualiza la lista y cierra. Se espera para no dejar a la vista datos viejos. */
  onDone: () => Promise<void>;
  onClose: () => void;
};

export function SellerActionDialog({
  action,
  name,
  run,
  onDone,
  onClose,
}: SellerActionDialogProps) {
  const [isWorking, setIsWorking] = useState(false);
  const { title, description, confirm, done, destructive } = actions[action];

  const handleConfirm = async () => {
    setIsWorking(true);
    try {
      await run();
      toast.success(done);
      await onDone();
    } catch (error) {
      toast.error(
        (error as { message?: string })?.message ??
          "No se pudo guardar el cambio. Intenta de nuevo.",
      );
      setIsWorking(false);
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => !open && !isWorking && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title(name)}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isWorking}>Cancelar</AlertDialogCancel>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={handleConfirm}
            disabled={isWorking}
          >
            {isWorking ? "Un momento…" : confirm}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
