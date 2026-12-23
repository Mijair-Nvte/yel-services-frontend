import { CircleDollarSign, Clock3, Receipt, Undo2 } from "lucide-react";
import { KpiCards } from "@/components/ui/kpi-cards";
import { formatMoney } from "@/lib/format";
import type { SalesSummary as Summary } from "@/services/org_sales/sales.service";
import { RankingCard } from "./ranking-card";

const plural = (count: number) => `${count} ${count === 1 ? "venta" : "ventas"}`;

const card = {
  cardBg: "bg-white",
  borderColor: "hover:border-slate-200",
  hoverShadow: "hover:shadow-md",
};

export function SalesSummary({ summary }: { summary: Summary }) {
  return (
    <KpiCards
      compact
      columns="grid-cols-2 xl:grid-cols-4"
      items={[
        {
          ...card,
          label: "Total cobrado",
          value: formatMoney(summary.collected),
          subtitle: plural(summary.collected_count),
          icon: CircleDollarSign,
          color: "text-emerald-600",
          iconBg: "bg-emerald-50",
        },
        {
          ...card,
          label: "Venta promedio",
          value: formatMoney(summary.average),
          subtitle: "Por venta cobrada",
          icon: Receipt,
          color: "text-indigo-600",
          iconBg: "bg-indigo-50",
        },
        {
          ...card,
          label: "Por cobrar",
          value: formatMoney(summary.to_collect),
          subtitle: `${plural(summary.to_collect_count)} sin pago confirmado`,
          icon: Clock3,
          color: "text-amber-600",
          iconBg: "bg-amber-50",
        },
        {
          ...card,
          label: "Reembolsado",
          value: formatMoney(summary.refunded),
          subtitle: plural(summary.refunded_count),
          icon: Undo2,
          color: "text-slate-500",
          iconBg: "bg-slate-100",
        },
      ]}
    />
  );
}

/** Con los mismos filtros que la tabla. */
export function TopServices({ summary }: { summary: Summary }) {
  return (
    <RankingCard
      title="Lo más vendido"
      empty="Todavía no hay ventas cobradas con estos filtros."
      items={summary.top_services.map(({ name, sales, total }) => ({
        key: name,
        name,
        detail: plural(sales),
        total,
      }))}
    />
  );
}
