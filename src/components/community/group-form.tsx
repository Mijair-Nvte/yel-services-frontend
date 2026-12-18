"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  ACCESS_POLICIES,
  apiErrorMessage,
  imageError,
  JOIN_POLICIES,
} from "@/lib/community";
import {
  CommunityService,
  type AccessPolicy,
  type CommunityGroup,
  type CommunityGroupInput,
} from "@/services/community/community.service";
import { cn } from "@/lib/utils";

/** Crear (sin group) o editar un grupo. */
export function GroupForm({
  workspaceUid,
  group,
  onSaved,
}: {
  workspaceUid: string;
  group?: CommunityGroup;
  onSaved: (group: CommunityGroup) => void;
}) {
  const [values, setValues] = useState<CommunityGroupInput>({
    name: group?.name ?? "",
    description: group?.description ?? "",
    join_policy: group?.join_policy ?? "open",
    post_policy: group?.post_policy ?? "admins",
    comment_policy: group?.comment_policy ?? "members",
    is_active: group?.is_active ?? true,
  });
  // string = portada actual, File = nueva, null = sin portada
  const [cover, setCover] = useState<string | File | null>(
    group?.cover_url ?? null,
  );
  const [isSaving, setIsSaving] = useState(false);

  const change = (changes: Partial<CommunityGroupInput>) =>
    setValues((previous) => ({ ...previous, ...changes }));

  const changeCover = (file: File | null) => {
    const error = file && imageError(file);
    if (error) toast.error(error);
    else setCover(file);
  };

  const saveCover = async (saved: CommunityGroup) => {
    if (cover instanceof File) {
      const media = await CommunityService.uploadFile(
        workspaceUid,
        saved.uid,
        cover,
      );
      return CommunityService.setCover(workspaceUid, saved.uid, media);
    }
    if (cover === null && saved.cover_url) {
      return CommunityService.setCover(workspaceUid, saved.uid, null);
    }
    return saved;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);

    const input = {
      ...values,
      name: values.name.trim(),
      description: values.description?.trim() || null,
    };

    let saved: CommunityGroup;
    try {
      saved = group
        ? await CommunityService.updateGroup(workspaceUid, group.uid, input)
        : await CommunityService.createGroup(workspaceUid, input);
    } catch (error) {
      toast.error(apiErrorMessage(error, "No se pudo guardar el grupo."));
      setIsSaving(false);
      return;
    }

    // El grupo ya existe: si falla la portada, no se pierde lo demás
    try {
      saved = await saveCover(saved);
      setCover(saved.cover_url);
      toast.success(group ? "Cambios guardados" : "Grupo creado");
    } catch {
      toast.warning("El grupo se guardó, pero la portada no se pudo subir.");
    }

    setIsSaving(false);
    onSaved(saved);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <ImageUploader
        label="Portada"
        description="JPG, PNG o WebP, hasta 10 MB"
        value={cover}
        onChange={changeCover}
      />

      <div className="space-y-2">
        <Label htmlFor="group-name">Nombre</Label>
        <Input
          id="group-name"
          value={values.name}
          onChange={(event) => change({ name: event.target.value })}
          maxLength={255}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="group-description">Descripción</Label>
        <Textarea
          id="group-description"
          value={values.description ?? ""}
          onChange={(event) => change({ description: event.target.value })}
          maxLength={2000}
          rows={3}
          placeholder="De qué trata el grupo y para quién es"
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">
          Cómo entra la gente
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {JOIN_POLICIES.map((option) => (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer rounded-lg border p-3 transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50",
                values.join_policy === option.value
                  ? "border-primary bg-primary/5"
                  : "border-slate-200 hover:bg-slate-50",
              )}
            >
              <input
                type="radio"
                name="join_policy"
                className="sr-only"
                checked={values.join_policy === option.value}
                onChange={() => change({ join_policy: option.value })}
              />
              <span className="block text-sm font-medium text-slate-900">
                {option.label}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                {option.description}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <PolicySelect
          id="post-policy"
          label="Quién publica"
          value={values.post_policy}
          onChange={(post_policy) => change({ post_policy })}
        />
        <PolicySelect
          id="comment-policy"
          label="Quién comenta"
          value={values.comment_policy}
          onChange={(comment_policy) => change({ comment_policy })}
        />
      </div>

      <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-3">
        <Label
          htmlFor="group-active"
          className="flex flex-1 cursor-pointer flex-col items-start gap-1"
        >
          <span>Visible en la app</span>
          <span className="text-xs font-normal text-slate-500">
            Si lo apagas, nadie lo ve en la app. No se borra nada.
          </span>
        </Label>
        <Switch
          id="group-active"
          checked={values.is_active}
          onCheckedChange={(is_active) => change({ is_active })}
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSaving || !values.name.trim()}>
          {isSaving ? "Guardando…" : group ? "Guardar cambios" : "Crear grupo"}
        </Button>
      </div>
    </form>
  );
}

function PolicySelect({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: AccessPolicy;
  onChange: (value: AccessPolicy) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select
        value={value}
        onValueChange={(next) => onChange(next as AccessPolicy)}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {ACCESS_POLICIES.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
