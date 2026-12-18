"use client";

import { useEffect, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiErrorMessage, MEMBER_ROLES } from "@/lib/community";
import { cn } from "@/lib/utils";
import {
  CommunityService,
  type MemberRole,
} from "@/services/community/community.service";
import { OrgUserService } from "@/services/org_settings/users/org-user.service";
import { MemberAvatar } from "./member-avatar";

type Person = {
  id: number;
  name: string;
  email: string;
  avatar_url: string | null;
};

const MAX_RESULTS = 20;

/** Agrega a alguien de la empresa con un rol. Los usuarios de la app se unen por su cuenta. */
export function AddMemberDialog({
  workspaceUid,
  groupUid,
  onAdded,
  onClose,
}: {
  workspaceUid: string;
  groupUid: string;
  onAdded: () => void;
  onClose: () => void;
}) {
  const [people, setPeople] = useState<Person[] | null>(null);
  const [hasError, setHasError] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Person | null>(null);
  const [role, setRole] = useState<MemberRole>("admin");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    OrgUserService.getDirectory(workspaceUid)
      .then(setPeople)
      .catch(() => setHasError(true));
  }, [workspaceUid]);

  const term = search.trim().toLowerCase();
  const matches = (people ?? []).filter((person) =>
    `${person.name} ${person.email}`.toLowerCase().includes(term),
  );

  const add = async () => {
    if (!selected) return;
    setIsSaving(true);
    try {
      await CommunityService.addMember(
        workspaceUid,
        groupUid,
        selected.id,
        role,
      );
      toast.success(`${selected.name} ya está en el grupo`);
      onAdded();
      onClose();
    } catch (error) {
      toast.error(apiErrorMessage(error, "No se pudo agregar a la persona."));
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Agregar persona</DialogTitle>
          <DialogDescription>
            Para dar de alta a quien administrará el grupo. Los usuarios de la
            app se unen por su cuenta.
          </DialogDescription>
        </DialogHeader>

        <div className="min-w-0 space-y-4">
          <Input
            type="search"
            aria-label="Buscar persona"
            placeholder="Buscar por nombre o correo"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="h-56 overflow-y-auto rounded-lg border border-slate-200 p-1">
            {people === null || matches.length === 0 ? (
              <p className="p-3 text-sm text-slate-500">
                {hasError
                  ? "No pudimos cargar la lista de personas."
                  : people === null
                    ? "Cargando…"
                    : "Sin resultados"}
              </p>
            ) : (
              <>
                {matches.slice(0, MAX_RESULTS).map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setSelected(person)}
                    aria-pressed={selected?.id === person.id}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-slate-50",
                      selected?.id === person.id &&
                        "bg-primary/5 hover:bg-primary/5",
                    )}
                  >
                    <MemberAvatar
                      name={person.name}
                      url={person.avatar_url}
                      className="size-8"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-900">
                        {person.name}
                      </span>
                      <span className="block truncate text-xs text-slate-500">
                        {person.email}
                      </span>
                    </span>
                  </button>
                ))}
                {matches.length > MAX_RESULTS && (
                  <p className="p-2 text-xs text-slate-500">
                    Hay {matches.length - MAX_RESULTS} más. Escribe para
                    encontrarlos.
                  </p>
                )}
              </>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-member-role">Rol</Label>
            <Select
              value={role}
              onValueChange={(value) => setRole(value as MemberRole)}
            >
              <SelectTrigger id="new-member-role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(MEMBER_ROLES).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
          <Button onClick={add} disabled={isSaving || !selected}>
            {isSaving ? "Agregando…" : "Agregar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
