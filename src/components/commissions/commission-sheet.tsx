"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { SellerBadge } from "@/components/org_partners/seller-badge";
import { sellerTypes } from "@/components/org_partners/seller-labels";
import { DetailRow, DetailSection } from "@/components/sales/sale-cells";
import { paymentStatuses } from "@/components/sales/sale-labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { errorMessage } from "@/hooks/sales/use-remote-data";
import {
  companyToday,
  formatDay,
  formatMoney,
  formatPlainDate,
  formatTime,
} from "@/lib/format";
import {
  CommissionsService,
  type Commission,
  type CommissionChanges,
  type CommissionStatus,
} from "@/services/org_sales/commissions.service";
import { commissionStatuses } from "./commission-labels";

type Mode = "percentage" | "amount";

type CommissionSheetProps = {
  workspaceUid: string;
  sale: Commission;
  /** Permiso manage_sales. Sin él solo se consulta. */
  canManage: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
};

export function CommissionSheet({
  workspaceUid,
  sale,
  canManage,
  onClose,
  onSaved,
}: CommissionSheetProps) {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <Sheet open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader className="pr-12">
          <SheetTitle className="text-xl">
            {sale.seller?.name ?? "Sin vendedor"}
          </SheetTitle>
          <SheetDescription>
            {sale.seller?.email ?? "Asigna el vendedor desde Ventas."}
          </SheetDescription>
          {sale.seller?.type && (
            <div className="mt-2">
              <SellerBadge {...sellerTypes[sale.seller.type]} />
            </div>
          )}
        </SheetHeader>

        <div className="space-y-7 px-4">
          <DetailSection title="Venta">
            <DetailRow label="Servicio">
              {sale.service || "Sin nombre"}
            </DetailRow>
            <DetailRow label="Cliente">
              {sale.customer?.name || "Sin nombre"}
            </DetailRow>
            <DetailRow label="Fecha">
              {formatDay(sale.sold_at)}, {formatTime(sale.sold_at)}
            </DetailRow>
            <DetailRow label="Monto">{formatMoney(sale.total)}</DetailRow>
            <DetailRow label="Pago del cliente">
              {paymentStatuses[sale.payment_status].label}
            </DetailRow>
            <Link
              href={`/dashboard/${workspaceUid}/sales?search=${sale.uid}`}
              className="inline-block font-medium text-primary hover:underline"
            >
              {sale.seller ? "Ver en Ventas" : "Asignar vendedor en Ventas"}
            </Link>
          </DetailSection>

          {canManage ? (
            <CommissionForm
              workspaceUid={workspaceUid}
              sale={sale}
              isSaving={isSaving}
              setIsSaving={setIsSaving}
              onSaved={onSaved}
            />
          ) : (
            <CommissionDetail sale={sale} />
          )}
        </div>

        {canManage && (
          <SheetFooter className="border-t">
            <Button form="commission" type="submit" disabled={isSaving}>
              {isSaving ? "Guardando…" : "Guardar cambios"}
            </Button>
            <Button variant="outline" onClick={onClose} disabled={isSaving}>
              Cancelar
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

function CommissionDetail({ sale: { commission } }: { sale: Commission }) {
  return (
    <DetailSection title="Comisión">
      <DetailRow label="Monto">
        {formatMoney(commission.amount)}
        {commission.percentage !== null && ` (${commission.percentage} %)`}
      </DetailRow>
      <DetailRow label="Estado">
        {commissionStatuses[commission.status].label}
      </DetailRow>
      {commission.payout_date && (
        <DetailRow label="Fecha programada">
          {formatPlainDate(commission.payout_date)}
        </DetailRow>
      )}
      {commission.paid_at && (
        <DetailRow label="Fecha de pago">
          {formatPlainDate(commission.paid_at)}
        </DetailRow>
      )}
    </DetailSection>
  );
}

const round = (value: number) => Math.round(value * 100) / 100;

function CommissionForm({
  workspaceUid,
  sale,
  isSaving,
  setIsSaving,
  onSaved,
}: {
  workspaceUid: string;
  sale: Commission;
  isSaving: boolean;
  setIsSaving: (value: boolean) => void;
  onSaved: () => Promise<void>;
}) {
  const { commission, total } = sale;
  const [mode, setMode] = useState<Mode>(
    commission.percentage !== null || (commission.amount === 0 && total > 0)
      ? "percentage"
      : "amount",
  );
  const [value, setValue] = useState(
    String(commission.percentage ?? commission.amount),
  );
  const [isEdited, setIsEdited] = useState(false);
  const [status, setStatus] = useState<CommissionStatus>(commission.status);
  const [payoutDate, setPayoutDate] = useState(commission.payout_date ?? "");
  const [paidAt, setPaidAt] = useState(
    commission.paid_at ?? (commission.status === "paid" ? "" : companyToday()),
  );

  // El monto de algo ya pagado no se toca: primero hay que pasarla a pendiente.
  const isLocked = commission.status === "paid" && status === "paid";
  const number = Number(value) || 0;
  const amount = mode === "percentage" ? round((total * number) / 100) : number;

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    // Conserva la misma comisión al pasar de porcentaje a monto, o al revés.
    setValue(
      String(
        next === "amount" ? amount : total > 0 ? round((number / total) * 100) : 0,
      ),
    );
    setIsEdited(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const changes: CommissionChanges = {
      status,
      seller_payout_date: payoutDate || null,
      ...(isEdited &&
        !isLocked &&
        (mode === "percentage"
          ? { commission_percentage: number }
          : { commission_amount: number })),
      ...(status === "paid" && paidAt && { commission_paid_at: paidAt }),
    };

    setIsSaving(true);
    try {
      await CommissionsService.update(workspaceUid, sale.id, changes);
      toast.success("Comisión actualizada.");
      await onSaved();
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo guardar la comisión."));
      setIsSaving(false);
    }
  };

  return (
    <form id="commission" onSubmit={handleSubmit}>
      <fieldset disabled={isSaving} className="space-y-5">
        <legend className="mb-3 font-semibold text-slate-900">Comisión</legend>

        <div className="rounded-xl border bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-4">
            <Tabs
              value={mode}
              onValueChange={(next) => changeMode(next as Mode)}
            >
              <TabsList>
                <TabsTrigger
                  value="percentage"
                  disabled={isLocked || total <= 0}
                  className="data-[state=active]:bg-white data-[state=active]:text-primary"
                >
                  Porcentaje
                </TabsTrigger>
                <TabsTrigger
                  value="amount"
                  disabled={isLocked}
                  className="data-[state=active]:bg-white data-[state=active]:text-primary"
                >
                  Monto fijo
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Input
              aria-label={mode === "percentage" ? "Porcentaje" : "Monto en USD"}
              type="number"
              min="0"
              max={mode === "percentage" ? 100 : undefined}
              step="0.01"
              required
              disabled={isLocked}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setIsEdited(true);
              }}
              className="w-28 bg-white text-right"
            />
          </div>
          <p className="mt-4 flex items-baseline justify-between">
            <span className="text-sm text-slate-500">Gana el vendedor</span>
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {formatMoney(amount)}
            </span>
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {isLocked
              ? "Ya se pagó. Pásala a pendiente para cambiar el monto."
              : isEdited || commission.is_manual
                ? "Escrita a mano: no cambia aunque el vendedor suba de nivel."
                : "Si la cambias, ya no se recalculará cuando el vendedor suba de nivel."}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="commission-status">Pago al vendedor</Label>
          <Select
            value={status}
            onValueChange={(next) => setStatus(next as CommissionStatus)}
          >
            <SelectTrigger id="commission-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(commissionStatuses).map(([option, { label }]) => (
                <SelectItem key={option} value={option}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="payout-date">Fecha programada</Label>
          <Input
            id="payout-date"
            type="date"
            value={payoutDate}
            onChange={(event) => setPayoutDate(event.target.value)}
          />
        </div>

        {status === "paid" && (
          <div className="space-y-2">
            <Label htmlFor="paid-at">Fecha en que se pagó</Label>
            <Input
              id="paid-at"
              type="date"
              max={companyToday()}
              value={paidAt}
              onChange={(event) => setPaidAt(event.target.value)}
              required={commission.status !== "paid"}
            />
          </div>
        )}
      </fieldset>
    </form>
  );
}
