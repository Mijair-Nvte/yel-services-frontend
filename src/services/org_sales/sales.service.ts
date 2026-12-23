import { apiFetch } from "@/services/http";
import type { SellerType } from "@/services/org_partners/org-partner-admin.service";
import { downloadReport, toQuery, type ReportFormat } from "./report";

/** Si el cliente ya pagó. No es el pago al vendedor. */
export type PaymentStatus = "paid" | "pending" | "failed" | "refunded";

/** Datos que comparten Ventas y Comisiones. */
export type SaleBase = {
  id: number;
  uid: string;
  sold_at: string;
  service: string | null;
  total: number;
  payment_status: PaymentStatus;
  customer: { name: string; email: string | null; phone: string | null } | null;
  /** null si es una venta directa. `type` es null si no está en Vendedores. */
  seller: {
    id: number;
    name: string;
    email: string;
    type: SellerType | null;
  } | null;
};

export type SaleType = "service" | "course";

export type Sale = SaleBase & {
  /** Qué se vendió: "Servicio" o "Curso". */
  type: string;
  /** Dónde se vendió. */
  origin: string;
  /** Identificador en Stripe o Go High Level. */
  reference: string | null;
  state: string | null;
  paid_at: string | null;
  /** Con la comisión pagada no se puede cambiar el monto ni el vendedor. */
  commission_paid: boolean;
};

export type SaleFilters = {
  search?: string;
  from?: string;
  to?: string;
  seller_id?: number;
  service_id?: number;
  payment_status?: PaymentStatus;
  type?: SaleType;
  origin?: string;
  channel?: "direct" | "seller";
};

export type Page<T> = {
  data: T[];
  meta: { total: number; last_page: number };
};

export type SalesSummary = {
  collected: number;
  collected_count: number;
  average: number;
  to_collect: number;
  to_collect_count: number;
  refunded: number;
  refunded_count: number;
  top_services: { name: string; sales: number; total: number }[];
};

export type SellerOption = {
  id: number;
  name: string;
  email: string;
  type: SellerType | null;
  /** Solo un vendedor activo puede recibir ventas nuevas. */
  can_sell: boolean;
};

export type SalesOptions = {
  sellers: SellerOption[];
  services: { id: number; name: string }[];
  types: { value: SaleType; label: string }[];
  origins: { value: string; label: string }[];
};

export type SaleChanges = {
  customer_name: string;
  customer_email: string | null;
  customer_phone: string | null;
  product_name: string;
  total_amount: number;
  seller_id: number | null;
};

export type CommissionPreview = {
  before: number;
  amount: number;
  percentage: number | null;
  status: "pending" | "paid" | "not_applicable";
};

const base = (workspaceUid: string) => `/org-companies/${workspaceUid}/sales`;

export const SalesService = {
  list: (
    workspaceUid: string,
    filters: SaleFilters,
    page: number,
    perPage: number,
  ): Promise<Page<Sale>> =>
    apiFetch(
      `${base(workspaceUid)}?${toQuery({ ...filters, page, per_page: perPage })}`,
    ),

  summary: (
    workspaceUid: string,
    filters: SaleFilters,
  ): Promise<{ data: SalesSummary }> =>
    apiFetch(`${base(workspaceUid)}/summary?${toQuery(filters)}`),

  /** Vendedores, servicios y orígenes para los filtros. */
  options: (workspaceUid: string): Promise<{ data: SalesOptions }> =>
    apiFetch(`${base(workspaceUid)}/options`),

  export: (workspaceUid: string, filters: SaleFilters, format: ReportFormat) =>
    downloadReport(`${base(workspaceUid)}/export`, filters, format),

  /** Cómo quedaría la comisión. No guarda nada. */
  previewCommission: (
    workspaceUid: string,
    saleId: number,
    total: number,
    sellerId: number | null,
  ): Promise<{ data: CommissionPreview }> =>
    apiFetch(
      `${base(workspaceUid)}/${saleId}/commission-preview?${toQuery({
        total_amount: total,
        seller_id: sellerId ?? undefined,
      })}`,
    ),

  update: (workspaceUid: string, saleId: number, changes: SaleChanges) =>
    apiFetch(`${base(workspaceUid)}/${saleId}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    }),

  remove: (workspaceUid: string, saleId: number) =>
    apiFetch(`${base(workspaceUid)}/${saleId}`, { method: "DELETE" }),
};
