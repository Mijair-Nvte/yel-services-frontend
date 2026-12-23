"use client";

import { format } from "date-fns";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";

type Range = { from?: string; to?: string };

const toDate = (value?: string) =>
  value ? new Date(`${value}T00:00:00`) : undefined;

/** Rango de fechas como "2027-01-15", sin horas ni zonas. Un solo día cuenta como inicio y fin. */
export function DateRangeFilter({
  from,
  to,
  onChange,
}: Range & { onChange: (range: Range) => void }) {
  return (
    <DatePickerWithRange
      date={from ? { from: toDate(from), to: toDate(to) } : undefined}
      setDate={(range) =>
        onChange({
          from: range?.from && format(range.from, "yyyy-MM-dd"),
          to: range?.from && format(range.to ?? range.from, "yyyy-MM-dd"),
        })
      }
    />
  );
}
