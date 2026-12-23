"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { SellerBadge } from "@/components/org_partners/seller-badge";
import {
  CustomerCell,
  DateCell,
  SellerCell,
} from "@/components/sales/sale-cells";
import { paymentStatuses } from "@/components/sales/sale-labels";
import { Button } from "@/components/ui/button";
import { companyToday, formatMoney, formatPlainDate } from "@/lib/format";
import type { Commission } from "@/services/org_sales/commissions.service";
import { commissionStatuses } from "./commission-labels";
import { SelectPage, SelectRow } from "./commission-selection";

const selectColumn: ColumnDef<Commission> = {
  id: "seleccionar",
  enableHiding: false,
  header: () => <SelectPage />,
  cell: ({ row }) => <SelectRow commission={row.original} />,
};

export const getCommissionsColumns = ({
  canSelect,
  onView,
}: {
  /** Elegir varias para pagarlas o programarlas juntas. */
  canSelect: boolean;
  onView: (commission: Commission) => void;
}): ColumnDef<Commission>[] => [
  ...(canSelect ? [selectColumn] : []),
  {
    id: "vendedor",
    header: "Vendedor",
    enableHiding: false,
    cell: ({ row }) => (
      <button
        type="button"
        onClick={() => onView(row.original)}
        className="text-left hover:underline"
      >
        <SellerCell seller={row.original.seller} empty="Sin vendedor" />
      </button>
    ),
  },
  {
    id: "fecha de venta",
    header: "Fecha de venta",
    cell: ({ row }) => <DateCell value={row.original.sold_at} />,
  },
  {
    id: "cliente",
    header: "Cliente",
    cell: ({ row }) => <CustomerCell customer={row.original.customer} />,
  },
  {
    id: "servicio",
    header: "Servicio",
    cell: ({ row }) => (
      <p className="line-clamp-2 max-w-44 whitespace-normal text-slate-700">
        {row.original.service || "Sin nombre"}
      </p>
    ),
  },
  {
    id: "venta",
    header: "Venta",
    cell: ({ row: { original: sale } }) => (
      <div className="tabular-nums">
        <p className="text-slate-900">{formatMoney(sale.total)}</p>
        {sale.payment_status !== "paid" && (
          <p className="text-xs text-amber-700">
            {sale.payment_status === "pending"
              ? "Sin pago confirmado"
              : paymentStatuses[sale.payment_status].label}
          </p>
        )}
      </div>
    ),
  },
  {
    id: "comisión",
    header: "Comisión",
    cell: ({ row: { original: sale } }) => {
      const { amount, percentage, is_manual, status } = sale.commission;
      if (amount === 0)
        return (
          <span className="text-muted-foreground">
            {status === "pending" ? "Por definir" : formatMoney(0)}
          </span>
        );
      const detail = [
        percentage !== null && `${percentage} %`,
        is_manual && "a mano",
      ].filter(Boolean);
      return (
        <div className="tabular-nums">
          <p className="font-semibold text-slate-900">{formatMoney(amount)}</p>
          {detail.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {detail.join(" · ")}
            </p>
          )}
        </div>
      );
    },
  },
  {
    id: "pago al vendedor",
    header: "Pago al vendedor",
    cell: ({ row }) => <PayoutCell commission={row.original.commission} />,
  },
  {
    id: "acciones",
    header: () => <span className="sr-only">Acciones</span>,
    enableHiding: false,
    cell: ({ row }) => (
      <div className="flex justify-end pr-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onView(row.original)}
        >
          Ver
        </Button>
      </div>
    ),
  },
];

function PayoutCell({ commission }: Pick<Commission, "commission">) {
  const { status, payout_date, paid_at } = commission;
  const isLate =
    status === "pending" && payout_date !== null && payout_date < companyToday();

  return (
    <div className="flex flex-col items-start gap-1 whitespace-nowrap">
      <SellerBadge {...commissionStatuses[status]} />
      {status === "pending" && (
        <span
          className={`text-xs ${isLate ? "font-medium text-rose-700" : "text-muted-foreground"}`}
        >
          {payout_date
            ? `${isLate ? "Atrasada: " : ""}${formatPlainDate(payout_date)}`
            : "Sin programar"}
        </span>
      )}
      {status === "paid" && (paid_at ?? payout_date) && (
        <span className="text-xs text-muted-foreground">
          {formatPlainDate((paid_at ?? payout_date)!)}
        </span>
      )}
    </div>
  );
}
