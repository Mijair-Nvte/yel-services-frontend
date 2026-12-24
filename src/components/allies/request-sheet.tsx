"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { SellerBadge } from "@/components/org_partners/seller-badge";
import { DetailRow, DetailSection } from "@/components/sales/sale-cells";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/hooks/sales/use-remote-data";
import { formatDay, formatTime } from "@/lib/format";
import {
  AlliesService,
  type AllyRequest,
  type AllyRequestStatus,
} from "@/services/allies/allies.service";
import { requestStatuses, statusOrder } from "./ally-labels";

/** Datos de contacto, prueba de la aceptación y seguimiento de una solicitud. */
export function RequestSheet({
  workspaceUid,
  request,
  canManage,
  onClose,
  onSaved,
}: {
  workspaceUid: string;
  request: AllyRequest;
  canManage: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [status, setStatus] = useState(request.status);
  const [notes, setNotes] = useState(request.notes ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const { terms } = request;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await AlliesService.updateRequest(workspaceUid, request.uid, {
        status,
        notes: notes.trim() || null,
      });
      toast.success("Seguimiento guardado.");
      await onSaved();
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo guardar el seguimiento."));
      setIsSaving(false);
    }
  };

  return (
    <Sheet open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader className="pr-12">
          <SheetTitle className="text-xl">{request.service}</SheetTitle>
          <SheetDescription>
            Para {request.ally.name}. Recibida el{" "}
            {formatDay(request.created_at)}, {formatTime(request.created_at)}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-7 px-4">
          <DetailSection title="Contacto">
            <DetailRow label="Nombre">{request.name}</DetailRow>
            <DetailRow label="Teléfono">{request.phone}</DetailRow>
            <DetailRow label="Correo">{request.email}</DetailRow>
            <DetailRow label="Estado">{request.state}</DetailRow>
          </DetailSection>

          <section>
            <h3 className="mb-3 font-semibold text-slate-900">Seguimiento</h3>
            {canManage ? (
              <form
                id="request-follow-up"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="request-status">En qué va</Label>
                  <Select
                    value={status}
                    onValueChange={(value) =>
                      setStatus(value as AllyRequestStatus)
                    }
                  >
                    <SelectTrigger id="request-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOrder.map((value) => (
                        <SelectItem key={value} value={value}>
                          {requestStatuses[value].label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="request-notes">Notas internas</Label>
                  <Textarea
                    id="request-notes"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    maxLength={5000}
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground">
                    No escribas números de Seguro Social ni datos fiscales.
                  </p>
                </div>
              </form>
            ) : (
              <div className="space-y-3 text-sm">
                <SellerBadge {...requestStatuses[request.status]} />
                <p className="whitespace-pre-line text-slate-700">
                  {request.notes || "Sin notas."}
                </p>
              </div>
            )}
          </section>

          <DetailSection title="Términos aceptados">
            <DetailRow label="Fecha y hora">
              {formatDay(terms.accepted_at)}, {formatTime(terms.accepted_at)}
            </DetailRow>
            <DetailRow label="Versión">{terms.version}</DetailRow>
            <details className="rounded-lg border p-3">
              <summary className="cursor-pointer font-medium text-slate-900">
                Ver el texto que aceptó
              </summary>
              <div className="mt-3 space-y-3 leading-relaxed whitespace-pre-line text-slate-600">
                <p>{terms.disclosure}</p>
                <p>{terms.text}</p>
              </div>
            </details>
          </DetailSection>
        </div>

        <SheetFooter className="border-t">
          {canManage && (
            <Button form="request-follow-up" type="submit" disabled={isSaving}>
              {isSaving ? "Guardando…" : "Guardar seguimiento"}
            </Button>
          )}
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cerrar
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
