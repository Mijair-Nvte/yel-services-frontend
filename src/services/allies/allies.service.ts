import { apiFetch } from "@/services/http";
import { toQuery } from "@/services/org_sales/report";
import type { Page } from "@/services/org_sales/sales.service";

export type AllyRequestStatus =
  | "new"
  | "contacted"
  | "in_progress"
  | "completed"
  | "cancelled";

export type AllyPerson = { id: number; name: string; email: string };

export type AllyService = {
  /** Sin uid: todavía no se guarda. */
  uid?: string;
  name: string;
  description: string | null;
  is_active: boolean;
};

export type Ally = {
  uid: string;
  /** Nombre comercial de quien presta el servicio. */
  name: string;
  /** Texto del menú de la tienda. */
  topic: string;
  slug: string;
  summary: string | null;
  keywords: string | null;
  logo_url: string | null;
  notification_emails: string[];
  recipients: AllyPerson[];
  disclosure: string;
  terms: string;
  terms_version: number;
  is_active: boolean;
  services: AllyService[];
  requests_count: number;
};

export type AllyInput = Pick<
  Ally,
  | "name"
  | "topic"
  | "summary"
  | "keywords"
  | "notification_emails"
  | "disclosure"
  | "terms"
  | "is_active"
  | "services"
> & { recipient_ids: number[] };

export type AllyRequest = {
  uid: string;
  ally: { name: string; topic: string | null };
  service: string;
  name: string;
  email: string;
  phone: string;
  state: string;
  status: AllyRequestStatus;
  notes: string | null;
  /** Lo que el cliente aceptó, tal como lo vio. */
  terms: {
    accepted_at: string;
    version: number;
    disclosure: string;
    text: string;
  };
  created_at: string;
};

export type AllyRequestCounts = Record<"all" | AllyRequestStatus, number>;

export type AllyRequestFilters = {
  ally?: string;
  status?: AllyRequestStatus;
  search?: string;
};

const base = (workspaceUid: string) => `/org-companies/${workspaceUid}`;

export const AlliesService = {
  list: (workspaceUid: string): Promise<{ data: Ally[] }> =>
    apiFetch(`${base(workspaceUid)}/allies`),

  /** Personas con permiso para ver aliados: solo ellas pueden recibir avisos. */
  recipients: (workspaceUid: string): Promise<{ data: AllyPerson[] }> =>
    apiFetch(`${base(workspaceUid)}/allies/recipients`),

  save: (
    workspaceUid: string,
    allyUid: string | null,
    input: AllyInput,
  ): Promise<{ data: Ally }> =>
    apiFetch(`${base(workspaceUid)}/allies${allyUid ? `/${allyUid}` : ""}`, {
      method: allyUid ? "PUT" : "POST",
      body: JSON.stringify(input),
    }),

  /** `apiFetch` siempre envía JSON; una imagen necesita su propio formato. */
  uploadLogo: async (workspaceUid: string, allyUid: string, file: File) => {
    const body = new FormData();
    body.append("logo", file);
    const token = localStorage.getItem("auth_token");
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}${base(workspaceUid)}/allies/${allyUid}/logo`,
      {
        method: "POST",
        body,
        headers: {
          Accept: "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      },
    );
    if (!response.ok) throw await response.json().catch(() => ({}));
  },

  removeLogo: (workspaceUid: string, allyUid: string) =>
    apiFetch(`${base(workspaceUid)}/allies/${allyUid}/logo`, {
      method: "DELETE",
    }),

  requests: (
    workspaceUid: string,
    filters: AllyRequestFilters,
    page: number,
    perPage: number,
  ): Promise<Page<AllyRequest> & { counts: AllyRequestCounts }> =>
    apiFetch(
      `${base(workspaceUid)}/ally-requests?${toQuery({ ...filters, page, per_page: perPage })}`,
    ),

  updateRequest: (
    workspaceUid: string,
    requestUid: string,
    changes: Pick<AllyRequest, "status" | "notes">,
  ): Promise<{ data: AllyRequest }> =>
    apiFetch(`${base(workspaceUid)}/ally-requests/${requestUid}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    }),
};
