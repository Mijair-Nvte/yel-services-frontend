import type { ReactNode } from "react";
import { formatMoney } from "@/lib/format";

export type RankingItem = {
  key: string | number;
  name: string;
  detail: string;
  total: number;
};

/** Lista de los que más venden, con una barra proporcional al primero. */
export function RankingCard({
  title,
  empty,
  items,
  action,
}: {
  title: string;
  empty: string;
  items: RankingItem[];
  action?: ReactNode;
}) {
  const max = Math.max(...items.map(({ total }) => total), 1);

  return (
    <section className="rounded-2xl border bg-card p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {action}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ol className="space-y-3">
          {items.map(({ key, name, detail, total }) => (
            <li key={key}>
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="truncate font-medium text-slate-900">
                  {name}
                </span>
                <span className="shrink-0 tabular-nums">
                  <span className="mr-2 text-xs text-muted-foreground">
                    {detail}
                  </span>
                  {formatMoney(total)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${(total / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
