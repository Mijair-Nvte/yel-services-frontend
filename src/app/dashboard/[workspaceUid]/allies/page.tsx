"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { AlertCircle, Handshake, Inbox, Lock, Plus } from "lucide-react";
import { AlliesList } from "@/components/allies/allies-list";
import { AllyFormSheet } from "@/components/allies/ally-form-sheet";
import { RequestsPanel } from "@/components/allies/requests-panel";
import { ListState } from "@/components/community/list-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRemoteData } from "@/hooks/sales/use-remote-data";
import { AlliesService, type Ally } from "@/services/allies/allies.service";
import { useWorkspaceStore } from "@/store/workspace.store";

const triggerClass =
  "px-3 data-[state=active]:bg-white data-[state=active]:text-primary";

export default function AlliesPage() {
  const { workspaceUid } = useParams<{ workspaceUid: string }>();
  const { hasPermission, loadingPermissions } = useWorkspaceStore();

  if (loadingPermissions) return null;
  if (!hasPermission("view_allies")) {
    return (
      <div className="p-4 pt-6 md:p-8">
        <ListState
          icon={Lock}
          title="No tienes acceso a los aliados"
          description="Pide a un administrador el permiso para ver aliados."
        />
      </div>
    );
  }

  return (
    <AlliesPanel
      workspaceUid={workspaceUid}
      canManage={hasPermission("manage_allies")}
    />
  );
}

function AlliesPanel({
  workspaceUid,
  canManage,
}: {
  workspaceUid: string;
  canManage: boolean;
}) {
  const { data, hasError, reload } = useRemoteData(workspaceUid, () =>
    AlliesService.list(workspaceUid),
  );
  const [editing, setEditing] = useState<Ally | "new" | null>(null);

  return (
    <div className="flex flex-col gap-6 p-4 pt-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Aliados
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Empresas externas que ofrecen sus servicios en la tienda. El cliente
            envía su solicitud y el aliado lo contacta.
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setEditing("new")}>
            <Plus />
            Agregar aliado
          </Button>
        )}
      </div>

      {hasError ? (
        <ListState
          icon={AlertCircle}
          title="No se pudieron cargar los aliados"
          action={{ label: "Reintentar", onClick: reload }}
        />
      ) : !data ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <Tabs defaultValue="requests" className="gap-6">
          <TabsList>
            <TabsTrigger value="requests" className={triggerClass}>
              <Inbox />
              Solicitudes
            </TabsTrigger>
            <TabsTrigger value="allies" className={triggerClass}>
              <Handshake />
              Empresas
            </TabsTrigger>
          </TabsList>
          <TabsContent
            value="requests"
            className="flex min-w-0 flex-col gap-4"
          >
            <RequestsPanel
              workspaceUid={workspaceUid}
              allies={data.data}
              canManage={canManage}
            />
          </TabsContent>
          <TabsContent value="allies">
            <AlliesList
              allies={data.data}
              onEdit={canManage ? setEditing : undefined}
            />
          </TabsContent>
        </Tabs>
      )}

      {editing && (
        <AllyFormSheet
          workspaceUid={workspaceUid}
          ally={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            await reload();
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
