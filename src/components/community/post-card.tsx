"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Pin,
  PinOff,
  Trash2,
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, MEMBER_ROLES, timeAgo } from "@/lib/community";
import { cn } from "@/lib/utils";
import {
  CommunityService,
  type CommunityPost,
} from "@/services/community/community.service";
import { ConfirmDialog } from "./confirm-dialog";
import { MemberAvatar } from "./member-avatar";
import { PostComments } from "./post-comments";

export function PostCard({
  workspaceUid,
  post,
  canManage,
  onUpdated,
  onDeleted,
}: {
  workspaceUid: string;
  post: CommunityPost;
  canManage: boolean;
  onUpdated: (post: CommunityPost) => void;
  onDeleted: () => void;
}) {
  const [showComments, setShowComments] = useState(false);
  const [draft, setDraft] = useState<string | null>(null); // null = no se está editando
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isHidden = post.status === "hidden";
  const photos = post.media.filter((media) => media.kind === "image");
  const audio = post.media.find((media) => media.kind === "audio");

  const update = async (
    input: Parameters<typeof CommunityService.updatePost>[2],
    success: string,
  ) => {
    setIsSaving(true);
    try {
      onUpdated(
        await CommunityService.updatePost(workspaceUid, post.uid, input),
      );
      toast.success(success);
      setDraft(null);
    } catch (error) {
      toast.error(
        apiErrorMessage(error, "No se pudo actualizar la publicación."),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async () => {
    try {
      await CommunityService.deletePost(workspaceUid, post.uid);
      toast.success("Publicación eliminada");
      onDeleted();
    } catch (error) {
      toast.error(
        apiErrorMessage(error, "No se pudo eliminar la publicación."),
      );
    }
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className={cn("space-y-3 p-4", isHidden && "opacity-60")}>
        <header className="flex items-start gap-3">
          <MemberAvatar name={post.author.name} url={post.author.avatar_url} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-slate-900">
              {post.author.name}
            </p>
            <p className="text-xs text-slate-500">
              {post.author.role !== "member" &&
                `${MEMBER_ROLES[post.author.role]} · `}
              {timeAgo(post.published_at)}
              {post.edited_at && " · editada"}
            </p>
            {(post.is_pinned || isHidden) && (
              <div className="mt-1.5 flex gap-1.5">
                {post.is_pinned && (
                  <Badge variant="secondary">
                    <Pin aria-hidden /> Fijada
                  </Badge>
                )}
                {isHidden && (
                  <Badge variant="outline">
                    <EyeOff aria-hidden /> Oculta
                  </Badge>
                )}
              </div>
            )}
          </div>

          {canManage && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={isSaving}
                  aria-label="Opciones de la publicación"
                >
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setDraft(post.body ?? "")}>
                  <Pencil /> Editar texto
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    update(
                      { is_pinned: !post.is_pinned },
                      post.is_pinned ? "Ya no está fijada" : "Fijada arriba",
                    )
                  }
                >
                  {post.is_pinned ? <PinOff /> : <Pin />}
                  {post.is_pinned ? "Quitar de fijadas" : "Fijar arriba"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    update(
                      { status: isHidden ? "published" : "hidden" },
                      isHidden
                        ? "Visible de nuevo en la app"
                        : "Oculta en la app",
                    )
                  }
                >
                  {isHidden ? <Eye /> : <EyeOff />}
                  {isHidden ? "Mostrar en la app" : "Ocultar en la app"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setIsDeleting(true)}
                >
                  <Trash2 /> Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </header>

        {draft !== null ? (
          <div className="space-y-2">
            <Textarea
              aria-label="Texto de la publicación"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={5000}
              rows={4}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDraft(null)}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button
                size="sm"
                disabled={
                  isSaving || (!draft.trim() && post.media.length === 0)
                }
                onClick={() =>
                  update(
                    { body: draft.trim() || null },
                    "Publicación actualizada",
                  )
                }
              >
                {isSaving ? "Guardando…" : "Guardar"}
              </Button>
            </div>
          </div>
        ) : (
          post.body && (
            <p className="text-sm leading-relaxed break-words whitespace-pre-wrap text-slate-800">
              {post.body}
            </p>
          )
        )}

        {audio && (
          <audio
            controls
            preload="metadata"
            src={audio.url}
            aria-label="Audio de la publicación"
            className="w-full"
          />
        )}

        {photos.length > 0 && (
          <div
            className={cn(
              "grid gap-2",
              photos.length > 1 && "grid-cols-2",
            )}
          >
            {photos.map((media) => (
              <a
                key={media.uid}
                href={media.url}
                target="_blank"
                rel="noreferrer"
                aria-label="Abrir foto"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- enlace temporal firmado */}
                <img
                  src={media.url}
                  alt=""
                  loading="lazy"
                  className={cn(
                    "w-full rounded-lg bg-slate-100 object-cover",
                    photos.length > 1 ? "aspect-square" : "max-h-96",
                  )}
                />
              </a>
            ))}
          </div>
        )}
      </div>

      <footer className="flex items-center gap-4 border-t border-slate-100 px-4 py-2 text-sm text-slate-500">
        <span className="flex items-center gap-1.5">
          <Heart className="size-4" aria-hidden />
          {post.likes_count}
          <span className="sr-only">me gusta</span>
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowComments(!showComments)}
          aria-expanded={showComments}
        >
          <MessageCircle aria-hidden />
          {post.comments_count === 0
            ? "Comentar"
            : post.comments_count === 1
              ? "1 comentario"
              : `${post.comments_count} comentarios`}
        </Button>
      </footer>

      {showComments && (
        <div className="border-t border-slate-100 p-4">
          <PostComments
            workspaceUid={workspaceUid}
            postUid={post.uid}
            canManage={canManage}
            onCountChange={(change) =>
              onUpdated({
                ...post,
                comments_count: Math.max(0, post.comments_count + change),
              })
            }
          />
        </div>
      )}

      {isDeleting && (
        <ConfirmDialog
          title="¿Eliminar esta publicación?"
          description="Se borra para todos junto con sus archivos y comentarios. No se puede deshacer. Si solo quieres quitarla de la app, ocúltala."
          confirmLabel="Eliminar"
          onConfirm={remove}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </article>
  );
}
