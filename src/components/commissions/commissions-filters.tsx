"use client";

import { FilterX } from "lucide-react";
import { DateRangeFilter } from "@/components/sales/date-range-filter";
import { FilterSelect } from "@/components/sales/filter-select";
import { SellerPicker } from "@/components/sales/seller-picker";
import { Button } from "@/components/ui/button";
import type { CommissionFilters } from "@/services/org_sales/commissions.service";
import type { SellerOption } from "@/services/org_sales/sales.service";

/** La pestaña y la búsqueda van aparte. */
export type CommissionFilterValues = Omit<CommissionFilters, "view" | "search">;

export function CommissionsFilters({
  filters,
  sellers,
  showSchedule,
  onChange,
  onClear,
}: {
  filters: CommissionFilterValues;
  sellers: SellerOption[];
  /** Solo tiene sentido en las comisiones por pagar. */
  showSchedule: boolean;
  onChange: (changes: CommissionFilterValues) => void;
  onClear: () => void;
}) {
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SellerPicker
        className="w-48"
        sellers={sellers}
        value={filters.seller_id ?? null}
        none="Todos los vendedores"
        notFound="No hay vendedores con ese nombre."
        onChange={(id) => onChange({ seller_id: id ?? undefined })}
      />
      <FilterSelect
        label="Tipo de vendedor"
        all="Internos y externos"
        value={filters.seller_type}
        options={[
          { value: "internal", label: "Internos" },
          { value: "external", label: "Externos" },
        ]}
        onChange={(seller_type) => onChange({ seller_type })}
      />
      <DateRangeFilter
        from={filters.from}
        to={filters.to}
        onChange={onChange}
      />
      {showSchedule && (
        <FilterSelect
          label="Fecha programada"
          all="Con cualquier fecha"
          value={filters.schedule}
          options={[
            { value: "overdue", label: "Atrasadas" },
            { value: "unscheduled", label: "Sin programar" },
          ]}
          onChange={(schedule) => onChange({ schedule })}
        />
      )}
      {hasFilters && (
        <Button variant="ghost" onClick={onClear}>
          <FilterX />
          Limpiar
        </Button>
      )}
    </div>
  );
}
