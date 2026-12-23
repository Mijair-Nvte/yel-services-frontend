"use client";

import { useMemo, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import type { PaginationState } from "@tanstack/react-table";
import { AlertCircle } from "lucide-react";
import { BulkActions } from "@/components/commissions/bulk-actions";
import { commissionViews } from "@/components/commissions/commission-labels";
import { CommissionSheet } from "@/components/commissions/commission-sheet";
import {
  SelectionContext,
  type Selection,
} from "@/components/commissions/commission-selection";
import { getCommissionsColumns } from "@/components/commissions/commissions-columns";
import {
  CommissionsFilters,
  type CommissionFilterValues,
} from "@/components/commissions/commissions-filters";
import {
  CommissionsSummary,
  TopSellers,
} from "@/components/commissions/commissions-summary";
import { ListState } from "@/components/community/list-state";
import { ReportButtons } from "@/components/sales/report-buttons";
import { SalesAccess } from "@/components/sales/sales-access";
import { SectionTabs } from "@/components/sales/section-tabs";
import { DataTable } from "@/components/ui/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { searchDelay, useRemoteData } from "@/hooks/sales/use-remote-data";
import {
  CommissionsService,
  type Commission,
  type CommissionView,
} from "@/services/org_sales/commissions.service";
import { SalesService } from "@/services/org_sales/sales.service";

export default function CommissionsPage() {
  const { workspaceUid } = useParams<{ workspaceUid: string }>();

  return (
    <SalesAccess>
      {(canManage) => (
        <CommissionsPanel workspaceUid={workspaceUid} canManage={canManage} />
      )}
    </SalesAccess>
  );
}

const noSelection: Selection = new Map();

function CommissionsPanel({
  workspaceUid,
  canManage,
}: {
  workspaceUid: string;
  canManage: boolean;
}) {
  // Ventas enlaza aquí con ?seller= para ver las comisiones de una persona.
  const initialSeller = Number(useSearchParams().get("seller")) || undefined;
  const [view, setView] = useState<CommissionView>("pending");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<CommissionFilterValues>({
    seller_id: initialSeller,
  });
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [selection, setSelection] = useState<Selection>(noSelection);
  const [opened, setOpened] = useState<Commission | null>(null);

  const isPending = view === "pending";
  const { seller_id, seller_type, from, to } = filters;
  const people = { search: search.trim(), seller_id, seller_type };
  const query = {
    ...people,
    view,
    from,
    to,
    schedule: isPending ? filters.schedule : undefined,
  };
  const delay = searchDelay(people.search);

  const commissions = useRemoteData(
    JSON.stringify([workspaceUid, query, pagination]),
    () =>
      CommissionsService.list(
        workspaceUid,
        query,
        pagination.pageIndex + 1,
        pagination.pageSize,
      ),
    delay,
  );
  const summary = useRemoteData(
    JSON.stringify([workspaceUid, people]),
    () => CommissionsService.summary(workspaceUid, people),
    delay,
  );
  const options = useRemoteData(workspaceUid, () =>
    SalesService.options(workspaceUid),
  );

  /** Al cambiar lo que se ve, la selección deja de tener sentido. */
  const startOver = () => {
    setPagination((current) => ({ ...current, pageIndex: 0 }));
    setSelection(noSelection);
  };
  const reload = async () => {
    await Promise.all([commissions.reload(), summary.reload()]);
  };

  const handleSelect = (changed: Commission[], checked: boolean) =>
    setSelection((current) => {
      const next = new Map(current);
      for (const row of changed) {
        if (checked) next.set(row.id, row);
        else next.delete(row.id);
      }
      return next;
    });

  const columns = useMemo(
    () =>
      getCommissionsColumns({
        canSelect: canManage && isPending,
        onView: setOpened,
      }),
    [canManage, isPending],
  );
  const views = summary.data?.data.views;

  return (
    <div className="flex flex-col gap-6 p-4 pt-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Comisiones
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Cuánto se debe a cada vendedor y cuándo se paga. Se programan para
            el día 15 del mes siguiente a la venta.
          </p>
        </div>
        {canManage && (
          <ReportButtons
            disabled={!commissions.data?.meta.total}
            onExport={(format) =>
              CommissionsService.export(workspaceUid, query, format)
            }
          />
        )}
      </div>

      {commissions.hasError || summary.hasError ? (
        <ListState
          icon={AlertCircle}
          title="No se pudieron cargar las comisiones"
          action={{ label: "Reintentar", onClick: reload }}
        />
      ) : !commissions.data || !summary.data || !views ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <SectionTabs
          main={
            <>
              <CommissionsSummary summary={summary.data.data} />

              <div className="flex flex-col gap-3">
                <Tabs
                  value={view}
                  onValueChange={(value) => {
                    setView(value as CommissionView);
                    startOver();
                  }}
                  className="max-w-full overflow-x-auto"
                >
                  <TabsList>
                    {commissionViews
                      .filter(
                        ({ value, rare }) =>
                          !rare || value === view || views[value].count > 0,
                      )
                      .map(({ value, label }) => (
                        <TabsTrigger
                          key={value}
                          value={value}
                          className="px-3 data-[state=active]:bg-white data-[state=active]:text-primary"
                        >
                          {label}
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {views[value].count}
                          </span>
                        </TabsTrigger>
                      ))}
                  </TabsList>
                </Tabs>
                <p className="text-sm text-muted-foreground">
                  {commissionViews.find(({ value }) => value === view)?.help}
                </p>
              </div>

              <CommissionsFilters
                filters={filters}
                sellers={options.data?.data.sellers ?? []}
                showSchedule={isPending}
                onChange={(changes) => {
                  setFilters((current) => ({ ...current, ...changes }));
                  startOver();
                }}
                onClear={() => {
                  setFilters({});
                  startOver();
                }}
              />

              {selection.size > 0 && (
                <BulkActions
                  workspaceUid={workspaceUid}
                  selected={[...selection.values()]}
                  onClear={() => setSelection(noSelection)}
                  onDone={async () => {
                    await reload();
                    startOver();
                  }}
                />
              )}

              <SelectionContext.Provider
                value={{
                  rows: commissions.data.data,
                  selection,
                  onSelect: handleSelect,
                }}
              >
                <DataTable
                  columns={columns}
                  data={commissions.data.data}
                  manualPagination
                  manualFiltering
                  pageCount={commissions.data.meta.last_page}
                  pagination={pagination}
                  onPaginationChange={setPagination}
                  globalFilter={search}
                  onGlobalFilterChange={(value) => {
                    setSearch(value);
                    startOver();
                  }}
                />
              </SelectionContext.Provider>
            </>
          }
          metrics={<TopSellers workspaceUid={workspaceUid} />}
        />
      )}

      {opened && (
        <CommissionSheet
          workspaceUid={workspaceUid}
          sale={opened}
          canManage={canManage}
          onClose={() => setOpened(null)}
          onSaved={async () => {
            await reload();
            setSelection(noSelection);
            setOpened(null);
          }}
        />
      )}
    </div>
  );
}
