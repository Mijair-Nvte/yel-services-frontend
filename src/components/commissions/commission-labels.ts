import type {
  CommissionStatus,
  CommissionView,
} from "@/services/org_sales/commissions.service";

/** Textos y colores del pago al vendedor: se cambian solo aquí. */
export const commissionStatuses: Record<
  CommissionStatus,
  { label: string; className: string }
> = {
  pending: { label: "Pendiente", className: "bg-amber-100 text-amber-800" },
  paid: { label: "Pagada", className: "bg-emerald-100 text-emerald-800" },
  not_applicable: {
    label: "No aplica",
    className: "bg-slate-100 text-slate-600",
  },
};

/** `rare`: la pestaña solo aparece cuando tiene algo que revisar. */
export const commissionViews: {
  value: CommissionView;
  label: string;
  help: string;
  rare?: boolean;
}[] = [
  {
    value: "pending",
    label: "Por pagar",
    help: "Lo que se debe a los vendedores, empezando por lo más urgente.",
  },
  { value: "paid", label: "Pagadas", help: "Comisiones ya entregadas." },
  {
    value: "to_deduct",
    label: "Por descontar",
    help: "Se pagó la comisión y después el cliente recibió un reembolso. Descuéntala del próximo pago y márcala como No aplica.",
    rare: true,
  },
  {
    value: "unassigned",
    label: "Sin vendedor",
    help: "Tienen una comisión escrita, pero nadie a quien pagarle. Asigna el vendedor en Ventas.",
    rare: true,
  },
  {
    value: "not_applicable",
    label: "No aplica",
    help: "Ventas con vendedor que no generan comisión: sin pago confirmado, reembolsadas o fallidas.",
  },
];
