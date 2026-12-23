"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/hooks/sales/use-remote-data";
import { companyToday, formatMoney } from "@/lib/format";
import {
  CommissionsService,
  type Commission,
} from "@/services/org_sales/commissions.service";

type Action = "pay" | "schedule";

const plural = (count: number) =>
  `${count} ${count === 1 ? "comisión" : "comisiones"}`;

/** Barra que aparece al seleccionar comisiones por pagar. */
export function BulkActions({
  workspaceUid,
  selected,
  onClear,
  onDone,
}: {
  workspaceUid: string;
  selected: Commission[];
  onClear: () => void;
  onDone: () => Promise<void>;
}) {
  const [action, setAction] = useState<Action | null>(null);
  const undefinedCount = selected.filter(
    ({ commission }) => commission.amount === 0,
  ).length;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
      <p className="mr-auto text-sm text-slate-900" aria-live="polite">
        <span className="font-semibold">{plural(selected.length)}</span> ·{" "}
        {formatMoney(sum(selected))}
        {undefinedCount > 0 && (
          <span className="block text-xs text-amber-800">
            {plural(undefinedCount)} sin monto. Defínelo o quítala de la
            selección para poder pagar.
          </span>
        )}
      </p>
      <Button variant="ghost" onClick={onClear}>
        Quitar selección
      </Button>
      <Button variant="outline" onClick={() => setAction("schedule")}>
        Cambiar fecha
      </Button>
      <Button disabled={undefinedCount > 0} onClick={() => setAction("pay")}>
        Marcar como pagadas
      </Button>

      {action && (
        <BulkDialog
          action={action}
          workspaceUid={workspaceUid}
          selected={selected}
          onClose={() => setAction(null)}
          onDone={onDone}
        />
      )}
    </div>
  );
}

function BulkDialog({
  action,
  workspaceUid,
  selected,
  onClose,
  onDone,
}: {
  action: Action;
  workspaceUid: string;
  selected: Commission[];
  onClose: () => void;
  onDone: () => Promise<void>;
}) {
  const isPay = action === "pay";
  const [date, setDate] = useState(isPay ? companyToday() : "");
  const [isWorking, setIsWorking] = useState(false);
  const sellers = new Set(selected.map(({ seller }) => seller?.id)).size;
  const unconfirmed = selected.filter(
    ({ payment_status }) => payment_status !== "paid",
  ).length;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const ids = selected.map(({ id }) => id);
    setIsWorking(true);
    try {
      const { data } = await (isPay
        ? CommissionsService.pay(workspaceUid, ids, date)
        : CommissionsService.schedule(workspaceUid, ids, date));
      toast.success(
        isPay
          ? `${formatMoney(data.total)} marcados como pagados.`
          : `Fecha cambiada en ${plural(data.count)}.`,
      );
      await onDone();
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo guardar. Intenta de nuevo."));
      setIsWorking(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isWorking && onClose()}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <DialogHeader>
            <DialogTitle>
              {isPay
                ? `¿Marcar ${formatMoney(sum(selected))} como pagados?`
                : `Cambiar la fecha de ${plural(selected.length)}`}
            </DialogTitle>
            <DialogDescription>
              {isPay
                ? `Son ${plural(selected.length)} de ${sellers} ${sellers === 1 ? "vendedor" : "vendedores"}. Esto solo lo registra: el dinero lo envías tú por tu medio de pago.`
                : "Todas quedarán programadas para el mismo día."}
            </DialogDescription>
          </DialogHeader>

          {isPay && unconfirmed > 0 && (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              {unconfirmed === 1
                ? "Una es de una venta sin pago confirmado del cliente."
                : `${unconfirmed} son de ventas sin pago confirmado del cliente.`}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="bulk-date">
              {isPay ? "Fecha en que se pagó" : "Nueva fecha programada"}
            </Label>
            <Input
              id="bulk-date"
              type="date"
              required
              max={isPay ? companyToday() : undefined}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isWorking}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isWorking}>
              {isWorking
                ? "Guardando…"
                : isPay
                  ? "Marcar como pagadas"
                  : "Cambiar fecha"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const sum = (rows: Commission[]) =>
  rows.reduce((total, { commission }) => total + commission.amount, 0);
