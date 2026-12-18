"use client";

import { useState } from "react";
import { Ban, Check, MoreHorizontal, SlidersHorizontal, UserMinus, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiErrorMessage, MEMBER_ROLES, timeAgo } from "@/lib/community";
import {
  CommunityService,
  type CommunityMember,
  type MemberAction,
} from "@/services/community/community.service";
import { ConfirmDialog } from "./confirm-dialog";
import { MemberAvatar } from "./member-avatar";
import { MemberPermissionsDialog } from "./member-permissions-dialog";

const SUCCESS: Record<MemberAction, string> = {
  approve: "Solicitud aceptada",
  reject: "Solicitud rechazada",
  remove: "Ya no está en el grupo",
  ban: "Persona bloqueada",
  unban: "Ya puede volver a unirse",
};

export function MemberRow({
  workspaceUid,
  groupUid,
  member,
  canManage,
  onUpdated,
  onStale,
}: {
  workspaceUid: string;
  groupUid: string;
  member: CommunityMember;
  canManage: boolean;
  onUpdated: (member: CommunityMember) => void;
  /** La acción falló; puede que otra persona del equipo ya la atendiera. */
  onStale: () => void;
}) {
  const [isWorking, setIsWorking] = useState(false);
  const [dialog, setDialog] = useState<"permissions" | "remove" | "ban" | null>(
    null,
  );

  const run = async (action: MemberAction) => {
    setIsWorking(true);
    try {
      const updated = await CommunityService.memberAction(
        workspaceUid,
        groupUid,
        member.id,
        action,
      );
      toast.success(SUCCESS[action]);
      onUpdated(updated);
    } catch (error) {
      toast.error(apiErrorMessage(error, "No se pudo completar la acción."));
      onStale();
    } finally {
      setIsWorking(false);
    }
  };

  const isMuted =
    member.muted_until !== null && new Date(member.muted_until) > new Date();

  return (
    <li className="flex flex-wrap items-center gap-3 p-3">
      <MemberAvatar name={member.name} url={member.avatar_url} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-medium text-slate-900">{member.name}</p>
          {member.status === "active" && (
            <>
              {member.role !== "member" && (
                <Badge variant="secondary">{MEMBER_ROLES[member.role]}</Badge>
              )}
              {isMuted && <Badge variant="outline">Silenciado</Badge>}
              {member.can_post !== null && (
                <Badge variant="outline">
                  {member.can_post ? "Puede publicar" : "No publica"}
                </Badge>
              )}
              {member.can_comment !== null && (
                <Badge variant="outline">
                  {member.can_comment ? "Puede comentar" : "No comenta"}
                </Badge>
              )}
            </>
          )}
        </div>
        <p className="truncate text-sm text-slate-500">
          {member.email}
          {member.status === "pending" &&
            ` · solicitó ${timeAgo(member.requested_at)}`}
          {member.status === "active" &&
            member.joined_at &&
            ` · se unió ${timeAgo(member.joined_at)}`}
        </p>
      </div>

      {canManage && member.status === "pending" && (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => run("reject")}
            disabled={isWorking}
          >
            <X /> Rechazar
          </Button>
          <Button size="sm" onClick={() => run("approve")} disabled={isWorking}>
            <Check /> Aceptar
          </Button>
        </div>
      )}

      {canManage && member.status === "banned" && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => run("unban")}
          disabled={isWorking}
        >
          Desbloquear
        </Button>
      )}

      {canManage && member.status === "active" && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={isWorking}
              aria-label={`Opciones de ${member.name}`}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setDialog("permissions")}>
              <SlidersHorizontal /> Rol y permisos
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setDialog("remove")}>
              <UserMinus /> Sacar del grupo
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setDialog("ban")}
            >
              <Ban /> Bloquear
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {dialog === "permissions" && (
        <MemberPermissionsDialog
          workspaceUid={workspaceUid}
          groupUid={groupUid}
          member={member}
          onSaved={onUpdated}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "remove" && (
        <ConfirmDialog
          title={`¿Sacar a ${member.name}?`}
          description="Deja de ver el grupo, pero puede volver a unirse. Sus comentarios se quedan."
          confirmLabel="Sacar"
          onConfirm={() => run("remove")}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "ban" && (
        <ConfirmDialog
          title={`¿Bloquear a ${member.name}?`}
          description="Sale del grupo y no puede volver a unirse hasta que lo desbloquees. Sus comentarios se quedan."
          confirmLabel="Bloquear"
          onConfirm={() => run("ban")}
          onClose={() => setDialog(null)}
        />
      )}
    </li>
  );
}
