"use client";

import Link from "next/link";
import { SellerBadge } from "@/components/org_partners/seller-badge";
import { sellerTypes } from "@/components/org_partners/seller-labels";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatDay, formatMoney, formatTime } from "@/lib/format";
import type { Sale } from "@/services/org_sales/sales.service";
import { DetailRow, DetailSection } from "./sale-cells";
import { paymentStatuses } from "./sale-labels";

/** Todo lo que se sabe de una venta. La comisión se gestiona en su propia sección. */
export function SaleSheet({
  workspaceUid,
  sale,
  onClose,
  onEdit,
  onDelete,
}: {
  workspaceUid: string;
  sale: Sale;
  onClose: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader className="pr-12">
          <SheetTitle className="text-xl">
            {sale.service || "Producto sin nombre"}
          </SheetTitle>
          <SheetDescription>
            {formatDay(sale.sold_at)}, {formatTime(sale.sold_at)}
          </SheetDescription>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {formatMoney(sale.total)}
            </span>
            <SellerBadge {...paymentStatuses[sale.payment_status]} />
          </div>
        </SheetHeader>

        <div className="space-y-7 px-4">
          <DetailSection title="Cliente">
            <DetailRow label="Nombre">
              {sale.customer?.name || "Sin nombre"}
            </DetailRow>
            <DetailRow label="Correo">
              {sale.customer?.email || "Sin correo"}
            </DetailRow>
            <DetailRow label="Teléfono">
              {sale.customer?.phone || "Sin teléfono"}
            </DetailRow>
            {sale.state && <DetailRow label="Estado">{sale.state}</DetailRow>}
          </DetailSection>

          <DetailSection title="Venta">
            <DetailRow label="Tipo">{sale.type}</DetailRow>
            <DetailRow label="Origen">{sale.origin}</DetailRow>
            {sale.paid_at && (
              <DetailRow label="Pago confirmado">
                {formatDay(sale.paid_at)}, {formatTime(sale.paid_at)}
              </DetailRow>
            )}
            {sale.reference && (
              <DetailRow label="Referencia">
                <span className="text-xs break-all">{sale.reference}</span>
              </DetailRow>
            )}
          </DetailSection>

          <DetailSection title="Vendedor">
            {sale.seller ? (
              <>
                <DetailRow label="Nombre">{sale.seller.name}</DetailRow>
                <DetailRow label="Correo">{sale.seller.email}</DetailRow>
                {sale.seller.type && (
                  <DetailRow label="Tipo">
                    {sellerTypes[sale.seller.type].label}
                  </DetailRow>
                )}
                <Link
                  href={`/dashboard/${workspaceUid}/commissions?seller=${sale.seller.id}`}
                  className="inline-block font-medium text-primary hover:underline"
                >
                  Ver sus comisiones
                </Link>
              </>
            ) : (
              <p className="text-muted-foreground">
                Venta directa, sin vendedor.
              </p>
            )}
          </DetailSection>
        </div>

        {onEdit && (
          <SheetFooter className="border-t">
            <Button onClick={onEdit}>Editar venta</Button>
            <Button
              variant="outline"
              className="text-destructive"
              onClick={onDelete}
            >
              Eliminar
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
