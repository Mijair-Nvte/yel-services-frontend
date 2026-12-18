"use client";

import { useCallback, useState } from "react";
import { Eye, EyeOff, MoreHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePaginatedList } from "@/hooks/community/use-paginated-list";
import { apiErrorMessage, MEMBER_ROLES, timeAgo } from "@/lib/community";
import { cn } from "@/lib/utils";
import {
  CommunityService,
  type CommunityComment,
} from "@/services/community/community.service";
import { ConfirmDialog } from "./confirm-dialog";
import { MemberAvatar } from "./member-avatar";

const commentKey = (comment: CommunityComment) => comment.uid;

type ThreadProps = {
  workspaceUid: string;
  postUid: string;
  canManage: boolean;
  /** Cuántos comentarios visibles se sumaron o restaron. */
  onCountChange: (change: number) => void;
};

/** Comentarios de una publicación o, con parentUid, las respuestas de uno. */
export function PostComments({
  parentUid,
  onReplied,
  ...props
}: ThreadProps & { parentUid?: string; onReplied?: (change: number) => void }) {
  const { workspaceUid, postUid, canManage, onCountChange } = props;
  const fetchPage = useCallback(
    (page: number) =>
      CommunityService.listComments(workspaceUid, postUid, page, parentUid),
    [workspaceUid, postUid, parentUid],
  );
  const comments = usePaginatedList(fetchPage, commentKey);

  return (
    <div className="space-y-4">
      {comments.items.map((comment) => (
        <CommentItem
          key={comment.uid}
          {...props}
          comment={comment}
          isReply={Boolean(parentUid)}
          onUpdated={(updated) => {
            comments.replace(updated);
            if (updated.is_hidden !== comment.is_hidden)
              onReplied?.(updated.is_hidden ? -1 : 1);
          }}
          onDeleted={() => {
            comments.remove(comment);
            if (!comment.is_hidden) onReplied?.(-1);
          }}
        />
      ))}

      {comments.isLoading && <Skeleton className="bg-slate-200/70 h-10 rounded-lg" />}
      {comments.hasError && (
        <p className="text-sm text-slate-500">
          No pudimos cargar los comentarios.{" "}
          <Button variant="link" className="h-auto p-0" onClick={comments.retry}>
            Reintentar
          </Button>
        </p>
      )}
      {comments.hasMore && !comments.isLoading && (
        <Button variant="link" className="h-auto p-0" onClick={comments.loadMore}>
          Ver más
        </Button>
      )}

      {canManage && (
        <CommentForm
          label={parentUid ? "Responder" : "Comentar"}
          onSubmit={async (body) => {
            const comment = await CommunityService.createComment(
              workspaceUid,
              postUid,
              body,
              parentUid,
            );
            // Con páginas pendientes, el nuevo aparecerá al final al cargarlas
            if (comments.hasMore) comments.loadMore();
            else comments.append(comment);
            onCountChange(1);
            onReplied?.(1);
          }}
        />
      )}
    </div>
  );
}

function CommentItem({
  comment,
  isReply,
  onUpdated,
  onDeleted,
  ...props
}: ThreadProps & {
  comment: CommunityComment;
  isReply: boolean;
  onUpdated: (comment: CommunityComment) => void;
  onDeleted: () => void;
}) {
  const { workspaceUid, canManage, onCountChange } = props;
  const [showReplies, setShowReplies] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Un comentario oculto tampoco cuenta sus respuestas
  const visibleCount = 1 + comment.replies_count;

  const toggleHidden = async () => {
    try {
      const updated = await CommunityService.setCommentHidden(
        workspaceUid,
        comment.uid,
        !comment.is_hidden,
      );
      onUpdated(updated);
      onCountChange(updated.is_hidden ? -visibleCount : visibleCount);
      toast.success(
        updated.is_hidden ? "Comentario oculto en la app" : "Comentario visible",
      );
    } catch (error) {
      toast.error(
        apiErrorMessage(error, "No se pudo actualizar el comentario."),
      );
    }
  };

  const remove = async () => {
    try {
      await CommunityService.deleteComment(workspaceUid, comment.uid);
      if (!comment.is_hidden) onCountChange(-visibleCount);
      onDeleted();
    } catch (error) {
      toast.error(apiErrorMessage(error, "No se pudo eliminar el comentario."));
    }
  };

  return (
    <div className="flex gap-3">
      <MemberAvatar
        name={comment.author.name}
        url={comment.author.avatar_url}
        className="size-8"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-1">
          <div
            className={cn(
              "min-w-0 rounded-xl bg-slate-100 px-3 py-2",
              comment.is_hidden && "opacity-60",
            )}
          >
            <p className="text-sm font-medium text-slate-900">
              {comment.author.name}
              {comment.author.role !== "member" && (
                <span className="ml-2 text-xs font-normal text-primary">
                  {MEMBER_ROLES[comment.author.role]}
                </span>
              )}
            </p>
            <p className="text-sm break-words whitespace-pre-wrap text-slate-700">
              {comment.body}
            </p>
          </div>

          {canManage && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Opciones del comentario"
                >
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={toggleHidden}>
                  {comment.is_hidden ? <Eye /> : <EyeOff />}
                  {comment.is_hidden ? "Mostrar en la app" : "Ocultar en la app"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setIsDeleting(true)}
                >
                  <Trash2 /> Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className="mt-1 flex items-center gap-3 px-3 text-xs text-slate-500">
          <span>{timeAgo(comment.created_at)}</span>
          {comment.is_hidden && <span>Oculto</span>}
          {comment.likes_count > 0 && (
            <span>{comment.likes_count} me gusta</span>
          )}
          {!isReply && (canManage || comment.replies_count > 0) && (
            <button
              type="button"
              className="font-medium text-slate-700 hover:underline"
              onClick={() => setShowReplies(!showReplies)}
              aria-expanded={showReplies}
            >
              {showReplies
                ? "Cerrar respuestas"
                : comment.replies_count === 0
                  ? "Responder"
                  : comment.replies_count === 1
                    ? "1 respuesta"
                    : `${comment.replies_count} respuestas`}
            </button>
          )}
        </div>

        {showReplies && (
          <div className="mt-3">
            <PostComments
              {...props}
              parentUid={comment.uid}
              // Las respuestas a un comentario oculto no suman al total
              onCountChange={comment.is_hidden ? () => {} : onCountChange}
              onReplied={(change) =>
                onUpdated({
                  ...comment,
                  replies_count: Math.max(0, comment.replies_count + change),
                })
              }
            />
          </div>
        )}
      </div>

      {isDeleting && (
        <ConfirmDialog
          title="¿Eliminar este comentario?"
          description={
            isReply
              ? "Se borra para todos. No se puede deshacer."
              : "Se borra para todos junto con sus respuestas. No se puede deshacer."
          }
          confirmLabel="Eliminar"
          onConfirm={remove}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </div>
  );
}

function CommentForm({
  label,
  onSubmit,
}: {
  label: string;
  onSubmit: (body: string) => Promise<void>;
}) {
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSending(true);
    try {
      await onSubmit(body.trim());
      setBody("");
    } catch (error) {
      toast.error(apiErrorMessage(error, "No se pudo enviar el comentario."));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        aria-label={label}
        placeholder={`${label}…`}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        maxLength={2000}
      />
      <Button type="submit" variant="outline" disabled={isSending || !body.trim()}>
        {isSending ? "Enviando…" : "Enviar"}
      </Button>
    </form>
  );
}
