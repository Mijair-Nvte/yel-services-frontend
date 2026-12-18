"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Mic, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, imageError, prepareAudio } from "@/lib/community";
import {
  CommunityService,
  IMAGE_TYPES,
  MAX_POST_IMAGES,
  type CommunityPost,
} from "@/services/community/community.service";

/** Foto o audio elegido. Guarda su uid al subir para no repetir la subida si algo falla después. */
type Draft = {
  file: File;
  preview: string;
  uid?: string;
  durationSeconds?: number; // Solo audio
};

export function PostComposer({
  workspaceUid,
  groupUid,
  onCreated,
}: {
  workspaceUid: string;
  groupUid: string;
  onCreated: (post: CommunityPost) => void;
}) {
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState<Draft[]>([]);
  const [audio, setAudio] = useState<Draft | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const audioInput = useRef<HTMLInputElement>(null);

  // Libera las vistas previas al salir de la pantalla
  const latestDrafts = useRef<Draft[]>([]);
  useEffect(() => {
    latestDrafts.current = audio ? [...photos, audio] : photos;
  }, [photos, audio]);
  useEffect(
    () => () =>
      latestDrafts.current.forEach((draft) =>
        URL.revokeObjectURL(draft.preview),
      ),
    [],
  );

  const addPhotos = (files: File[]) => {
    const valid = files.filter((file) => {
      const error = imageError(file);
      if (error) toast.error(error);
      return !error;
    });
    const room = MAX_POST_IMAGES - photos.length;
    if (valid.length > room)
      toast.error(`Puedes subir hasta ${MAX_POST_IMAGES} fotos.`);

    setPhotos([
      ...photos,
      ...valid
        .slice(0, room)
        .map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
  };

  const removePhoto = (photo: Draft) => {
    URL.revokeObjectURL(photo.preview);
    setPhotos(photos.filter((other) => other !== photo));
  };

  const addAudio = async (file: File) => {
    const result = await prepareAudio(file);
    if ("error" in result) {
      toast.error(result.error);
      return;
    }
    setAudio({ ...result, preview: URL.createObjectURL(result.file) });
  };

  const removeAudio = () => {
    if (audio) URL.revokeObjectURL(audio.preview);
    setAudio(null);
  };

  const upload = async (draft: Draft): Promise<Draft> => ({
    ...draft,
    uid:
      draft.uid ??
      (await CommunityService.uploadFile(
        workspaceUid,
        groupUid,
        draft.file,
        draft.durationSeconds,
      )),
  });

  const publish = async () => {
    setIsPublishing(true);
    try {
      const drafts = audio ? [audio, ...photos] : photos;
      const uploads = await Promise.allSettled(drafts.map(upload));
      const uploaded = uploads.map((result, index) =>
        result.status === "fulfilled" ? result.value : drafts[index],
      );
      setAudio(audio && uploaded[0]);
      setPhotos(audio ? uploaded.slice(1) : uploaded);

      if (uploads.some((result) => result.status === "rejected")) {
        toast.error("Uno de los archivos no se pudo subir. Intenta de nuevo.");
        return;
      }

      const post = await CommunityService.createPost(workspaceUid, groupUid, {
        body: body.trim() || null,
        media: uploaded.flatMap((draft) => draft.uid ?? []),
      });

      uploaded.forEach((draft) => URL.revokeObjectURL(draft.preview));
      setBody("");
      setPhotos([]);
      setAudio(null);
      toast.success("Publicado");
      onCreated(post);
    } catch (error) {
      toast.error(apiErrorMessage(error, "No se pudo publicar."));
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <Textarea
        aria-label="Nueva publicación"
        placeholder="Escribe algo para el grupo…"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        maxLength={5000}
        rows={3}
        disabled={isPublishing}
      />

      {photos.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {photos.map((photo) => (
            <li key={photo.preview} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local */}
              <img
                src={photo.preview}
                alt={photo.file.name}
                className="size-20 rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => removePhoto(photo)}
                disabled={isPublishing}
                aria-label={`Quitar ${photo.file.name}`}
                className="absolute -top-2 -right-2 rounded-full border border-slate-200 bg-white p-1 text-slate-600 shadow-sm hover:text-rose-600"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {audio && (
        <div className="flex items-center gap-2">
          <audio
            controls
            src={audio.preview}
            aria-label={audio.file.name}
            className="min-w-0 flex-1"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={removeAudio}
            disabled={isPublishing}
            aria-label="Quitar audio"
          >
            <X />
          </Button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <input
          ref={fileInput}
          type="file"
          accept={IMAGE_TYPES.join(",")}
          multiple
          hidden
          onChange={(event) => {
            addPhotos(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        <input
          ref={audioInput}
          type="file"
          accept=".m4a,.mp3"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void addAudio(file);
          }}
        />
        <div className="flex">
          <Button
            type="button"
            variant="ghost"
            onClick={() => fileInput.current?.click()}
            disabled={isPublishing || photos.length >= MAX_POST_IMAGES}
          >
            <ImagePlus /> Fotos
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => audioInput.current?.click()}
            disabled={isPublishing || audio !== null}
          >
            <Mic /> Audio
          </Button>
        </div>
        <Button
          onClick={publish}
          disabled={
            isPublishing || (!body.trim() && photos.length === 0 && !audio)
          }
        >
          {isPublishing ? "Publicando…" : "Publicar"}
        </Button>
      </div>
    </div>
  );
}
