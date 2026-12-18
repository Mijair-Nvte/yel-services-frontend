"use client";

import { Loader2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useReportingRegistrations } from "@/hooks/reporting/use-reporting-registrations";
import {
  RegistrationPlatform,
  RegistrationsPeriodData,
} from "@/services/reporting/org-reporting.service";

const PLATFORMS: Record<
  RegistrationPlatform,
  { label: string; color: string }
> = {
  services: { label: "YEL Services", color: "#4f46e5" },
  pro: { label: "YEL Pro", color: "#10b981" },
  investor: { label: "YEL Investor", color: "#f59e0b" },
  unassigned: { label: "Sin asignar", color: "#94a3b8" },
};
const PLATFORM_KEYS = Object.keys(PLATFORMS) as RegistrationPlatform[];

const formatNumber = (value: number) =>
  new Intl.NumberFormat("es-MX").format(value);

/** "2026-12-18" → "18 dic"; "2026-12" → "dic 2026" */
const formatDate = (name: string) => {
  const [year, month, day] = name.split("-").map(Number);
  return new Date(year, month - 1, day || 1).toLocaleDateString(
    "es-MX",
    day
      ? { day: "2-digit", month: "short" }
      : { month: "short", year: "numeric" },
  );
};

interface RegistrationsReportProps {
  workspaceUid: string;
  start: string;
  end: string;
  isComparing: boolean;
  compareStart: string;
  compareEnd: string;
}

export function RegistrationsReport({
  workspaceUid,
  start,
  end,
  isComparing,
  compareStart,
  compareEnd,
}: RegistrationsReportProps) {
  const { data, isLoading } = useReportingRegistrations(
    workspaceUid,
    start,
    end,
    isComparing,
    compareStart,
    compareEnd,
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex justify-center items-center h-64 text-sm text-slate-400">
        No se pudo cargar el reporte.
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-1 ${isComparing ? "xl:grid-cols-2 gap-8" : "gap-6"}`}
    >
      <div className="space-y-6 min-w-0">
        <div className="bg-slate-100 p-2 rounded-lg text-center font-semibold text-slate-700 text-sm">
          Periodo: {data.primary.label}
        </div>
        <ReportBlock data={data.primary} />
      </div>

      {isComparing && data.comparison && (
        <div className="space-y-6 min-w-0 border-t xl:border-t-0 xl:border-l border-slate-200 xl:pl-8 pt-8 xl:pt-0">
          <div className="bg-indigo-50 p-2 rounded-lg text-center font-semibold text-indigo-700 text-sm">
            Comparación: {data.comparison.label}
          </div>
          <ReportBlock data={data.comparison} />
        </div>
      )}
    </div>
  );
}

function ReportBlock({ data }: { data: RegistrationsPeriodData }) {
  // "Sin asignar" solo aparece cuando hay alguien, para que el total cuadre
  const platforms = PLATFORM_KEYS.filter(
    (key) => key !== "unassigned" || data.kpis.unassigned > 0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4">
        <Kpi label="Total" value={data.kpis.total} />
        {platforms.map((key) => (
          <Kpi
            key={key}
            label={PLATFORMS[key].label}
            value={data.kpis[key]}
            color={PLATFORMS[key].color}
          />
        ))}
      </div>

      <Card className="shadow-sm border-slate-200">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-sm">Perfiles nuevos</CardTitle>
          <p className="text-xs text-slate-500">
            Sin contactos del CRM, usuarios importados ni alumnos de Créalo.
          </p>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          {data.kpis.total === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-slate-400 text-sm">
              Nadie se registró en este periodo
            </div>
          ) : (
            <ChartContainer config={PLATFORMS} className="h-[220px] w-full">
              <BarChart
                data={data.trendChart}
                margin={{ top: 10, right: 0, left: -25, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10 }}
                  minTickGap={16}
                  tickFormatter={formatDate}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10 }}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(name) => formatDate(String(name))}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                {platforms.map((key) => (
                  <Bar
                    key={key}
                    dataKey={key}
                    stackId="platform"
                    isAnimationActive={false}
                    fill={PLATFORMS[key].color}
                  />
                ))}
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {data.users.length > 0 && (
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm">Detalle de registros</CardTitle>
            {data.users.length < data.kpis.total && (
              <p className="text-xs text-slate-500">
                Se muestran los {data.users.length} más recientes.
              </p>
            )}
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="max-h-72 overflow-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-white text-left text-slate-500">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Usuario</th>
                    <th className="py-2 pr-4 font-medium">Plataforma</th>
                    <th className="py-2 font-medium">Registro</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((user) => (
                    <tr key={user.id} className="border-t border-slate-100">
                      <td className="py-2 pr-4">
                        <p className="font-medium text-slate-900">
                          {user.name}
                        </p>
                        <p className="text-slate-500">{user.email}</p>
                      </td>
                      <td className="py-2 pr-4 whitespace-nowrap text-slate-600">
                        {PLATFORMS[user.platform].label}
                      </td>
                      <td className="py-2 whitespace-nowrap text-slate-600">
                        {user.registered_at}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Kpi({
  label,
  value,
  color = "#0f172a",
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <Card className="flex-1 min-w-24 gap-0 py-0 shadow-sm border-slate-200">
      <CardContent className="p-3">
        <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
        <p className="text-xl font-bold" style={{ color }}>
          {formatNumber(value)}
        </p>
      </CardContent>
    </Card>
  );
}
