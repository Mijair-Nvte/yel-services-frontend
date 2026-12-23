"use client";

import { useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import type { PaginationState } from "@tanstack/react-table";
import { AlertCircle } from "lucide-react";
import { ListState } from "@/components/community/list-state";
import { DeleteSaleDialog } from "@/components/sales/delete-sale-dialog";
import { EditSaleSheet } from "@/components/sales/edit-sale-sheet";
import { ReportButtons } from "@/components/sales/report-buttons";
import { SaleSheet } from "@/components/sales/sale-sheet";
import { SalesAccess } from "@/components/sales/sales-access";
import { getSalesColumns } from "@/components/sales/sales-columns";
import { SalesFilters } from "@/components/sales/sales-filters";
import { SalesSummary, TopServices } from "@/components/sales/sales-summary";
import { SectionTabs } from "@/components/sales/section-tabs";
import { DataTable } from "@/components/ui/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { searchDelay, useRemoteData } from "@/hooks/sales/use-remote-data";
import {
  SalesService,
  type Sale,
  type SaleFilters,
} from "@/services/org_sales/sales.service";

type Panel = { type: "view" | "edit" | "delete"; sale: Sale };

export default function SalesPage() {
  const { workspaceUid } = useParams<{ workspaceUid: string }>();

  return (
    <SalesAccess>
      {(canManage) => (
        <SalesPanel workspaceUid={workspaceUid} canManage={canManage} />
      )}
    </SalesAccess>
  );
}

function SalesPanel({
  workspaceUid,
  canManage,
}: {
  workspaceUid: string;
  canManage: boolean;
}) {
  // Comisiones enlaza aquí con ?search= para abrir una venta concreta.
  const initialSearch = useSearchParams().get("search") ?? "";
  const [search, setSearch] = useState(initialSearch);
  const [filters, setFilters] = useState<SaleFilters>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [panel, setPanel] = useState<Panel | null>(null);

  const query = { ...filters, search: search.trim() };
  const key = JSON.stringify([workspaceUid, query]);
  const delay = searchDelay(query.search);

  const sales = useRemoteData(
    JSON.stringify([key, pagination]),
    () =>
      SalesService.list(
        workspaceUid,
        query,
        pagination.pageIndex + 1,
        pagination.pageSize,
      ),
    delay,
  );
  const summary = useRemoteData(
    key,
    () => SalesService.summary(workspaceUid, query),
    delay,
  );
  const options = useRemoteData(workspaceUid, () =>
    SalesService.options(workspaceUid),
  );

  const goToFirstPage = () =>
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  const reload = async () => {
    await Promise.all([sales.reload(), summary.reload()]);
  };
  const finish = async () => {
    await reload();
    setPanel(null);
  };

  const columns = useMemo(
    () =>
      getSalesColumns({
        onView: (sale) => setPanel({ type: "view", sale }),
        ...(canManage && {
          onEdit: (sale: Sale) => setPanel({ type: "edit", sale }),
          onDelete: (sale: Sale) => setPanel({ type: "delete", sale }),
        }),
      }),
    [canManage],
  );

  return (
    <div className="flex flex-col gap-6 p-4 pt-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Ventas
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Todas las ventas, directas o con vendedor. Los pagos a vendedores
            están en Comisiones.
          </p>
        </div>
        {canManage && (
          <ReportButtons
            disabled={!sales.data?.meta.total}
            onExport={(format) =>
              SalesService.export(workspaceUid, query, format)
            }
          />
        )}
      </div>

      <SalesFilters
        filters={filters}
        options={options.data?.data ?? null}
        onChange={(changes) => {
          setFilters((current) => ({ ...current, ...changes }));
          goToFirstPage();
        }}
        onClear={() => {
          setFilters({});
          goToFirstPage();
        }}
      />

      {sales.hasError || summary.hasError ? (
        <ListState
          icon={AlertCircle}
          title="No se pudieron cargar las ventas"
          action={{ label: "Reintentar", onClick: reload }}
        />
      ) : !sales.data || !summary.data ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <SectionTabs
          main={
            <>
              <SalesSummary summary={summary.data.data} />
              <DataTable
                columns={columns}
                data={sales.data.data}
                manualPagination
                manualFiltering
                pageCount={sales.data.meta.last_page}
                pagination={pagination}
                onPaginationChange={setPagination}
                globalFilter={search}
                onGlobalFilterChange={(value) => {
                  setSearch(value);
                  goToFirstPage();
                }}
              />
            </>
          }
          metrics={<TopServices summary={summary.data.data} />}
        />
      )}

      {panel?.type === "view" && (
        <SaleSheet
          workspaceUid={workspaceUid}
          sale={panel.sale}
          onClose={() => setPanel(null)}
          {...(canManage && {
            onEdit: () => setPanel({ ...panel, type: "edit" }),
            onDelete: () => setPanel({ ...panel, type: "delete" }),
          })}
        />
      )}
      {panel?.type === "edit" && (
        <EditSaleSheet
          workspaceUid={workspaceUid}
          sale={panel.sale}
          sellers={options.data?.data.sellers ?? []}
          onClose={() => setPanel(null)}
          onSaved={finish}
        />
      )}
      {panel?.type === "delete" && (
        <DeleteSaleDialog
          workspaceUid={workspaceUid}
          sale={panel.sale}
          onClose={() => setPanel(null)}
          onDeleted={finish}
        />
      )}
    </div>
  );
}
