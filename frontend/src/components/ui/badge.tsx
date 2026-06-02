import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "muted" | "outline" | "strong";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
        variant === "default" && "bg-[#1A1A1A] text-[#E5E5E5] border border-white/[0.06]",
        variant === "muted" && "bg-transparent text-[#666666]",
        variant === "outline" && "border border-white/[0.12] text-[#E5E5E5] bg-transparent",
        variant === "strong" && "bg-white text-black",
        className
      )}
      {...props}
    />
  );
}
