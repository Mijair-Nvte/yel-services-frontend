"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { SellerBadge } from "@/components/org_partners/seller-badge";
import { DateCell } from "@/components/sales/sale-cells";
import { Button } from "@/components/ui/button";
import type { AllyRequest } from "@/services/allies/allies.service";
import { requestStatuses } from "./ally-labels";

export const getRequestsColumns = (
  onView: (request: AllyRequest) => void,
): ColumnDef<AllyRequest>[] => [
  {
    id: "fecha",
    header: "Fecha",
    cell: ({ row }) => <DateCell value={row.original.created_at} />,
  },
  {
    id: "cliente",
    header: "Cliente",
    enableHiding: false,
    cell: ({ row: { original: request } }) => (
      <button
        type="button"
        onClick={() => onView(request)}
        className="max-w-52 text-left hover:underline"
      >
        <p className="truncate font-medium text-slate-900">{request.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {request.phone}
        </p>
      </button>
    ),
  },
  {
    id: "servicio",
    header: "Servicio",
    cell: ({ row }) => (
      <span className="text-slate-700">{row.original.service}</span>
    ),
  },
  {
    id: "aliado",
    header: "Aliado",
    cell: ({ row }) => (
      <p className="max-w-52 truncate text-slate-700">
        {row.original.ally.name}
      </p>
    ),
  },
  {
    id: "seguimiento",
    header: "Seguimiento",
    cell: ({ row }) => (
      <SellerBadge {...requestStatuses[row.original.status]} />
    ),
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
