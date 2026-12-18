import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CommunityGroup } from "@/services/community/community.service";

export function GroupCover({
  group,
  className,
}: {
  group: Pick<CommunityGroup, "cover_url">;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden bg-primary/5",
        className,
      )}
    >
      {group.cover_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- enlace temporal firmado
        <img src={group.cover_url} alt="" className="size-full object-cover" />
      ) : (
        <Users className="size-8 text-primary/40" aria-hidden />
      )}
    </div>
  );
}
