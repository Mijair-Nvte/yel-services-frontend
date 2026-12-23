"use client";

import { createContext, useContext } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import type { Commission } from "@/services/org_sales/commissions.service";

/** Comisiones elegidas, por id. Se conservan al cambiar de página. */
export type Selection = ReadonlyMap<number, Commission>;

/**
 * La selección va en un contexto y no en las columnas: si las columnas cambiaran con cada clic,
 * la tabla recrearía sus celdas y se perdería el foco del teclado.
 */
export const SelectionContext = createContext<{
  rows: Commission[];
  selection: Selection;
  onSelect: (rows: Commission[], checked: boolean) => void;
}>({ rows: [], selection: new Map(), onSelect: () => {} });

export function SelectPage() {
  const { rows, selection, onSelect } = useContext(SelectionContext);
  const selected = rows.filter(({ id }) => selection.has(id)).length;

  return (
    <Checkbox
      aria-label="Seleccionar toda la página"
      disabled={rows.length === 0}
      checked={
        selected > 0 && (selected === rows.length ? true : "indeterminate")
      }
      onCheckedChange={(checked) => onSelect(rows, checked === true)}
    />
  );
}

export function SelectRow({ commission }: { commission: Commission }) {
  const { selection, onSelect } = useContext(SelectionContext);

  return (
    <Checkbox
      aria-label={`Seleccionar ${commission.service ?? "la comisión"} de ${commission.seller?.name ?? "sin vendedor"}`}
      checked={selection.has(commission.id)}
      onCheckedChange={(checked) => onSelect([commission], checked === true)}
    />
  );
}
