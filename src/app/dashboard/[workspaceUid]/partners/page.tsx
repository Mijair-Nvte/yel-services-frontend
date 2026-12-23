"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import type { PaginationState } from "@tanstack/react-table";
import { AlertCircle, Lock } from "lucide-react";
import { ListState } from "@/components/community/list-state";
import { AssignInternalPartnerModal } from "@/components/org_partners/assign-internal-partner-modal";
import { PartnerAdminTable } from "@/components/org_partners/partner-admin-table";
import { PartnerReviewSheet } from "@/components/org_partners/partner-review-sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOrgPartnersAdmin } from "@/hooks/org_partners/use-org-partners-admin";
import type {
  Seller,
  SellerCounts,
  SellerFilters,
} from "@/services/org_partners/org-partner-admin.service";
import { useWorkspaceStore } from "@/store/workspace.store";

type Tab = keyof SellerCounts;

const tabs: {
  value: Tab;
  label: string;
  filters: Pick<SellerFilters, "type" | "status">;
}[] = [
  { value: "all", label: "Todos", filters: {} },
  { value: "internal", label: "Internos", filters: { type: "internal" } },
  { value: "external", label: "Externos", filters: { type: "external" } },
  {
    value: "suspended",
    label: "Suspendidos",
    filters: { status: "suspended" },
  },
  { value: "pending", label: "Pendientes", filters: { status: "pending" } },
];

export default function PartnersAdminPage() {
  const { workspaceUid } = useParams<{ workspaceUid: string }>();
  const { hasPermission, loadingPermissions } = useWorkspaceStore();

  if (loadingPermissions) return null;
  if (!hasPermission("view_sales")) {
    return (
      <div className="p-4 pt-6 md:p-8">
        <ListState
          icon={Lock}
          title="No tienes acceso a los vendedores"
          description="Pide a un administrador el permiso para ver ventas."
        />
      </div>
    );
  }

  return (
    <SellersPanel
      workspaceUid={workspaceUid}
      canManage={hasPermission("manage_sales")}
    />
  );
}

function SellersPanel({
  workspaceUid,
  canManage,
}: {
  workspaceUid: string;
  canManage: boolean;
}) {
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 20,
  });
  const [selected, setSelected] = useState<Seller | null>(null);

  const { result, hasError, reload } = useOrgPartnersAdmin(workspaceUid, {
    ...tabs.find(({ value }) => value === tab)?.filters,
    search: search.trim(),
    page: pagination.pageIndex + 1,
    perPage: pagination.pageSize,
  });

  const goToFirstPage = () =>
    setPagination((current) => ({ ...current, pageIndex: 0 }));

  return (
    <div className="flex flex-col gap-6 p-4 pt-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Gestión de vendedores
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Los externos se unen solos desde la tienda. A los internos los
            asignas tú.
          </p>
        </div>
        {canManage && (
          <AssignInternalPartnerModal
            workspaceUid={workspaceUid}
            onAssigned={reload}
          />
        )}
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as Tab);
          goToFirstPage();
        }}
        className="max-w-full overflow-x-auto"
      >
        <TabsList>
          {tabs
            // Hoy nadie espera aprobación: la pestaña aparece solo si queda alguna solicitud.
            .filter(
              ({ value }) =>
                value !== "pending" ||
                tab === "pending" ||
                (result?.counts.pending ?? 0) > 0,
            )
            .map(({ value, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="px-3 data-[state=active]:bg-white data-[state=active]:text-primary"
              >
                {label}
                {result && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {result.counts[value]}
                  </span>
                )}
              </TabsTrigger>
            ))}
        </TabsList>
      </Tabs>

      {hasError ? (
        <ListState
          icon={AlertCircle}
          title="No se pudieron cargar los vendedores"
          action={{ label: "Reintentar", onClick: reload }}
        />
      ) : !result ? (
        <Skeleton className="h-80 w-full rounded-2xl" />
      ) : (
        <PartnerAdminTable
          sellers={result.data}
          pageCount={result.meta.last_page}
          pagination={pagination}
          onPaginationChange={setPagination}
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            goToFirstPage();
          }}
          onView={setSelected}
        />
      )}

      {selected && (
        <PartnerReviewSheet
          workspaceUid={workspaceUid}
          seller={selected}
          canManage={canManage}
          onClose={() => setSelected(null)}
          onChanged={async () => {
            await reload();
            setSelected(null);
          }}
        />
      )}
    </div>
  );
}
