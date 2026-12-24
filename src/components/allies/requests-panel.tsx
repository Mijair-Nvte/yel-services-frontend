"use client";

import { useMemo, useState } from "react";
import type { PaginationState } from "@tanstack/react-table";
import { AlertCircle } from "lucide-react";
import { ListState } from "@/components/community/list-state";
import { FilterSelect } from "@/components/sales/filter-select";
import { DataTable } from "@/components/ui/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { searchDelay, useRemoteData } from "@/hooks/sales/use-remote-data";
import {
  AlliesService,
  type Ally,
  type AllyRequest,
  type AllyRequestStatus,
} from "@/services/allies/allies.service";
import { requestStatuses, statusOrder } from "./ally-labels";
import { RequestSheet } from "./request-sheet";
import { getRequestsColumns } from "./requests-columns";

export function RequestsPanel({
  workspaceUid,
  allies,
  canManage,
}: {
  workspaceUid: string;
  allies: Ally[];
  canManage: boolean;
}) {
  const [status, setStatus] = useState<AllyRequestStatus>();
  const [ally, setAlly] = useState<string>();
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [opened, setOpened] = useState<AllyRequest | null>(null);
  const columns = useMemo(() => getRequestsColumns(setOpened), []);

  const filters = { status, ally, search: search.trim() };
  const { data, hasError, reload } = useRemoteData(
    JSON.stringify([workspaceUid, filters, pagination]),
    () =>
      AlliesService.requests(
        workspaceUid,
        filters,
        pagination.pageIndex + 1,
        pagination.pageSize,
      ),
    searchDelay(filters.search),
  );

  const goToFirstPage = () =>
    setPagination((current) => ({ ...current, pageIndex: 0 }));

  if (hasError) {
    return (
      <ListState
        icon={AlertCircle}
        title="No se pudieron cargar las solicitudes"
        action={{ label: "Reintentar", onClick: reload }}
      />
    );
  }
  if (!data) return <Skeleton className="h-80 w-full rounded-2xl" />;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <FilterSelect
          label="Seguimiento"
          all={`Todas (${data.counts.all})`}
          value={status}
          options={statusOrder.map((value) => ({
            value,
            label: `${requestStatuses[value].plural} (${data.counts[value]})`,
          }))}
          onChange={(value) => {
            setStatus(value);
            goToFirstPage();
          }}
        />
        {allies.length > 1 && (
          <FilterSelect
            label="Aliado"
            all="Todos los aliados"
            value={ally}
            options={allies.map(({ uid, name }) => ({
              value: uid,
              label: name,
            }))}
            onChange={(value) => {
              setAlly(value);
              goToFirstPage();
            }}
          />
        )}
      </div>

      <DataTable
        columns={columns}
        data={data.data}
        manualPagination
        manualFiltering
        pageCount={data.meta.last_page}
        pagination={pagination}
        onPaginationChange={setPagination}
        globalFilter={search}
        onGlobalFilterChange={(value) => {
          setSearch(value);
          goToFirstPage();
        }}
      />

      {opened && (
        <RequestSheet
          workspaceUid={workspaceUid}
          request={opened}
          canManage={canManage}
          onClose={() => setOpened(null)}
          onSaved={async () => {
            await reload();
            setOpened(null);
          }}
        />
      )}
    </>
  );
}
