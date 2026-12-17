// src/components/org_resources/share-folder-dialog.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SHARE_PLATFORMS } from "@/lib/share-platforms";

export function ShareFolderDialog({
  folder,
  onSave,
  onClose,
}: {
  folder: any;
  onSave: (folder: any, platforms: string[]) => Promise<void>;
  onClose: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<string[]>(
    folder.shared_platforms ?? [],
  );

  const toggle = (id: string, checked: boolean) =>
    setSelected((prev) =>
      checked ? [...prev, id] : prev.filter((platform) => platform !== id),
    );

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(folder, selected);
      toast.success("Visibilidad de la carpeta actualizada");
      onClose();
    } catch {
      toast.error("No se pudo actualizar dónde se comparte la carpeta");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Compartir “{folder.name}”</DialogTitle>
          <DialogDescription>
            Elige en qué plataformas se mostrará esta carpeta. Es la misma
            carpeta en todas: cualquier cambio se refleja en cada una.
          </DialogDescription>
        </DialogHeader>

        <div className="divide-y rounded-lg border">
          {SHARE_PLATFORMS.filter((p) => p.available).map((platform) => {
            const inputId = `share-${folder.uid}-${platform.id}`;

            return (
              <div
                key={platform.id}
                className="flex items-center justify-between gap-4 p-3"
              >
                <Label
                  htmlFor={inputId}
                  className="flex flex-1 cursor-pointer flex-col items-start gap-1"
                >
                  <span>{platform.label}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {platform.description}
                  </span>
                </Label>

                <Switch
                  id={inputId}
                  checked={selected.includes(platform.id)}
                  onCheckedChange={(checked) => toggle(platform.id, checked)}
                  disabled={saving}
                />
              </div>
            );
          })}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Guardando…" : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
