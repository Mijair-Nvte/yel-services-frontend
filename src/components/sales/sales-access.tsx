"use client";

import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { ListState } from "@/components/community/list-state";
import { useWorkspaceStore } from "@/store/workspace.store";

/** Ventas y Comisiones: ver exige view_sales; cambiar y descargar, manage_sales. */
export function SalesAccess({
  children,
}: {
  children: (canManage: boolean) => ReactNode;
}) {
  const { hasPermission, loadingPermissions } = useWorkspaceStore();

  if (loadingPermissions) return null;
  if (!hasPermission("view_sales")) {
    return (
      <div className="p-4 pt-6 md:p-8">
        <ListState
          icon={Lock}
          title="No tienes acceso a las ventas"
          description="Pide a un administrador el permiso para ver ventas."
        />
      </div>
    );
  }

  return children(hasPermission("manage_sales"));
}
