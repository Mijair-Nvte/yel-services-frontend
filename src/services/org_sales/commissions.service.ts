import { apiFetch } from "@/services/http";
import type { SellerType } from "@/services/org_partners/org-partner-admin.service";
import { downloadReport, toQuery, type ReportFormat } from "./report";
import type { Page, SaleBase } from "./sales.service";

export type CommissionStatus = "pending" | "paid" | "not_applicable";

/** Pestañas. Cada comisión está en una sola. */
export type CommissionView =
  | "pending"
  | "paid"
  | "to_deduct"
  | "unassigned"
  | "not_applicable";

export type Commission = SaleBase & {
  commission: {
    amount: number;
    /** null si es un monto fijo o si la venta llegó sin porcentaje. */
    percentage: number | null;
    /** La escribió el equipo: el sistema ya no la recalcula. */
    is_manual: boolean;
    status: CommissionStatus;
    /** Cuándo toca pagarla. */
    payout_date: string | null;
    /** Cuándo se pagó. Las pagadas antes de existir este dato no lo tienen. */
    paid_at: string | null;
  };
};

export type CommissionFilters = {
  view: CommissionView;
  search?: string;
  /** Sobre la fecha programada; en las pagadas, sobre la fecha de pago. */
  from?: string;
  to?: string;
  seller_id?: number;
  seller_type?: SellerType;
  schedule?: "overdue" | "unscheduled";
};

type Total = { count: number; total: number };

export type CommissionsSummary = {
  views: Record<CommissionView, Total>;
  pending_sellers: number;
  overdue: Total;
  unscheduled_count: number;
  next_payout: (Total & { date: string }) | null;
};

export type TopSellersPeriod = "month" | "year" | "all";

export type TopSeller = {
  id: number;
  name: string;
  sales: number;
  total: number;
  commission: number;
};

/** Se envía solo lo que cambió: porcentaje o monto, no los dos. */
export type CommissionChanges = {
  status?: CommissionStatus;
  commission_percentage?: number;
  commission_amount?: number;
  seller_payout_date?: string | null;
  commission_paid_at?: string;
};

const base = (workspaceUid: string) =>
  `/org-companies/${workspaceUid}/commissions`;

const post = (path: string, body: object): Promise<{ data: Total }> =>
  apiFetch(path, { method: "POST", body: JSON.stringify(body) });

export const CommissionsService = {
  list: (
    workspaceUid: string,
    filters: CommissionFilters,
    page: number,
    perPage: number,
  ): Promise<Page<Commission>> =>
    apiFetch(
      `${base(workspaceUid)}?${toQuery({ ...filters, page, per_page: perPage })}`,
    ),

  summary: (
    workspaceUid: string,
    filters: Pick<CommissionFilters, "search" | "seller_id" | "seller_type">,
  ): Promise<{ data: CommissionsSummary }> =>
    apiFetch(`${base(workspaceUid)}/summary?${toQuery(filters)}`),

  topSellers: (
    workspaceUid: string,
    period: TopSellersPeriod,
  ): Promise<{ data: TopSeller[] }> =>
    apiFetch(`${base(workspaceUid)}/top-sellers?${toQuery({ period })}`),

  export: (
    workspaceUid: string,
    filters: CommissionFilters,
    format: ReportFormat,
  ) => downloadReport(`${base(workspaceUid)}/export`, filters, format),

  update: (workspaceUid: string, saleId: number, changes: CommissionChanges) =>
    apiFetch(`${base(workspaceUid)}/${saleId}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    }),

  /** Todas o ninguna: si una no se puede pagar, no se paga ninguna. */
  pay: (workspaceUid: string, saleIds: number[], paidAt: string) =>
    post(`${base(workspaceUid)}/pay`, { sale_ids: saleIds, paid_at: paidAt }),

  schedule: (workspaceUid: string, saleIds: number[], date: string) =>
    post(`${base(workspaceUid)}/schedule`, { sale_ids: saleIds, date }),
};
