"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataTableRowActions } from "@/components/ui/data-table-row-actions";
import type { Seller } from "@/services/org_partners/org-partner-admin.service";
import { SellerBadge } from "./seller-badge";
import { formatMoney, sellerStatuses, sellerTypes } from "./seller-labels";

export const getPartnerColumns = (
  onView: (seller: Seller) => void,
): ColumnDef<Seller>[] => [
  {
    id: "vendedor",
    header: "Vendedor",
    enableHiding: false,
    cell: ({ row: { original: seller } }) => (
      <button
        type="button"
        onClick={() => onView(seller)}
        className="text-left hover:underline"
      >
        <span className="block font-medium text-slate-900">
          {seller.user?.name ?? "Cuenta eliminada"}
        </span>
        <span className="block text-xs text-muted-foreground">
          {seller.user?.email}
        </span>
      </button>
    ),
  },
  {
    id: "tipo",
    header: "Tipo",
    cell: ({ row }) => <SellerBadge {...sellerTypes[row.original.type]} />,
  },
  {
    id: "código",
    header: "Código",
    cell: ({ row }) =>
      row.original.referral_code ? (
        <code className="rounded bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
          {row.original.referral_code}
        </code>
      ) : (
        <span className="text-xs text-muted-foreground">Sin código</span>
      ),
  },
  {
    id: "ventas del mes",
    header: "Ventas del mes",
    cell: ({ row }) => {
      const performance = row.original.performance;
      if (!performance) return null;
      return (
        <div className="tabular-nums">
          <p className="font-medium text-slate-900">
            {formatMoney(performance.month_volume)}
          </p>
          {performance.tier && (
            <p className="text-xs text-muted-foreground">
              Nivel de {performance.tier.percentage} %
            </p>
          )}
        </div>
      );
    },
  },
  {
    id: "por pagar",
    header: "Por pagar",
    cell: ({ row }) => (
      <span className="tabular-nums">
        {formatMoney(row.original.performance?.earnings.confirmed ?? 0)}
      </span>
    ),
  },
  {
    id: "estado",
    header: "Estado",
    cell: ({ row }) => <SellerBadge {...sellerStatuses[row.original.status]} />,
  },
  {
    id: "acciones",
    header: () => <span className="sr-only">Acciones</span>,
    enableHiding: false,
    cell: ({ row }) => (
      <div className="flex justify-end pr-2">
        <DataTableRowActions row={row} onView={onView} />
      </div>
    ),
  },
];
