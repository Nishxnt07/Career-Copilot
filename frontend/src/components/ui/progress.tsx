"use client";

import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

export function Progress({
  value = 0,
  className,
}: {
  value?: number;
  className?: string;
}) {
  return (
    <ProgressPrimitive.Root
      className={cn(
        "relative h-1 w-full overflow-hidden rounded-full bg-[#1A1A1A]",
        className
      )}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-white transition-all duration-300 ease-out"
        style={{ width: `${value}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
