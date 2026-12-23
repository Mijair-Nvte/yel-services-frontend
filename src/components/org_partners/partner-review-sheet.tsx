"use client";

import { useState, type ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  OrgPartnerAdminService,
  type Seller,
} from "@/services/org_partners/org-partner-admin.service";
import {
  SellerActionDialog,
  type SellerAction as AnyAction,
} from "./seller-action-dialog";
import { SellerBadge } from "./seller-badge";
import {
  formatDate,
  formatMoney,
  sellerStatuses,
  sellerTypes,
} from "./seller-labels";
import { SellerTaxForm } from "./seller-tax-form";

/** Asignar a alguien nuevo se hace desde el botón de la página. */
type SellerAction = Exclude<AnyAction, "assign_internal">;

/** Lo que se puede hacer según el estado del vendedor. */
function availableActions({ status, type }: Seller): SellerAction[] {
  if (status === "pending" || status === "reviewing")
    return ["approve", "reject"];
  if (status !== "approved") return ["reactivate"];
  return [type === "internal" ? "make_external" : "make_internal", "suspend"];
}

const labels: Record<SellerAction, string> = {
  make_internal: "Pasar a interno",
  make_external: "Pasar a externo",
  suspend: "Suspender",
  reactivate: "Reactivar",
  approve: "Aprobar",
  reject: "Rechazar",
};

function runAction(workspaceUid: string, id: number, action: SellerAction) {
  switch (action) {
    case "make_internal":
      return OrgPartnerAdminService.update(workspaceUid, id, {
        type: "internal",
      });
    case "make_external":
      return OrgPartnerAdminService.update(workspaceUid, id, {
        type: "external",
      });
    case "suspend":
      return OrgPartnerAdminService.update(workspaceUid, id, {
        status: "suspended",
      });
    case "reactivate":
      return OrgPartnerAdminService.update(workspaceUid, id, {
        status: "approved",
      });
    case "approve":
      return OrgPartnerAdminService.approve(workspaceUid, id);
    case "reject":
      return OrgPartnerAdminService.reject(workspaceUid, id);
  }
}

type PartnerReviewSheetProps = {
  workspaceUid: string;
  seller: Seller;
  /** Permiso manage_sales. Sin él solo se consulta. */
  canManage: boolean;
  onClose: () => void;
  onChanged: () => Promise<void>;
};

export function PartnerReviewSheet({
  workspaceUid,
  seller,
  canManage,
  onClose,
  onChanged,
}: PartnerReviewSheetProps) {
  const [action, setAction] = useState<SellerAction | null>(null);
  const { performance } = seller;
  const name = seller.user?.name ?? "este vendedor";

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader className="pr-12">
          <SheetTitle className="text-xl">
            {seller.user?.name ?? "Cuenta eliminada"}
          </SheetTitle>
          <SheetDescription>{seller.user?.email}</SheetDescription>
          <div className="mt-2 flex gap-2">
            <SellerBadge {...sellerTypes[seller.type]} />
            <SellerBadge {...sellerStatuses[seller.status]} />
          </div>
        </SheetHeader>

        <div className="space-y-7 px-4">
          <Section title="Participación">
            <Row label="Código">{seller.referral_code ?? "Sin código"}</Row>
            <Row label="Vende desde">{formatDate(seller.created_at)}</Row>
            {seller.joined_from_store && (
              <Row label="Se unió en">La tienda</Row>
            )}
            {seller.type === "external" && (
              <Row label="Políticas">
                {seller.terms_accepted_at
                  ? `Aceptadas el ${formatDate(seller.terms_accepted_at)}`
                  : "Sin aceptar"}
              </Row>
            )}
          </Section>

          {performance && (
            <Section title="Ventas y comisiones">
              <Row label="Ventas del mes">
                {formatMoney(performance.month_volume)}
              </Row>
              {performance.tier && (
                <Row label="Nivel del mes">
                  {performance.tier.name} · {performance.tier.percentage} %
                </Row>
              )}
              <Row label="Gana este mes">
                {formatMoney(performance.earnings.projected)}
              </Row>
              <Row label="Por pagar">
                {formatMoney(performance.earnings.confirmed)}
              </Row>
              <Row label="Pagado">{formatMoney(performance.earnings.paid)}</Row>
              {performance.earnings.to_deduct > 0 && (
                <Row label="Por descontar">
                  {formatMoney(performance.earnings.to_deduct)}
                </Row>
              )}
            </Section>
          )}

          {canManage && seller.has_tax_form && (
            <section>
              <h3 className="mb-3 font-semibold text-slate-900">
                Datos fiscales
              </h3>
              <SellerTaxForm workspaceUid={workspaceUid} sellerId={seller.id} />
            </section>
          )}
        </div>

        {canManage && (
          <SheetFooter className="border-t">
            {availableActions(seller).map((option, index) => (
              <Button
                key={option}
                variant={index === 0 ? "default" : "outline"}
                onClick={() => setAction(option)}
              >
                {labels[option]}
              </Button>
            ))}
          </SheetFooter>
        )}

        {action && (
          <SellerActionDialog
            action={action}
            name={name}
            run={() => runAction(workspaceUid, seller.id, action)}
            onDone={onChanged}
            onClose={() => setAction(null)}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 font-semibold text-slate-900">{title}</h3>
      <dl className="space-y-3 text-sm">{children}</dl>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-6">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-900 tabular-nums">
        {children}
      </dd>
    </div>
  );
}
