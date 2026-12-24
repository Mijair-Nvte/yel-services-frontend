"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage, useRemoteData } from "@/hooks/sales/use-remote-data";
import {
  AlliesService,
  type Ally,
  type AllyService,
} from "@/services/allies/allies.service";

type ServiceRow = AllyService & { key: string };

const toRow = (service: AllyService): ServiceRow => ({
  ...service,
  key: service.uid ?? crypto.randomUUID(),
});
const emptyService: AllyService = {
  name: "",
  description: null,
  is_active: true,
};

/** Alta y edición de un aliado. Lo que se guarda aquí es lo que muestra la tienda. */
export function AllyFormSheet({
  workspaceUid,
  ally,
  onClose,
  onSaved,
}: {
  workspaceUid: string;
  /** null para agregar uno nuevo. */
  ally: Ally | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [text, setText] = useState({
    name: ally?.name ?? "",
    topic: ally?.topic ?? "",
    summary: ally?.summary ?? "",
    keywords: ally?.keywords ?? "",
    emails: ally?.notification_emails.join(", ") ?? "",
    disclosure: ally?.disclosure ?? "",
    terms: ally?.terms ?? "",
  });
  const [services, setServices] = useState(() =>
    (ally?.services ?? [emptyService]).map(toRow),
  );
  const [recipientIds, setRecipientIds] = useState(
    () => ally?.recipients.map(({ id }) => id) ?? [],
  );
  const [isActive, setIsActive] = useState(ally?.is_active ?? true);
  const [logo, setLogo] = useState<File | null>(null);
  const [removesLogo, setRemovesLogo] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const team = useRemoteData(workspaceUid, () =>
    AlliesService.recipients(workspaceUid),
  );

  /** Quien ya estaba elegido se muestra aunque haya perdido el permiso, para poder quitarlo. */
  const allowed = team.data?.data ?? [];
  const people = [
    ...allowed,
    ...(ally?.recipients ?? []).filter(
      ({ id }) => !allowed.some((person) => person.id === id),
    ),
  ];
  const changesTerms =
    !!ally &&
    (text.terms.trim() !== ally.terms ||
      text.disclosure.trim() !== ally.disclosure);

  const field = (name: keyof typeof text) => ({
    id: `ally-${name}`,
    value: text[name],
    onChange: (event: { target: { value: string } }) =>
      setText((current) => ({ ...current, [name]: event.target.value })),
  });
  const changeService = (key: string, changes: Partial<AllyService>) =>
    setServices((current) =>
      current.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const { data: saved } = await AlliesService.save(
        workspaceUid,
        ally?.uid ?? null,
        {
          name: text.name.trim(),
          topic: text.topic.trim(),
          summary: text.summary.trim() || null,
          keywords: text.keywords.trim() || null,
          disclosure: text.disclosure.trim(),
          terms: text.terms.trim(),
          is_active: isActive,
          notification_emails: text.emails.split(/[\s,;]+/).filter(Boolean),
          recipient_ids: recipientIds,
          services: services.map(({ uid, name, description, is_active }) => ({
            uid,
            name: name.trim(),
            description: description?.trim() || null,
            is_active,
          })),
        },
      );
      await saveLogo(saved.uid);
      await onSaved();
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo guardar el aliado."));
      setIsSaving(false);
    }
  };

  /** Si solo falla el logo, los demás datos ya quedaron guardados. */
  const saveLogo = async (allyUid: string) => {
    try {
      if (logo) await AlliesService.uploadLogo(workspaceUid, allyUid, logo);
      else if (removesLogo)
        await AlliesService.removeLogo(workspaceUid, allyUid);
      toast.success("Aliado guardado.");
    } catch (error) {
      toast.warning(
        `El aliado se guardó, pero el logo no: ${errorMessage(error, "intenta subirlo de nuevo.")}`,
      );
    }
  };

  return (
    <Sheet open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <SheetContent className="overflow-y-auto sm:max-w-xl">
        <SheetHeader className="pr-12">
          <SheetTitle className="text-xl">
            {ally ? "Editar aliado" : "Agregar aliado"}
          </SheetTitle>
          <SheetDescription>
            La tienda muestra los cambios en unos minutos.
          </SheetDescription>
        </SheetHeader>

        <form id="ally-form" onSubmit={handleSubmit} className="space-y-8 px-4">
          <Group title="En la tienda">
            <label className="flex items-center justify-between gap-4 rounded-lg border p-3 text-sm font-medium">
              Mostrar en la tienda
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </label>
            <Field
              id="ally-name"
              label="Nombre comercial"
              help="Aparece como la empresa que presta el servicio."
            >
              <Input {...field("name")} maxLength={255} required />
            </Field>
            <Field
              id="ally-topic"
              label="Nombre en el menú"
              help="Lo que busca el cliente. Por ejemplo: Impuestos."
            >
              <Input {...field("topic")} maxLength={60} required />
            </Field>
            <Field id="ally-summary" label="Descripción corta">
              <Textarea {...field("summary")} maxLength={500} rows={2} />
            </Field>
            <Field
              id="ally-keywords"
              label="Palabras para el buscador"
              help="Separadas por comas. Por ejemplo: taxes, IRS."
            >
              <Input {...field("keywords")} maxLength={500} />
            </Field>
            <Field
              id="ally-logo"
              label="Logo"
              help="PNG, JPG o WebP de hasta 2 MB. Súbelo cuando el aliado lo autorice."
            >
              {ally?.logo_url && !logo && !removesLogo && (
                <div className="flex items-center gap-3">
                  <Image
                    src={ally.logo_url}
                    alt={`Logo de ${ally.name}`}
                    width={120}
                    height={56}
                    unoptimized
                    className="h-14 w-auto rounded-md border bg-white object-contain p-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setRemovesLogo(true)}
                  >
                    Quitar logo
                  </Button>
                </div>
              )}
              <Input
                id="ally-logo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => setLogo(event.target.files?.[0] ?? null)}
              />
            </Field>
          </Group>

          <Group title="Quién recibe las solicitudes">
            <Field
              id="ally-emails"
              label="Owner"
              help="Quien presta el servicio y contacta al cliente. Recibe sus datos por correo. Separa varios con comas."
            >
              <Input {...field("emails")} placeholder="nombre@empresa.com" />
            </Field>
            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">Followers</legend>
              <p className="text-xs text-muted-foreground">
                Personas de tu equipo que dan seguimiento. Reciben un aviso con un
                enlace a esta sección, sin datos del cliente. Solo aparece quien
                tiene permiso para ver aliados.
              </p>
              {team.hasError ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={team.reload}
                >
                  No se pudo cargar. Reintentar
                </Button>
              ) : (
                people.map((person) => (
                  <label
                    key={person.id}
                    className="flex items-center gap-3 text-sm"
                  >
                    <Checkbox
                      checked={recipientIds.includes(person.id)}
                      onCheckedChange={(checked) =>
                        setRecipientIds((current) =>
                          checked
                            ? [...current, person.id]
                            : current.filter((id) => id !== person.id),
                        )
                      }
                    />
                    <span className="min-w-0">
                      <span className="block font-medium text-slate-900">
                        {person.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {person.email}
                      </span>
                    </span>
                  </label>
                ))
              )}
            </fieldset>
          </Group>

          <Group title="Servicios">
            {services.map((service, index) => (
              <div key={service.key} className="space-y-3 rounded-lg border p-3">
                <div className="flex gap-2">
                  <Input
                    aria-label={`Nombre del servicio ${index + 1}`}
                    placeholder="Nombre del servicio"
                    value={service.name}
                    onChange={(event) =>
                      changeService(service.key, { name: event.target.value })
                    }
                    maxLength={120}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Quitar ${service.name || `servicio ${index + 1}`}`}
                    disabled={services.length === 1}
                    onClick={() =>
                      setServices((current) =>
                        current.filter(({ key }) => key !== service.key),
                      )
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
                <Input
                  aria-label={`Descripción del servicio ${index + 1}`}
                  placeholder="Descripción corta (opcional)"
                  value={service.description ?? ""}
                  onChange={(event) =>
                    changeService(service.key, {
                      description: event.target.value,
                    })
                  }
                  maxLength={300}
                />
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <Switch
                    checked={service.is_active}
                    onCheckedChange={(is_active) =>
                      changeService(service.key, { is_active })
                    }
                  />
                  Se puede solicitar
                </label>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setServices((current) => [...current, toRow(emptyService)])
              }
            >
              <Plus />
              Agregar servicio
            </Button>
          </Group>

          <Group title="Aviso y términos">
            <Field
              id="ally-disclosure"
              label="Aviso junto al formulario"
              help="Debe decir quién presta el servicio y que recibirá los datos."
            >
              <Textarea
                {...field("disclosure")}
                maxLength={2000}
                rows={4}
                required
              />
            </Field>
            <Field id="ally-terms" label="Términos y condiciones">
              <Textarea
                {...field("terms")}
                maxLength={30000}
                rows={10}
                className="max-h-96"
                required
              />
            </Field>
            {changesTerms && (
              <p
                aria-live="polite"
                className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
              >
                Al guardar, estos textos serán la versión{" "}
                {ally.terms_version + 1}. Las solicitudes anteriores conservan
                la que aceptaron.
              </p>
            )}
          </Group>
        </form>

        <SheetFooter className="border-t">
          <Button form="ally-form" type="submit" disabled={isSaving}>
            {isSaving ? "Guardando…" : "Guardar aliado"}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancelar
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      {children}
    </section>
  );
}

function Field({
  id,
  label,
  help,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {help && <p className="text-xs text-muted-foreground">{help}</p>}
    </div>
  );
}
