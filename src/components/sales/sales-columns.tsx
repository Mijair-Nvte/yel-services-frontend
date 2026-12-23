"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { SellerBadge } from "@/components/org_partners/seller-badge";
import { DataTableRowActions } from "@/components/ui/data-table-row-actions";
import { formatMoney } from "@/lib/format";
import type { Sale } from "@/services/org_sales/sales.service";
import { CustomerCell, DateCell, SellerCell } from "./sale-cells";
import { paymentStatuses } from "./sale-labels";

type Actions = {
  onView: (sale: Sale) => void;
  /** Solo con el permiso manage_sales. */
  onEdit?: (sale: Sale) => void;
  onDelete?: (sale: Sale) => void;
};

export const getSalesColumns = (actions: Actions): ColumnDef<Sale>[] => [
  {
    id: "fecha",
    header: "Fecha",
    cell: ({ row }) => <DateCell value={row.original.sold_at} />,
  },
  {
    id: "cliente",
    header: "Cliente",
    enableHiding: false,
    cell: ({ row: { original: sale } }) => (
      <button
        type="button"
        onClick={() => actions.onView(sale)}
        className="text-left hover:underline"
      >
        <CustomerCell customer={sale.customer} />
      </button>
    ),
  },
  {
    id: "producto",
    header: "Producto",
    cell: ({ row }) => (
      <p className="line-clamp-2 max-w-52 whitespace-normal text-slate-700">
        {row.original.service || "Sin nombre"}
      </p>
    ),
  },
  {
    id: "tipo",
    header: "Tipo",
    cell: ({ row }) => (
      <span className="text-sm text-slate-600">{row.original.type}</span>
    ),
  },
  {
    id: "monto",
    header: "Monto",
    cell: ({ row }) => (
      <span className="font-semibold text-slate-900 tabular-nums">
        {formatMoney(row.original.total)}
      </span>
    ),
  },
  {
    id: "pago del cliente",
    header: "Pago del cliente",
    cell: ({ row }) => (
      <SellerBadge {...paymentStatuses[row.original.payment_status]} />
    ),
  },
  {
    id: "vendedor",
    header: "Vendedor",
    cell: ({ row }) => (
      <SellerCell seller={row.original.seller} empty="Venta directa" />
    ),
  },
  {
    id: "origen",
    header: "Origen",
    cell: ({ row }) => (
      <span className="text-sm text-slate-600">{row.original.origin}</span>
    ),
  },
  {
    id: "acciones",
    header: () => <span className="sr-only">Acciones</span>,
    enableHiding: false,
    cell: ({ row }) => (
      <div className="flex justify-end pr-2">
        <DataTableRowActions row={row} {...actions} />
      </div>
    ),
  },
];
