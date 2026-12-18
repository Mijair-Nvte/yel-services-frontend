"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { ArrowLeft, CircleAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/community/confirm-dialog";
import { GroupCover } from "@/components/community/group-cover";
import { GroupForm } from "@/components/community/group-form";
import { ListState } from "@/components/community/list-state";
import { MembersPanel } from "@/components/community/members-panel";
import { PostsPanel } from "@/components/community/posts-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCommunityGroup } from "@/hooks/community/use-community-group";
import { apiErrorMessage, joinPolicyLabel } from "@/lib/community";
import { CommunityService } from "@/services/community/community.service";
import { useWorkspaceStore } from "@/store/workspace.store";

const TAB_CLASS =
  "px-4 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none";

export default function CommunityGroupPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { workspaceUid, groupUid } = useParams<{
    workspaceUid: string;
    groupUid: string;
  }>();
  const canManage = useWorkspaceStore((state) =>
    state.hasPermission("manage_community"),
  );
  const { group, setGroup, hasError, refresh } = useCommunityGroup(
    workspaceUid,
    groupUid,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const listPath = `/dashboard/${workspaceUid}/community`;

  if (!group) {
    return hasError ? (
      <ListState
        icon={CircleAlert}
        title="No pudimos abrir este grupo"
        description="Puede que ya no exista o que no tengas acceso."
        action={{
          label: "Volver a Comunidad",
          onClick: () => router.push(listPath),
        }}
      />
    ) : (
      <div className="space-y-6 p-1">
        <Skeleton className="bg-slate-200/70 h-16 w-80 rounded-xl" />
        <Skeleton className="bg-slate-200/70 h-64 max-w-2xl rounded-xl" />
      </div>
    );
  }

  // La pestaña vive en la URL: los avisos enlazan directo a las solicitudes
  const tabs = canManage
    ? ["posts", "members", "requests", "settings"]
    : ["posts", "members", "requests"];
  const requested = searchParams.get("tab") ?? "";
  const tab = tabs.includes(requested) ? requested : "posts";

  const remove = async () => {
    try {
      await CommunityService.deleteGroup(workspaceUid, groupUid);
      toast.success("Grupo eliminado");
      router.push(listPath);
    } catch (error) {
      toast.error(apiErrorMessage(error, "No se pudo eliminar el grupo."));
    }
  };

  return (
    <div className="space-y-6 p-1">
      <header className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href={listPath} aria-label="Volver a Comunidad">
            <ArrowLeft />
          </Link>
        </Button>
        <GroupCover group={group} className="size-14 rounded-xl" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{group.name}</h1>
            {!group.is_active && <Badge variant="secondary">Oculto</Badge>}
          </div>
          <p className="text-sm text-slate-500">
            {joinPolicyLabel(group.join_policy)} · {group.members_count}{" "}
            {group.members_count === 1 ? "miembro" : "miembros"} ·{" "}
            {group.posts_count}{" "}
            {group.posts_count === 1 ? "publicación" : "publicaciones"}
          </p>
        </div>
      </header>

      <Tabs
        value={tab}
        onValueChange={(value) =>
          router.replace(`${pathname}?tab=${value}`, { scroll: false })
        }
        className="gap-6"
      >
        <div className="overflow-x-auto">
          <TabsList className="h-11 border border-slate-200 bg-white p-1">
            <TabsTrigger value="posts" className={TAB_CLASS}>
              Publicaciones
            </TabsTrigger>
            <TabsTrigger value="members" className={TAB_CLASS}>
              Miembros
            </TabsTrigger>
            <TabsTrigger value="requests" className={TAB_CLASS}>
              Solicitudes
              {group.pending_count > 0 && (
                <Badge className="bg-amber-500">{group.pending_count}</Badge>
              )}
            </TabsTrigger>
            {canManage && (
              <TabsTrigger value="settings" className={TAB_CLASS}>
                Configuración
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <TabsContent value="posts">
          <PostsPanel
            workspaceUid={workspaceUid}
            groupUid={groupUid}
            canManage={canManage}
            onChanged={refresh}
          />
        </TabsContent>

        {(["members", "requests"] as const).map((view) => (
          <TabsContent key={view} value={view}>
            <MembersPanel
              workspaceUid={workspaceUid}
              groupUid={groupUid}
              view={view}
              canManage={canManage}
              onChanged={refresh}
            />
          </TabsContent>
        ))}

        {canManage && (
          <TabsContent value="settings" className="max-w-2xl space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <GroupForm
                workspaceUid={workspaceUid}
                group={group}
                onSaved={setGroup}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rose-200 bg-white p-6">
              <div>
                <h2 className="font-medium text-slate-900">Eliminar grupo</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Desaparece para todos con sus publicaciones. Si es algo
                  temporal, mejor quítalo de la app con “Visible en la app”.
                </p>
              </div>
              <Button
                variant="outline"
                className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                onClick={() => setIsDeleting(true)}
              >
                <Trash2 /> Eliminar
              </Button>
            </div>
          </TabsContent>
        )}
      </Tabs>

      {isDeleting && (
        <ConfirmDialog
          title={`¿Eliminar "${group.name}"?`}
          description={`Sus ${group.members_count} miembros dejarán de ver el grupo y todo su contenido. No se puede deshacer desde el dashboard.`}
          confirmLabel="Eliminar grupo"
          onConfirm={remove}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </div>
  );
}
