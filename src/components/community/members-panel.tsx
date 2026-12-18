"use client";

import { useCallback, useEffect, useState } from "react";
import { CircleAlert, Search, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { usePaginatedList } from "@/hooks/community/use-paginated-list";
import {
  CommunityService,
  type CommunityMember,
} from "@/services/community/community.service";
import { AddMemberDialog } from "./add-member-dialog";
import { ListState } from "./list-state";
import { MemberRow } from "./member-row";

const memberKey = (member: CommunityMember) => member.id;

const EMPTY_TEXT = {
  active: "Todavía no hay miembros",
  pending: "No hay solicitudes por revisar",
  banned: "No hay personas bloqueadas",
};

/** Lista de personas del grupo: solicitudes (view="requests") o miembros y bloqueados. */
export function MembersPanel({
  workspaceUid,
  groupUid,
  view,
  canManage,
  onChanged,
}: {
  workspaceUid: string;
  groupUid: string;
  view: "members" | "requests";
  canManage: boolean;
  onChanged: () => void;
}) {
  const [filter, setFilter] = useState<"active" | "banned">("active");
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const status = view === "requests" ? "pending" : filter;

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchText]);

  const fetchPage = useCallback(
    (page: number) =>
      CommunityService.listMembers(workspaceUid, groupUid, {
        status,
        search,
        page,
      }),
    [workspaceUid, groupUid, status, search],
  );
  const members = usePaginatedList(fetchPage, memberKey);

  // Al cambiar de estado la persona sale de esta lista; si no, solo se actualiza
  const handleUpdated = (member: CommunityMember) => {
    if (member.status === status) {
      members.replace(member);
    } else {
      members.remove(member);
      onChanged();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <Input
            type="search"
            aria-label="Buscar por nombre o correo"
            placeholder="Buscar por nombre o correo"
            className="bg-white pl-9"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            maxLength={100}
          />
        </div>

        {view === "members" && (
          <ToggleGroup
            type="single"
            variant="outline"
            value={filter}
            onValueChange={(value) =>
              value && setFilter(value as "active" | "banned")
            }
            className="bg-white"
          >
            <ToggleGroupItem value="active" className="px-4">
              Activos
            </ToggleGroupItem>
            <ToggleGroupItem value="banned" className="px-4">
              Bloqueados
            </ToggleGroupItem>
          </ToggleGroup>
        )}

        {view === "members" && canManage && (
          <Button
            variant="outline"
            className="sm:ml-auto"
            onClick={() => setIsAdding(true)}
          >
            <UserPlus /> Agregar persona
          </Button>
        )}
      </div>

      {members.items.length > 0 && (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {members.items.map((member) => (
            <MemberRow
              key={member.id}
              workspaceUid={workspaceUid}
              groupUid={groupUid}
              member={member}
              canManage={canManage}
              onUpdated={handleUpdated}
              onStale={() => {
                members.reload();
                onChanged();
              }}
            />
          ))}
        </ul>
      )}

      {members.isLoading ? (
        <Skeleton className="bg-slate-200/70 h-16 rounded-xl" />
      ) : members.hasError ? (
        <ListState
          icon={CircleAlert}
          title="No pudimos cargar la lista"
          action={{ label: "Reintentar", onClick: members.retry }}
        />
      ) : members.items.length === 0 ? (
        <ListState
          icon={Users}
          title={search ? `Sin resultados para "${search}"` : EMPTY_TEXT[status]}
        />
      ) : (
        members.hasMore && (
          <Button
            variant="outline"
            className="w-full"
            onClick={members.loadMore}
          >
            Ver más ({members.items.length} de {members.total})
          </Button>
        )
      )}

      {isAdding && (
        <AddMemberDialog
          workspaceUid={workspaceUid}
          groupUid={groupUid}
          onAdded={() => {
            members.reload();
            onChanged();
          }}
          onClose={() => setIsAdding(false)}
        />
      )}
    </div>
  );
}
