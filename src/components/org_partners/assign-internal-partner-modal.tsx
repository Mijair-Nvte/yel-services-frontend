"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  OrgPartnerAdminService,
  type SellerCandidate,
} from "@/services/org_partners/org-partner-admin.service";
import { SellerActionDialog } from "./seller-action-dialog";

/** Por qué no se puede elegir a alguien. null si está disponible. */
function unavailable({ seller }: SellerCandidate) {
  if (seller?.status === "suspended" || seller?.status === "rejected")
    return "Suspendido";
  if (seller?.type === "internal" && seller.status === "approved")
    return "Ya es interno";
  return null;
}

export function AssignInternalPartnerModal({
  workspaceUid,
  onAssigned,
}: {
  workspaceUid: string;
  onAssigned: () => Promise<void>;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [candidates, setCandidates] = useState<SellerCandidate[] | null>(null);
  const [hasError, setHasError] = useState(false);
  const [selected, setSelected] = useState<SellerCandidate | null>(null);

  const handleOpen = async () => {
    setIsOpen(true);
    setCandidates(null);
    setHasError(false);
    try {
      setCandidates((await OrgPartnerAdminService.candidates(workspaceUid)).data);
    } catch {
      setHasError(true);
    }
  };

  return (
    <>
      <Button onClick={handleOpen}>
        <UserPlus className="size-4" />
        Agregar vendedor interno
      </Button>

      <CommandDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Agregar vendedor interno"
        description="Elige a un usuario de la empresa"
      >
        <CommandInput placeholder="Buscar por nombre o correo" />
        <CommandList>
          <CommandEmpty className="px-6 py-8 text-center text-sm text-muted-foreground">
            {hasError
              ? "No se pudieron cargar los usuarios. Cierra esta ventana y vuelve a intentarlo."
              : candidates === null
                ? "Cargando usuarios…"
                : "No aparece en la empresa. Invítalo desde Configuración. Si ya vende como externo, ábrelo en la lista de vendedores y pásalo a interno."}
          </CommandEmpty>
          {candidates && (
            <CommandGroup heading="Usuarios de la empresa">
              {candidates.map((candidate) => {
                const { user, seller } = candidate;
                const reason = unavailable(candidate);
                return (
                  <CommandItem
                    key={user.id}
                    value={`${user.name} ${user.email}`}
                    disabled={reason !== null}
                    onSelect={() => {
                      setIsOpen(false);
                      setSelected(candidate);
                    }}
                    className="flex cursor-pointer items-center justify-between gap-4 py-3"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-slate-900">
                        {user.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {reason ??
                        (seller?.type === "external" ? "Externo" : null)}
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>

      {selected && (
        <SellerActionDialog
          action={selected.seller ? "make_internal" : "assign_internal"}
          name={selected.user.name}
          run={() =>
            OrgPartnerAdminService.assignInternal(
              workspaceUid,
              selected.user.id,
            )
          }
          onDone={async () => {
            await onAssigned();
            setSelected(null);
          }}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
