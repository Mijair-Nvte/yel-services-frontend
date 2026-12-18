"use client";

import { useCallback } from "react";
import { CircleAlert, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePaginatedList } from "@/hooks/community/use-paginated-list";
import {
  CommunityService,
  type CommunityPost,
} from "@/services/community/community.service";
import { ListState } from "./list-state";
import { PostCard } from "./post-card";
import { PostComposer } from "./post-composer";

const postKey = (post: CommunityPost) => post.uid;

export function PostsPanel({
  workspaceUid,
  groupUid,
  canManage,
  onChanged,
}: {
  workspaceUid: string;
  groupUid: string;
  canManage: boolean;
  onChanged: () => void;
}) {
  const fetchPage = useCallback(
    (page: number) => CommunityService.listPosts(workspaceUid, groupUid, page),
    [workspaceUid, groupUid],
  );
  const posts = usePaginatedList(fetchPage, postKey);

  return (
    <div className="max-w-2xl space-y-4">
      {canManage && (
        <PostComposer
          workspaceUid={workspaceUid}
          groupUid={groupUid}
          onCreated={(post) => {
            posts.prepend(post);
            onChanged();
          }}
        />
      )}

      {posts.items.map((post) => (
        <PostCard
          key={post.uid}
          workspaceUid={workspaceUid}
          post={post}
          canManage={canManage}
          onUpdated={(updated) => {
            posts.replace(updated);
            onChanged();
          }}
          onDeleted={() => {
            posts.remove(post);
            onChanged();
          }}
        />
      ))}

      {posts.isLoading ? (
        <Skeleton className="bg-slate-200/70 h-40 rounded-xl" />
      ) : posts.hasError ? (
        <ListState
          icon={CircleAlert}
          title="No pudimos cargar las publicaciones"
          action={{ label: "Reintentar", onClick: posts.retry }}
        />
      ) : posts.items.length === 0 ? (
        <ListState
          icon={MessageSquareText}
          title="Aún no hay publicaciones"
          description={
            canManage
              ? "Escribe la primera para dar la bienvenida al grupo."
              : undefined
          }
        />
      ) : (
        posts.hasMore && (
          <Button
            variant="outline"
            className="w-full"
            onClick={posts.loadMore}
          >
            Ver más publicaciones
          </Button>
        )
      )}
    </div>
  );
}
