import { Badge } from "@/components/ui/badge";

export function SellerBadge({
  label,
  className,
}: {
  label: string;
  className: string;
}) {
  return (
    <Badge className={`${className} border-none shadow-none`}>{label}</Badge>
  );
}
