import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  className,
}: {
  label: string;
  value: React.ReactNode;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-label">{label}</p>
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-white">{value}</p>
        </div>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-[#1A1A1A]">
            <Icon className="h-4 w-4 text-[#666666]" strokeWidth={1.5} />
          </div>
        )}
      </div>
    </Card>
  );
}
