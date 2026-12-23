import { apiFetch } from "@/services/http";

/** `internal`: del equipo, con sueldo. `external`: se unió por su cuenta desde la tienda o YEL Pro. */
export type SellerType = "internal" | "external";

export type SellerStatus =
  | "pending"
  | "reviewing"
  | "approved"
  | "rejected"
  | "suspended";

export type Seller = {
  id: number;
  user: { id: number; name: string; email: string } | null;
  type: SellerType;
  status: SellerStatus;
  referral_code: string | null;
  joined_from_store: boolean;
  /** null si no ha aceptado las políticas de "Gana refiriendo". Los internos no las necesitan. */
  terms_accepted_at: string | null;
  has_tax_form: boolean;
  created_at: string;
  /** Solo viene en la lista. */
  performance?: {
    month_volume: number;
    tier: { name: string; percentage: number } | null;
    earnings: {
      sales: number;
      /** Del mes en curso: puede subir. */
      projected: number;
      /** De meses cerrados, por pagar. */
      confirmed: number;
      paid: number;
      /** Ya se pagó y el cliente recibió un reembolso. */
      to_deduct: number;
    };
  };
};

export type SellerTaxForm = {
  type: string;
  legal_name?: string;
  tax_id?: string;
  phone?: string;
  country?: string;
  state?: string;
  address?: string;
};

export type SellerCounts = Record<
  "all" | SellerType | "suspended" | "pending",
  number
>;

export type SellerFilters = {
  type?: SellerType;
  status?: SellerStatus;
  search?: string;
  page: number;
  perPage: number;
};

export type SellerPage = {
  data: Seller[];
  meta: { total: number; last_page: number };
  counts: SellerCounts;
};

export type SellerCandidate = {
  user: { id: number; name: string; email: string };
  /** null si todavía no vende. */
  seller: { type: SellerType; status: SellerStatus } | null;
};

/** Un cambio a la vez. */
export type SellerChange =
  | { type: SellerType }
  | { status: "approved" | "suspended" };

const base = (workspaceUid: string) =>
  `/org-companies/${workspaceUid}/partners`;

export const OrgPartnerAdminService = {
  list: (
    workspaceUid: string,
    { type, status, search, page, perPage }: SellerFilters,
  ): Promise<SellerPage> => {
    const query = new URLSearchParams({
      page: String(page),
      per_page: String(perPage),
    });
    if (type) query.set("type", type);
    if (status) query.set("status", status);
    if (search) query.set("search", search);
    return apiFetch(`${base(workspaceUid)}?${query}`);
  },

  /** Incluye los datos fiscales. Requiere el permiso manage_sales. */
  show: (
    workspaceUid: string,
    sellerId: number,
  ): Promise<{ data: Seller & { tax_form: SellerTaxForm | null } }> =>
    apiFetch(`${base(workspaceUid)}/${sellerId}`),

  /** Usuarios de la empresa que se pueden asignar como internos. */
  candidates: (workspaceUid: string): Promise<{ data: SellerCandidate[] }> =>
    apiFetch(`${base(workspaceUid)}/candidates`),

  assignInternal: (workspaceUid: string, userId: number) =>
    apiFetch(`${base(workspaceUid)}/internal`, {
      method: "POST",
      body: JSON.stringify({ user_id: userId }),
    }),

  update: (workspaceUid: string, sellerId: number, change: SellerChange) =>
    apiFetch(`${base(workspaceUid)}/${sellerId}`, {
      method: "PATCH",
      body: JSON.stringify(change),
    }),

  approve: (workspaceUid: string, sellerId: number) =>
    apiFetch(`${base(workspaceUid)}/${sellerId}/approve`, { method: "POST" }),

  reject: (workspaceUid: string, sellerId: number) =>
    apiFetch(`${base(workspaceUid)}/${sellerId}/reject`, { method: "POST" }),
};
