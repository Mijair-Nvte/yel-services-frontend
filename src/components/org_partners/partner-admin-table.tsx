"use client";

import { useMemo } from "react";
import type { OnChangeFn, PaginationState } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import type { Seller } from "@/services/org_partners/org-partner-admin.service";
import { getPartnerColumns } from "./partner-columns";

type PartnerAdminTableProps = {
  sellers: Seller[];
  pageCount: number;
  pagination: PaginationState;
  onPaginationChange: OnChangeFn<PaginationState>;
  search: string;
  onSearchChange: (value: string) => void;
  onView: (seller: Seller) => void;
};

/** La búsqueda y las páginas las resuelve la API: la tabla solo muestra lo que llega. */
export function PartnerAdminTable({
  sellers,
  pageCount,
  pagination,
  onPaginationChange,
  search,
  onSearchChange,
  onView,
}: PartnerAdminTableProps) {
  const columns = useMemo(() => getPartnerColumns(onView), [onView]);

  return (
    <DataTable
      columns={columns}
      data={sellers}
      manualPagination
      manualFiltering
      pageCount={pageCount}
      pagination={pagination}
      onPaginationChange={onPaginationChange}
      globalFilter={search}
      onGlobalFilterChange={onSearchChange}
    />
  );
}
