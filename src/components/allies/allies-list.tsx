"use client";

import { Handshake, MailWarning } from "lucide-react";
import { ListState } from "@/components/community/list-state";
import { SellerBadge } from "@/components/org_partners/seller-badge";
import { Button } from "@/components/ui/button";
import type { Ally } from "@/services/allies/allies.service";

export function AlliesList({
  allies,
  onEdit,
}: {
  allies: Ally[];
  /** Solo con el permiso manage_allies. */
  onEdit?: (ally: Ally) => void;
}) {
  if (allies.length === 0) {
    return (
      <ListState
        icon={Handshake}
        title="Todavía no hay aliados"
        description="Agrega una empresa externa para mostrar sus servicios en la tienda."
      />
    );
  }

  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {allies.map((ally) => (
        <li
          key={ally.uid}
          className="flex flex-col gap-4 rounded-2xl border bg-white p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-semibold text-slate-900">{ally.name}</h2>
              <p className="text-sm text-muted-foreground">
                En el menú: {ally.topic}
              </p>
            </div>
            <SellerBadge
              label={ally.is_active ? "En la tienda" : "Oculto"}
              className={
                ally.is_active
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-slate-100 text-slate-600"
              }
            />
          </div>

          <ul className="flex flex-wrap gap-2 text-sm">
            {ally.services.map((service) => (
              <li
                key={service.uid}
                className={`rounded-md bg-slate-100 px-2.5 py-1 ${service.is_active ? "text-slate-700" : "text-slate-500 line-through"}`}
              >
                {service.name}
              </li>
            ))}
          </ul>

          <Recipients ally={ally} />

          <div className="mt-auto flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              {ally.requests_count === 1
                ? "1 solicitud"
                : `${ally.requests_count} solicitudes`}{" "}
              · Términos versión {ally.terms_version}
            </p>
            {onEdit && (
              <Button variant="outline" size="sm" onClick={() => onEdit(ally)}>
                Editar
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Quién recibe cada solicitud. Sin owner, nadie contacta al cliente. */
function Recipients({ ally }: { ally: Ally }) {
  const owners = ally.notification_emails;
  const followers = ally.recipients;

  return (
    <div className="space-y-3 text-sm">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-muted-foreground">Owner</dt>
        <dd className="min-w-0 break-words text-slate-900">
          {owners.join(", ") || "Sin asignar"}
        </dd>
        <dt className="text-muted-foreground">Followers</dt>
        <dd className="min-w-0 break-words text-slate-900">
          {followers.map(({ name }) => name).join(", ") || "Sin asignar"}
        </dd>
      </dl>
      {owners.length === 0 && (
        <p className="flex gap-2 rounded-lg bg-amber-50 p-3 text-amber-900">
          <MailWarning className="mt-0.5 size-4 shrink-0" aria-hidden />
          Agrega el correo del owner. Sin él, las solicitudes se guardan, pero
          no le llegan a quien presta el servicio.
        </p>
      )}
    </div>
  );
}
