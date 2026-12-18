"use client";

import { useState } from "react";
import { addDays, addYears } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiErrorMessage, MEMBER_ROLES } from "@/lib/community";
import {
  CommunityService,
  type CommunityMember,
  type CommunityMemberInput,
  type MemberRole,
} from "@/services/community/community.service";

type Permission = "group" | "yes" | "no";

const PERMISSIONS: Record<Permission, string> = {
  group: "Según la regla del grupo",
  yes: "Sí, siempre",
  no: "No",
};

const toPermission = (value: boolean | null): Permission =>
  value === null ? "group" : value ? "yes" : "no";

const fromPermission = (value: Permission) =>
  value === "group" ? null : value === "yes";

const MUTE_DAYS: Record<string, string> = {
  "1": "1 día",
  "7": "7 días",
  "30": "30 días",
  "3650": "Hasta que lo quites",
};

export function MemberPermissionsDialog({
  workspaceUid,
  groupUid,
  member,
  onSaved,
  onClose,
}: {
  workspaceUid: string;
  groupUid: string;
  member: CommunityMember;
  onSaved: (member: CommunityMember) => void;
  onClose: () => void;
}) {
  const isMuted =
    member.muted_until !== null && new Date(member.muted_until) > new Date();

  const [role, setRole] = useState<MemberRole>(member.role);
  const [canPost, setCanPost] = useState(toPermission(member.can_post));
  const [canComment, setCanComment] = useState(
    toPermission(member.can_comment),
  );
  // "keep" deja el silencio actual como está
  const [mute, setMute] = useState(isMuted ? "keep" : "none");
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    const input: CommunityMemberInput = {
      role,
      can_post: fromPermission(canPost),
      can_comment: fromPermission(canComment),
    };
    if (mute !== "keep") {
      input.muted_until =
        mute === "none"
          ? null
          : addDays(new Date(), Number(mute)).toISOString();
    }

    setIsSaving(true);
    try {
      onSaved(
        await CommunityService.updateMember(
          workspaceUid,
          groupUid,
          member.id,
          input,
        ),
      );
      toast.success("Permisos actualizados");
      onClose();
    } catch (error) {
      toast.error(
        apiErrorMessage(error, "No se pudieron guardar los permisos."),
      );
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{member.name}</DialogTitle>
          <DialogDescription>
            Estos cambios solo aplican en este grupo.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <OptionSelect
            id="member-role"
            label="Rol"
            hint="Los administradores y moderadores también pueden borrar publicaciones y comentarios desde la app."
            value={role}
            options={MEMBER_ROLES}
            onChange={(value) => setRole(value as MemberRole)}
          />
          <OptionSelect
            id="member-post"
            label="Puede publicar"
            value={canPost}
            options={PERMISSIONS}
            onChange={(value) => setCanPost(value as Permission)}
          />
          <OptionSelect
            id="member-comment"
            label="Puede comentar"
            value={canComment}
            options={PERMISSIONS}
            onChange={(value) => setCanComment(value as Permission)}
          />
          <OptionSelect
            id="member-mute"
            label="Silenciar"
            hint="Puede leer, pero no publicar ni comentar, aunque arriba diga que sí."
            value={mute}
            options={{
              ...(isMuted && {
                // "Hasta que lo quites" se guarda como una fecha muy lejana
                keep:
                  new Date(member.muted_until!) > addYears(new Date(), 1)
                    ? "Silenciado hasta que lo quites"
                    : `Silenciado hasta el ${new Date(member.muted_until!).toLocaleDateString("es-MX")}`,
              }),
              none: isMuted ? "Quitar silencio" : "No",
              ...MUTE_DAYS,
            }}
            order={["keep", "none", "1", "7", "30", "3650"]}
            onChange={setMute}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button onClick={save} disabled={isSaving}>
            {isSaving ? "Guardando…" : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OptionSelect({
  id,
  label,
  hint,
  value,
  options,
  order = Object.keys(options),
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  options: Record<string, string>;
  /** Necesario con claves numéricas, que JavaScript reordena. */
  order?: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {order
            .filter((key) => key in options)
            .map((key) => (
              <SelectItem key={key} value={key}>
                {options[key]}
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
