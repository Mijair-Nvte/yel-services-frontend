import type {
  SellerStatus,
  SellerType,
} from "@/services/org_partners/org-partner-admin.service";

/** Textos y colores de los vendedores: se cambian solo aquí. */
export const sellerTypes: Record<
  SellerType,
  { label: string; className: string }
> = {
  internal: { label: "Interno", className: "bg-indigo-100 text-indigo-800" },
  external: { label: "Externo", className: "bg-slate-100 text-slate-700" },
};

export const sellerStatuses: Record<
  SellerStatus,
  { label: string; className: string }
> = {
  pending: { label: "Pendiente", className: "bg-amber-100 text-amber-800" },
  reviewing: { label: "En revisión", className: "bg-amber-100 text-amber-800" },
  approved: { label: "Activo", className: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "Rechazado", className: "bg-rose-100 text-rose-800" },
  suspended: { label: "Suspendido", className: "bg-rose-100 text-rose-800" },
};

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export const formatMoney = (amount: number) => usd.format(amount);

export const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
