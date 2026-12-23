export type ReportFormat = "xlsx" | "pdf";

type Query = Record<string, string | number | undefined>;

/** Deja fuera los filtros vacíos. */
export function toQuery(filters: Query): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return query.toString();
}

/** Descarga un Excel o PDF. `apiFetch` solo sirve para respuestas JSON. */
export async function downloadReport(
  path: string,
  filters: Query,
  format: ReportFormat,
) {
  const token = localStorage.getItem("auth_token");
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}${path}?${toQuery({ ...filters, format })}`,
    {
      headers: {
        Accept: "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    },
  );
  if (!response.ok) {
    throw await response.json().catch(() => ({}));
  }

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = `${path.includes("commissions") ? "comisiones" : "ventas"}-${new Date().toLocaleDateString("en-CA")}.${format}`;
  link.click();
  URL.revokeObjectURL(url);
}
