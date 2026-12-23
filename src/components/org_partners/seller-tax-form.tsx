"use client";

import { useEffect, useState } from "react";
import {
  OrgPartnerAdminService,
  type SellerTaxForm as TaxForm,
} from "@/services/org_partners/org-partner-admin.service";

/** Se piden solo al abrir el detalle: la lista nunca incluye datos fiscales. */
export function SellerTaxForm({
  workspaceUid,
  sellerId,
}: {
  workspaceUid: string;
  sellerId: number;
}) {
  const [form, setForm] = useState<TaxForm | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    OrgPartnerAdminService.show(workspaceUid, sellerId)
      .then(({ data }) => isCurrent && setForm(data.tax_form))
      .catch(() => isCurrent && setHasError(true));
    return () => {
      isCurrent = false;
    };
  }, [workspaceUid, sellerId]);

  if (hasError)
    return (
      <p className="text-sm text-slate-500">
        No se pudieron cargar los datos fiscales.
      </p>
    );
  if (!form) return <p className="text-sm text-slate-500">Cargando…</p>;

  const rows = [
    ["Formulario", form.type.toUpperCase()],
    ["Nombre legal", form.legal_name],
    ["Identificación fiscal", form.tax_id],
    ["Teléfono", form.phone],
    [
      "Dirección",
      [form.address, form.state, form.country].filter(Boolean).join(", "),
    ],
  ];

  return (
    <dl className="space-y-3 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-6">
          <dt className="text-slate-500">{label}</dt>
          <dd className="text-right font-medium break-words text-slate-900">
            {value || "Sin dato"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
