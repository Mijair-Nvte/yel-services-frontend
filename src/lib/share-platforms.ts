// Plataformas donde se puede compartir una carpeta de recursos.
// Los ids deben coincidir con App\Enums\SharePlatform en el backend.
export interface SharePlatform {
  id: string;
  label: string;
  description: string;
  badgeClass: string;
  /** false = la plataforma todavía no muestra recursos, no se ofrece en el diálogo */
  available: boolean;
}

export const SHARE_PLATFORMS: SharePlatform[] = [
  {
    id: "yel_pro",
    label: "YEL Pro",
    description: "Vendedores y afiliados",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
    available: true,
  },
  {
    id: "crealo",
    label: "Créalo",
    description: "Aplicación móvil y web de cursos",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    available: true,
  },
  {
    id: "yel_investor",
    label: "YEL Investor",
    description: "Portal de inversionistas",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    available: false,
  },
];
