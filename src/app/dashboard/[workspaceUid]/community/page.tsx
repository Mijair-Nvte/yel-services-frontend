"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CircleAlert, Plus, Users } from "lucide-react";
import { GroupCard } from "@/components/community/group-card";
import { GroupForm } from "@/components/community/group-form";
import { ListState } from "@/components/community/list-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useCommunityGroups } from "@/hooks/community/use-community-groups";
import { useWorkspaceStore } from "@/store/workspace.store";

export default function CommunityPage() {
  const router = useRouter();
  const { workspaceUid } = useParams<{ workspaceUid: string }>();
  const canManage = useWorkspaceStore((state) =>
    state.hasPermission("manage_community"),
  );
  const { groups, isLoading, hasError, reload } =
    useCommunityGroups(workspaceUid);
  const [isCreating, setIsCreating] = useState(false);

  const basePath = `/dashboard/${workspaceUid}/community`;

  return (
    <div className="space-y-6 p-1">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Comunidad</h1>
          <p className="mt-1 text-sm text-slate-500">
            Grupos de la app Créalo: publica, responde y decide quién participa.
          </p>
        </div>
        {canManage && (
          <Button onClick={() => setIsCreating(true)}>
            <Plus /> Nuevo grupo
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="bg-slate-200/70 h-72 rounded-xl" />
          ))}
        </div>
      ) : hasError ? (
        <ListState
          icon={CircleAlert}
          title="No pudimos cargar los grupos"
          action={{ label: "Reintentar", onClick: reload }}
        />
      ) : groups.length === 0 ? (
        <ListState
          icon={Users}
          title="Todavía no hay grupos"
          description="Crea el primero y aparecerá en la sección Comunidad de la app."
          action={
            canManage
              ? { label: "Crear grupo", onClick: () => setIsCreating(true) }
              : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => (
            <GroupCard
              key={group.uid}
              group={group}
              href={`${basePath}/${group.uid}`}
            />
          ))}
        </div>
      )}

      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Nuevo grupo</DialogTitle>
            <DialogDescription>
              Quedarás como administrador, así podrás publicar también desde la
              app.
            </DialogDescription>
          </DialogHeader>
          <GroupForm
            workspaceUid={workspaceUid}
            onSaved={(group) => router.push(`${basePath}/${group.uid}`)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
