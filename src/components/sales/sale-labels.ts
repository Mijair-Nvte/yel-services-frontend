import type { PaymentStatus } from "@/services/org_sales/sales.service";

/** Textos y colores del pago del cliente: se cambian solo aquí. */
export const paymentStatuses: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  paid: { label: "Pagado", className: "bg-emerald-100 text-emerald-800" },
  pending: { label: "Pendiente", className: "bg-amber-100 text-amber-800" },
  failed: { label: "Fallido", className: "bg-rose-100 text-rose-800" },
  refunded: { label: "Reembolsado", className: "bg-slate-200 text-slate-700" },
};
