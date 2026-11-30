import { TipoStatus } from "@prisma/client";
import { STATUS_LABELS, STATUS_COLORS, cn } from "@/lib/utils";

interface StatusBadgeProps {
  tipo: TipoStatus;
  className?: string;
}

export function StatusBadge({ tipo, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        STATUS_COLORS[tipo],
        className
      )}
    >
      {STATUS_LABELS[tipo]}
    </span>
  );
}
