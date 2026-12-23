"use client";

import { useState } from "react";
import {
  CalendarClock,
  CircleCheck,
  HandCoins,
  TriangleAlert,
} from "lucide-react";
import { RankingCard } from "@/components/sales/ranking-card";
import { KpiCards } from "@/components/ui/kpi-cards";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRemoteData } from "@/hooks/sales/use-remote-data";
import { formatMoney, formatPlainDate } from "@/lib/format";
import {
  CommissionsService,
  type CommissionsSummary as Summary,
  type TopSellersPeriod,
} from "@/services/org_sales/commissions.service";

const count = (value: number, one: string, many: string) =>
  `${value} ${value === 1 ? one : many}`;

const card = {
  cardBg: "bg-white",
  borderColor: "hover:border-slate-200",
  hoverShadow: "hover:shadow-md",
};

export function CommissionsSummary({ summary }: { summary: Summary }) {
  const { views, overdue, next_payout: next } = summary;

  return (
    <KpiCards
      compact
      columns="grid-cols-2 xl:grid-cols-4"
      items={[
        {
          ...card,
          label: "Por pagar",
          value: formatMoney(views.pending.total),
          subtitle: `A ${count(summary.pending_sellers, "vendedor", "vendedores")}`,
          icon: HandCoins,
          color: "text-amber-600",
          iconBg: "bg-amber-50",
        },
        {
          ...card,
          label: "Próximo pago",
          value: next ? formatMoney(next.total) : "Sin fecha",
          subtitle: next
            ? `${formatPlainDate(next.date)} · ${count(next.count, "comisión", "comisiones")}`
            : "No hay pagos programados",
          icon: CalendarClock,
          color: "text-indigo-600",
          iconBg: "bg-indigo-50",
        },
        {
          ...card,
          label: "Atrasadas",
          value: formatMoney(overdue.total),
          subtitle: count(overdue.count, "comisión", "comisiones"),
          icon: TriangleAlert,
          color: overdue.count ? "text-rose-500" : "text-slate-500",
          iconBg: overdue.count ? "bg-rose-50" : "bg-slate-100",
        },
        {
          ...card,
          label: "Pagadas",
          value: formatMoney(views.paid.total),
          subtitle: count(views.paid.count, "comisión", "comisiones"),
          icon: CircleCheck,
          color: "text-emerald-600",
          iconBg: "bg-emerald-50",
        },
      ]}
    />
  );
}

export function TopSellers({ workspaceUid }: { workspaceUid: string }) {
  const [period, setPeriod] = useState<TopSellersPeriod>("month");
  const { data, hasError } = useRemoteData(`${workspaceUid}-${period}`, () =>
    CommissionsService.topSellers(workspaceUid, period),
  );

  return (
    <RankingCard
      title="Quiénes venden más"
      empty={
        hasError
          ? "No se pudo cargar esta lista."
          : data
            ? "Nadie ha vendido en este periodo."
            : "Cargando…"
      }
      items={(data?.data ?? []).map(({ id, name, sales, total }) => ({
        key: id,
        name,
        detail: count(sales, "venta", "ventas"),
        total,
      }))}
      action={
        <Select
          value={period}
          onValueChange={(value) => setPeriod(value as TopSellersPeriod)}
        >
          <SelectTrigger size="sm" aria-label="Periodo">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="month">Este mes</SelectItem>
            <SelectItem value="year">Este año</SelectItem>
            <SelectItem value="all">Siempre</SelectItem>
          </SelectContent>
        </Select>
      }
    />
  );
}
