import type { ReactNode } from "react";
import { SellerBadge } from "@/components/org_partners/seller-badge";
import { sellerTypes } from "@/components/org_partners/seller-labels";
import { formatDay, formatTime } from "@/lib/format";
import type { SaleBase } from "@/services/org_sales/sales.service";

/** Piezas que se ven igual en Ventas y en Comisiones. */
export function DateCell({ value }: { value: string }) {
  return (
    <div className="whitespace-nowrap">
      <p className="text-sm font-medium text-slate-900">{formatDay(value)}</p>
      <p className="text-xs text-muted-foreground">{formatTime(value)}</p>
    </div>
  );
}

export function CustomerCell({ customer }: Pick<SaleBase, "customer">) {
  return (
    <div className="max-w-48">
      <p className="truncate font-medium text-slate-900">
        {customer?.name || "Sin nombre"}
      </p>
      <p className="truncate text-xs text-muted-foreground">
        {customer?.phone || customer?.email}
      </p>
    </div>
  );
}

export function SellerCell({
  seller,
  empty,
}: Pick<SaleBase, "seller"> & { empty: string }) {
  if (!seller) return <span className="text-muted-foreground">{empty}</span>;
  return (
    <div className="flex max-w-44 flex-col items-start gap-1">
      <span className="w-full truncate font-medium text-slate-900">
        {seller.name}
      </span>
      {seller.type && <SellerBadge {...sellerTypes[seller.type]} />}
    </div>
  );
}

export function DetailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h3 className="mb-3 font-semibold text-slate-900">{title}</h3>
      <dl className="space-y-3 text-sm">{children}</dl>
    </section>
  );
}

export function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex justify-between gap-6">
      <dt className="shrink-0 text-slate-500">{label}</dt>
      <dd className="min-w-0 text-right font-medium break-words text-slate-900">
        {children}
      </dd>
    </div>
  );
}
