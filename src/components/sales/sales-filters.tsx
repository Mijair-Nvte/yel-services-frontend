"use client";

import { FilterX } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  PaymentStatus,
  SaleFilters,
  SalesOptions,
} from "@/services/org_sales/sales.service";
import { DateRangeFilter } from "./date-range-filter";
import { FilterSelect } from "./filter-select";
import { paymentStatuses } from "./sale-labels";
import { SellerPicker } from "./seller-picker";

export function SalesFilters({
  filters,
  options,
  onChange,
  onClear,
}: {
  filters: SaleFilters;
  options: SalesOptions | null;
  onChange: (changes: SaleFilters) => void;
  onClear: () => void;
}) {
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <DateRangeFilter
        from={filters.from}
        to={filters.to}
        onChange={onChange}
      />
      <FilterSelect
        label="Con o sin vendedor"
        all="Con y sin vendedor"
        value={filters.channel}
        options={[
          { value: "seller", label: "Con vendedor" },
          { value: "direct", label: "Venta directa" },
        ]}
        onChange={(channel) => onChange({ channel })}
      />
      <SellerPicker
        className="w-48"
        sellers={options?.sellers ?? []}
        value={filters.seller_id ?? null}
        none="Todos los vendedores"
        notFound="No hay vendedores con ese nombre."
        onChange={(id) => onChange({ seller_id: id ?? undefined })}
      />
      <FilterSelect
        label="Qué se vendió"
        all="Servicios y cursos"
        value={filters.type}
        options={options?.types ?? []}
        // Un curso no pertenece a ningún servicio del catálogo.
        onChange={(type) =>
          onChange({
            type,
            ...(type === "course" && { service_id: undefined }),
          })
        }
      />
      <FilterSelect
        label="Servicio"
        all="Todos los servicios"
        value={filters.service_id?.toString()}
        options={(options?.services ?? []).map(({ id, name }) => ({
          value: String(id),
          label: name,
        }))}
        onChange={(id) => onChange({ service_id: id ? Number(id) : undefined })}
      />
      <FilterSelect
        label="Pago del cliente"
        all="Todos los pagos"
        value={filters.payment_status}
        options={Object.entries(paymentStatuses).map(([value, { label }]) => ({
          value: value as PaymentStatus,
          label,
        }))}
        onChange={(payment_status) => onChange({ payment_status })}
      />
      <FilterSelect
        label="Origen"
        all="Todos los orígenes"
        value={filters.origin}
        options={options?.origins ?? []}
        onChange={(origin) => onChange({ origin })}
      />
      {hasFilters && (
        <Button variant="ghost" onClick={onClear}>
          <FilterX />
          Limpiar
        </Button>
      )}
    </div>
  );
}
