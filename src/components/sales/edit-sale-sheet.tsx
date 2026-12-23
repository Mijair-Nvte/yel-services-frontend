"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { errorMessage, useRemoteData } from "@/hooks/sales/use-remote-data";
import { formatMoney } from "@/lib/format";
import {
  SalesService,
  type Sale,
  type SellerOption,
} from "@/services/org_sales/sales.service";
import { SellerPicker } from "./seller-picker";

export function EditSaleSheet({
  workspaceUid,
  sale,
  sellers,
  onClose,
  onSaved,
}: {
  workspaceUid: string;
  sale: Sale;
  sellers: SellerOption[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [name, setName] = useState(sale.customer?.name ?? "");
  const [email, setEmail] = useState(sale.customer?.email ?? "");
  const [phone, setPhone] = useState(sale.customer?.phone ?? "");
  const [service, setService] = useState(sale.service ?? "");
  const [amount, setAmount] = useState(sale.total.toFixed(2));
  const [sellerId, setSellerId] = useState(sale.seller?.id ?? null);
  const [isSaving, setIsSaving] = useState(false);

  const total = Number(amount);
  const changesCommission =
    total !== sale.total || sellerId !== (sale.seller?.id ?? null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await SalesService.update(workspaceUid, sale.id, {
        customer_name: name.trim() || "Cliente",
        customer_email: email.trim() || null,
        customer_phone: phone.trim() || null,
        product_name: service.trim(),
        total_amount: total,
        seller_id: sellerId,
      });
      toast.success("Venta actualizada.");
      await onSaved();
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo guardar la venta."));
      setIsSaving(false);
    }
  };

  return (
    <Sheet open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader className="pr-12">
          <SheetTitle className="text-xl">Editar venta</SheetTitle>
          <SheetDescription>
            Los datos del cliente se actualizan en su ficha y en todas sus
            compras.
          </SheetDescription>
        </SheetHeader>

        <form id="edit-sale" onSubmit={handleSubmit} className="space-y-5 px-4">
          <Field id="customer-name" label="Cliente">
            <Input
              id="customer-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={!sale.customer}
              required={!!sale.customer}
            />
          </Field>
          <Field id="customer-email" label="Correo">
            <Input
              id="customer-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={!sale.customer}
            />
          </Field>
          <Field id="customer-phone" label="Teléfono">
            <Input
              id="customer-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              disabled={!sale.customer}
            />
          </Field>
          <Field id="service" label="Producto">
            <Input
              id="service"
              value={service}
              onChange={(event) => setService(event.target.value)}
              required
            />
          </Field>
          <Field id="amount" label="Monto (USD)">
            <Input
              id="amount"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={sale.commission_paid}
              required
            />
          </Field>
          <Field id="seller" label="Vendedor">
            <SellerPicker
              id="seller"
              className="w-full"
              // El vendedor actual siempre aparece, aunque ya no esté activo.
              sellers={sellers.filter(
                ({ id, can_sell }) => can_sell || id === sale.seller?.id,
              )}
              value={sellerId}
              none="Venta directa, sin vendedor"
              notFound="No es un vendedor activo. Agrégalo primero en Vendedores."
              onChange={setSellerId}
              disabled={sale.commission_paid}
            />
          </Field>

          {sale.commission_paid ? (
            <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700">
              La comisión ya se pagó. Para cambiar el monto o el vendedor,
              pásala a pendiente en Comisiones.
            </p>
          ) : (
            changesCommission &&
            amount !== "" && (
              <CommissionChange
                workspaceUid={workspaceUid}
                saleId={sale.id}
                total={total}
                sellerId={sellerId}
              />
            )
          )}
        </form>

        <SheetFooter className="border-t">
          <Button form="edit-sale" type="submit" disabled={isSaving}>
            {isSaving ? "Guardando…" : "Guardar cambios"}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

/** Avisa cómo quedará la comisión antes de guardar. El cálculo lo hace la API. */
function CommissionChange({
  workspaceUid,
  saleId,
  total,
  sellerId,
}: {
  workspaceUid: string;
  saleId: number;
  total: number;
  sellerId: number | null;
}) {
  const [error, setError] = useState<string | null>(null);
  const { data } = useRemoteData(
    `${total}-${sellerId}`,
    async () => {
      try {
        const response = await SalesService.previewCommission(
          workspaceUid,
          saleId,
          total,
          sellerId,
        );
        setError(null);
        return response.data;
      } catch (cause) {
        setError(errorMessage(cause, "No se pudo calcular la comisión."));
        throw cause;
      }
    },
    300,
  );

  if (error) {
    return (
      <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
        {error}
      </p>
    );
  }
  if (!data) return null;

  return (
    <p
      aria-live="polite"
      className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
    >
      {data.status === "not_applicable"
        ? "Esta venta quedará sin comisión."
        : data.amount === 0
          ? "La comisión quedará en $0. Defínela después en Comisiones."
          : data.amount === data.before
            ? `La comisión se queda en ${formatMoney(data.amount)}.`
            : `La comisión pasará de ${formatMoney(data.before)} a ${formatMoney(data.amount)}${data.percentage === null ? "" : ` (${data.percentage} %)`}.`}
    </p>
  );
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
