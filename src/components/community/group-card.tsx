import Link from "next/link";
import { FileText, Globe, Lock, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { CommunityGroup } from "@/services/community/community.service";
import { joinPolicyLabel, timeAgo } from "@/lib/community";
import { GroupCover } from "./group-cover";

export function GroupCard({
  group,
  href,
}: {
  group: CommunityGroup;
  href: string;
}) {
  const PolicyIcon = group.join_policy === "open" ? Globe : Lock;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <GroupCover group={group} className="h-32 w-full" />

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-semibold text-slate-900 group-hover:text-primary">
              {group.name}
            </h2>
            {!group.is_active && <Badge variant="secondary">Oculto</Badge>}
          </div>
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">
            {group.description || "Sin descripción"}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <PolicyIcon className="size-3.5" aria-hidden />
            {joinPolicyLabel(group.join_policy)}
          </span>
          <span className="flex items-center gap-1">
            <Users className="size-3.5" aria-hidden />
            {group.members_count}{" "}
            {group.members_count === 1 ? "miembro" : "miembros"}
          </span>
          <span className="flex items-center gap-1">
            <FileText className="size-3.5" aria-hidden />
            {group.posts_count}{" "}
            {group.posts_count === 1 ? "publicación" : "publicaciones"}
          </span>
        </div>

        {group.pending_count > 0 ? (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
            {group.pending_count === 1
              ? "1 solicitud por revisar"
              : `${group.pending_count} solicitudes por revisar`}
          </p>
        ) : (
          group.last_post_at && (
            <p className="text-xs text-slate-400">
              Última publicación {timeAgo(group.last_post_at)}
            </p>
          )
        )}
      </div>
    </Link>
  );
}
