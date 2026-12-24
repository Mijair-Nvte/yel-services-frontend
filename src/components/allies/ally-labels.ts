import type { AllyRequestStatus } from "@/services/allies/allies.service";

/** Textos y colores del seguimiento, en el orden en que avanza. Se cambian solo aquí. */
export const requestStatuses: Record<
  AllyRequestStatus,
  { label: string; plural: string; className: string }
> = {
  new: {
    label: "Nueva",
    plural: "Nuevas",
    className: "bg-sky-100 text-sky-800",
  },
  contacted: {
    label: "Contactada",
    plural: "Contactadas",
    className: "bg-amber-100 text-amber-800",
  },
  in_progress: {
    label: "En proceso",
    plural: "En proceso",
    className: "bg-violet-100 text-violet-800",
  },
  completed: {
    label: "Completada",
    plural: "Completadas",
    className: "bg-emerald-100 text-emerald-800",
  },
  cancelled: {
    label: "Cancelada",
    plural: "Canceladas",
    className: "bg-slate-100 text-slate-600",
  },
};

export const statusOrder = Object.keys(requestStatuses) as AllyRequestStatus[];
